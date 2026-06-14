const Category = require('../models/Category');
const Transaction = require('../models/Transaction');
const { ensureDefaultCategories } = require('../services/categoryService');

exports.getCategories = async (req, res, next) => {
  try {
    await ensureDefaultCategories(req.user.id);

    const categories = await Category.findAll({
      where: { userId: req.user.id },
      order: [
        ['type', 'ASC'],
        ['isSystem', 'DESC'],
        ['createdAt', 'ASC'],
      ],
    });

    return res.status(200).json({
      code: 200,
      message: '获取分类列表成功',
      data: categories,
    });
  } catch (error) {
    return next(error);
  }
};

exports.createCategory = async (req, res, next) => {
  try {
    const { name, type = 'EXPENSE', color = '#5F8575' } = req.body;

    if (!name) {
      return res.status(400).json({ code: 400, message: '分类名称不能为空', data: null });
    }

    const category = await Category.create({
      userId: req.user.id,
      name,
      type,
      color,
      isSystem: false,
    });

    return res.status(200).json({
      code: 200,
      message: '分类创建成功',
      data: category,
    });
  } catch (error) {
    return next(error);
  }
};

exports.deleteCategory = async (req, res, next) => {
  try {
    const category = await Category.findOne({
      where: { id: req.params.id, userId: req.user.id },
    });

    if (!category) {
      return res.status(404).json({ code: 404, message: '分类不存在', data: null });
    }

    if (category.isSystem) {
      return res.status(400).json({ code: 400, message: '系统预置分类不能删除', data: null });
    }

    const transactionCount = await Transaction.count({
      where: { categoryId: category.id, userId: req.user.id },
    });

    if (transactionCount > 0) {
      return res.status(400).json({
        code: 400,
        message: '该分类已有流水，不能删除',
        data: null,
      });
    }

    await category.destroy();

    return res.status(200).json({
      code: 200,
      message: '分类删除成功',
      data: null,
    });
  } catch (error) {
    return next(error);
  }
};
