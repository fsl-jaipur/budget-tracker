import express from 'express';
import { registerOrLogin } from '../controllers/userController.js';

const router = express.Router();

router.post('/', registerOrLogin);

export default router;
