import bcrypt from 'bcryptjs';
import { User, Program, Policy } from '../models/index.js';

export async function seedDatabase() {
  try {
    const userCount = await User.count();

    if (userCount > 0) {
      console.log('Database already seeded — skipping.');
      return;
    }

    const passwordHash = await bcrypt.hash('password', 10);

    await User.bulkCreate([
      { email: 'admin@core.ai', passwordHash, role: 'Manager' },
      { email: 'qual@core.ai', passwordHash, role: 'Qualifications' },
      { email: 'shared@core.ai', passwordHash, role: 'SharedServices' },
      { email: 'sponsor@core.ai', passwordHash, role: 'Sponsor' },
    ]);

    const [complianceProgram, safetyProgram] = await Promise.all([
      Program.create({
        name: 'Annual Compliance Training',
        targetAudience: 'All employees',
        dueDateLogic: 'Annually on hire date',
        status: 'active',
      }),
      Program.create({
        name: 'Safety Certification',
        targetAudience: 'Field staff',
        dueDateLogic: 'Every 2 years',
        status: 'active',
      }),
    ]);

    await Policy.bulkCreate([
      {
        programId: complianceProgram.id,
        minimumScore: 80,
        retakeLogic: 'Retry after 30 days',
        exemptions: ['Medical leave'],
        currentVersion: 1,
      },
      {
        programId: safetyProgram.id,
        minimumScore: 80,
        retakeLogic: 'Retry after 30 days',
        exemptions: ['Medical leave'],
        currentVersion: 1,
      },
    ]);

    console.log('Database seeded successfully.');
  } catch (error) {
    console.error('Error seeding database:', error.message);
    throw error;
  }
}
