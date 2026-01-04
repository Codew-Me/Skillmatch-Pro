const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const PersonnelSkill = sequelize.define('PersonnelSkill', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    personnelId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'personnel',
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
    proficiencyLevel: {
      type: DataTypes.ENUM('Beginner', 'Intermediate', 'Advanced', 'Expert'),
      allowNull: false,
      validate: {
        notEmpty: true
      }
    }
  }, {
    tableName: 'personnel_skills',
    timestamps: true,
    indexes: [
      {
        unique: true,
        fields: ['personnelId', 'skillId']
      }
    ]
  });

  return PersonnelSkill;
};

