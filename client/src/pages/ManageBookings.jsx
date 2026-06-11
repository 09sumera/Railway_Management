import { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import api from '../services/api';

const ManageBookings = () => {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchBookings = async () => {
            try {
                const res = await api.get('/admin/bookings');
                setBookings(res.data);
            } catch (error) {
                toast.error('Failed to load bookings');
            } finally {
                setLoading(false);
            }
        };
        fetchBookings();
    }, []);

    if (loading) return <div className="text-center mt-5"><div className="spinner-border"></div></div>;

    return (
        <div>
            <h2 className="mb-4">Manage Bookings</h2>
            <div className="table-responsive">
                <table className="table table-hover bg-white shadow-sm">
                    <thead className="table-dark">
                        <tr>
                            <th>Booking ID</th>
                            <th>User</th>
                            <th>Train</th>
                            <th>Passenger</th>
                            <th>Seat</th>
                            <th>Date</th>
                            <th>Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        {bookings.map((b) => (
                            <tr key={b.booking_id}>
                                <td>#{b.booking_id}</td>
                                <td>{b.user_name} <br/><small className="text-muted">{b.user_email}</small></td>
                                <td>{b.train_name}</td>
                                <td>{b.passenger_name}</td>
                                <td>{b.seat_number}</td>
                                <td>{new Date(b.booking_date).toLocaleDateString()}</td>
                                <td>
                                    <span className={`badge ${b.status === 'Confirmed' ? 'bg-success' : 'bg-danger'}`}>
                                        {b.status}
                                    </span>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default ManageBookings;
