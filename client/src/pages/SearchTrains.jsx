import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import api from '../services/api';

const formatINR = (amount) =>
    new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR'
    }).format(amount);

const SearchTrains = () => {
    const [searchParams, setSearchParams] = useState({ source: '', destination: '', date: '' });
    const [trains, setTrains] = useState([]);
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleChange = (e) => {
        setSearchParams({ ...searchParams, [e.target.name]: e.target.value });
    };

    const handleSearch = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const { source, destination, date } = searchParams;
            const res = await api.get(`/trains?source=${source}&destination=${destination}&date=${date}`);
            setTrains(res.data);
            if (res.data.length === 0) {
                toast.info('No trains found for this route and date.');
            }
        } catch (error) {
            toast.error('Failed to search trains');
        } finally {
            setLoading(false);
        }
    };

    // Load all trains initially
    useEffect(() => {
        const loadAllTrains = async () => {
            try {
                const res = await api.get('/trains');
                setTrains(res.data);
            } catch (error) {
                console.error('Failed to load trains');
            }
        };
        loadAllTrains();
    }, []);

    const formatDateTime = (dateString, selectedDateStr) => {
        const d = new Date(dateString);
        if (selectedDateStr) {
            const selectedDate = new Date(selectedDateStr);
            d.setFullYear(selectedDate.getFullYear(), selectedDate.getMonth(), selectedDate.getDate());
        }
        const options = { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' };
        return d.toLocaleDateString(undefined, options);
    };

    return (
        <div className="py-2">
            <h2 className="mb-4 text-navy fw-bold text-center">Find Your Train</h2>
            <div className="card-premium p-4 mb-5">
                <form onSubmit={handleSearch} className="row g-3">
                    <div className="col-md-4">
                        <label className="form-label">Source Station</label>
                        <input type="text" className="form-control" name="source" placeholder="e.g. New York" value={searchParams.source} onChange={handleChange} required />
                    </div>
                    <div className="col-md-4">
                        <label className="form-label">Destination Station</label>
                        <input type="text" className="form-control" name="destination" placeholder="e.g. Washington DC" value={searchParams.destination} onChange={handleChange} required />
                    </div>
                    <div className="col-md-3">
                        <label className="form-label">Date of Journey</label>
                        <input type="date" className="form-control" name="date" value={searchParams.date} onChange={handleChange} required />
                    </div>
                    <div className="col-md-3 d-flex align-items-end">
                        <button type="submit" className="btn btn-premium w-100 shadow-sm" disabled={loading}>
                            {loading ? <span className="spinner-border spinner-border-sm"></span> : 'Search'}
                        </button>
                    </div>
                </form>
            </div>

            <h4 className="mb-4 fw-bold text-navy">Available Trains</h4>
            {trains.length === 0 ? (
                <div className="alert alert-info rounded-3 shadow-sm border-0">No trains available. Please adjust your search criteria.</div>
            ) : (
                <div className="row">
                    {trains.map(train => (
                        <div key={train.train_id} className="col-md-6 col-lg-4 mb-4">
                            <div className="card-premium h-100 d-flex flex-column">
                                <div className="card-header-premium d-flex justify-content-between align-items-center">
                                    <h5 className="mb-0 fw-bold">{train.train_name}</h5>
                                    <span className="badge bg-light text-navy rounded-pill">#{train.train_id}</span>
                                </div>
                                <div className="card-body p-4 flex-grow-1">
                                    <p className="card-text mb-1"><strong>From:</strong> {train.source_station}</p>
                                    <p className="card-text mb-1"><strong>To:</strong> {train.destination_station}</p>
                                    <hr />
                                    <p className="card-text mb-1"><small><strong>Departure:</strong> {formatDateTime(train.departure_time, searchParams.date)}</small></p>
                                    <p className="card-text mb-2"><small><strong>Arrival:</strong> {formatDateTime(train.arrival_time, searchParams.date)}</small></p>
                                    <div className="d-flex justify-content-between align-items-center mt-4">
                                        <span className="badge bg-success bg-opacity-10 text-success px-3 py-2 rounded-pill">Seats: {train.available_seats}</span>
                                        <span className="fs-4 fw-bold text-gold">{formatINR(train.fare)}</span>
                                    </div>
                                </div>
                                <div className="p-3 bg-white border-top border-light">
                                    <button 
                                        className="btn btn-premium w-100" 
                                        onClick={() => navigate(`/book/${train.train_id}${searchParams.date ? `?date=${searchParams.date}` : ''}`)}
                                        disabled={train.available_seats === 0}
                                    >
                                        {train.available_seats === 0 ? 'Fully Booked' : 'Book Ticket'}
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default SearchTrains;
