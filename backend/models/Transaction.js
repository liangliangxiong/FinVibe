const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

// 记账流水表：每条流水关联用户、账户和分类。
const Transaction = sequelize.define(
  'Transaction',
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
    accountId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'account_id',
    },
    categoryId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'category_id',
    },
    type: {
      type: DataTypes.ENUM('INCOME', 'EXPENSE'),
      allowNull: false,
    },
    amount: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: false,
    },
    note: {
      type: DataTypes.STRING(255),
      allowNull: true,
      defaultValue: null,
    },
    occurredAt: {
      type: DataTypes.DATE,
      allowNull: false,
      field: 'occurred_at',
      defaultValue: DataTypes.NOW,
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
    tableName: 'transactions',
    freezeTableName: true,
    timestamps: true,
    underscored: true,
  }
);

Transaction.associate = (models) => {
  Transaction.belongsTo(models.User, {
    foreignKey: {
      name: 'userId',
      field: 'user_id',
    },
    as: 'user',
    onDelete: 'CASCADE',
  });
  Transaction.belongsTo(models.Account, {
    foreignKey: {
      name: 'accountId',
      field: 'account_id',
    },
    as: 'account',
    onDelete: 'CASCADE',
  });
  Transaction.belongsTo(models.Category, {
    foreignKey: {
      name: 'categoryId',
      field: 'category_id',
    },
    as: 'category',
    onDelete: 'RESTRICT',
  });
};

module.exports = Transaction;
