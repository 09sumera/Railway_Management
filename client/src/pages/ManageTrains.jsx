import { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import api from '../services/api';

const formatINR = (amount) =>
    new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR'
    }).format(amount);

const ManageTrains = () => {
    const [trains, setTrains] = useState([]);
    const [loading, setLoading] = useState(true);
    const [formData, setFormData] = useState({
        train_name: '', source_station: '', destination_station: '', 
        departure_time: '', arrival_time: '', total_seats: '', fare: ''
    });

    const fetchTrains = async () => {
        try {
            const res = await api.get('/trains');
            setTrains(res.data);
        } catch (error) {
            toast.error('Failed to load trains');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTrains();
    }, []);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleAddTrain = async (e) => {
        e.preventDefault();
        try {
            await api.post('/admin/trains', formData);
            toast.success('Train added successfully');
            setFormData({
                train_name: '', source_station: '', destination_station: '', 
                departure_time: '', arrival_time: '', total_seats: '', fare: ''
            });
            fetchTrains();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to add train');
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this train?')) return;
        try {
            await api.delete(`/admin/trains/${id}`);
            toast.success('Train deleted successfully');
            fetchTrains();
        } catch (error) {
            toast.error('Failed to delete train');
        }
    };

    const formatDateTimeLocal = (dateStr) => {
        const d = new Date(dateStr);
        return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
    };

    if (loading) return <div className="text-center mt-5"><div className="spinner-border"></div></div>;

    return (
        <div>
            <h2 className="mb-4">Manage Trains</h2>
            
            <div className="card shadow-sm mb-5">
                <div className="card-header bg-primary text-white">Add New Train</div>
                <div className="card-body">
                    <form onSubmit={handleAddTrain} className="row g-3">
                        <div className="col-md-6">
                            <label className="form-label">Train Name</label>
                            <input type="text" className="form-control" name="train_name" value={formData.train_name} onChange={handleChange} required />
                        </div>
                        <div className="col-md-3">
                            <label className="form-label">Total Seats</label>
                            <input type="number" className="form-control" name="total_seats" value={formData.total_seats} onChange={handleChange} required />
                        </div>
                        <div className="col-md-3">
                            <label className="form-label">Fare (₹)</label>
                            <input type="number" step="0.01" className="form-control" name="fare" value={formData.fare} onChange={handleChange} required />
                        </div>
                        <div className="col-md-6">
                            <label className="form-label">Source Station</label>
                            <input type="text" className="form-control" name="source_station" value={formData.source_station} onChange={handleChange} required />
                        </div>
                        <div className="col-md-6">
                            <label className="form-label">Destination Station</label>
                            <input type="text" className="form-control" name="destination_station" value={formData.destination_station} onChange={handleChange} required />
                        </div>
                        <div className="col-md-6">
                            <label className="form-label">Departure Time</label>
                            <input type="datetime-local" className="form-control" name="departure_time" value={formData.departure_time} onChange={handleChange} required />
                        </div>
                        <div className="col-md-6">
                            <label className="form-label">Arrival Time</label>
                            <input type="datetime-local" className="form-control" name="arrival_time" value={formData.arrival_time} onChange={handleChange} required />
                        </div>
                        <div className="col-12 mt-4">
                            <button type="submit" className="btn btn-primary">Add Train</button>
                        </div>
                    </form>
                </div>
            </div>

            <h4>All Trains</h4>
            <div className="table-responsive">
                <table className="table table-hover bg-white shadow-sm">
                    <thead className="table-dark">
                        <tr>
                            <th>ID</th>
                            <th>Name</th>
                            <th>Route</th>
                            <th>Departure</th>
                            <th>Seats (Avail/Total)</th>
                            <th>Fare</th>
                            <th>Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {trains.map((t) => (
                            <tr key={t.train_id}>
                                <td>{t.train_id}</td>
                                <td>{t.train_name}</td>
                                <td>{t.source_station} &rarr; {t.destination_station}</td>
                                <td>{new Date(t.departure_time).toLocaleString()}</td>
                                <td>{t.available_seats} / {t.total_seats}</td>
                                <td>{formatINR(t.fare)}</td>
                                <td>
                                    <button className="btn btn-sm btn-outline-danger" onClick={() => handleDelete(t.train_id)}>Delete</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default ManageTrains;
