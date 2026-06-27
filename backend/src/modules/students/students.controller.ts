import { Request, Response, NextFunction } from 'express';
import { StudentService } from './students.service';
import { successResponse, errorResponse } from '../../utils/apiResponse';
import path from 'path';

export class StudentController {
  private service = new StudentService();

  getProfile = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const profile = await this.service.getProfile(req.user!.userId);
      return successResponse(res, profile, 'Profile fetched');
    } catch (err) { next(err); }
  };

  updateProfile = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const profile = await this.service.updateProfile(req.user!.userId, req.body);
      return successResponse(res, profile, 'Profile updated');
    } catch (err) { next(err); }
  };

  uploadResume = async (req: Request, res: Response, next: NextFunction) => {
    try {
      if (!req.file) return errorResponse(res, 'No file uploaded', 400);
      const resumeUrl = `/uploads/resumes/${req.file.filename}`;
      const profile = await this.service.uploadResume(req.user!.userId, resumeUrl, req.file.originalname);
      return successResponse(res, { resumeUrl, profile }, 'Resume uploaded');
    } catch (err) { next(err); }
  };

  getATSScore = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const result = await this.service.calculateAndSaveATSScore(
        req.user!.userId,
        req.query.jd as string
      );
      return successResponse(res, result, 'ATS score calculated');
    } catch (err: any) {
      if (err.statusCode) return errorResponse(res, err.message, err.statusCode);
      next(err);
    }
  };

  getAll = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const filters = {
        branch: req.query.branch as string,
        cgpaMin: req.query.cgpaMin ? parseFloat(req.query.cgpaMin as string) : undefined,
        isPlaced: req.query.isPlaced === 'true' ? true : req.query.isPlaced === 'false' ? false : undefined,
        search: req.query.search as string,
        page: req.query.page ? parseInt(req.query.page as string) : 1,
        limit: req.query.limit ? parseInt(req.query.limit as string) : 20,
      };
      const result = await this.service.getAll(filters);
      return successResponse(res, result.students, 'Students fetched', 200, {
        total: result.total, page: result.page, limit: result.limit, totalPages: result.totalPages,
      });
    } catch (err) { next(err); }
  };

  getById = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const student = await this.service.getById(req.params.id);
      return successResponse(res, student, 'Student fetched');
    } catch (err: any) {
      if (err.statusCode) return errorResponse(res, err.message, err.statusCode);
      next(err);
    }
  };

  updatePlacementStatus = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { isPlaced, finalPackage } = req.body;
      const { prisma } = await import('../../config/database');
      const student = await prisma.studentProfile.update({
        where: { id: req.params.id },
        data: { isPlaced, ...(finalPackage && { finalPackage }), ...(isPlaced && { placedAt: new Date() }) },
      });
      return successResponse(res, student, 'Placement status updated');
    } catch (err) { next(err); }
  };
}
