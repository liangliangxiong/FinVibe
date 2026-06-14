const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { ensureDefaultCategories } = require('../services/categoryService');

/**
 * 用户注册
 * - 校验用户名是否重复
 * - 对明文密码进行 bcrypt 哈希后入库
 */
exports.register = async (req, res, next) => {
  try {
    const { username, password, nickname, avatar } = req.body;

    if (!username || !password) {
      return res.status(400).json({
        code: 400,
        message: '用户名和密码不能为空',
        data: null,
      });
    }

    const existedUser = await User.findOne({ where: { username } });

    if (existedUser) {
      return res.status(400).json({
        code: 400,
        message: '用户名已存在',
        data: null,
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      username,
      password: hashedPassword,
      nickname: nickname || null,
      avatar: avatar || null,
    });

    await ensureDefaultCategories(user.id);

    return res.status(200).json({
      code: 200,
      message: '注册成功',
      data: {
        id: user.id,
        username: user.username,
        nickname: user.nickname,
        avatar: user.avatar,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      },
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * 用户登录
 * - 根据用户名查找用户
 * - 使用 bcrypt.compare 校验密码
 * - 校验成功后签发 24 小时有效的 JWT
 */
exports.login = async (req, res, next) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({
        code: 400,
        message: '用户名和密码不能为空',
        data: null,
      });
    }

    const user = await User.findOne({ where: { username } });

    if (!user) {
      return res.status(401).json({
        code: 401,
        message: '用户名或密码错误',
        data: null,
      });
    }

    const isPasswordMatched = await bcrypt.compare(password, user.password);

    if (!isPasswordMatched) {
      return res.status(401).json({
        code: 401,
        message: '用户名或密码错误',
        data: null,
      });
    }

    const token = jwt.sign(
      {
        userId: user.id,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: '24h',
      }
    );
    //打印一下token
    // console.log(token)

    return res.status(200).json({
      code: 200,
      message: '登录成功',
      data: {
        token,
        user: {
          id: user.id,
          username: user.username,
          nickname: user.nickname,
          avatar: user.avatar,
        },
      },
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * 获取当前登录用户资料
 * - req.user.id 由 JWT 中间件解析并挂载
 * - 查询时排除 password 字段，避免泄露密码哈希
 */
exports.getProfile = async (req, res, next) => {
  try {
    const user = await User.findByPk(req.user.id, {
      attributes: {
        exclude: ['password'],
      },
    });

    if (!user) {
      return res.status(401).json({
        code: 401,
        message: '用户不存在或登录状态已失效',
        data: null,
      });
    }

    await ensureDefaultCategories(req.user.id);

    return res.status(200).json({
      code: 200,
      message: '获取个人资料成功',
      data: user,
    });
  } catch (error) {
    return next(error);
  }
};
