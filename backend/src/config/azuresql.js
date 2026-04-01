const { Sequelize } = require('sequelize');

const sequelize = new Sequelize(
  process.env.AZURE_SQL_DATABASE,
  process.env.AZURE_SQL_USERNAME,
  process.env.AZURE_SQL_PASSWORD,
  {
    host: process.env.AZURE_SQL_SERVER,
    dialect: 'mssql',
    dialectOptions: {
      options: {
        encrypt: true,
        trustServerCertificate: false,
      },
    },
    logging: false,
  }
);

module.exports = { sequelize };