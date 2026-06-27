import { Request, Response, NextFunction } from 'express';
import { Role } from '@prisma/client';
import { errorResponse } from '../utils/apiResponse';

export const authorize = (...roles: Role[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return errorResponse(res, 'Unauthorized', 401);
    }
    if (!roles.includes(req.user.role as Role)) {
      return errorResponse(res, `Access denied. Required roles: ${roles.join(', ')}`, 403);
    }
    next();
  };
};

export const isStudent = authorize(Role.STUDENT);
export const isCoordinator = authorize(Role.COORDINATOR, Role.ADMIN);
export const isAdmin = authorize(Role.ADMIN);
export const isAnyRole = authorize(Role.STUDENT, Role.COORDINATOR, Role.ADMIN);
