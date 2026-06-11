import { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import api from '../services/api';
import './Profile.css';

const Profile = () => {
    const [profile, setProfile] = useState(null);
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                // Fetch both profile and bookings concurrently
                const [profileRes, bookingsRes] = await Promise.all([
                    api.get('/auth/profile'),
                    api.get('/bookings/my-bookings')
                ]);
                setProfile(profileRes.data);
                setBookings(bookingsRes.data);
            } catch (error) {
                toast.error('Failed to load profile data');
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    if (loading) return <div className="text-center mt-5"><div className="spinner-border text-primary"></div></div>;
    if (!profile) return <div className="alert alert-danger m-4">Profile not found</div>;

    // Calculate Statistics
    const totalBookings = bookings.length;
    const activeBookings = bookings.filter(b => b.status === 'Confirmed').length;
    const cancelledBookings = bookings.filter(b => b.status === 'Cancelled').length;

    // Get 5 most recent bookings
    const recentBookings = [...bookings]
        .sort((a, b) => new Date(b.booking_date) - new Date(a.booking_date))
        .slice(0, 5);

    return (
        <div className="profile-container py-4">
            <div className="container">
                {/* Header Card */}
                <div className="card-premium mb-5">
                    <div className="card-body text-center p-5 bg-navy text-white">
                        <div className="profile-avatar-premium">
                            {profile.name ? profile.name.charAt(0) : 'U'}
                        </div>
                        <h2 className="mb-1 fw-bold text-gold">{profile.name}</h2>
                        <p className="mb-3 text-light opacity-75">{profile.email}</p>
                        
                        <div className="d-flex justify-content-center gap-3 mb-4">
                            <span className="badge bg-light text-navy px-3 py-2 rounded-pill shadow-sm">
                                {profile.role ? profile.role.toUpperCase() : 'USER'}
                            </span>
                            <span className="badge bg-light text-navy px-3 py-2 rounded-pill shadow-sm">
                                {profile.phone || 'No Phone Provided'}
                            </span>
                        </div>
                        
                        <button className="btn btn-premium-outline">
                            Edit Profile
                        </button>
                    </div>
                </div>

                {/* Statistics Section */}
                <h4 className="fw-bold mb-4 text-navy">Booking Overview</h4>
                <div className="row mb-5">
                    <div className="col-md-4 mb-4 mb-md-0">
                        <div className="card-premium stat-card-premium h-100 p-4 text-center">
                            <div className="fs-1 mb-3">🎫</div>
                            <h2 className="fw-bold mb-1 text-navy">{totalBookings}</h2>
                            <p className="text-muted mb-0 fw-semibold">Total Bookings</p>
                        </div>
                    </div>
                    <div className="col-md-4 mb-4 mb-md-0">
                        <div className="card-premium stat-card-premium h-100 p-4 text-center">
                            <div className="fs-1 mb-3">✅</div>
                            <h2 className="fw-bold mb-1 text-success">{activeBookings}</h2>
                            <p className="text-muted mb-0 fw-semibold">Active Bookings</p>
                        </div>
                    </div>
                    <div className="col-md-4">
                        <div className="card-premium stat-card-premium h-100 p-4 text-center">
                            <div className="fs-1 mb-3">❌</div>
                            <h2 className="fw-bold mb-1 text-danger">{cancelledBookings}</h2>
                            <p className="text-muted mb-0 fw-semibold">Cancelled Bookings</p>
                        </div>
                    </div>
                </div>

                {/* Recent Bookings Section */}
                <h4 className="fw-bold mb-4 text-navy">Recent Bookings</h4>
                {recentBookings.length === 0 ? (
                    <div className="card-premium p-5 text-center">
                        <p className="text-muted mb-0 fs-5">No bookings found yet. Ready for an adventure?</p>
                    </div>
                ) : (
                    <div className="row g-4">
                        {recentBookings.map(booking => (
                            <div className="col-lg-6" key={booking.booking_id}>
                                <div className="card-premium p-4 h-100 border-start border-4" style={{ borderLeftColor: booking.status === 'Confirmed' ? '#198754' : '#dc3545' }}>
                                    <div className="d-flex justify-content-between align-items-center mb-3">
                                        <h5 className="fw-bold mb-0 text-navy text-truncate pe-2">
                                            {booking.train_name}
                                        </h5>
                                        <span className={`badge rounded-pill ${booking.status === 'Confirmed' ? 'bg-success bg-opacity-10 text-success' : 'bg-danger bg-opacity-10 text-danger'}`}>
                                            {booking.status}
                                        </span>
                                    </div>
                                    <div className="row g-2">
                                        <div className="col-7">
                                            <p className="text-muted small mb-1 fw-bold">Route</p>
                                            <p className="fw-semibold mb-2 text-truncate" title={`${booking.source_station} → ${booking.destination_station}`}>
                                                {booking.source_station} &rarr; {booking.destination_station}
                                            </p>
                                            <p className="text-muted small mb-1 fw-bold">Passenger</p>
                                            <p className="fw-semibold mb-0 text-truncate">{booking.passenger_name}</p>
                                        </div>
                                        <div className="col-5 text-end">
                                            <p className="text-muted small mb-1 fw-bold">Date</p>
                                            <p className="fw-semibold mb-2">{new Date(booking.booking_date).toLocaleDateString()}</p>
                                            <p className="text-muted small mb-1 fw-bold">Seat No.</p>
                                            <p className="fw-semibold mb-0 text-gold fs-5">{booking.seat_number}</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default Profile;
