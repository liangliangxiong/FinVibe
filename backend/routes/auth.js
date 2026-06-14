const express = require('express');
const authController = require('../controllers/authController');
const auth = require('../middleware/auth');

const router = express.Router();

// 路由挂载建议：app.use('/api/auth', require('./routes/auth'));
// 注册接口：POST /api/auth/register
router.post('/register', authController.register);

// 登录接口：POST /api/auth/login
router.post('/login', authController.login);

// 当前用户资料接口：GET /api/auth/profile，需要先通过 JWT 认证中间件。
router.get('/profile', auth, authController.getProfile);

module.exports = router;
