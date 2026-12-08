const express = require('express');
const router = express.Router();
const WalletController = require('../controllers/walletController');
const authenticateToken = require('../middleware/auth');
const isAdmin = require('../middleware/adminAuth');

// Wallet routes
router.post('/', authenticateToken, isAdmin, WalletController.createWallet);
router.get('/', authenticateToken, isAdmin, WalletController.getAllWallets);
router.get('/me', authenticateToken, WalletController.getMyWallet);
router.get('/:subscriberId', authenticateToken, WalletController.getWallet);
router.put('/:subscriberId/balance', authenticateToken, isAdmin, WalletController.updateWalletBalance);

// Wallet payment routes
router.post('/payments', authenticateToken, WalletController.createWalletPayment);
router.get('/:walletId/payments', authenticateToken, WalletController.getWalletPayments);

module.exports = router;
