import { prisma } from '../../config/database';
import { ApplicationStatus, Prisma } from '@prisma/client';

export class ApplicationService {
  async apply(studentId: string, driveId: string, resumeUrl?: string) {
    // Check if already applied
    const existing = await prisma.application.findUnique({ where: { studentId_driveId: { studentId, driveId } } });
    if (existing) throw { statusCode: 409, message: 'Already applied to this drive' };

    // Check drive exists and is active
    const drive = await prisma.placementDrive.findUnique({
      where: { id: driveId },
      include: { company: true },
    });
    if (!drive || drive.status !== 'ACTIVE') throw { statusCode: 400, message: 'Drive is not active' };

    // Check eligibility
    const student = await prisma.studentProfile.findUnique({ where: { id: studentId } });
    if (!student) throw { statusCode: 404, message: 'Student profile not found' };

    const company = drive.company;
    if (company.cgpaCutoff && student.cgpa < company.cgpaCutoff) {
      throw { statusCode: 403, message: `CGPA ${student.cgpa} is below cutoff ${company.cgpaCutoff}` };
    }
    if (!company.backlogAllowed && student.backlogs > 0) {
      throw { statusCode: 403, message: 'Students with backlogs are not eligible' };
    }
    if (company.allowedBranches.length > 0 && !company.allowedBranches.includes(student.branch)) {
      throw { statusCode: 403, message: `Branch ${student.branch} is not eligible` };
    }

    return prisma.application.create({
      data: { studentId, driveId, resumeUrl: resumeUrl || student.resumeUrl },
      include: { drive: { include: { company: true } } },
    });
  }

  async getMyApplications(studentId: string) {
    return prisma.application.findMany({
      where: { studentId },
      include: {
        drive: { include: { company: true } },
        schedules: { orderBy: { scheduledAt: 'asc' } },
      },
      orderBy: { appliedAt: 'desc' },
    });
  }

  async getDriveApplications(driveId: string) {
    return prisma.application.findMany({
      where: { driveId },
      include: { student: { include: { user: { select: { email: true } } } } },
      orderBy: { appliedAt: 'asc' },
    });
  }

  async updateStatus(id: string, status: ApplicationStatus, notes?: string, offerPackage?: number) {
    const application = await prisma.application.update({
      where: { id },
      data: { status, notes, ...(offerPackage && { offerPackage }) },
      include: { student: true, drive: { include: { company: true } } },
    });

    // Mark student as placed if selected
    if (status === ApplicationStatus.SELECTED) {
      await prisma.studentProfile.update({
        where: { id: application.studentId },
        data: { isPlaced: true, placedAt: new Date(), finalPackage: offerPackage },
      });
    }

    return application;
  }

  async withdraw(id: string, studentId: string) {
    const application = await prisma.application.findUnique({ where: { id } });
    if (!application || application.studentId !== studentId) throw { statusCode: 404, message: 'Application not found' };
    if (application.status === ApplicationStatus.SELECTED) throw { statusCode: 400, message: 'Cannot withdraw after selection' };

    return prisma.application.update({ where: { id }, data: { status: ApplicationStatus.WITHDRAWN } });
  }
}
