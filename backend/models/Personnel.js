const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Personnel = sequelize.define('Personnel', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    name: {
      type: DataTypes.STRING(255),
      allowNull: false,
      validate: {
        notEmpty: true
      }
    },
    email: {
      type: DataTypes.STRING(255),
      allowNull: false,
      unique: true,
      validate: {
        isEmail: true,
        notEmpty: true
      }
    },
    role: {
      type: DataTypes.STRING(255),
      allowNull: false,
      validate: {
        notEmpty: true
      }
    },
    experienceLevel: {
      type: DataTypes.ENUM('Junior', 'Mid-Level', 'Senior'),
      allowNull: false,
      validate: {
        notEmpty: true
      }
    }
  }, {
    tableName: 'personnel',
    timestamps: true
  });

  return Personnel;
};
