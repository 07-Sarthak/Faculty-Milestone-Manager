const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const prisma = new PrismaClient();

async function main() {
  const adminPassword = await bcrypt.hash('admin123', 10);
  const facultyPassword = await bcrypt.hash('sarthak123', 10);

  console.log('Seeding database...');

  // 1. Create Academic Years
  const year2425 = await prisma.academicYear.upsert({
    where: { label: '2024-25' },
    update: {},
    create: {
      label: '2024-25',
      isActive: false // Closed/Previous year
    }
  });

  const year2526 = await prisma.academicYear.upsert({
    where: { label: '2025-26' },
    update: {},
    create: {
      label: '2025-26',
      isActive: true // Current Active year
    }
  });

  // 2. Upsert Admin
  const admin = await prisma.user.upsert({
    where: { email: 'admin@somaiya.edu' },
    update: {},
    create: {
      email: 'admin@somaiya.edu',
      password: adminPassword,
      role: 'ADMIN',
      isActive: true
    }
  });

  // 3. Upsert Faculty 1
  const faculty1 = await prisma.user.upsert({
    where: { email: 'sarthak.h@somaiya.edu' },
    update: {},
    create: {
      email: 'sarthak.h@somaiya.edu',
      password: facultyPassword,
      role: 'FACULTY',
      isActive: true
    }
  });

  // 4. Create profile for Faculty 1 if not exists
  await prisma.profile.upsert({
    where: { userId: faculty1.id },
    update: {},
    create: {
      userId: faculty1.id,
      name: 'Sarthak Hanamghar',
      department: 'EXTC',
      designation: 'Associate Professor',
      phone: '9876543210',
      qualification: 'Ph.D. in Wireless Communications',
      promotionDetails: 'Promoted to Associate Professor in June 2024'
    }
  });

  // 5. Upsert Faculty 2
  const faculty2 = await prisma.user.upsert({
    where: { email: 'faculty2@somaiya.edu' },
    update: {},
    create: {
      email: 'faculty2@somaiya.edu',
      password: facultyPassword,
      role: 'FACULTY',
      isActive: true
    }
  });

  // 6. Create profile for Faculty 2
  await prisma.profile.upsert({
    where: { userId: faculty2.id },
    update: {},
    create: {
      userId: faculty2.id,
      name: 'Prof. Anjali Patil',
      department: 'CMPN',
      designation: 'Assistant Professor',
      phone: '9812345678',
      qualification: 'M.E. in Computer Engineering',
      promotionDetails: 'Joined as Assistant Professor in July 2022'
    }
  });

  // 7. Add some sample teaching records for Faculty 1 in active year
  const countTeaching = await prisma.teachingRecord.count({ where: { userId: faculty1.id } });
  if (countTeaching === 0) {
    await prisma.teachingRecord.createMany({
      data: [
        {
          userId: faculty1.id,
          academicYearId: year2526.id,
          subjectName: 'Electromagnetic Wave Theory',
          class: 'SY EXTC',
          semester: 'IV',
          targetLectures: 40,
          lecturesConducted: 38
        },
        {
          userId: faculty1.id,
          academicYearId: year2526.id,
          subjectName: 'Mobile Communication Systems',
          class: 'TY EXTC',
          semester: 'VI',
          targetLectures: 44,
          lecturesConducted: 42
        }
      ]
    });
  }

  // 8. Add sample publications for Faculty 1 in active year
  const countPublications = await prisma.publication.count({ where: { userId: faculty1.id } });
  if (countPublications === 0) {
    await prisma.publication.create({
      data: {
        userId: faculty1.id,
        academicYearId: year2526.id,
        title: 'Performance Analysis of MIMO Systems over Rayleigh Fading Channels',
        type: 'Journal',
        publisher: 'IEEE Access',
        journal: 'IEEE Access Vol 12',
        date: new Date('2025-08-15'),
        description: 'Published paper analyzing MIMO spatial multiplexing and diversity gains.'
      }
    });
  }

  console.log('Database seeded successfully!');
  console.log('Academic Years: 2024-25 (Closed), 2025-26 (Active/Open)');
  console.log('Users created:');
  console.log(' - Admin: admin@somaiya.edu / admin123');
  console.log(' - Faculty: sarthak.h@somaiya.edu / sarthak123');
  console.log(' - Faculty2: faculty2@somaiya.edu / sarthak123');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
