import { Router } from 'express';
import { authenticate } from '../../middlewares/auth.middleware';
import { isCoordinator } from '../../middlewares/rbac.middleware';
import { prisma } from '../../config/database';
import { successResponse } from '../../utils/apiResponse';

const router = Router();

// Get my notifications
router.get('/my', authenticate, async (req, res, next) => {
  try {
    const notifications = await prisma.notification.findMany({
      where: { userId: req.user!.userId },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });
    return successResponse(res, notifications, 'Notifications fetched');
  } catch (err) { next(err); }
});

// Mark as read
router.put('/:id/read', authenticate, async (req, res, next) => {
  try {
    const n = await prisma.notification.update({ where: { id: req.params.id }, data: { isRead: true } });
    return successResponse(res, n, 'Marked as read');
  } catch (err) { next(err); }
});

// Mark all as read
router.put('/mark-all-read', authenticate, async (req, res, next) => {
  try {
    await prisma.notification.updateMany({ where: { userId: req.user!.userId }, data: { isRead: true } });
    return successResponse(res, null, 'All marked as read');
  } catch (err) { next(err); }
});

// Send notification (coordinator/admin)
router.post('/send', authenticate, isCoordinator, async (req, res, next) => {
  try {
    const { userIds, title, message, type, actionUrl } = req.body;
    const notifications = await prisma.notification.createMany({
      data: userIds.map((userId: string) => ({ userId, title, message, type: type || 'INFO', actionUrl })),
    });
    return successResponse(res, notifications, 'Notifications sent', 201);
  } catch (err) { next(err); }
});

// Delete notification
router.delete('/:id', authenticate, async (req, res, next) => {
  try {
    await prisma.notification.delete({ where: { id: req.params.id } });
    return successResponse(res, null, 'Notification deleted');
  } catch (err) { next(err); }
});

export default router;
