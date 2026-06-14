const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

// User 模型与 users 表字段一一对应。
const User = sequelize.define(
  'User',
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    username: {
      type: DataTypes.STRING(50),
      allowNull: false,
      unique: true,
    },
    password: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    nickname: {
      type: DataTypes.STRING(50),
      allowNull: true,
      defaultValue: null,
    },
    avatar: {
      type: DataTypes.STRING(255),
      allowNull: true,
      defaultValue: null,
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
    tableName: 'users',
    freezeTableName: true,
    timestamps: true,
    underscored: true,
  }
);

// 采用 associate(models) 模式配置关联，避免模型文件之间循环 require。
User.associate = (models) => {
  User.hasMany(models.Account, {
    foreignKey: {
      name: 'userId',
      field: 'user_id',
    },
    as: 'accounts',
    onDelete: 'CASCADE',
  });
  User.hasMany(models.Category, {
    foreignKey: {
      name: 'userId',
      field: 'user_id',
    },
    as: 'categories',
    onDelete: 'CASCADE',
  });
  User.hasMany(models.Transaction, {
    foreignKey: {
      name: 'userId',
      field: 'user_id',
    },
    as: 'transactions',
    onDelete: 'CASCADE',
  });
};

module.exports = User;
