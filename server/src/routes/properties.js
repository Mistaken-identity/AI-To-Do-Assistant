const express = require('express');
const { body, query } = require('express-validator');
const Property = require('../models/Property');
const { protect, requirePaidLandlord } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { upload, cloudinary } = require('../config/cloudinary');
const { NAIROBI_AREAS, PROPERTY_TYPES } = require('../config/nairobiAreas');

const router = express.Router();

/**
 * GET /api/properties
 * Get all approved, active properties with pagination
 */
router.get('/', async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 12;
    const skip = (page - 1) * limit;

    const filter = { isApproved: true, isActive: true };

    const [properties, total] = await Promise.all([
      Property.find(filter)
        .populate('landlordId', 'name email phone')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Property.countDocuments(filter),
    ]);

    res.json({
      properties,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/properties/search
 * Search properties with filters
 */
router.get('/search', async (req, res, next) => {
  try {
    const {
      location,
      minPrice,
      maxPrice,
      bedrooms,
      propertyType,
      page: pageStr,
      limit: limitStr,
      sort,
    } = req.query;

    const page = parseInt(pageStr) || 1;
    const limit = parseInt(limitStr) || 12;
    const skip = (page - 1) * limit;

    const filter = { isApproved: true, isActive: true };

    if (location) {
      filter.$or = [
        { area: { $regex: location, $options: 'i' } },
        { subArea: { $regex: location, $options: 'i' } },
        { county: { $regex: location, $options: 'i' } },
      ];
    }

    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = parseInt(minPrice);
      if (maxPrice) filter.price.$lte = parseInt(maxPrice);
    }

    if (bedrooms) {
      filter.bedrooms = parseInt(bedrooms);
    }

    if (propertyType) {
      filter.propertyType = propertyType;
    }

    // Sort options
    let sortOption = { createdAt: -1 };
    if (sort === 'price_asc') sortOption = { price: 1 };
    else if (sort === 'price_desc') sortOption = { price: -1 };
    else if (sort === 'newest') sortOption = { createdAt: -1 };

    const [properties, total] = await Promise.all([
      Property.find(filter)
        .populate('landlordId', 'name email phone')
        .sort(sortOption)
        .skip(skip)
        .limit(limit)
        .lean(),
      Property.countDocuments(filter),
    ]);

    res.json({
      properties,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/properties/areas
 * Get list of available areas
 */
router.get('/areas', (req, res) => {
  res.json({ areas: NAIROBI_AREAS, propertyTypes: PROPERTY_TYPES });
});

/**
 * GET /api/properties/:id
 * Get single property details
 */
router.get('/:id', async (req, res, next) => {
  try {
    const property = await Property.findById(req.params.id)
      .populate('landlordId', 'name email phone')
      .lean();

    if (!property) {
      return res.status(404).json({ message: 'Property not found' });
    }

    res.json({ property });
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/properties
 * Create a new property (landlord only, must be paid)
 */
router.post(
  '/',
  protect,
  requirePaidLandlord,
  upload.array('images', 6),
  [
    body('title').trim().notEmpty().withMessage('Title is required'),
    body('description').trim().notEmpty().withMessage('Description is required'),
    body('price').isNumeric().withMessage('Valid price is required'),
    body('area').isIn(NAIROBI_AREAS).withMessage('Valid area is required'),
    body('bedrooms').isNumeric().withMessage('Number of bedrooms is required'),
    body('propertyType').isIn(PROPERTY_TYPES).withMessage('Valid property type is required'),
  ],
  validate,
  async (req, res, next) => {
    try {
      const { title, description, price, area, subArea, county, bedrooms, bathrooms, propertyType, amenities, contactPhone, contactEmail } = req.body;

      const images = req.files
        ? req.files.map((file) => ({
            url: file.path,
            publicId: file.filename,
          }))
        : [];

      const property = await Property.create({
        title,
        description,
        price: parseFloat(price),
        area,
        subArea,
        county: county || 'Nairobi',
        bedrooms: parseInt(bedrooms),
        bathrooms: bathrooms ? parseInt(bathrooms) : 1,
        propertyType,
        images,
        amenities: amenities ? (typeof amenities === 'string' ? JSON.parse(amenities) : amenities) : [],
        landlordId: req.user._id,
        contactPhone: contactPhone || req.user.phone,
        contactEmail: contactEmail || req.user.email,
      });

      await property.populate('landlordId', 'name email phone');

      res.status(201).json({
        message: 'Property listed successfully',
        property,
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * PUT /api/properties/:id
 * Update a property (owner only)
 */
router.put(
  '/:id',
  protect,
  requirePaidLandlord,
  upload.array('images', 6),
  async (req, res, next) => {
    try {
      const property = await Property.findById(req.params.id);

      if (!property) {
        return res.status(404).json({ message: 'Property not found' });
      }

      if (property.landlordId.toString() !== req.user._id.toString()) {
        return res.status(403).json({ message: 'Not authorized to update this property' });
      }

      const updates = { ...req.body };

      // Handle new images
      if (req.files && req.files.length > 0) {
        const newImages = req.files.map((file) => ({
          url: file.path,
          publicId: file.filename,
        }));
        updates.images = [...property.images, ...newImages].slice(0, 6);
      }

      // Parse amenities if string
      if (updates.amenities && typeof updates.amenities === 'string') {
        updates.amenities = JSON.parse(updates.amenities);
      }

      // Parse numeric fields
      if (updates.price) updates.price = parseFloat(updates.price);
      if (updates.bedrooms) updates.bedrooms = parseInt(updates.bedrooms);
      if (updates.bathrooms) updates.bathrooms = parseInt(updates.bathrooms);

      const updated = await Property.findByIdAndUpdate(req.params.id, updates, {
        new: true,
        runValidators: true,
      }).populate('landlordId', 'name email phone');

      res.json({ message: 'Property updated', property: updated });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * DELETE /api/properties/:id
 * Delete a property (owner or admin)
 */
router.delete('/:id', protect, async (req, res, next) => {
  try {
    const property = await Property.findById(req.params.id);

    if (!property) {
      return res.status(404).json({ message: 'Property not found' });
    }

    const isOwner = property.landlordId.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isAdmin) {
      return res.status(403).json({ message: 'Not authorized to delete this property' });
    }

    // Delete images from Cloudinary
    for (const image of property.images) {
      if (image.publicId) {
        try {
          await cloudinary.uploader.destroy(image.publicId);
        } catch (err) {
          console.error('Cloudinary delete error:', err.message);
        }
      }
    }

    await Property.findByIdAndDelete(req.params.id);

    res.json({ message: 'Property deleted successfully' });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/properties/landlord/my-listings
 * Get current landlord's properties
 */
router.get('/landlord/my-listings', protect, requirePaidLandlord, async (req, res, next) => {
  try {
    const properties = await Property.find({ landlordId: req.user._id })
      .sort({ createdAt: -1 })
      .lean();

    res.json({ properties });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
