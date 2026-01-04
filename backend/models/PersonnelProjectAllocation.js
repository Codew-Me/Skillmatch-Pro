const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const PersonnelProjectAllocation = sequelize.define('PersonnelProjectAllocation', {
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
    projectId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'projects',
        key: 'id'
      },
      onDelete: 'CASCADE'
    },
    allocationStartDate: {
      type: DataTypes.DATEONLY,
      allowNull: false,
      validate: {
        isDate: true,
        notEmpty: true
      }
    },
    allocationEndDate: {
      type: DataTypes.DATEONLY,
      allowNull: false,
      validate: {
        isDate: true,
        notEmpty: true,
        isAfterStartDate(value) {
          if (value < this.allocationStartDate) {
            throw new Error('Allocation end date must be after start date');
          }
        }
      }
    },
    allocationPercentage: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: {
        min: 0,
        max: 100,
        isInt: true
      }
    }
  }, {
    tableName: 'personnel_project_allocations',
    timestamps: true,
    indexes: [
      {
        name: 'idx_personnel',
        fields: ['personnelId']
      },
      {
        name: 'idx_project',
        fields: ['projectId']
      },
      {
        name: 'idx_dates',
        fields: ['allocationStartDate', 'allocationEndDate']
      }
    ]
  });

  return PersonnelProjectAllocation;
};

