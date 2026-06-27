import { Router } from 'express';
import { authenticate } from '../../middlewares/auth.middleware';
import { isCoordinator } from '../../middlewares/rbac.middleware';
import { ApplicationController } from './applications.controller';

const router = Router();
const ctrl = new ApplicationController();

router.post('/', authenticate, ctrl.apply);
router.get('/my', authenticate, ctrl.getMyApplications);
router.get('/drive/:driveId', authenticate, isCoordinator, ctrl.getDriveApplications);
router.put('/:id/status', authenticate, isCoordinator, ctrl.updateStatus);
router.delete('/:id', authenticate, ctrl.withdraw);

export default router;
