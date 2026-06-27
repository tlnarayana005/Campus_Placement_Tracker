import { Router } from 'express';
import { authenticate } from '../../middlewares/auth.middleware';
import { isCoordinator } from '../../middlewares/rbac.middleware';
import { prisma } from '../../config/database';
import { successResponse, errorResponse } from '../../utils/apiResponse';

const router = Router();

// Get all drives
router.get('/', authenticate, async (req, res, next) => {
  try {
    const drives = await prisma.placementDrive.findMany({
      include: { company: true, _count: { select: { applications: true } } },
      orderBy: { createdAt: 'desc' },
    });
    return successResponse(res, drives, 'Drives fetched');
  } catch (err) { next(err); }
});

// Create drive
router.post('/', authenticate, isCoordinator, async (req, res, next) => {
  try {
    const drive = await prisma.placementDrive.create({
      data: req.body,
      include: { company: true },
    });
    return successResponse(res, drive, 'Drive created', 201);
  } catch (err) { next(err); }
});

// Get drive by ID
router.get('/:id', authenticate, async (req, res, next) => {
  try {
    const drive = await prisma.placementDrive.findUnique({
      where: { id: req.params.id },
      include: { company: true, applications: { include: { student: true } } },
    });
    if (!drive) return errorResponse(res, 'Drive not found', 404);
    return successResponse(res, drive, 'Drive fetched');
  } catch (err) { next(err); }
});

// Update drive
router.put('/:id', authenticate, isCoordinator, async (req, res, next) => {
  try {
    const drive = await prisma.placementDrive.update({ where: { id: req.params.id }, data: req.body });
    return successResponse(res, drive, 'Drive updated');
  } catch (err) { next(err); }
});

export default router;
