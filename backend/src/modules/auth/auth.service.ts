import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { prisma } from '../../config/database';
import { config } from '../../config/env';
import { Role } from '@prisma/client';

export class AuthService {
  async register(email: string, password: string, role: Role = Role.STUDENT) {
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) throw { statusCode: 409, message: 'Email already registered' };

    const passwordHash = await bcrypt.hash(password, 12);
    const verificationToken = crypto.randomBytes(32).toString('hex');

    const user = await prisma.user.create({
      data: { email, passwordHash, role, verificationToken },
      select: { id: true, email: true, role: true, isVerified: true, createdAt: true },
    });

    return { user, verificationToken };
  }

  async login(email: string, password: string) {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || !user.isActive) throw { statusCode: 401, message: 'Invalid credentials' };

    const validPassword = await bcrypt.compare(password, user.passwordHash);
    if (!validPassword) throw { statusCode: 401, message: 'Invalid credentials' };

    const { accessToken, refreshToken } = this.generateTokens(user.id, user.role, user.email);

    await prisma.user.update({
      where: { id: user.id },
      data: { refreshToken, lastLogin: new Date() },
    });

    const profile = user.role === Role.STUDENT
      ? await prisma.studentProfile.findUnique({ where: { userId: user.id } })
      : null;

    return {
      accessToken,
      refreshToken,
      user: { id: user.id, email: user.email, role: user.role, isVerified: user.isVerified },
      profile,
    };
  }

  async refreshToken(token: string) {
    const decoded = jwt.verify(token, config.jwt.refreshSecret) as { userId: string };
    const user = await prisma.user.findFirst({
      where: { id: decoded.userId, refreshToken: token },
    });
    if (!user) throw { statusCode: 401, message: 'Invalid refresh token' };

    const { accessToken, refreshToken } = this.generateTokens(user.id, user.role, user.email);
    await prisma.user.update({ where: { id: user.id }, data: { refreshToken } });

    return { accessToken, refreshToken };
  }

  async logout(userId: string) {
    await prisma.user.update({ where: { id: userId }, data: { refreshToken: null } });
  }

  async verifyEmail(token: string) {
    const user = await prisma.user.findFirst({ where: { verificationToken: token } });
    if (!user) throw { statusCode: 400, message: 'Invalid or expired verification token' };

    await prisma.user.update({
      where: { id: user.id },
      data: { isVerified: true, verificationToken: null },
    });
  }

  async forgotPassword(email: string) {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) return; // Don't reveal if email exists

    const resetToken = crypto.randomBytes(32).toString('hex');
    const expiry = new Date(Date.now() + 3600000); // 1 hour

    await prisma.user.update({
      where: { id: user.id },
      data: { resetToken, resetTokenExpiry: expiry },
    });

    return { resetToken, email: user.email };
  }

  async resetPassword(token: string, newPassword: string) {
    const user = await prisma.user.findFirst({
      where: { resetToken: token, resetTokenExpiry: { gt: new Date() } },
    });
    if (!user) throw { statusCode: 400, message: 'Invalid or expired reset token' };

    const passwordHash = await bcrypt.hash(newPassword, 12);
    await prisma.user.update({
      where: { id: user.id },
      data: { passwordHash, resetToken: null, resetTokenExpiry: null, refreshToken: null },
    });
  }

  private generateTokens(userId: string, role: string, email: string) {
    const payload = { userId, role, email };
    const accessToken = jwt.sign(payload, config.jwt.accessSecret, { expiresIn: config.jwt.accessExpiresIn as string });
    const refreshToken = jwt.sign(payload, config.jwt.refreshSecret, { expiresIn: config.jwt.refreshExpiresIn as string });
    return { accessToken, refreshToken };
  }
}
