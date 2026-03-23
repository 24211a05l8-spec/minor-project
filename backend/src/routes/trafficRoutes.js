import express from 'express';
import { getActiveNotifications, updateNotificationStatus } from '../controllers/trafficController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';

const router = express.Router();

router.get('/notifications', protect, authorizeRoles('traffic', 'admin'), getActiveNotifications);
router.put('/notifications/:id', protect, authorizeRoles('traffic', 'admin'), updateNotificationStatus);

export default router;
