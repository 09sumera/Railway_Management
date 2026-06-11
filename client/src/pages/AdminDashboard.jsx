import { useState, useEffect } from 'react';
import api from '../services/api';
import { Link } from 'react-router-dom';

const formatINR = (amount) =>
    new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR'
    }).format(amount);

const AdminDashboard = () => {
    const [stats, setStats] = useState({ total_revenue: 0, total_bookings: 0 });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const res = await api.get('/admin/revenue');
                setStats(res.data);
            } catch (error) {
                console.error('Failed to fetch stats', error);
            } finally {
                setLoading(false);
            }
        };
        fetchStats();
    }, []);

    if (loading) return <div className="text-center mt-5"><div className="spinner-border text-primary"></div></div>;

    return (
        <div>
            <h2 className="mb-4">Admin Dashboard</h2>
            <div className="row">
                <div className="col-md-6 mb-4">
                    <div className="card text-white bg-primary shadow">
                        <div className="card-body">
                            <h5 className="card-title">Total Revenue</h5>
                            <p className="card-text display-4">{formatINR(Number(stats.total_revenue))}</p>
                        </div>
                    </div>
                </div>
                <div className="col-md-6 mb-4">
                    <div className="card text-white bg-success shadow">
                        <div className="card-body">
                            <h5 className="card-title">Total Confirmed Bookings</h5>
                            <p className="card-text display-4">{stats.total_bookings}</p>
                        </div>
                    </div>
                </div>
            </div>

            <div className="row mt-4">
                <div className="col-md-4 mb-3">
                    <div className="card shadow-sm border-info">
                        <div className="card-body text-center">
                            <h4>Trains</h4>
                            <p className="text-muted">Manage train schedules and routes</p>
                            <Link to="/admin/trains" className="btn btn-outline-info w-100">Go to Trains</Link>
                        </div>
                    </div>
                </div>
                <div className="col-md-4 mb-3">
                    <div className="card shadow-sm border-warning">
                        <div className="card-body text-center">
                            <h4>Bookings</h4>
                            <p className="text-muted">View all user bookings</p>
                            <Link to="/admin/bookings" className="btn btn-outline-warning w-100">Go to Bookings</Link>
                        </div>
                    </div>
                </div>
                <div className="col-md-4 mb-3">
                    <div className="card shadow-sm border-secondary">
                        <div className="card-body text-center">
                            <h4>Users</h4>
                            <p className="text-muted">Manage registered users</p>
                            <Link to="/admin/users" className="btn btn-outline-secondary w-100">Go to Users</Link>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
