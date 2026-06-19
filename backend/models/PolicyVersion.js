import { DataTypes } from 'sequelize';
import sequelize from '../db/database.js';

const PolicyVersion = sequelize.define('PolicyVersion', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  policyId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'Policies',
      key: 'id',
    },
  },
  versionNo: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  snapshot: {
    type: DataTypes.TEXT,
    allowNull: false,
  },
  createdAt: {
    type: DataTypes.DATE,
    allowNull: false,
  },
}, {
  tableName: 'PolicyVersions',
  timestamps: false,
  indexes: [
    {
      unique: true,
      fields: ['policy_id', 'version_no'],
    },
  ],
});

export default PolicyVersion;
