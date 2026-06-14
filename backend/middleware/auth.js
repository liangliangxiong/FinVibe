const jwt = require('jsonwebtoken');

/**
 * JWT 登录校验中间件。
 * 期望请求头格式：Authorization: Bearer <TOKEN>
 */
const auth = (req, res, next) => {
  try {
    const authorization = req.headers.authorization || '';
    const [scheme, token] = authorization.split(' ');

    if (scheme !== 'Bearer' || !token) {
      return res.status(401).json({
        code: 401,
        message: '未登录或 Token 缺失',
        data: null,
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // 登录签发时写入 userId，这里解出后挂载到 req.user，供后续控制器使用。
    req.user = {
      id: decoded.userId,
    };

    return next();
  } catch (error) {
    return res.status(401).json({
      code: 401,
      message: 'Token 无效或已过期',
      data: null,
    });
  }
};

module.exports = auth;
