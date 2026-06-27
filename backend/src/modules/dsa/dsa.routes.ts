import { Router } from 'express';
import { authenticate } from '../../middlewares/auth.middleware';
import { prisma } from '../../config/database';
import { successResponse } from '../../utils/apiResponse';

const router = Router();

router.get('/problems', authenticate, async (req, res, next) => {
  try {
    const problems = await prisma.dSAProblem.findMany({ where: { isActive: true }, orderBy: { difficulty: 'asc' } });
    return successResponse(res, problems, 'Problems fetched');
  } catch (err) { next(err); }
});

router.get('/my-progress', authenticate, async (req, res, next) => {
  try {
    const profile = await prisma.studentProfile.findUnique({ where: { userId: req.user!.userId } });
    if (!profile) return successResponse(res, [], 'No profile');
    const progress = await prisma.dSAProgress.findMany({ where: { studentId: profile.id }, include: { problem: true } });
    return successResponse(res, progress, 'Progress fetched');
  } catch (err) { next(err); }
});

router.post('/progress', authenticate, async (req, res, next) => {
  try {
    const profile = await prisma.studentProfile.findUnique({ where: { userId: req.user!.userId } });
    if (!profile) throw { statusCode: 404, message: 'Profile not found' };
    const { problemId, status } = req.body;
    const progress = await prisma.dSAProgress.upsert({
      where: { studentId_problemId: { studentId: profile.id, problemId } },
      update: { status, ...(status === 'SOLVED' && { solvedAt: new Date() }) },
      create: { studentId: profile.id, problemId, status, ...(status === 'SOLVED' && { solvedAt: new Date() }) },
    });
    return successResponse(res, progress, 'Progress updated');
  } catch (err) { next(err); }
});

export default router;
