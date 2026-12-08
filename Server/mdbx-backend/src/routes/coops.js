const express = require('express');
const router = express.Router();
const CoopController = require('../controllers/coopController');
const authenticateToken = require('../middleware/auth');
const isAdmin = require('../middleware/adminAuth');

// Coop routes
router.post('/', authenticateToken, isAdmin, CoopController.createCoop);
router.get('/', authenticateToken, CoopController.getAllCoops);
router.get('/:id', authenticateToken, CoopController.getCoop);
router.put('/:id', authenticateToken, isAdmin, CoopController.updateCoop);
router.delete('/:id', authenticateToken, isAdmin, CoopController.deleteCoop);

// Coop member routes
router.post('/members', authenticateToken, CoopController.addCoopMember);
router.get('/:coopId/members', authenticateToken, CoopController.getCoopMembers);
router.put('/:coopId/members', authenticateToken, isAdmin, CoopController.updateCoopMember);

// NEW: ESUSU rotation routes
router.get('/:coopId/rotation', authenticateToken, CoopController.getEsusuRotation);

module.exports = router;
