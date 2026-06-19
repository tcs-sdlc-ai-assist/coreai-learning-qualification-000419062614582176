import { DataTypes } from 'sequelize';
import sequelize from '../db/database.js';

const ExceptionRecord = sequelize.define('ExceptionRecord', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  evidenceId: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  confidence: {
    type: DataTypes.ENUM('High', 'Medium', 'Low'),
    allowNull: false,
  },
  state: {
    type: DataTypes.ENUM('pending', 'approved', 'overridden', 'rejected'),
    defaultValue: 'pending',
  },
  slaDueAt: {
    type: DataTypes.DATE,
    allowNull: true,
  },
  justificationText: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  reviewerId: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },
}, {
  tableName: 'ExceptionRecords',
  timestamps: true,
});

export default ExceptionRecord;
