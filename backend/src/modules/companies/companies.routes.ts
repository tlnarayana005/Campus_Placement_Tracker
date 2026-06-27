import { Router } from 'express';
import { authenticate } from '../../middlewares/auth.middleware';
import { isCoordinator, isAdmin } from '../../middlewares/rbac.middleware';
import { CompanyController } from './companies.controller';
import { body } from 'express-validator';

const router = Router();
const ctrl = new CompanyController();

const companyValidation = [
  body('name').notEmpty().trim(),
  body('sector').notEmpty().trim(),
  body('type').isIn(['ON_CAMPUS', 'OFF_CAMPUS', 'PPO', 'INTERNSHIP']),
];

router.get('/', authenticate, ctrl.getAll);
router.post('/', authenticate, isCoordinator, companyValidation, ctrl.create);
router.get('/:id', authenticate, ctrl.getById);
router.put('/:id', authenticate, isCoordinator, ctrl.update);
router.delete('/:id', authenticate, isAdmin, ctrl.delete);
router.get('/:id/eligible-students', authenticate, isCoordinator, ctrl.getEligibleStudents);
router.get('/:id/prep-resources', authenticate, ctrl.getPrepResources);
router.post('/:id/prep-resources', authenticate, isCoordinator, ctrl.addPrepResource);

export default router;
