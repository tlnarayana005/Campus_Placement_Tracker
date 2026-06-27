import { Request, Response, NextFunction } from 'express';
import { AnalyticsService } from './analytics.service';
import { successResponse } from '../../utils/apiResponse';

export class AnalyticsController {
  private service = new AnalyticsService();

  getOverview = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = await this.service.getOverview();
      return successResponse(res, data, 'Overview stats fetched');
    } catch (err) { next(err); }
  };

  getBranchWise = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = await this.service.getBranchWise();
      return successResponse(res, data, 'Branch stats fetched');
    } catch (err) { next(err); }
  };

  getCompanyWise = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = await this.service.getCompanyWise();
      return successResponse(res, data, 'Company stats fetched');
    } catch (err) { next(err); }
  };

  getPackageDistribution = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = await this.service.getPackageDistribution();
      return successResponse(res, data, 'Package distribution fetched');
    } catch (err) { next(err); }
  };

  getApplicationStatus = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = await this.service.getApplicationStatusBreakdown();
      return successResponse(res, data, 'Application status breakdown fetched');
    } catch (err) { next(err); }
  };
}
