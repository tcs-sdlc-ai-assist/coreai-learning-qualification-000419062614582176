import { DataTypes } from 'sequelize';
import sequelize from '../db/database.js';

const Program = sequelize.define('Program', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  name: {
    type: DataTypes.STRING(100),
    unique: true,
    allowNull: false,
  },
  targetAudience: {
    type: DataTypes.STRING(100),
    allowNull: false,
  },
  dueDateLogic: {
    type: DataTypes.STRING(100),
    allowNull: false,
  },
  status: {
    type: DataTypes.ENUM('active', 'inactive', 'archived'),
    allowNull: false,
    defaultValue: 'active',
  },
}, {
  tableName: 'Programs',
  timestamps: true,
});

export default Program;
