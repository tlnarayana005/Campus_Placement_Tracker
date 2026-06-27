import { Router } from 'express';
import { authenticate } from '../../middlewares/auth.middleware';
import { isCoordinator } from '../../middlewares/rbac.middleware';
import { prisma } from '../../config/database';
import { successResponse } from '../../utils/apiResponse';

const router = Router();

// Get my schedules (student)
router.get('/my', authenticate, async (req, res, next) => {
  try {
    const profile = await prisma.studentProfile.findUnique({ where: { userId: req.user!.userId } });
    if (!profile) return successResponse(res, [], 'No schedules');
    const schedules = await prisma.schedule.findMany({
      where: { application: { studentId: profile.id } },
      include: { application: { include: { drive: { include: { company: true } } } } },
      orderBy: { scheduledAt: 'asc' },
    });
    return successResponse(res, schedules, 'Schedules fetched');
  } catch (err) { next(err); }
});

// Create schedule
router.post('/', authenticate, isCoordinator, async (req, res, next) => {
  try {
    const schedule = await prisma.schedule.create({ data: req.body });
    return successResponse(res, schedule, 'Schedule created', 201);
  } catch (err) { next(err); }
});

// Update schedule
router.put('/:id', authenticate, isCoordinator, async (req, res, next) => {
  try {
    const schedule = await prisma.schedule.update({ where: { id: req.params.id }, data: req.body });
    return successResponse(res, schedule, 'Schedule updated');
  } catch (err) { next(err); }
});

// Mark result
router.put('/:id/result', authenticate, isCoordinator, async (req, res, next) => {
  try {
    const schedule = await prisma.schedule.update({
      where: { id: req.params.id },
      data: { result: req.body.result, status: 'COMPLETED', feedback: req.body.feedback },
    });
    return successResponse(res, schedule, 'Result marked');
  } catch (err) { next(err); }
});

export default router;
