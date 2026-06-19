import { DataTypes } from 'sequelize';
import sequelize from '../db/database.js';

const Policy = sequelize.define('Policy', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  programId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'Programs',
      key: 'id',
    },
  },
  minimumScore: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: {
      min: 0,
      max: 100,
    },
  },
  retakeLogic: {
    type: DataTypes.STRING(50),
    allowNull: true,
  },
  exemptions: {
    type: DataTypes.TEXT,
    allowNull: true,
    get() {
      const raw = this.getDataValue('exemptions');
      if (raw === null || raw === undefined) return null;
      try {
        return JSON.parse(raw);
      } catch {
        return raw;
      }
    },
    set(value) {
      this.setDataValue('exemptions', value === null || value === undefined ? null : JSON.stringify(value));
    },
  },
  currentVersion: {
    type: DataTypes.INTEGER,
    defaultValue: 1,
  },
}, {
  tableName: 'Policies',
  timestamps: true,
});

export default Policy;
