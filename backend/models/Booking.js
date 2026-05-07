const { pool } = require('../config/database');

class Booking {
    static async create(bookingData) {
        const { user_id, hotel_id, check_in, check_out, rooms, total_price } = bookingData;
        const [result] = await pool.query(
            'INSERT INTO bookings (user_id, hotel_id, check_in, check_out, rooms, total_price) VALUES (?, ?, ?, ?, ?, ?)',
            [user_id, hotel_id, check_in, check_out, rooms, total_price]
        );
        return result.insertId;
    }
    
    static async findByUser(userId) {
        const [rows] = await pool.query(
            `SELECT b.*, h.name as hotel_name, h.location, h.image_url 
             FROM bookings b 
             JOIN hotels h ON b.hotel_id = h.id 
             WHERE b.user_id = ? 
             ORDER BY b.booking_date DESC`,
            [userId]
        );
        return rows;
    }
    
    static async findById(id) {
        const [rows] = await pool.query('SELECT * FROM bookings WHERE id = ?', [id]);
        return rows[0];
    }
    
    static async updateStatus(id, status) {
        const [result] = await pool.query(
            'UPDATE bookings SET status = ? WHERE id = ?',
            [status, id]
        );
        return result.affectedRows > 0;
    }
    
    static async checkAvailability(hotelId, checkIn, checkOut, rooms) {
        const [rows] = await pool.query(
            `SELECT SUM(rooms) as booked_rooms 
             FROM bookings 
             WHERE hotel_id = ? 
             AND status != 'cancelled'
             AND (
                 (check_in <= ? AND check_out > ?) OR
                 (check_in < ? AND check_out >= ?) OR
                 (check_in >= ? AND check_out <= ?)
             )`,
            [hotelId, checkOut, checkIn, checkOut, checkIn, checkIn, checkOut]
        );
        
        const hotel = await pool.query('SELECT available_rooms FROM hotels WHERE id = ?', [hotelId]);
        const bookedRooms = rows[0]?.booked_rooms || 0;
        
        return hotel[0][0]?.available_rooms - bookedRooms >= rooms;
    }
}

module.exports = Booking;