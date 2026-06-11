const express = require('express');
const router = express.Router();
const { getAllUsers, addTrain, updateTrain, deleteTrain, getAllBookings, getRevenueStats } = require('../controllers/adminController');
const { protect, admin } = require('../middleware/authMiddleware');

router.use(protect, admin);

router.get('/users', getAllUsers);
router.post('/trains', addTrain);
router.put('/trains/:id', updateTrain);
router.delete('/trains/:id', deleteTrain);
router.get('/bookings', getAllBookings);
router.get('/revenue', getRevenueStats);

module.exports = router;
