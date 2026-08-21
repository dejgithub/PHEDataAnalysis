/* Prisma seed: creates the default admin user.
 * Password: Admin@123  (change immediately in production)
 */
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  const email = 'admin@phe-ec.org';
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    console.log(`Admin ${email} already exists - skipping.`);
    return;
  }
  await prisma.user.create({
    data: {
      name: 'System Administrator',
      email,
      passwordHash: await bcrypt.hash('Admin@123', 10),
      role: 'ADMIN',
    },
  });
  await prisma.user.create({
    data: {
      name: 'Data Manager',
      email: 'manager@phe-ec.org',
      passwordHash: await bcrypt.hash('Manager@123', 10),
      role: 'DATA_MANAGER',
    },
  });
  await prisma.user.create({
    data: {
      name: 'Viewer',
      email: 'viewer@phe-ec.org',
      passwordHash: await bcrypt.hash('Viewer@123', 10),
      role: 'VIEWER',
    },
  });
  console.log('Seeded users: admin@phe-ec.org / manager@phe-ec.org / viewer@phe-ec.org');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
