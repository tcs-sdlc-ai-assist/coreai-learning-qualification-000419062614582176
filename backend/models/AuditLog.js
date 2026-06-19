import { DataTypes } from 'sequelize';
import sequelize from '../db/database.js';

const AuditLog = sequelize.define('AuditLog', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  userId: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },
  action: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  entity: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  entityId: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },
  timestampUtc: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  },
}, {
  tableName: 'AuditLogs',
  timestamps: false,
  indexes: [
    {
      fields: ['entity', 'entity_id'],
    },
    {
      fields: ['timestamp_utc'],
    },
  ],
});

export default AuditLog;
