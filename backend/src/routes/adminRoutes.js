import express from 'express';
import { 
    getDriversRegistrations, 
    getAdminStats, 
    approveDriver, 
    rejectDriver 
} from '../controllers/adminController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';

const router = express.Router();

// All routes here are protected and restricted to admin
router.use(protect);
router.use(authorizeRoles('admin'));

router.get('/drivers', getDriversRegistrations);
router.get('/stats', getAdminStats);
router.patch('/drivers/:id/approve', approveDriver);
router.patch('/drivers/:id/reject', rejectDriver);

export default router;
