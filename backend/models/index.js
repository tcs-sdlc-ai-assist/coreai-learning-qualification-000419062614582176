import sequelize from '../db/database.js';
import User from './User.js';
import Program from './Program.js';
import Policy from './Policy.js';
import PolicyVersion from './PolicyVersion.js';
import Evidence from './Evidence.js';
import ExceptionRecord from './ExceptionRecord.js';
import Alert from './Alert.js';
import AuditLog from './AuditLog.js';

// Program <-> Policy
Program.hasMany(Policy, { foreignKey: 'programId', onDelete: 'CASCADE' });
Policy.belongsTo(Program, { foreignKey: 'programId' });

// Policy <-> PolicyVersion
Policy.hasMany(PolicyVersion, { foreignKey: 'policyId', onDelete: 'CASCADE' });
PolicyVersion.belongsTo(Policy, { foreignKey: 'policyId' });

// Program <-> Evidence
Program.hasMany(Evidence, { foreignKey: 'programId' });
Evidence.belongsTo(Program, { foreignKey: 'programId' });

// Evidence <-> ExceptionRecord
Evidence.hasOne(ExceptionRecord, { foreignKey: 'evidenceId', onDelete: 'CASCADE' });
ExceptionRecord.belongsTo(Evidence, { foreignKey: 'evidenceId' });

// User <-> Alert
User.hasMany(Alert, { foreignKey: 'userId', onDelete: 'CASCADE' });
Alert.belongsTo(User, { foreignKey: 'userId' });

export {
  sequelize,
  User,
  Program,
  Policy,
  PolicyVersion,
  Evidence,
  ExceptionRecord,
  Alert,
  AuditLog,
};
