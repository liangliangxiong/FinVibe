const Account = require('../models/Account');
const Transaction = require('../models/Transaction');

const toNumber = (value) => Number.parseFloat(value || 0);

const buildSummary = (accounts) => {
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

exports.getAccounts = async (req, res, next) => {
  try {
    const accounts = await Account.findAll({
      where: { userId: req.user.id },
      order: [['createdAt', 'DESC']],
    });

    return res.status(200).json({
      code: 200,
      message: '获取账户列表成功',
      data: {
        summary: buildSummary(accounts),
        list: accounts,
      },
    });
  } catch (error) {
    return next(error);
  }
};

exports.createAccount = async (req, res, next) => {
  try {
    const { name, type = 'CASH', balance = 0, currency = 'CNY', color = '#5F8575' } = req.body;

    if (!name) {
      return res.status(400).json({ code: 400, message: '账户名称不能为空', data: null });
    }

    const account = await Account.create({
      userId: req.user.id,
      name,
      type,
      balance,
      currency,
      color,
    });

    return res.status(200).json({
      code: 200,
      message: '账户创建成功',
      data: account,
    });
  } catch (error) {
    return next(error);
  }
};

exports.updateAccount = async (req, res, next) => {
  try {
    const account = await Account.findOne({
      where: { id: req.params.id, userId: req.user.id },
    });

    if (!account) {
      return res.status(404).json({ code: 404, message: '账户不存在', data: null });
    }

    const { name, type, balance, currency, color } = req.body;

    await account.update({
      name: name ?? account.name,
      type: type ?? account.type,
      balance: balance ?? account.balance,
      currency: currency ?? account.currency,
      color: color ?? account.color,
    });

    return res.status(200).json({
      code: 200,
      message: '账户更新成功',
      data: account,
    });
  } catch (error) {
    return next(error);
  }
};

exports.deleteAccount = async (req, res, next) => {
  try {
    const account = await Account.findOne({
      where: { id: req.params.id, userId: req.user.id },
    });

    if (!account) {
      return res.status(404).json({ code: 404, message: '账户不存在', data: null });
    }

    const transactionCount = await Transaction.count({
      where: { accountId: account.id, userId: req.user.id },
    });

    if (transactionCount > 0) {
      return res.status(400).json({
        code: 400,
        message: '该账户已有流水，请先删除相关账单后再删除账户',
        data: null,
      });
    }

    await account.destroy();

    return res.status(200).json({
      code: 200,
      message: '账户删除成功',
      data: null,
    });
  } catch (error) {
    return next(error);
  }
};
