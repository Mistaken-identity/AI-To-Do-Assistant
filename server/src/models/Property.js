const mongoose = require('mongoose');
const { NAIROBI_AREAS, PROPERTY_TYPES, COUNTIES } = require('../config/nairobiAreas');

const propertySchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Property title is required'],
      trim: true,
      maxlength: [200, 'Title cannot exceed 200 characters'],
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      maxlength: [3000, 'Description cannot exceed 3000 characters'],
    },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: [0, 'Price cannot be negative'],
    },
    area: {
      type: String,
      required: [true, 'Area is required'],
      enum: {
        values: NAIROBI_AREAS,
        message: '{VALUE} is not a supported area',
      },
    },
    subArea: {
      type: String,
      trim: true,
    },
    county: {
      type: String,
      default: 'Nairobi',
      enum: {
        values: COUNTIES,
        message: '{VALUE} is not a supported county',
      },
    },
    bedrooms: {
      type: Number,
      required: [true, 'Number of bedrooms is required'],
      min: 0,
      max: 20,
    },
    bathrooms: {
      type: Number,
      default: 1,
      min: 0,
      max: 20,
    },
    propertyType: {
      type: String,
      required: [true, 'Property type is required'],
      enum: {
        values: PROPERTY_TYPES,
        message: '{VALUE} is not a valid property type',
      },
    },
    images: [
      {
        url: { type: String, required: true },
        publicId: { type: String, required: true },
      },
    ],
    amenities: [String],
    landlordId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    isApproved: {
      type: Boolean,
      default: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    contactPhone: {
      type: String,
    },
    contactEmail: {
      type: String,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for search performance
propertySchema.index({ area: 1, price: 1 });
propertySchema.index({ bedrooms: 1 });
propertySchema.index({ propertyType: 1 });
propertySchema.index({ landlordId: 1 });
propertySchema.index({ isApproved: 1, isActive: 1 });
propertySchema.index({ title: 'text', description: 'text', area: 'text' });

module.exports = mongoose.model('Property', propertySchema);
