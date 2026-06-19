import { Sequelize } from 'sequelize';
import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const databaseUrl = process.env.DATABASE_URL || 'sqlite:./db/database.sqlite';

let sequelize;

if (databaseUrl.startsWith('sqlite:')) {
  const storagePath = databaseUrl.replace(/^sqlite:/, '');

  const resolvedPath = path.isAbsolute(storagePath)
    ? storagePath
    : path.resolve(__dirname, '..', storagePath);

  sequelize = new Sequelize({
    dialect: 'sqlite',
    storage: resolvedPath,
    logging: process.env.NODE_ENV === 'development' ? console.log : false,
    define: {
      timestamps: true,
      underscored: true,
    },
  });
} else {
  sequelize = new Sequelize(databaseUrl, {
    dialect: 'postgres',
    logging: process.env.NODE_ENV === 'development' ? console.log : false,
    pool: {
      max: 10,
      min: 2,
      acquire: 30000,
      idle: 10000,
    },
    define: {
      timestamps: true,
      underscored: true,
    },
  });
}

try {
  await sequelize.authenticate();
  console.log('Database connection established successfully.');
} catch (error) {
  console.error('Unable to connect to the database:', error.message);
}

export default sequelize;
