const Hotel = require('../models/Hotel');

const getHotels = async (req, res) => {
    try {
        const { location, minPrice, maxPrice } = req.query;
        const hotels = await Hotel.findAll({ location, minPrice, maxPrice });
        res.json(hotels);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const getHotelById = async (req, res) => {
    try {
        const hotel = await Hotel.findById(req.params.id);
        if (!hotel) {
            return res.status(404).json({ message: 'Hotel not found' });
        }
        res.json(hotel);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const createHotel = async (req, res) => {
    try {
        const hotelId = await Hotel.create(req.body);
        res.status(201).json({ success: true, hotel_id: hotelId });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { getHotels, getHotelById, createHotel };