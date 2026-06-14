const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

// 记账分类表：每个用户拥有自己的分类，注册后会自动写入常用预置分类。
const Category = sequelize.define(
  'Category',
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
      type: DataTypes.ENUM('INCOME', 'EXPENSE'),
      allowNull: false,
      defaultValue: 'EXPENSE',
    },
    color: {
      type: DataTypes.STRING(20),
      allowNull: true,
      defaultValue: '#5F8575',
    },
    isSystem: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
      field: 'is_system',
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
    tableName: 'categories',
    freezeTableName: true,
    timestamps: true,
    underscored: true,
    indexes: [
      {
        unique: true,
        fields: ['user_id', 'name', 'type'],
      },
    ],
  }
);

Category.associate = (models) => {
  Category.belongsTo(models.User, {
    foreignKey: {
      name: 'userId',
      field: 'user_id',
    },
    as: 'user',
    onDelete: 'CASCADE',
  });
  Category.hasMany(models.Transaction, {
    foreignKey: {
      name: 'categoryId',
      field: 'category_id',
    },
    as: 'transactions',
    onDelete: 'RESTRICT',
  });
};

module.exports = Category;
