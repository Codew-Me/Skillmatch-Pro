const { sequelize } = require('../config/database');
const Skill = require('./Skill')(sequelize);
const Personnel = require('./Personnel')(sequelize);
const Project = require('./Project')(sequelize);
const PersonnelSkill = require('./PersonnelSkill')(sequelize);
const ProjectRequiredSkill = require('./ProjectRequiredSkill')(sequelize);
const PersonnelProjectAllocation = require('./PersonnelProjectAllocation')(sequelize);

// Define associations
Personnel.belongsToMany(Skill, {
  through: PersonnelSkill,
  foreignKey: 'personnelId',
  otherKey: 'skillId',
  as: 'skills'
});

Skill.belongsToMany(Personnel, {
  through: PersonnelSkill,
  foreignKey: 'skillId',
  otherKey: 'personnelId',
  as: 'personnel'
});

Project.belongsToMany(Skill, {
  through: ProjectRequiredSkill,
  foreignKey: 'projectId',
  otherKey: 'skillId',
  as: 'requiredSkills'
});

Skill.belongsToMany(Project, {
  through: ProjectRequiredSkill,
  foreignKey: 'skillId',
  otherKey: 'projectId',
  as: 'projects'
});

Personnel.hasMany(PersonnelSkill, { foreignKey: 'personnelId', as: 'skillAssignments' });
PersonnelSkill.belongsTo(Personnel, { foreignKey: 'personnelId' });
PersonnelSkill.belongsTo(Skill, { foreignKey: 'skillId' });

Project.hasMany(ProjectRequiredSkill, { foreignKey: 'projectId', as: 'requiredSkillAssignments' });
ProjectRequiredSkill.belongsTo(Project, { foreignKey: 'projectId' });
ProjectRequiredSkill.belongsTo(Skill, { foreignKey: 'skillId' });

// PersonnelProjectAllocation associations
Personnel.hasMany(PersonnelProjectAllocation, { foreignKey: 'personnelId', as: 'projectAllocations' });
Project.hasMany(PersonnelProjectAllocation, { foreignKey: 'projectId', as: 'personnelAllocations' });
PersonnelProjectAllocation.belongsTo(Personnel, { foreignKey: 'personnelId' });
PersonnelProjectAllocation.belongsTo(Project, { foreignKey: 'projectId' });

module.exports = {
  sequelize,
  Skill,
  Personnel,
  Project,
  PersonnelSkill,
  ProjectRequiredSkill,
  PersonnelProjectAllocation
};

