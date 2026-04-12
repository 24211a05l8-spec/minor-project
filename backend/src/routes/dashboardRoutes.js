import express from 'express';
import { getDashboardSummary, getAllUsers } from '../controllers/dashboardController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';

const router = express.Router();

router.get('/summary', protect, authorizeRoles('traffic', 'admin'), getDashboardSummary);
router.get('/debug/users', getAllUsers);

export default router;
