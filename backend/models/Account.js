const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

// Account 模型与 accounts 表字段一一对应。
const Account = sequelize.define(
  'Account',
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    userId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'user_id',
    },
    name: {
      type: DataTypes.STRING(50),
      allowNull: false,
    },
    type: {
      type: DataTypes.ENUM('CASH', 'BANK', 'CREDIT', 'INVESTMENT', 'OTHER'),
      allowNull: false,
      defaultValue: 'CASH',
    },
    balance: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: false,
      defaultValue: 0.0,
    },
    currency: {
      type: DataTypes.STRING(10),
      allowNull: true,
      defaultValue: 'CNY',
    },
    color: {
      type: DataTypes.STRING(20),
      allowNull: true,
      defaultValue: '#5F8575',
    },
    createdAt: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'created_at',
    },
    updatedAt: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'updated_at',
    },
  },
  {
    tableName: 'accounts',
    freezeTableName: true,
    timestamps: true,
    underscored: true,
  }
);

// 采用 associate(models) 模式配置关联，调用方加载全部模型后统一执行。
Account.associate = (models) => {
  Account.belongsTo(models.User, {
    foreignKey: {
      name: 'userId',
      field: 'user_id',
    },
    as: 'user',
    onDelete: 'CASCADE',
  });
  Account.hasMany(models.Transaction, {
    foreignKey: {
      name: 'accountId',
      field: 'account_id',
    },
    as: 'transactions',
    onDelete: 'CASCADE',
  });
};

module.exports = Account;
