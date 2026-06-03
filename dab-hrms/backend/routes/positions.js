const express = require('express');
const router = express.Router();
const { getPositions, getPosition, createPosition, updatePosition, deletePosition } = require('../controllers/positionController');
const { isAuthenticated, isAdmin } = require('../middleware/auth');

router.get('/', isAuthenticated, getPositions);
router.get('/:id', isAuthenticated, getPosition);
router.post('/', isAuthenticated, isAdmin, createPosition);
router.put('/:id', isAuthenticated, isAdmin, updatePosition);
router.delete('/:id', isAuthenticated, isAdmin, deletePosition);

module.exports = router;
