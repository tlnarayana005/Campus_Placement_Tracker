import { Request, Response, NextFunction } from 'express';
import { validationResult } from 'express-validator';
import { AuthService } from './auth.service';
import { successResponse, errorResponse } from '../../utils/apiResponse';
import { prisma } from '../../config/database';

export class AuthController {
  private service = new AuthService();

  register = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) return errorResponse(res, 'Validation failed', 400, errors.array());

      const { email, password, role } = req.body;
      const { user } = await this.service.register(email, password, role);
      return successResponse(res, user, 'Registration successful. Please verify your email.', 201);
    } catch (err: any) {
      if (err.statusCode) return errorResponse(res, err.message, err.statusCode);
      next(err);
    }
  };

  login = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) return errorResponse(res, 'Validation failed', 400, errors.array());

      const { email, password } = req.body;
      const result = await this.service.login(email, password);

      res.cookie('refreshToken', result.refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 7 * 24 * 60 * 60 * 1000,
      });

      return successResponse(res, {
        accessToken: result.accessToken,
        user: result.user,
        profile: result.profile,
      }, 'Login successful');
    } catch (err: any) {
      if (err.statusCode) return errorResponse(res, err.message, err.statusCode);
      next(err);
    }
  };

  logout = async (req: Request, res: Response, next: NextFunction) => {
    try {
      await this.service.logout(req.user!.userId);
      res.clearCookie('refreshToken');
      return successResponse(res, null, 'Logged out successfully');
    } catch (err) { next(err); }
  };

  refreshToken = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const token = req.cookies?.refreshToken || req.body?.refreshToken;
      if (!token) return errorResponse(res, 'Refresh token required', 401);

      const result = await this.service.refreshToken(token);
      return successResponse(res, result, 'Token refreshed');
    } catch (err: any) {
      if (err.statusCode) return errorResponse(res, err.message, err.statusCode);
      next(err);
    }
  };

  verifyEmail = async (req: Request, res: Response, next: NextFunction) => {
    try {
      await this.service.verifyEmail(req.params.token);
      return successResponse(res, null, 'Email verified successfully');
    } catch (err: any) {
      if (err.statusCode) return errorResponse(res, err.message, err.statusCode);
      next(err);
    }
  };

  forgotPassword = async (req: Request, res: Response, next: NextFunction) => {
    try {
      await this.service.forgotPassword(req.body.email);
      return successResponse(res, null, 'If the email exists, a reset link has been sent');
    } catch (err) { next(err); }
  };

  resetPassword = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { token, password } = req.body;
      await this.service.resetPassword(token, password);
      return successResponse(res, null, 'Password reset successful');
    } catch (err: any) {
      if (err.statusCode) return errorResponse(res, err.message, err.statusCode);
      next(err);
    }
  };

  getMe = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const user = await prisma.user.findUnique({
        where: { id: req.user!.userId },
        select: { id: true, email: true, role: true, isVerified: true, lastLogin: true,
          studentProfile: true },
      });
      return successResponse(res, user, 'User fetched');
    } catch (err) { next(err); }
  };
}
