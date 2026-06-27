import { PrismaClient, Role, CompanyType, CompanyStatus, DriveStatus, DSADifficulty } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Create Admin
  const adminHash = await bcrypt.hash('Admin@123', 12);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@campus.edu' },
    update: {},
    create: {
      email: 'admin@campus.edu',
      passwordHash: adminHash,
      role: Role.ADMIN,
      isVerified: true,
    },
  });

  // Create Coordinator
  const coordHash = await bcrypt.hash('Coord@123', 12);
  const coordinator = await prisma.user.upsert({
    where: { email: 'coordinator@campus.edu' },
    update: {},
    create: {
      email: 'coordinator@campus.edu',
      passwordHash: coordHash,
      role: Role.COORDINATOR,
      isVerified: true,
    },
  });

  // Create Sample Students
  const studentData = [
    { email: 'alice@student.edu', name: 'Alice Johnson', roll: 'CS001', branch: 'CSE', cgpa: 8.9, year: 2024 },
    { email: 'bob@student.edu', name: 'Bob Smith', roll: 'CS002', branch: 'CSE', cgpa: 7.5, year: 2024 },
    { email: 'charlie@student.edu', name: 'Charlie Brown', roll: 'EC001', branch: 'ECE', cgpa: 8.2, year: 2024 },
    { email: 'diana@student.edu', name: 'Diana Prince', roll: 'ME001', branch: 'ME', cgpa: 9.1, year: 2024 },
    { email: 'eve@student.edu', name: 'Eve Wilson', roll: 'CS003', branch: 'CSE', cgpa: 7.8, year: 2024 },
  ];

  for (const s of studentData) {
    const hash = await bcrypt.hash('Student@123', 12);
    const user = await prisma.user.upsert({
      where: { email: s.email },
      update: {},
      create: {
        email: s.email,
        passwordHash: hash,
        role: Role.STUDENT,
        isVerified: true,
      },
    });

    await prisma.studentProfile.upsert({
      where: { userId: user.id },
      update: {},
      create: {
        userId: user.id,
        fullName: s.name,
        rollNumber: s.roll,
        branch: s.branch,
        cgpa: s.cgpa,
        batchYear: s.year,
        skills: ['JavaScript', 'Python', 'DSA', 'React'],
        phone: '9876543210',
      },
    });
  }

  // Create Companies
  const companies = [
    {
      name: 'Google',
      sector: 'Technology',
      type: CompanyType.ON_CAMPUS,
      packageMin: 25, packageMax: 50,
      cgpaCutoff: 8.0,
      backlogAllowed: false,
      allowedBranches: ['CSE', 'ECE', 'IT'],
      jobRole: 'Software Development Engineer',
      status: CompanyStatus.UPCOMING,
    },
    {
      name: 'Microsoft',
      sector: 'Technology',
      type: CompanyType.ON_CAMPUS,
      packageMin: 20, packageMax: 40,
      cgpaCutoff: 7.5,
      backlogAllowed: false,
      allowedBranches: ['CSE', 'ECE', 'IT', 'EE'],
      jobRole: 'SDE-I',
      status: CompanyStatus.ONGOING,
    },
    {
      name: 'Amazon',
      sector: 'E-Commerce/Technology',
      type: CompanyType.ON_CAMPUS,
      packageMin: 18, packageMax: 35,
      cgpaCutoff: 7.0,
      backlogAllowed: false,
      allowedBranches: ['CSE', 'ECE', 'IT', 'EE', 'ME'],
      jobRole: 'SDE',
      status: CompanyStatus.COMPLETED,
    },
    {
      name: 'Deloitte',
      sector: 'Consulting',
      type: CompanyType.ON_CAMPUS,
      packageMin: 7, packageMax: 10,
      cgpaCutoff: 6.5,
      backlogAllowed: true,
      allowedBranches: ['CSE', 'ECE', 'IT', 'EE', 'ME', 'CE'],
      jobRole: 'Analyst',
      status: CompanyStatus.UPCOMING,
    },
    {
      name: 'Infosys',
      sector: 'IT Services',
      type: CompanyType.ON_CAMPUS,
      packageMin: 4, packageMax: 8,
      cgpaCutoff: 6.0,
      backlogAllowed: true,
      allowedBranches: ['CSE', 'ECE', 'IT', 'EE', 'ME', 'CE', 'CH'],
      jobRole: 'Systems Engineer',
      status: CompanyStatus.COMPLETED,
    },
  ];

  for (const c of companies) {
    await prisma.company.create({
      data: {
        ...c,
        description: `${c.name} is a leading company in the ${c.sector} sector.`,
        createdBy: coordinator.id,
      },
    });
  }

  // Create DSA Problems
  const dsaProblems = [
    { title: 'Two Sum', platform: 'LeetCode', difficulty: DSADifficulty.EASY, topic: 'Arrays', url: 'https://leetcode.com/problems/two-sum/', companyTags: ['Google', 'Amazon'] },
    { title: 'Reverse Linked List', platform: 'LeetCode', difficulty: DSADifficulty.EASY, topic: 'Linked List', url: 'https://leetcode.com/problems/reverse-linked-list/', companyTags: ['Microsoft', 'Amazon'] },
    { title: 'Binary Search', platform: 'LeetCode', difficulty: DSADifficulty.EASY, topic: 'Binary Search', url: 'https://leetcode.com/problems/binary-search/', companyTags: ['Google'] },
    { title: 'Maximum Subarray', platform: 'LeetCode', difficulty: DSADifficulty.MEDIUM, topic: 'Dynamic Programming', url: 'https://leetcode.com/problems/maximum-subarray/', companyTags: ['Amazon', 'Microsoft'] },
    { title: 'LRU Cache', platform: 'LeetCode', difficulty: DSADifficulty.MEDIUM, topic: 'Design', url: 'https://leetcode.com/problems/lru-cache/', companyTags: ['Google', 'Microsoft'] },
    { title: 'Merge K Sorted Lists', platform: 'LeetCode', difficulty: DSADifficulty.HARD, topic: 'Heap', url: 'https://leetcode.com/problems/merge-k-sorted-lists/', companyTags: ['Google', 'Amazon'] },
    { title: 'Trapping Rain Water', platform: 'LeetCode', difficulty: DSADifficulty.HARD, topic: 'Two Pointers', url: 'https://leetcode.com/problems/trapping-rain-water/', companyTags: ['Amazon', 'Google'] },
    { title: 'Number of Islands', platform: 'LeetCode', difficulty: DSADifficulty.MEDIUM, topic: 'Graph', url: 'https://leetcode.com/problems/number-of-islands/', companyTags: ['Microsoft', 'Amazon', 'Google'] },
  ];

  for (const p of dsaProblems) {
    await prisma.dSAProblem.create({ data: p });
  }

  console.log('✅ Seeding complete!');
  console.log('\n📋 Test Credentials:');
  console.log('  Admin:       admin@campus.edu     / Admin@123');
  console.log('  Coordinator: coordinator@campus.edu / Coord@123');
  console.log('  Student:     alice@student.edu    / Student@123');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
