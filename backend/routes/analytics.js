const express = require('express');
const analyticsController = require('../controllers/analyticsController');
const auth = require('../middleware/auth');

const router = express.Router();

router.use(auth);

router.get('/dashboard', analyticsController.getDashboard);

module.exports = router;
