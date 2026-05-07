const express = require('express');
const { getHotels, getHotelById, createHotel } = require('../controllers/hotelController');
const { protect, admin } = require('../middleware/auth');

const router = express.Router();

router.get('/', getHotels);
router.get('/:id', getHotelById);
router.post('/', protect, admin, createHotel);

module.exports = router;