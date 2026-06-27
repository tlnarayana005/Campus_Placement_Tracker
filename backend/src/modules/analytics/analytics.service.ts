import { prisma } from '../../config/database';

export class AnalyticsService {
  async getOverview() {
    const [totalStudents, placedStudents, totalCompanies, totalDrives, totalApplications] = await Promise.all([
      prisma.studentProfile.count(),
      prisma.studentProfile.count({ where: { isPlaced: true } }),
      prisma.company.count(),
      prisma.placementDrive.count(),
      prisma.application.count(),
    ]);

    const avgPackage = await prisma.studentProfile.aggregate({
      where: { isPlaced: true, finalPackage: { not: null } },
      _avg: { finalPackage: true },
      _max: { finalPackage: true },
      _min: { finalPackage: true },
    });

    return {
      totalStudents,
      placedStudents,
      unplacedStudents: totalStudents - placedStudents,
      placementRate: totalStudents > 0 ? ((placedStudents / totalStudents) * 100).toFixed(2) : 0,
      totalCompanies,
      totalDrives,
      totalApplications,
      avgPackage: avgPackage._avg.finalPackage || 0,
      maxPackage: avgPackage._max.finalPackage || 0,
      minPackage: avgPackage._min.finalPackage || 0,
    };
  }

  async getBranchWise() {
    const branches = await prisma.studentProfile.groupBy({
      by: ['branch'],
      _count: { id: true },
    });

    const branchStats = await Promise.all(
      branches.map(async (b) => {
        const placed = await prisma.studentProfile.count({
          where: { branch: b.branch, isPlaced: true },
        });
        return {
          branch: b.branch,
          total: b._count.id,
          placed,
          placementRate: b._count.id > 0 ? ((placed / b._count.id) * 100).toFixed(1) : 0,
        };
      })
    );

    return branchStats;
  }

  async getCompanyWise() {
    const companies = await prisma.company.findMany({
      include: {
        drives: {
          include: {
            applications: {
              where: { status: 'SELECTED' },
              select: { offerPackage: true },
            },
          },
        },
      },
    });

    return companies.map((c) => {
      const allSelected = c.drives.flatMap((d) => d.applications);
      const totalOffers = allSelected.length;
      const avgPkg = totalOffers > 0
        ? allSelected.reduce((sum, a) => sum + (Number(a.offerPackage) || 0), 0) / totalOffers
        : 0;

      return {
        company: c.name,
        sector: c.sector,
        totalOffers,
        avgPackage: avgPkg.toFixed(2),
        status: c.status,
      };
    }).filter((c) => c.totalOffers > 0);
  }

  async getPackageDistribution() {
    const placed = await prisma.studentProfile.findMany({
      where: { isPlaced: true, finalPackage: { not: null } },
      select: { finalPackage: true, branch: true },
    });

    const buckets: Record<string, number> = {
      '0-5 LPA': 0, '5-10 LPA': 0, '10-20 LPA': 0, '20-30 LPA': 0, '30+ LPA': 0,
    };

    placed.forEach((s) => {
      const pkg = Number(s.finalPackage);
      if (pkg < 5) buckets['0-5 LPA']++;
      else if (pkg < 10) buckets['5-10 LPA']++;
      else if (pkg < 20) buckets['10-20 LPA']++;
      else if (pkg < 30) buckets['20-30 LPA']++;
      else buckets['30+ LPA']++;
    });

    return Object.entries(buckets).map(([range, count]) => ({ range, count }));
  }

  async getApplicationStatusBreakdown() {
    const statuses = await prisma.application.groupBy({
      by: ['status'],
      _count: { id: true },
    });
    return statuses.map((s) => ({ status: s.status, count: s._count.id }));
  }
}
