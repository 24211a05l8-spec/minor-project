import express from 'express';
import multer from 'multer';
import { registerDriverApplication, getRegistrationStatus } from '../controllers/driverController.js';
import upload from '../utils/upload.js';

const router = express.Router();

// Register with multiple files
router.post('/register', (req, res, next) => {
    const multiUpload = upload.fields([
        { name: 'profilePhoto', maxCount: 1 },
        { name: 'licenseDoc', maxCount: 1 },
        { name: 'ambulanceRC', maxCount: 1 },
        { name: 'govtId', maxCount: 1 },
        { name: 'ambulancePhoto', maxCount: 1 }
    ]);

    multiUpload(req, res, (err) => {
        if (err instanceof multer.MulterError) {
            // A Multer error occurred when uploading.
            if (err.code === 'LIMIT_FILE_SIZE') {
                return res.status(400).json({ message: 'File too large. Max limit is 15MB per file.' });
            }
            return res.status(400).json({ message: `Upload error: ${err.message}` });
        } else if (err) {
            // An unknown error occurred when uploading.
            return res.status(400).json({ message: err.message });
        }
        // Everything went fine.
        next();
    });
}, registerDriverApplication);

router.get('/status/:phone', getRegistrationStatus);

export default router;
