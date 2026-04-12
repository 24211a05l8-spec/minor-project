import express from 'express';
import { startEmergency, updateLocation, endEmergency, getActiveEmergencies } from '../controllers/ambulanceController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';

const router = express.Router();

router.get('/active', protect, getActiveEmergencies);
router.post('/emergency', protect, authorizeRoles('ambulance'), startEmergency);
router.put('/location', protect, authorizeRoles('ambulance'), updateLocation);
router.put('/emergency/:id/end', protect, authorizeRoles('ambulance'), endEmergency);

export default router;
