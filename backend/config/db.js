const { Sequelize } = require('sequelize');
require('dotenv').config();

// 从环境变量读取数据库连接配置，便于不同环境复用同一套代码。
const sequelize = new Sequelize(
  process.env.DB_NAME,
  process.env.DB_USER,
  process.env.DB_PASS,
  {
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT) || 3306,
    dialect: 'mysql',
    timezone: '+08:00',
    logging: false,
    pool: {
      max: 10,
      min: 0,
      acquire: 30000,
      idle: 10000,
    },
    define: {
      // 全局关闭 Sequelize 自动复数化表名，模型里仍会显式声明 tableName。
      freezeTableName: true,
      // 数据库字段使用 created_at / updated_at，下方模型会用 underscored 映射。
      underscored: true,
    },
  }
);

module.exports = sequelize;
