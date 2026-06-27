import { Router } from 'express';
import { authenticate } from '../../middlewares/auth.middleware';
import { isCoordinator } from '../../middlewares/rbac.middleware';
import { StudentController } from './students.controller';
import multer from 'multer';
import path from 'path';

const upload = multer({
  dest: 'uploads/resumes/',
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (_req, file, cb) => {
    const allowed = ['.pdf', '.doc', '.docx'];
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, allowed.includes(ext));
  },
});

const router = Router();
const ctrl = new StudentController();

router.get('/profile', authenticate, ctrl.getProfile);
router.put('/profile', authenticate, ctrl.updateProfile);
router.post('/resume', authenticate, upload.single('resume'), ctrl.uploadResume);
router.get('/ats-score', authenticate, ctrl.getATSScore);
router.get('/', authenticate, isCoordinator, ctrl.getAll);
router.get('/:id', authenticate, isCoordinator, ctrl.getById);
router.put('/:id/placement-status', authenticate, isCoordinator, ctrl.updatePlacementStatus);

export default router;
