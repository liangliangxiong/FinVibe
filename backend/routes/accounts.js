const express = require('express');
const accountController = require('../controllers/accountController');
const auth = require('../middleware/auth');

const router = express.Router();

router.use(auth);

router.get('/', accountController.getAccounts);
router.post('/', accountController.createAccount);
router.put('/:id', accountController.updateAccount);
router.delete('/:id', accountController.deleteAccount);

module.exports = router;
