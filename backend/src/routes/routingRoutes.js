import express from 'express';
import { simulateEmergency } from '../controllers/routingController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';

const router = express.Router();

router.post('/simulate', protect, authorizeRoles('traffic', 'admin'), simulateEmergency);

export default router;
