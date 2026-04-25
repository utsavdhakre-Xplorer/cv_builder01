import express from 'express'
import protect from '../middleware/authMiddleware.js';
import { createCv, getAllCvs, getSingleCv, updateCv, deleteCv, duplicateCv, togglePublic, getPublicCv } from '../controllers/cvController.js'
const router = express.Router();

// Public (no auth) - must be before /:id pattern
router.get('/public/:publicId', getPublicCv);

// save a cv 
router.post('/create', protect, createCv);

// get all cvs
router.get('/all', protect, getAllCvs);

// get a single cv
router.get('/:id', protect, getSingleCv);

// update a cv
router.put('/:id', protect, updateCv);

// delete a cv
router.delete('/:id', protect, deleteCv);

// duplicate a cv
router.post('/:id/duplicate', protect, duplicateCv);

// toggle public sharing
router.post('/:id/toggle-public', protect, togglePublic);

export default router;