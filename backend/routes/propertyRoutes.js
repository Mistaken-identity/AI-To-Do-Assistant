import express from 'express';
import {
  getProperties,
  getPropertyById,
  createProperty,
  updateProperty,
  deleteProperty,
  getMyProperties,
  searchProperties,
} from '../controllers/propertyController.js';
import { protect, authorize, checkLandlordPayment } from '../middleware/auth.js';
import upload from '../middleware/uploadMiddleware.js';

const router = express.Router();

// Public routes
router.get('/', getProperties);
router.get('/search', searchProperties);
router.get('/:id', getPropertyById);

// Protected routes - Landlords only
router.post(
  '/',
  protect,
  authorize('landlord'),
  checkLandlordPayment,
  upload.array('images', 10),
  createProperty
);

router.put(
  '/:id',
  protect,
  authorize('landlord'),
  checkLandlordPayment,
  upload.array('images', 10),
  updateProperty
);

router.delete(
  '/:id',
  protect,
  authorize('landlord'),
  checkLandlordPayment,
  deleteProperty
);

// Get landlord's own properties
router.get(
  '/landlord/my-properties',
  protect,
  authorize('landlord'),
  checkLandlordPayment,
  getMyProperties
);

export default router;
