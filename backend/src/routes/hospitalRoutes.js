import express from 'express';
import { getHospitalAlerts, updateAlertStatus } from '../controllers/hospitalController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';

const router = express.Router();

router.get('/alerts', protect, authorizeRoles('hospital', 'admin'), getHospitalAlerts);
router.put('/alerts/:id', protect, authorizeRoles('hospital', 'admin'), updateAlertStatus);

export default router;
