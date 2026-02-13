import Property from '../models/Property.js';
import cloudinary from '../config/cloudinary.js';
import { Readable } from 'stream';

// Helper function to upload to Cloudinary from buffer
const uploadToCloudinary = (buffer) => {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: 'kenyan-real-estate',
        resource_type: 'image',
      },
      (error, result) => {
        if (error) reject(error);
        else resolve(result);
      }
    );

    const readableStream = Readable.from(buffer);
    readableStream.pipe(uploadStream);
  });
};

// @desc    Get all properties (with optional filters)
// @route   GET /api/properties
// @access  Public
export const getProperties = async (req, res) => {
  try {
    const {
      area,
      minPrice,
      maxPrice,
      bedrooms,
      propertyType,
      page = 1,
      limit = 12,
    } = req.query;

    const query = { isActive: true, isApproved: true };

    // Apply filters
    if (area) {
      query.area = { $regex: area, $options: 'i' };
    }

    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }

    if (bedrooms) {
      query.bedrooms = Number(bedrooms);
    }

    if (propertyType) {
      query.propertyType = propertyType;
    }

    const pageNum = Number(page);
    const limitNum = Number(limit);
    const skip = (pageNum - 1) * limitNum;

    const properties = await Property.find(query)
      .populate('landlordId', 'name email phoneNumber')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum);

    const total = await Property.countDocuments(query);

    res.json({
      properties,
      page: pageNum,
      pages: Math.ceil(total / limitNum),
      total,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get single property by ID
// @route   GET /api/properties/:id
// @access  Public
export const getPropertyById = async (req, res) => {
  try {
    const property = await Property.findById(req.params.id).populate(
      'landlordId',
      'name email phoneNumber'
    );

    if (!property) {
      return res.status(404).json({ message: 'Property not found' });
    }

    res.json(property);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create new property
// @route   POST /api/properties
// @access  Private (Landlord only)
export const createProperty = async (req, res) => {
  try {
    const {
      title,
      price,
      area,
      subArea,
      county,
      bedrooms,
      bathrooms,
      propertyType,
      description,
      amenities,
    } = req.body;

    // Validation
    if (!title || !price || !area || !bedrooms || !bathrooms || !propertyType || !description) {
      return res.status(400).json({ message: 'Please provide all required fields' });
    }

    const propertyData = {
      title,
      price: Number(price),
      area,
      subArea,
      county: county || 'Nairobi',
      bedrooms: Number(bedrooms),
      bathrooms: Number(bathrooms),
      propertyType,
      description,
      amenities: amenities ? JSON.parse(amenities) : [],
      landlordId: req.user._id,
    };

    // Handle image uploads
    if (req.files && req.files.length > 0) {
      const imageUploads = req.files.map((file) => uploadToCloudinary(file.buffer));
      const uploadedImages = await Promise.all(imageUploads);

      propertyData.images = uploadedImages.map((img) => ({
        url: img.secure_url,
        public_id: img.public_id,
      }));
    }

    const property = await Property.create(propertyData);

    res.status(201).json({
      message: 'Property created successfully',
      property,
    });
  } catch (error) {
    console.error('Create property error:', error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update property
// @route   PUT /api/properties/:id
// @access  Private (Landlord - own properties only)
export const updateProperty = async (req, res) => {
  try {
    const property = await Property.findById(req.params.id);

    if (!property) {
      return res.status(404).json({ message: 'Property not found' });
    }

    // Check if user owns this property
    if (property.landlordId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to update this property' });
    }

    const {
      title,
      price,
      area,
      subArea,
      county,
      bedrooms,
      bathrooms,
      propertyType,
      description,
      amenities,
    } = req.body;

    // Update fields
    if (title) property.title = title;
    if (price) property.price = Number(price);
    if (area) property.area = area;
    if (subArea !== undefined) property.subArea = subArea;
    if (county) property.county = county;
    if (bedrooms) property.bedrooms = Number(bedrooms);
    if (bathrooms) property.bathrooms = Number(bathrooms);
    if (propertyType) property.propertyType = propertyType;
    if (description) property.description = description;
    if (amenities) property.amenities = JSON.parse(amenities);

    // Handle new image uploads
    if (req.files && req.files.length > 0) {
      // Delete old images from Cloudinary
      if (property.images && property.images.length > 0) {
        const deletions = property.images.map((img) =>
          cloudinary.uploader.destroy(img.public_id)
        );
        await Promise.all(deletions);
      }

      // Upload new images
      const imageUploads = req.files.map((file) => uploadToCloudinary(file.buffer));
      const uploadedImages = await Promise.all(imageUploads);

      property.images = uploadedImages.map((img) => ({
        url: img.secure_url,
        public_id: img.public_id,
      }));
    }

    const updatedProperty = await property.save();

    res.json({
      message: 'Property updated successfully',
      property: updatedProperty,
    });
  } catch (error) {
    console.error('Update property error:', error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete property
// @route   DELETE /api/properties/:id
// @access  Private (Landlord - own properties only)
export const deleteProperty = async (req, res) => {
  try {
    const property = await Property.findById(req.params.id);

    if (!property) {
      return res.status(404).json({ message: 'Property not found' });
    }

    // Check if user owns this property
    if (property.landlordId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to delete this property' });
    }

    // Delete images from Cloudinary
    if (property.images && property.images.length > 0) {
      const deletions = property.images.map((img) =>
        cloudinary.uploader.destroy(img.public_id)
      );
      await Promise.all(deletions);
    }

    await Property.findByIdAndDelete(req.params.id);

    res.json({ message: 'Property deleted successfully' });
  } catch (error) {
    console.error('Delete property error:', error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get landlord's own properties
// @route   GET /api/properties/my-properties
// @access  Private (Landlord only)
export const getMyProperties = async (req, res) => {
  try {
    const properties = await Property.find({ landlordId: req.user._id }).sort({
      createdAt: -1,
    });

    res.json(properties);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Search properties
// @route   GET /api/properties/search
// @access  Public
export const searchProperties = async (req, res) => {
  try {
    const { query } = req.query;

    if (!query) {
      return res.status(400).json({ message: 'Search query is required' });
    }

    const properties = await Property.find({
      isActive: true,
      isApproved: true,
      $or: [
        { title: { $regex: query, $options: 'i' } },
        { area: { $regex: query, $options: 'i' } },
        { description: { $regex: query, $options: 'i' } },
        { propertyType: { $regex: query, $options: 'i' } },
      ],
    })
      .populate('landlordId', 'name email phoneNumber')
      .sort({ createdAt: -1 })
      .limit(20);

    res.json(properties);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
