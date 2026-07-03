import express from 'express';
import { generateExerciseRecommendation } from '../controllers/ai.controller.js';
import { auth } from '../middleware/auth.middleware.js';

const router = express.Router();

router.post('/exercise-recommendation', auth, generateExerciseRecommendation);

export default router;
