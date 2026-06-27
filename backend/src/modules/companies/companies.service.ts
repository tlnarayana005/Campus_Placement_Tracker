import { prisma } from '../../config/database';
import { CompanyStatus, CompanyType, Prisma } from '@prisma/client';

export class CompanyService {
  async getAll(filters: {
    search?: string;
    sector?: string;
    type?: CompanyType;
    status?: CompanyStatus;
    cgpaMin?: number;
    branch?: string;
    page?: number;
    limit?: number;
  }) {
    const { search, sector, type, status, cgpaMin, branch, page = 1, limit = 10 } = filters;
    const skip = (page - 1) * limit;

    const where: Prisma.CompanyWhereInput = {
      ...(search && { name: { contains: search, mode: 'insensitive' } }),
      ...(sector && { sector: { contains: sector, mode: 'insensitive' } }),
      ...(type && { type }),
      ...(status && { status }),
      ...(cgpaMin && { cgpaCutoff: { lte: cgpaMin } }),
      ...(branch && { allowedBranches: { has: branch } }),
    };

    const [companies, total] = await Promise.all([
      prisma.company.findMany({
        where,
        skip,
        take: limit,
        include: { drives: { select: { id: true, status: true, registrationDeadline: true } } },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.company.count({ where }),
    ]);

    return { companies, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async getById(id: string) {
    const company = await prisma.company.findUnique({
      where: { id },
      include: {
        drives: { include: { _count: { select: { applications: true } } } },
        prepResources: true,
        experiences: {
          where: { isApproved: true },
          include: {
            student: { select: { fullName: true, branch: true } },
          },
        },
      },
    });
    if (!company) throw { statusCode: 404, message: 'Company not found' };
    return company;
  }

  async create(data: Prisma.CompanyCreateInput) {
    return prisma.company.create({ data });
  }

  async update(id: string, data: Prisma.CompanyUpdateInput) {
    return prisma.company.update({ where: { id }, data });
  }

  async delete(id: string) {
    return prisma.company.delete({ where: { id } });
  }

  async getEligibleStudents(companyId: string) {
    const company = await prisma.company.findUnique({ where: { id: companyId } });
    if (!company) throw { statusCode: 404, message: 'Company not found' };

    return prisma.studentProfile.findMany({
      where: {
        ...(company.cgpaCutoff && { cgpa: { gte: company.cgpaCutoff } }),
        ...(!company.backlogAllowed && { backlogs: 0 }),
        ...(company.allowedBranches.length > 0 && {
          branch: { in: company.allowedBranches },
        }),
        isPlaced: false,
      },
      include: { user: { select: { email: true } } },
    });
  }

  async getPrepResources(companyId: string) {
    return prisma.prepResource.findMany({ where: { companyId }, orderBy: { createdAt: 'desc' } });
  }

  async addPrepResource(companyId: string, data: any, userId: string) {
    return prisma.prepResource.create({ data: { ...data, companyId, addedBy: userId } });
  }
}
