const express = require('express');
const router = express.Router();
const SubscriberController = require('../controllers/subscriberController');
const authenticateToken = require('../middleware/auth');
const isAdmin = require('../middleware/adminAuth');

// Subscriber routes
router.post('/', authenticateToken, SubscriberController.createSubscriber);
router.get('/', authenticateToken, isAdmin, SubscriberController.getAllSubscribers);
router.get('/:id', authenticateToken, SubscriberController.getSubscriber);
router.put('/:id', authenticateToken, SubscriberController.updateSubscriber);
router.delete('/:id', authenticateToken, isAdmin, SubscriberController.deleteSubscriber);

// Balance routes
router.get('/:id/balance', authenticateToken, SubscriberController.getSubscriberBalance);
router.put('/:id/balance', authenticateToken, isAdmin, SubscriberController.updateSubscriberBalance);

// Beneficiary routes
router.post('/:id/beneficiaries', authenticateToken, SubscriberController.addBeneficiary);
router.get('/:id/beneficiaries', authenticateToken, SubscriberController.getBeneficiaries);

module.exports = router;
