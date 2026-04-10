import express from 'express';
import {
  getHospitals,
  getHospitalById,
  getDoctors,
} from '../controllers/hospitalController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);

router.get('/', getHospitals);
router.get('/:id', getHospitalById);
router.get('/doctors/list', getDoctors);

export default router;
