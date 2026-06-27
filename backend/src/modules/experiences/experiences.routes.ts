import { Router } from 'express';
import { authenticate } from '../../middlewares/auth.middleware';
import { isCoordinator } from '../../middlewares/rbac.middleware';
import { prisma } from '../../config/database';
import { successResponse } from '../../utils/apiResponse';

const router = Router();

router.get('/', authenticate, async (req, res, next) => {
  try {
    const experiences = await prisma.interviewExperience.findMany({
      where: { isApproved: true },
      include: { company: { select: { name: true } }, student: { select: { fullName: true, branch: true } } },
      orderBy: { createdAt: 'desc' },
    });
    return successResponse(res, experiences, 'Experiences fetched');
  } catch (err) { next(err); }
});

router.post('/', authenticate, async (req, res, next) => {
  try {
    const profile = await prisma.studentProfile.findUnique({ where: { userId: req.user!.userId } });
    if (!profile) throw { statusCode: 404, message: 'Profile not found' };
    const exp = await prisma.interviewExperience.create({ data: { ...req.body, studentId: profile.id } });
    return successResponse(res, exp, 'Experience submitted for review', 201);
  } catch (err) { next(err); }
});

router.put('/:id/approve', authenticate, isCoordinator, async (req, res, next) => {
  try {
    const exp = await prisma.interviewExperience.update({ where: { id: req.params.id }, data: { isApproved: true } });
    return successResponse(res, exp, 'Experience approved');
  } catch (err) { next(err); }
});

export default router;
