const { pool } = require('../config/database');

class Hotel {
    static async create(hotelData) {
        const { name, location, description, price_per_night, total_rooms, image_url, amenities } = hotelData;
        const [result] = await pool.query(
            'INSERT INTO hotels (name, location, description, price_per_night, total_rooms, available_rooms, image_url, amenities) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
            [name, location, description, price_per_night, total_rooms, total_rooms, image_url, amenities]
        );
        return result.insertId;
    }
    
    static async findAll(filters = {}) {
        let query = 'SELECT * FROM hotels WHERE 1=1';
        const values = [];
        
        if (filters.location) {
            query += ' AND location LIKE ?';
            values.push(`%${filters.location}%`);
        }
        
        if (filters.minPrice) {
            query += ' AND price_per_night >= ?';
            values.push(filters.minPrice);
        }
        
        if (filters.maxPrice) {
            query += ' AND price_per_night <= ?';
            values.push(filters.maxPrice);
        }
        
        const [rows] = await pool.query(query, values);
        return rows;
    }
    
    static async findById(id) {
        const [rows] = await pool.query('SELECT * FROM hotels WHERE id = ?', [id]);
        return rows[0];
    }
    
    static async updateAvailability(id, bookedRooms) {
        await pool.query(
            'UPDATE hotels SET available_rooms = available_rooms - ? WHERE id = ? AND available_rooms >= ?',
            [bookedRooms, id, bookedRooms]
        );
    }
}

module.exports = Hotel;