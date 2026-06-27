import { Request, Response, NextFunction } from 'express';
import { CompanyService } from './companies.service';
import { successResponse, errorResponse } from '../../utils/apiResponse';

export class CompanyController {
  private service = new CompanyService();

  getAll = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const filters = {
        search: req.query.search as string,
        sector: req.query.sector as string,
        type: req.query.type as any,
        status: req.query.status as any,
        cgpaMin: req.query.cgpaMin ? parseFloat(req.query.cgpaMin as string) : undefined,
        branch: req.query.branch as string,
        page: req.query.page ? parseInt(req.query.page as string) : 1,
        limit: req.query.limit ? parseInt(req.query.limit as string) : 10,
      };
      const result = await this.service.getAll(filters);
      return successResponse(res, result.companies, 'Companies fetched', 200, {
        total: result.total, page: result.page, limit: result.limit, totalPages: result.totalPages,
      });
    } catch (err) { next(err); }
  };

  create = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const company = await this.service.create({ ...req.body, creator: { connect: { id: req.user!.userId } } });
      return successResponse(res, company, 'Company created', 201);
    } catch (err) { next(err); }
  };

  getById = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const company = await this.service.getById(req.params.id);
      return successResponse(res, company, 'Company fetched');
    } catch (err: any) {
      if (err.statusCode) return errorResponse(res, err.message, err.statusCode);
      next(err);
    }
  };

  update = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const company = await this.service.update(req.params.id, req.body);
      return successResponse(res, company, 'Company updated');
    } catch (err) { next(err); }
  };

  delete = async (req: Request, res: Response, next: NextFunction) => {
    try {
      await this.service.delete(req.params.id);
      return successResponse(res, null, 'Company deleted');
    } catch (err) { next(err); }
  };

  getEligibleStudents = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const students = await this.service.getEligibleStudents(req.params.id);
      return successResponse(res, students, 'Eligible students fetched');
    } catch (err: any) {
      if (err.statusCode) return errorResponse(res, err.message, err.statusCode);
      next(err);
    }
  };

  getPrepResources = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const resources = await this.service.getPrepResources(req.params.id);
      return successResponse(res, resources, 'Resources fetched');
    } catch (err) { next(err); }
  };

  addPrepResource = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const resource = await this.service.addPrepResource(req.params.id, req.body, req.user!.userId);
      return successResponse(res, resource, 'Resource added', 201);
    } catch (err) { next(err); }
  };
}
