import { prisma } from '../../config/database';
import { calculateATSScore } from '../../utils/atsScorer';
import { Prisma } from '@prisma/client';

export class StudentService {
  async getProfile(userId: string) {
    return prisma.studentProfile.findUnique({
      where: { userId },
      include: { user: { select: { email: true, isVerified: true } } },
    });
  }

  async updateProfile(userId: string, data: Prisma.StudentProfileUpdateInput) {
    const profile = await prisma.studentProfile.findUnique({ where: { userId } });
    if (!profile) {
      return prisma.studentProfile.create({
        data: { ...(data as any), userId },
      });
    }
    return prisma.studentProfile.update({ where: { userId }, data });
  }

  async uploadResume(userId: string, resumeUrl: string, resumeFileName: string) {
    const profile = await prisma.studentProfile.upsert({
      where: { userId },
      update: { resumeUrl, resumeFileName },
      create: {
        userId,
        fullName: '',
        rollNumber: `TEMP-${userId.substring(0, 8)}`,
        branch: 'CSE',
        cgpa: 0,
        batchYear: new Date().getFullYear(),
        resumeUrl,
        resumeFileName,
      },
    });
    return profile;
  }

  async calculateAndSaveATSScore(userId: string, jobDescription?: string) {
    const profile = await prisma.studentProfile.findUnique({ where: { userId } });
    if (!profile || !profile.resumeUrl) throw { statusCode: 400, message: 'Upload a resume first' };

    // Use skills as resume text for demo (in production, extract PDF text)
    const resumeText = [
      profile.fullName, profile.branch, ...profile.skills,
      profile.linkedinUrl || '', profile.githubUrl || '',
      'experience', 'education', 'projects', 'skills', 'summary',
    ].join(' ');

    const result = calculateATSScore(resumeText, jobDescription);

    await prisma.studentProfile.update({
      where: { userId },
      data: { atsScore: result.score },
    });

    return result;
  }

  async getAll(filters: { branch?: string; cgpaMin?: number; isPlaced?: boolean; search?: string; page?: number; limit?: number }) {
    const { branch, cgpaMin, isPlaced, search, page = 1, limit = 20 } = filters;
    const skip = (page - 1) * limit;

    const where: Prisma.StudentProfileWhereInput = {
      ...(branch && { branch }),
      ...(cgpaMin && { cgpa: { gte: cgpaMin } }),
      ...(isPlaced !== undefined && { isPlaced }),
      ...(search && { fullName: { contains: search, mode: 'insensitive' as const } }),
    };

    const [students, total] = await Promise.all([
      prisma.studentProfile.findMany({
        where, skip, take: limit,
        include: { user: { select: { email: true } } },
        orderBy: { cgpa: 'desc' },
      }),
      prisma.studentProfile.count({ where }),
    ]);

    return { students, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async getById(id: string) {
    const student = await prisma.studentProfile.findUnique({
      where: { id },
      include: {
        user: { select: { email: true, isVerified: true } },
        applications: { include: { drive: { include: { company: true } } } },
      },
    });
    if (!student) throw { statusCode: 404, message: 'Student not found' };
    return student;
  }
}
