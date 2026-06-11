const pool = require('../config/db');

const bookTicket = async (req, res) => {
    const connection = await pool.getConnection();

    try {
        console.log("BOOKING REQUEST:", req.body);

        const { train_id, passengers } = req.body;
        const user_id = req.user.id;

        if (!train_id) {
            throw new Error('Train ID is missing');
        }

        if (!passengers || passengers.length === 0) {
            throw new Error('Passenger details are required');
        }

        await connection.beginTransaction();

        const [trains] = await connection.query(
            'SELECT * FROM trains WHERE train_id = ? FOR UPDATE',
            [train_id]
        );

        if (trains.length === 0) {
            throw new Error('Train not found');
        }

        const train = trains[0];

        if (train.available_seats === undefined || train.available_seats === null) {
            throw new Error(
                'available_seats column missing. Run:\nALTER TABLE trains ADD COLUMN available_seats INT DEFAULT 0;'
            );
        }

        if (train.available_seats < passengers.length) {
            throw new Error('Not enough seats available');
        }

        const totalFare = train.fare * passengers.length;

        let startSeat =
            train.total_seats - train.available_seats + 1;

        const bookedTickets = [];

        for (const p of passengers) {

            const [passengerResult] = await connection.query(
                'INSERT INTO passengers (name, age, gender) VALUES (?, ?, ?)',
                [p.name, p.age, p.gender]
            );

            const passenger_id = passengerResult.insertId;

            const seatNumber = startSeat++;

            const [bookingResult] = await connection.query(
                `INSERT INTO bookings
                (user_id, train_id, passenger_id, seat_number, status)
                VALUES (?, ?, ?, ?, ?)`,
                [
                    user_id,
                    train_id,
                    passenger_id,
                    seatNumber,
                    'Booked'
                ]
            );

            const booking_id = bookingResult.insertId;

            await connection.query(
                `INSERT INTO payments
                (booking_id, amount, payment_status)
                VALUES (?, ?, ?)`,
                [
                    booking_id,
                    train.fare,
                    'Completed'
                ]
            );

            bookedTickets.push({
                booking_id,
                passenger_name: p.name,
                seat_number: seatNumber
            });
        }

        await connection.query(
            `UPDATE trains
             SET available_seats = available_seats - ?
             WHERE train_id = ?`,
            [passengers.length, train_id]
        );

        await connection.commit();

        res.status(201).json({
            success: true,
            message: 'Booking successful',
            totalFare,
            tickets: bookedTickets
        });

    } catch (error) {

        console.error("BOOKING ERROR:", error);

        await connection.rollback();

        res.status(400).json({
            success: false,
            message: error.message
        });

    } finally {
        connection.release();
    }
};

const getMyBookings = async (req, res) => {
    try {

        const [bookings] = await pool.query(
            `
            SELECT
                b.booking_id,
                b.booking_date,
                b.seat_number,
                b.status,
                t.train_name,
                t.source_station,
                t.destination_station,
                t.departure_time,
                t.arrival_time,
                p.name AS passenger_name,
                p.age,
                p.gender,
                pay.amount,
                pay.payment_status
            FROM bookings b
            JOIN trains t
                ON b.train_id = t.train_id
            JOIN passengers p
                ON b.passenger_id = p.passenger_id
            JOIN payments pay
                ON b.booking_id = pay.booking_id
            WHERE b.user_id = ?
            ORDER BY b.booking_date DESC
            `,
            [req.user.id]
        );

        res.json(bookings);

    } catch (error) {

        console.error(error);

        res.status(500).json({
            message: error.message
        });
    }
};

const cancelBooking = async (req, res) => {
    const connection = await pool.getConnection();

    try {

        const { id } = req.params;

        await connection.beginTransaction();

        const [bookings] = await connection.query(
            'SELECT * FROM bookings WHERE booking_id = ?',
            [id]
        );

        if (bookings.length === 0) {
            throw new Error('Booking not found');
        }

        const booking = bookings[0];

        if (booking.status === 'Cancelled') {
            throw new Error('Booking already cancelled');
        }

        await connection.query(
            'UPDATE bookings SET status = ? WHERE booking_id = ?',
            ['Cancelled', id]
        );

        await connection.query(
            'UPDATE payments SET payment_status = ? WHERE booking_id = ?',
            ['Failed', id]
        );

        await connection.query(
            'UPDATE trains SET available_seats = available_seats + 1 WHERE train_id = ?',
            [booking.train_id]
        );

        await connection.commit();

        res.json({
            success: true,
            message: 'Booking cancelled successfully'
        });

    } catch (error) {

        console.error(error);

        await connection.rollback();

        res.status(400).json({
            success: false,
            message: error.message
        });

    } finally {
        connection.release();
    }
};

module.exports = {
    bookTicket,
    getMyBookings,
    cancelBooking
};