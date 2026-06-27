import { Request, Response, NextFunction } from 'express';
import { ApplicationService } from './applications.service';
import { successResponse, errorResponse } from '../../utils/apiResponse';
import { prisma } from '../../config/database';

export class ApplicationController {
  private service = new ApplicationService();

  apply = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const profile = await prisma.studentProfile.findUnique({ where: { userId: req.user!.userId } });
      if (!profile) return errorResponse(res, 'Complete your profile first', 400);
      const app = await this.service.apply(profile.id, req.body.driveId, req.body.resumeUrl);
      return successResponse(res, app, 'Application submitted', 201);
    } catch (err: any) {
      if (err.statusCode) return errorResponse(res, err.message, err.statusCode);
      next(err);
    }
  };

  getMyApplications = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const profile = await prisma.studentProfile.findUnique({ where: { userId: req.user!.userId } });
      if (!profile) return successResponse(res, [], 'No profile found');
      const applications = await this.service.getMyApplications(profile.id);
      return successResponse(res, applications, 'Applications fetched');
    } catch (err) { next(err); }
  };

  getDriveApplications = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const applications = await this.service.getDriveApplications(req.params.driveId);
      return successResponse(res, applications, 'Applications fetched');
    } catch (err) { next(err); }
  };

  updateStatus = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { status, notes, offerPackage } = req.body;
      const app = await this.service.updateStatus(req.params.id, status, notes, offerPackage);
      return successResponse(res, app, 'Status updated');
    } catch (err: any) {
      if (err.statusCode) return errorResponse(res, err.message, err.statusCode);
      next(err);
    }
  };

  withdraw = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const profile = await prisma.studentProfile.findUnique({ where: { userId: req.user!.userId } });
      if (!profile) return errorResponse(res, 'Profile not found', 404);
      const app = await this.service.withdraw(req.params.id, profile.id);
      return successResponse(res, app, 'Application withdrawn');
    } catch (err: any) {
      if (err.statusCode) return errorResponse(res, err.message, err.statusCode);
      next(err);
    }
  };
}
