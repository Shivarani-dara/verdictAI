// backend/src/routes/trialRoutes.js
import express from 'express';
import { 
    createDebate, 
    submitVerdict, 
    getAllTrials,  // ✅ Changed from getAllDebates
    getTrial       // ✅ Changed from getDebate
} from '../controllers/trialController.js';

const router = express.Router();

// POST /api/debates - Create new debate
router.post('/debates', createDebate);

// POST /api/debates/:trialId/verdict - Submit user verdict
router.post('/debates/:trialId/verdict', submitVerdict);

// GET /api/debates - Get all debates
router.get('/debates', getAllTrials);  // ✅ Using getAllTrials

// GET /api/debates/:trialId - Get single debate
router.get('/debates/:trialId', getTrial);  // ✅ Using getTrial

export default router;