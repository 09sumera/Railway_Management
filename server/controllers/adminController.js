const pool = require('../config/db');

const getAllUsers = async (req, res) => {
    try {
        const [users] = await pool.query('SELECT user_id, name, email, phone, role, created_at FROM Users');
        res.json(users);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const addTrain = async (req, res) => {
    try {
        const { train_name, source_station, destination_station, departure_time, arrival_time, total_seats, fare } = req.body;
        
        const [result] = await pool.query(
            'INSERT INTO Trains (train_name, source_station, destination_station, departure_time, arrival_time, total_seats, available_seats, fare) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
            [train_name, source_station, destination_station, departure_time, arrival_time, total_seats, total_seats, fare]
        );
        res.status(201).json({ message: 'Train added successfully', train_id: result.insertId });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const updateTrain = async (req, res) => {
    try {
        const { id } = req.params;
        const { train_name, source_station, destination_station, departure_time, arrival_time, fare } = req.body;
        
        await pool.query(
            'UPDATE Trains SET train_name=?, source_station=?, destination_station=?, departure_time=?, arrival_time=?, fare=? WHERE train_id=?',
            [train_name, source_station, destination_station, departure_time, arrival_time, fare, id]
        );
        res.json({ message: 'Train updated successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const deleteTrain = async (req, res) => {
    try {
        const { id } = req.params;
        await pool.query('DELETE FROM Trains WHERE train_id = ?', [id]);
        res.json({ message: 'Train deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const getAllBookings = async (req, res) => {
    try {
        const query = `
            SELECT b.booking_id, b.booking_date, b.seat_number, b.status,
                   u.name as user_name, u.email as user_email,
                   t.train_name,
                   p.name as passenger_name
            FROM Bookings b
            JOIN Users u ON b.user_id = u.user_id
            JOIN Trains t ON b.train_id = t.train_id
            JOIN Passengers p ON b.passenger_id = p.passenger_id
            ORDER BY b.booking_date DESC
        `;
        const [bookings] = await pool.query(query);
        res.json(bookings);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const getRevenueStats = async (req, res) => {
    try {
        const [result] = await pool.query("SELECT SUM(amount) as total_revenue FROM Payments WHERE payment_status = 'Completed'");
        const [bookings] = await pool.query("SELECT COUNT(*) as total_bookings FROM Bookings WHERE status = 'Confirmed'");
        res.json({
            total_revenue: result[0].total_revenue || 0,
            total_bookings: bookings[0].total_bookings || 0
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { getAllUsers, addTrain, updateTrain, deleteTrain, getAllBookings, getRevenueStats };
