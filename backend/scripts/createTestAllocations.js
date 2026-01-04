const { sequelize, Personnel, Project, PersonnelProjectAllocation } = require('../models');
require('dotenv').config();

async function createTestAllocations() {
  try {
    await sequelize.authenticate();
    console.log('✅ Connected to MySQL database');

    // Get all personnel
    const personnel = await Personnel.findAll({ order: [['name', 'ASC']] });
    if (personnel.length === 0) {
      console.log('❌ No personnel found. Please run seed script first: npm run seed');
      process.exit(1);
    }

    // Get all projects
    const projects = await Project.findAll({ order: [['name', 'ASC']] });
    if (projects.length === 0) {
      console.log('❌ No projects found. Please run seed script first: npm run seed');
      process.exit(1);
    }

    console.log(`Found ${personnel.length} personnel and ${projects.length} projects`);

    // Clear existing allocations
    await PersonnelProjectAllocation.destroy({ where: {} });
    console.log('Cleared existing allocations');

    // Calculate dates (next 3 months)
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const threeMonthsLater = new Date(today);
    threeMonthsLater.setMonth(threeMonthsLater.getMonth() + 3);
    
    const formatDate = (date) => date.toISOString().split('T')[0];
    const startDate = formatDate(today);
    const endDate = formatDate(threeMonthsLater);

    console.log(`Creating allocations from ${startDate} to ${endDate}`);

    // Create allocations
    const allocations = [];
    
    // Assign allocations to personnel
    if (personnel.length >= 1 && projects.length >= 1) {
      // Person 1: 80% allocation
      allocations.push({
        personnelId: personnel[0].id,
        projectId: projects[0].id,
        allocationStartDate: startDate,
        allocationEndDate: endDate,
        allocationPercentage: 80
      });
    }

    if (personnel.length >= 2 && projects.length >= 1) {
      // Person 2: 100% allocation
      allocations.push({
        personnelId: personnel[1].id,
        projectId: projects[0].id,
        allocationStartDate: startDate,
        allocationEndDate: endDate,
        allocationPercentage: 100
      });
    }

    if (personnel.length >= 3 && projects.length >= 1) {
      // Person 3: 60% to first project, 40% to second (if exists)
      allocations.push({
        personnelId: personnel[2].id,
        projectId: projects[0].id,
        allocationStartDate: startDate,
        allocationEndDate: endDate,
        allocationPercentage: 60
      });
      if (projects.length >= 2) {
        allocations.push({
          personnelId: personnel[2].id,
          projectId: projects[1].id,
          allocationStartDate: startDate,
          allocationEndDate: endDate,
          allocationPercentage: 40
        });
      }
    }

    if (personnel.length >= 4 && projects.length >= 2) {
      // Person 4: 50% allocation
      allocations.push({
        personnelId: personnel[3].id,
        projectId: projects[1].id,
        allocationStartDate: startDate,
        allocationEndDate: endDate,
        allocationPercentage: 50
      });
    }

    if (personnel.length >= 5 && projects.length >= 1) {
      // Person 5: 30% allocation
      allocations.push({
        personnelId: personnel[4].id,
        projectId: projects[0].id,
        allocationStartDate: startDate,
        allocationEndDate: endDate,
        allocationPercentage: 30
      });
    }

    if (allocations.length > 0) {
      await PersonnelProjectAllocation.bulkCreate(allocations);
      console.log(`✅ Created ${allocations.length} allocations successfully!`);
      
      // Show summary
      console.log('\n📊 Allocation Summary:');
      for (const alloc of allocations) {
        const person = personnel.find(p => p.id === alloc.personnelId);
        const project = projects.find(p => p.id === alloc.projectId);
        console.log(`  - ${person.name}: ${alloc.allocationPercentage}% to "${project.name}"`);
      }
    } else {
      console.log('⚠️  No allocations created. Need at least 1 personnel and 1 project.');
    }

    await sequelize.close();
    process.exit(0);
  } catch (error) {
    console.error('❌ Error creating allocations:', error);
    await sequelize.close();
    process.exit(1);
  }
}

createTestAllocations();

