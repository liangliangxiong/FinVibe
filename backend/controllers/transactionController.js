const { Op } = require('sequelize');
const sequelize = require('../config/db');
const Account = require('../models/Account');
const Category = require('../models/Category');
const Transaction = require('../models/Transaction');

const toNumber = (value) => Number.parseFloat(value || 0);

const getMonthRange = (month) => {
  if (!month) {
    return null;
  }

  const [year, monthIndex] = month.split('-').map(Number);
  const start = new Date(year, monthIndex - 1, 1, 0, 0, 0);
  const end = new Date(year, monthIndex, 1, 0, 0, 0);

  return { start, end };
};

const applyBalanceChange = async (account, type, amount, options = {}) => {
  const currentBalance = toNumber(account.balance);
  const delta = type === 'INCOME' ? amount : -amount;

  await account.update(
    {
      balance: Number((currentBalance + delta).toFixed(2)),
    },
    { transaction: options.transaction }
  );
};

const revertBalanceChange = async (account, type, amount, options = {}) => {
  const currentBalance = toNumber(account.balance);
  const delta = type === 'INCOME' ? -amount : amount;

  await account.update(
    {
      balance: Number((currentBalance + delta).toFixed(2)),
    },
    { transaction: options.transaction }
  );
};

exports.getTransactions = async (req, res, next) => {
  try {
    const { month, type, page = 1, pageSize = 10 } = req.query;
    const where = { userId: req.user.id };
    const range = getMonthRange(month);
    const limit = Math.min(Number(pageSize) || 10, 50);
    const currentPage = Math.max(Number(page) || 1, 1);

    if (type && ['INCOME', 'EXPENSE'].includes(type)) {
      where.type = type;
    }

    if (range) {
      where.occurredAt = {
        [Op.gte]: range.start,
        [Op.lt]: range.end,
      };
    }

    const { count, rows } = await Transaction.findAndCountAll({
      where,
      include: [
        { model: Account, as: 'account', attributes: ['id', 'name', 'type', 'color'] },
        { model: Category, as: 'category', attributes: ['id', 'name', 'type', 'color'] },
      ],
      order: [['occurredAt', 'DESC']],
      limit,
      offset: (currentPage - 1) * limit,
    });

    return res.status(200).json({
      code: 200,
      message: '获取流水列表成功',
      data: {
        list: rows,
        pagination: {
          page: currentPage,
          pageSize: limit,
          total: count,
        },
      },
    });
  } catch (error) {
    return next(error);
  }
};

exports.createTransaction = async (req, res, next) => {
  const dbTransaction = await sequelize.transaction();

  try {
    const { accountId, categoryId, type, amount, note, occurredAt } = req.body;
    const numericAmount = toNumber(amount);

    if (!accountId || !categoryId || !type || numericAmount <= 0) {
      await dbTransaction.rollback();
      return res.status(400).json({ code: 400, message: '账户、分类、类型和金额不能为空', data: null });
    }

    const account = await Account.findOne({
      where: { id: accountId, userId: req.user.id },
      transaction: dbTransaction,
      lock: dbTransaction.LOCK.UPDATE,
    });

    if (!account) {
      await dbTransaction.rollback();
      return res.status(404).json({ code: 404, message: '账户不存在', data: null });
    }

    const category = await Category.findOne({
      where: { id: categoryId, userId: req.user.id, type },
      transaction: dbTransaction,
    });

    if (!category) {
      await dbTransaction.rollback();
      return res.status(404).json({ code: 404, message: '分类不存在或类型不匹配', data: null });
    }

    const bill = await Transaction.create(
      {
        userId: req.user.id,
        accountId,
        categoryId,
        type,
        amount: numericAmount,
        note: note || null,
        occurredAt: occurredAt ? new Date(occurredAt) : new Date(),
      },
      { transaction: dbTransaction }
    );

    await applyBalanceChange(account, type, numericAmount, { transaction: dbTransaction });
    await dbTransaction.commit();

    const createdBill = await Transaction.findByPk(bill.id, {
      include: [
        { model: Account, as: 'account', attributes: ['id', 'name', 'type', 'color', 'balance'] },
        { model: Category, as: 'category', attributes: ['id', 'name', 'type', 'color'] },
      ],
    });

    return res.status(200).json({
      code: 200,
      message: '记账成功',
      data: createdBill,
    });
  } catch (error) {
    await dbTransaction.rollback();
    return next(error);
  }
};

exports.deleteTransaction = async (req, res, next) => {
  const dbTransaction = await sequelize.transaction();

  try {
    const bill = await Transaction.findOne({
      where: { id: req.params.id, userId: req.user.id },
      transaction: dbTransaction,
    });

    if (!bill) {
      await dbTransaction.rollback();
      return res.status(404).json({ code: 404, message: '流水不存在', data: null });
    }

    const account = await Account.findOne({
      where: { id: bill.accountId, userId: req.user.id },
      transaction: dbTransaction,
      lock: dbTransaction.LOCK.UPDATE,
    });

    if (!account) {
      await dbTransaction.rollback();
      return res.status(404).json({ code: 404, message: '关联账户不存在', data: null });
    }

    await revertBalanceChange(account, bill.type, toNumber(bill.amount), { transaction: dbTransaction });
    await bill.destroy({ transaction: dbTransaction });
    await dbTransaction.commit();

    return res.status(200).json({
      code: 200,
      message: '流水删除成功，账户余额已反向对冲',
      data: null,
    });
  } catch (error) {
    await dbTransaction.rollback();
    return next(error);
  }
};
