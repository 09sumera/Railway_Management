const pool = require('../config/db');

const getTrains = async (req, res) => {
    try {
        console.log("QUERY RECEIVED:", req.query);

        const { source, destination, date } = req.query;

        let query = 'SELECT * FROM trains';
        let queryParams = [];

        if (source && destination && date) {
            query += `
                WHERE LOWER(source_station) = LOWER(?)
                AND LOWER(destination_station) = LOWER(?)
            `;
            queryParams = [source, destination];
        }

        console.log("SQL:", query);
        console.log("PARAMS:", queryParams);

        const [trains] = await pool.query(query, queryParams);

        console.log("RESULTS:", trains.length);

        res.json(trains);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: error.message });
    }
};

const getTrainById = async (req, res) => {
    try {
        const [trains] = await pool.query(
            'SELECT * FROM trains WHERE train_id = ?',
            [req.params.id]
        );

        if (trains.length === 0) {
            return res.status(404).json({ message: 'Train not found' });
        }

        res.json(trains[0]);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { getTrains, getTrainById };