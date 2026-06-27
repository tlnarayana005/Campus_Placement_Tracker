import { Router } from 'express';
import { authenticate } from '../../middlewares/auth.middleware';
import { isCoordinator } from '../../middlewares/rbac.middleware';
import { AnalyticsController } from './analytics.controller';

const router = Router();
const ctrl = new AnalyticsController();

router.get('/overview', authenticate, isCoordinator, ctrl.getOverview);
router.get('/branch-wise', authenticate, isCoordinator, ctrl.getBranchWise);
router.get('/company-wise', authenticate, isCoordinator, ctrl.getCompanyWise);
router.get('/package-distribution', authenticate, isCoordinator, ctrl.getPackageDistribution);
router.get('/application-status', authenticate, isCoordinator, ctrl.getApplicationStatus);

export default router;
