import { DataTypes } from 'sequelize';
import sequelize from '../db/database.js';

const User = sequelize.define('User', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  email: {
    type: DataTypes.STRING,
    unique: true,
    allowNull: false,
  },
  passwordHash: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  role: {
    type: DataTypes.ENUM('Manager', 'Qualifications', 'SharedServices', 'Sponsor'),
    allowNull: false,
  },
}, {
  tableName: 'Users',
  timestamps: true,
});

export default User;
