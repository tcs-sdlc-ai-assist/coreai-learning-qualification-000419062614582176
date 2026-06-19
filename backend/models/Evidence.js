import { DataTypes } from 'sequelize';
import sequelize from '../db/database.js';

const Evidence = sequelize.define('Evidence', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  programId: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  employeeRef: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  source: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  parsedFields: {
    type: DataTypes.TEXT,
    allowNull: true,
    get() {
      const raw = this.getDataValue('parsedFields');
      if (raw === null || raw === undefined) return null;
      try {
        return JSON.parse(raw);
      } catch {
        return raw;
      }
    },
    set(value) {
      this.setDataValue('parsedFields', value === null || value === undefined ? null : JSON.stringify(value));
    },
  },
  uploadBatchId: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  validationStatus: {
    type: DataTypes.ENUM('pending', 'validated', 'exception'),
    defaultValue: 'pending',
  },
  validationConfidence: {
    type: DataTypes.ENUM('High', 'Medium', 'Low'),
    allowNull: true,
  },
}, {
  tableName: 'Evidences',
  timestamps: true,
  indexes: [
    {
      unique: true,
      fields: ['program_id', 'employee_ref', 'upload_batch_id'],
    },
  ],
});

export default Evidence;
