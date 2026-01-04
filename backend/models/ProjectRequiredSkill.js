const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const ProjectRequiredSkill = sequelize.define('ProjectRequiredSkill', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    projectId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'projects',
        key: 'id'
      },
      onDelete: 'CASCADE'
    },
    skillId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'skills',
        key: 'id'
      },
      onDelete: 'CASCADE'
    },
    minProficiencyLevel: {
      type: DataTypes.ENUM('Beginner', 'Intermediate', 'Advanced', 'Expert'),
      allowNull: false,
      validate: {
        notEmpty: true
      }
    }
  }, {
    tableName: 'project_required_skills',
    timestamps: true,
    indexes: [
      {
        unique: true,
        fields: ['projectId', 'skillId']
      }
    ]
  });

  return ProjectRequiredSkill;
};

