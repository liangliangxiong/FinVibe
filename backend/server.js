const express = require('express');
const cors = require('cors');
require('dotenv').config();

const sequelize = require('./config/db');
const User = require('./models/User');
const Account = require('./models/Account');
const Category = require('./models/Category');
const Transaction = require('./models/Transaction');
const authRoutes = require('./routes/auth');
const accountRoutes = require('./routes/accounts');
const categoryRoutes = require('./routes/categories');
const transactionRoutes = require('./routes/transactions');
const analyticsRoutes = require('./routes/analytics');

const app = express();

app.use(cors());
app.use(express.json());

// 初始化模型关联
const models = { User, Account, Category, Transaction };
Object.values(models).forEach((model) => {
  if (typeof model.associate === 'function') {
    model.associate(models);
  }
});

app.use('/api/auth', authRoutes);
app.use('/api/accounts', accountRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/transactions', transactionRoutes);
app.use('/api/analytics', analyticsRoutes);

// 全局错误处理中间件，避免把 MySQL/堆栈原样暴露给前端
app.use((err, req, res, next) => {
  console.error(err);

  res.status(500).json({
    code: 500,
    message: '系统内部异常',
    data: null,
  });
});

const port = process.env.SERVER_PORT || 3000;

sequelize
  .authenticate()
  .then(() => sequelize.sync({ alter: true }))
  .then(() => {
    console.log('数据库连接成功，数据表同步完成');
    app.listen(port, () => {
      console.log(`后端服务已启动：http://localhost:${port}`);
    });
  })
  .catch((error) => {
    console.error('数据库连接失败：', error);
  });
