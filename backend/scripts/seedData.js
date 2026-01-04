const { sequelize, Skill, Personnel, Project, PersonnelSkill, ProjectRequiredSkill, PersonnelProjectAllocation } = require('../models');
require('dotenv').config();

async function seedData() {
  try {
    // Test connection
    await sequelize.authenticate();
    console.log('Connected to MySQL database');

    // Sync database (creates tables if they don't exist)
    await sequelize.sync({ alter: false });
    console.log('Database tables synchronized');

    // Clear existing data
    await PersonnelProjectAllocation.destroy({ where: {} });
    await ProjectRequiredSkill.destroy({ where: {} });
    await PersonnelSkill.destroy({ where: {} });
    await Project.destroy({ where: {} });
    await Personnel.destroy({ where: {} });
    await Skill.destroy({ where: {} });

    console.log('Cleared existing data');

    // Create skills
    const skills = await Skill.bulkCreate([
      { name: 'React', category: 'Framework', description: 'JavaScript library for building user interfaces' },
      { name: 'Node.js', category: 'Framework', description: 'JavaScript runtime built on Chrome\'s V8 engine' },
      { name: 'Python', category: 'Programming Language', description: 'High-level programming language' },
      { name: 'JavaScript', category: 'Programming Language', description: 'Programming language for web development' },
      { name: 'MongoDB', category: 'Database', description: 'NoSQL database' },
      { name: 'AWS', category: 'Cloud Platform', description: 'Amazon Web Services cloud platform' },
      { name: 'Docker', category: 'Tool', description: 'Containerization platform' },
      { name: 'Git', category: 'Tool', description: 'Version control system' },
      { name: 'Communication', category: 'Soft Skill', description: 'Effective communication skills' },
      { name: 'Team Leadership', category: 'Soft Skill', description: 'Ability to lead and manage teams' }
    ]);

    console.log('Created skills');

    // Create personnel
    const personnel = await Personnel.bulkCreate([
      {
        name: 'Kasun Perera',
        email: 'kasun.perera@email.com',
        role: 'Full Stack Developer',
        experienceLevel: 'Senior'
      },
      {
        name: 'Nimal Fernando',
        email: 'nimal.fernando@email.com',
        role: 'Frontend Developer',
        experienceLevel: 'Mid-Level'
      },
      {
        name: 'Chaminda Silva',
        email: 'chaminda.silva@email.com',
        role: 'Backend Developer',
        experienceLevel: 'Senior'
      },
      {
        name: 'Ruwan Jayasinghe',
        email: 'ruwan.jayasinghe@email.com',
        role: 'DevOps Engineer',
        experienceLevel: 'Mid-Level'
      },
      {
        name: 'Saman Wickramasinghe',
        email: 'saman.wick@email.com',
        role: 'Junior Developer',
        experienceLevel: 'Junior'
      }
    ]);

    console.log('Created personnel');

    // Assign skills to personnel
    await PersonnelSkill.bulkCreate([
      { personnelId: personnel[0].id, skillId: skills[0].id, proficiencyLevel: 'Expert' },
      { personnelId: personnel[0].id, skillId: skills[1].id, proficiencyLevel: 'Advanced' },
      { personnelId: personnel[0].id, skillId: skills[3].id, proficiencyLevel: 'Expert' },
      { personnelId: personnel[0].id, skillId: skills[4].id, proficiencyLevel: 'Advanced' },
      { personnelId: personnel[1].id, skillId: skills[0].id, proficiencyLevel: 'Advanced' },
      { personnelId: personnel[1].id, skillId: skills[3].id, proficiencyLevel: 'Advanced' },
      { personnelId: personnel[1].id, skillId: skills[7].id, proficiencyLevel: 'Intermediate' },
      { personnelId: personnel[2].id, skillId: skills[1].id, proficiencyLevel: 'Expert' },
      { personnelId: personnel[2].id, skillId: skills[2].id, proficiencyLevel: 'Expert' },
      { personnelId: personnel[2].id, skillId: skills[4].id, proficiencyLevel: 'Advanced' },
      { personnelId: personnel[2].id, skillId: skills[5].id, proficiencyLevel: 'Intermediate' },
      { personnelId: personnel[3].id, skillId: skills[5].id, proficiencyLevel: 'Advanced' },
      { personnelId: personnel[3].id, skillId: skills[6].id, proficiencyLevel: 'Advanced' },
      { personnelId: personnel[3].id, skillId: skills[7].id, proficiencyLevel: 'Expert' },
      { personnelId: personnel[4].id, skillId: skills[0].id, proficiencyLevel: 'Beginner' },
      { personnelId: personnel[4].id, skillId: skills[3].id, proficiencyLevel: 'Intermediate' }
    ]);

    console.log('Assigned skills to personnel');

    // Create projects with current dates
    const today = new Date();
    const formatDate = (date) => date.toISOString().split('T')[0];
    const sixMonthsLater = new Date(today);
    sixMonthsLater.setMonth(sixMonthsLater.getMonth() + 6);
    const nineMonthsLater = new Date(today);
    nineMonthsLater.setMonth(nineMonthsLater.getMonth() + 9);

    const projects = await Project.bulkCreate([
      {
        name: 'E-commerce Platform',
        description: 'Build a modern e-commerce platform with React frontend and Node.js backend',
        startDate: formatDate(today),
        endDate: formatDate(sixMonthsLater),
        status: 'Active'
      },
      {
        name: 'Cloud Migration Project',
        description: 'Migrate existing infrastructure to AWS',
        startDate: formatDate(today),
        endDate: formatDate(sixMonthsLater),
        status: 'Planning'
      },
      {
        name: 'Data Analytics Dashboard',
        description: 'Python-based analytics dashboard with MongoDB',
        startDate: formatDate(today),
        endDate: formatDate(nineMonthsLater),
        status: 'Planning'
      }
    ]);

    console.log('Created projects');

    // Add required skills to projects
    await ProjectRequiredSkill.bulkCreate([
      { projectId: projects[0].id, skillId: skills[0].id, minProficiencyLevel: 'Advanced' },
      { projectId: projects[0].id, skillId: skills[1].id, minProficiencyLevel: 'Intermediate' },
      { projectId: projects[0].id, skillId: skills[3].id, minProficiencyLevel: 'Advanced' },
      { projectId: projects[1].id, skillId: skills[5].id, minProficiencyLevel: 'Advanced' },
      { projectId: projects[1].id, skillId: skills[6].id, minProficiencyLevel: 'Intermediate' },
      { projectId: projects[2].id, skillId: skills[2].id, minProficiencyLevel: 'Advanced' },
      { projectId: projects[2].id, skillId: skills[4].id, minProficiencyLevel: 'Intermediate' }
    ]);

    console.log('Added required skills to projects');

    // Create sample allocations (for next 3 months)
    const threeMonthsLater = new Date();
    threeMonthsLater.setMonth(threeMonthsLater.getMonth() + 3);
    
    const startDate = formatDate(today);
    const endDate = formatDate(threeMonthsLater);

    await PersonnelProjectAllocation.bulkCreate([
      // John Doe - 80% allocation to E-commerce Platform
      {
        personnelId: personnel[0].id,
        projectId: projects[0].id,
        allocationStartDate: startDate,
        allocationEndDate: endDate,
        allocationPercentage: 80
      },
      // Jane Smith - 100% allocation to E-commerce Platform
      {
        personnelId: personnel[1].id,
        projectId: projects[0].id,
        allocationStartDate: startDate,
        allocationEndDate: endDate,
        allocationPercentage: 100
      },
      // Bob Johnson - 60% allocation to E-commerce Platform, 40% to Data Analytics
      {
        personnelId: personnel[2].id,
        projectId: projects[0].id,
        allocationStartDate: startDate,
        allocationEndDate: endDate,
        allocationPercentage: 60
      },
      {
        personnelId: personnel[2].id,
        projectId: projects[2].id,
        allocationStartDate: startDate,
        allocationEndDate: endDate,
        allocationPercentage: 40
      },
      // Alice Williams - 50% allocation to Cloud Migration
      {
        personnelId: personnel[3].id,
        projectId: projects[1].id,
        allocationStartDate: startDate,
        allocationEndDate: endDate,
        allocationPercentage: 50
      },
      // Charlie Brown - 30% allocation to E-commerce Platform
      {
        personnelId: personnel[4].id,
        projectId: projects[0].id,
        allocationStartDate: startDate,
        allocationEndDate: endDate,
        allocationPercentage: 30
      }
    ]);

    console.log('Created sample allocations');
    console.log('✅ Seed data created successfully!');

    await sequelize.close();
    process.exit(0);
  } catch (error) {
    console.error('Error seeding data:', error);
    await sequelize.close();
    process.exit(1);
  }
}

seedData();
