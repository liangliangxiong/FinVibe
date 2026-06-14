const { Op, fn, col, literal } = require('sequelize');
const Account = require('../models/Account');
const Category = require('../models/Category');
const Transaction = require('../models/Transaction');

const toNumber = (value) => Number.parseFloat(value || 0);

const monthRange = (month) => {
  const target = month ? new Date(`${month}-01T00:00:00`) : new Date();
  const start = new Date(target.getFullYear(), target.getMonth(), 1);
  const end = new Date(target.getFullYear(), target.getMonth() + 1, 1);

  return {
    month: `${target.getFullYear()}-${String(target.getMonth() + 1).padStart(2, '0')}`,
    start,
    end,
  };
};

const accountSummary = (accounts) => {
  const totalAssets = accounts
    .filter((account) => account.type !== 'CREDIT')
    .reduce((sum, account) => sum + Math.max(toNumber(account.balance), 0), 0);
  const totalLiabilities = accounts
    .filter((account) => account.type === 'CREDIT')
    .reduce((sum, account) => {
      const balance = toNumber(account.balance);
      return sum + (balance < 0 ? Math.abs(balance) : balance);
    }, 0);

  return {
    totalAssets: Number(totalAssets.toFixed(2)),
    totalLiabilities: Number(totalLiabilities.toFixed(2)),
    netAssets: Number((totalAssets - totalLiabilities).toFixed(2)),
  };
};

exports.getDashboard = async (req, res, next) => {
  try {
    const range = monthRange(req.query.month);
    const accounts = await Account.findAll({
      where: { userId: req.user.id },
      order: [['createdAt', 'DESC']],
    });

    const bills = await Transaction.findAll({
      where: {
        userId: req.user.id,
        occurredAt: {
          [Op.gte]: range.start,
          [Op.lt]: range.end,
        },
      },
      include: [
        { model: Account, as: 'account', attributes: ['id', 'name', 'type', 'color'] },
        { model: Category, as: 'category', attributes: ['id', 'name', 'type', 'color'] },
      ],
      order: [['amount', 'DESC']],
    });

    const income = bills
      .filter((bill) => bill.type === 'INCOME')
      .reduce((sum, bill) => sum + toNumber(bill.amount), 0);
    const expense = bills
      .filter((bill) => bill.type === 'EXPENSE')
      .reduce((sum, bill) => sum + toNumber(bill.amount), 0);

    const categoryMap = new Map();
    bills
      .filter((bill) => bill.type === 'EXPENSE')
      .forEach((bill) => {
        const key = bill.category?.name || '未分类';
        const existed = categoryMap.get(key) || {
          name: key,
          value: 0,
          color: bill.category?.color || '#5F8575',
        };
        existed.value += toNumber(bill.amount);
        categoryMap.set(key, existed);
      });

    const current = new Date(range.start);
    const trendStart = new Date(current.getFullYear(), current.getMonth() - 5, 1);
    const trendRows = await Transaction.findAll({
      where: {
        userId: req.user.id,
        occurredAt: {
          [Op.gte]: trendStart,
          [Op.lt]: range.end,
        },
      },
      attributes: [
        [fn('DATE_FORMAT', col('occurred_at'), '%Y-%m'), 'month'],
        [literal("SUM(CASE WHEN type = 'INCOME' THEN amount ELSE -amount END)"), 'delta'],
      ],
      group: [literal('month')],
      order: [[literal('month'), 'ASC']],
      raw: true,
    });

    let cumulative = 0;
    const trend = [];

    for (let index = 5; index >= 0; index -= 1) {
      const date = new Date(current.getFullYear(), current.getMonth() - index, 1);
      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      const row = trendRows.find((item) => item.month === key);
      cumulative += toNumber(row?.delta);
      trend.push({
        month: key,
        value: Number(cumulative.toFixed(2)),
      });
    }

    return res.status(200).json({
      code: 200,
      message: '获取分析看板成功',
      data: {
        month: range.month,
        summary: accountSummary(accounts),
        cashflow: {
          income: Number(income.toFixed(2)),
          expense: Number(expense.toFixed(2)),
          balance: Number((income - expense).toFixed(2)),
          budgetUsedPercent: Number(Math.min((expense / 5000) * 100, 100).toFixed(1)),
        },
        categoryExpenses: Array.from(categoryMap.values())
          .map((item) => ({ ...item, value: Number(item.value.toFixed(2)) }))
          .sort((a, b) => b.value - a.value),
        netWorthTrend: trend,
        topExpenses: bills
          .filter((bill) => bill.type === 'EXPENSE')
          .sort((a, b) => toNumber(b.amount) - toNumber(a.amount))
          .slice(0, 5),
        accounts,
      },
    });
  } catch (error) {
    return next(error);
  }
};
