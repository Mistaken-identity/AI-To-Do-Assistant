import mongoose from 'mongoose';

const propertySchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Property title is required'],
      trim: true,
    },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: 0,
    },
    area: {
      type: String,
      required: [true, 'Area is required'],
      trim: true,
    },
    subArea: {
      type: String,
      trim: true,
    },
    county: {
      type: String,
      default: 'Nairobi',
      trim: true,
    },
    bedrooms: {
      type: Number,
      required: [true, 'Number of bedrooms is required'],
      min: 0,
    },
    bathrooms: {
      type: Number,
      required: [true, 'Number of bathrooms is required'],
      min: 0,
    },
    propertyType: {
      type: String,
      required: [true, 'Property type is required'],
      enum: ['apartment', 'house', 'bedsitter', 'studio', 'townhouse', 'villa', 'penthouse'],
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
    },
    images: [
      {
        url: String,
        public_id: String,
      },
    ],
    amenities: [
      {
        type: String,
      },
    ],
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
  },
  {
    timestamps: true,
  }
);

// Index for search optimization
propertySchema.index({ area: 1, price: 1, bedrooms: 1 });
propertySchema.index({ landlordId: 1 });

const Property = mongoose.model('Property', propertySchema);

export default Property;
