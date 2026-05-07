const Booking = require('../models/Booking');
const Hotel = require('../models/Hotel');

const createBooking = async (req, res) => {
    try {
        const { hotel_id, check_in, check_out, rooms } = req.body;
        const user_id = req.user.id;
        
        const hotel = await Hotel.findById(hotel_id);
        if (!hotel) {
            return res.status(404).json({ message: 'Hotel not found' });
        }
        
        const nights = Math.ceil((new Date(check_out) - new Date(check_in)) / (1000 * 60 * 60 * 24));
        const total_price = hotel.price_per_night * rooms * nights;
        
        const isAvailable = await Booking.checkAvailability(hotel_id, check_in, check_out, rooms);
        if (!isAvailable) {
            return res.status(400).json({ message: 'Rooms not available for selected dates' });
        }
        
        const bookingId = await Booking.create({
            user_id,
            hotel_id,
            check_in,
            check_out,
            rooms,
            total_price
        });
        
        await Hotel.updateAvailability(hotel_id, rooms);
        
        res.status(201).json({
            success: true,
            booking_id: bookingId,
            total_price
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const getUserBookings = async (req, res) => {
    try {
        const bookings = await Booking.findByUser(req.user.id);
        res.json(bookings);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const cancelBooking = async (req, res) => {
    try {
        const { id } = req.params;
        const booking = await Booking.findById(id);
        
        if (!booking) {
            return res.status(404).json({ message: 'Booking not found' });
        }
        
        if (booking.user_id !== req.user.id && req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Not authorized' });
        }
        
        const updated = await Booking.updateStatus(id, 'cancelled');
        
        if (updated) {
            await Hotel.updateAvailability(booking.hotel_id, -booking.rooms);
        }
        
        res.json({ success: true, message: 'Booking cancelled successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { createBooking, getUserBookings, cancelBooking };