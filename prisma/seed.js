const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  const adminPassword = await bcrypt.hash('Admin@123', 12);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@imigisha.rw' },
    update: {},
    create: {
      fullName: 'Platform Admin',
      email: 'admin@imigisha.rw',
      passwordHash: adminPassword,
      role: 'ADMIN',
      isVerified: true,
    },
  });

  console.log('✓ Admin created:', admin.email);

  // Create sample artist
  const artistPassword = await bcrypt.hash('Artist@123', 12);
  const artist = await prisma.user.upsert({
    where: { email: 'amina@example.com' },
    update: {},
    create: {
      fullName: 'Amina Nkusi',
      email: 'amina@example.com',
      passwordHash: artistPassword,
      role: 'ARTIST',
      isVerified: true,
      bio: 'Contemporary textile artist from Kigali, Rwanda. My work explores the intersection of traditional Rwandan patterns and modern design.',
      artistProfile: {
        create: {
          country: 'Rwanda',
          artStyle: 'Contemporary Textile Art',
          isFeatured: true,
        },
      },
    },
  });

  console.log('✓ Sample artist created:', artist.email);

  // Create sample investor
  const investorPassword = await bcrypt.hash('Invest@123', 12);
  const investor = await prisma.user.upsert({
    where: { email: 'alex@example.com' },
    update: {},
    create: {
      fullName: 'Alex Mitchell',
      email: 'alex@example.com',
      passwordHash: investorPassword,
      role: 'INVESTOR',
      isVerified: true,
      bio: 'Art collector based in Amsterdam, passionate about African contemporary art.',
    },
  });

  console.log('✓ Sample investor created:', investor.email);
  console.log('\n✅ Seeding complete!');
  console.log('\nTest accounts:');
  console.log('  Admin:    admin@imigisha.rw / Admin@123');
  console.log('  Artist:   amina@example.com / Artist@123');
  console.log('  Investor: alex@example.com / Invest@123');
}

main()
  .catch((e) => {
    console.error('Seed error:', e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
