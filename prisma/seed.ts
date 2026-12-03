const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding EVM KDD floor-by-floor project voting database...');

  const adminPasswordHash = await bcrypt.hash('Kavya25EVM', 10);

  await prisma.admin.upsert({
    where: { username: 'admin' },
    update: { passwordHash: adminPasswordHash },
    create: {
      username: 'admin',
      passwordHash: adminPasswordHash,
    },
  });
  console.log('Admin account ready (username: admin)');

  const existingElection = await prisma.election.findFirst();
  if (existingElection) {
    console.log('Election already exists, skipping sample floor/project creation.');
    return;
  }

  const election = await prisma.election.create({
    data: {
      title: 'KDD Project Showcase',
      description: 'Vote for your favourite student project on each floor.',
      date: new Date().toISOString().split('T')[0],
      status: 'OPEN',
    },
  });

  const groundFloor = await prisma.floor.create({
    data: {
      name: 'Ground Floor',
      description: 'Robotics & Hardware Exhibits',
      order: 0,
      electionId: election.id,
    },
  });

  const firstFloor = await prisma.floor.create({
    data: {
      name: '1st Floor',
      description: 'Software, AI & Web Applications',
      order: 1,
      electionId: election.id,
    },
  });

  const secondFloor = await prisma.floor.create({
    data: {
      name: '2nd Floor',
      description: 'Science, Sustainability & Design',
      order: 2,
      electionId: election.id,
    },
  });

  await prisma.project.createMany({
    data: [
      {
        title: 'Autonomous Line Rover',
        teamName: 'Grade 11 Robotics',
        booth: 'Booth G-01',
        description: 'Sensor-guided obstacle-avoiding rover built with Arduino.',
        symbol: 'cpu',
        floorId: groundFloor.id,
        electionId: election.id,
      },
      {
        title: 'Smart Irrigation System',
        teamName: 'Eco Makers',
        booth: 'Booth G-02',
        description: 'Soil moisture automated watering rig for school gardens.',
        symbol: 'leaf',
        floorId: groundFloor.id,
        electionId: election.id,
      },
      {
        title: 'AI Study Companion',
        teamName: 'Code Crafters',
        booth: 'Booth 1-01',
        description: 'Interactive quiz and flashcard web app for exam prep.',
        symbol: 'laptop',
        floorId: firstFloor.id,
        electionId: election.id,
      },
      {
        title: 'Campus Wayfinder App',
        teamName: 'Team Horizon',
        booth: 'Booth 1-02',
        description: 'Indoor floor map and schedule guide for school events.',
        symbol: 'rocket',
        floorId: firstFloor.id,
        electionId: election.id,
      },
      {
        title: 'Solar Water Purifier',
        teamName: 'Grade 10 Innovators',
        booth: 'Booth 2-01',
        description: 'Low-cost UV and solar thermal water filtration prototype.',
        symbol: 'fish',
        floorId: secondFloor.id,
        electionId: election.id,
      },
      {
        title: 'Recycled Acoustic Panels',
        teamName: 'Design Studio',
        booth: 'Booth 2-02',
        description: 'Sound-dampening classroom tiles made from waste paper.',
        symbol: 'music',
        floorId: secondFloor.id,
        electionId: election.id,
      },
    ],
  });

  await prisma.auditLog.create({
    data: {
      eventType: 'SYSTEM_INIT',
      description: 'Initialized EVM KDD database with sample floors and projects.',
      ipAddress: '127.0.0.1',
    },
  });

  console.log('Seed completed successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
