const Category = require('../models/Category');

const DEFAULT_CATEGORIES = [
  { name: '餐饮', type: 'EXPENSE', color: '#D98F64' },
  { name: '购物', type: 'EXPENSE', color: '#B879A8' },
  { name: '交通', type: 'EXPENSE', color: '#6D8EC4' },
  { name: '居住', type: 'EXPENSE', color: '#8A9A5B' },
  { name: '数码', type: 'EXPENSE', color: '#7D7A95' },
  { name: '薪资', type: 'INCOME', color: '#5F8575' },
  { name: '副业', type: 'INCOME', color: '#6B9E86' },
  { name: '理财收益', type: 'INCOME', color: '#C79A54' },
];

const ensureDefaultCategories = async (userId, options = {}) => {
  const existedCount = await Category.count({
    where: { userId },
    transaction: options.transaction,
  });

  if (existedCount > 0) {
    return;
  }

  await Category.bulkCreate(
    DEFAULT_CATEGORIES.map((category) => ({
      ...category,
      userId,
      isSystem: true,
    })),
    { transaction: options.transaction }
  );
};

module.exports = {
  DEFAULT_CATEGORIES,
  ensureDefaultCategories,
};
