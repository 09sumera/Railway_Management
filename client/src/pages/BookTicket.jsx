import { useState, useEffect } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import api from '../services/api';

const formatINR = (amount) =>
    new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR'
    }).format(amount);

const BookTicket = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const selectedDateStr = searchParams.get('date');
    const [train, setTrain] = useState(null);
    const [passengers, setPassengers] = useState([{ name: '', age: '', gender: 'Male' }]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const fetchTrain = async () => {
            try {
                const res = await api.get(`/trains/${id}`);
                setTrain(res.data);
            } catch (error) {
                toast.error('Train not found');
                navigate('/search');
            }
        };
        fetchTrain();
    }, [id, navigate]);

    const handlePassengerChange = (index, e) => {
        const newPassengers = [...passengers];
        newPassengers[index][e.target.name] = e.target.value;
        setPassengers(newPassengers);
    };

    const addPassenger = () => {
        if (passengers.length >= 6) {
            toast.warning('Maximum 6 passengers allowed per booking');
            return;
        }
        setPassengers([...passengers, { name: '', age: '', gender: 'Male' }]);
    };

    const removePassenger = (index) => {
        const newPassengers = passengers.filter((_, i) => i !== index);
        setPassengers(newPassengers);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const res = await api.post('/bookings', { train_id: id, passengers });
            toast.success('Tickets booked successfully!');
            navigate('/bookings');
        } catch (error) {
            toast.error(error.response?.data?.message || 'Booking failed');
        } finally {
            setLoading(false);
        }
    };

    if (!train) return <div className="text-center mt-5"><div className="spinner-border"></div></div>;

    const totalFare = train.fare * passengers.length;

    const formatDateTime = (dateString, selectedDateStr) => {
        const d = new Date(dateString);
        if (selectedDateStr) {
            const selectedDate = new Date(selectedDateStr);
            d.setFullYear(selectedDate.getFullYear(), selectedDate.getMonth(), selectedDate.getDate());
        }
        return d.toLocaleString();
    };

    return (
        <div className="row g-4 py-2">
            <div className="col-lg-4 order-lg-2">
                <div className="card-premium mb-4 border-0">
                    <div className="card-header-premium h5 mb-0 d-flex justify-content-between align-items-center">
                        <span>Journey Summary</span>
                        <span className="badge bg-gold text-navy rounded-pill"><i className="bi bi-train-front"></i></span>
                    </div>
                    <div className="card-body p-4">
                        <h4 className="fw-bold text-navy mb-3">{train.train_name}</h4>
                        
                        <div className="d-flex justify-content-between mb-2">
                            <span className="text-muted small">From</span>
                            <span className="fw-semibold">{train.source_station}</span>
                        </div>
                        <div className="d-flex justify-content-between mb-3">
                            <span className="text-muted small">To</span>
                            <span className="fw-semibold">{train.destination_station}</span>
                        </div>
                        
                        <hr className="my-3 opacity-10" />
                        
                        <div className="mb-2">
                            <span className="text-muted small d-block">Departure</span>
                            <span className="fw-semibold">{formatDateTime(train.departure_time, selectedDateStr)}</span>
                        </div>
                        <div className="mb-3">
                            <span className="text-muted small d-block">Arrival</span>
                            <span className="fw-semibold">{formatDateTime(train.arrival_time, selectedDateStr)}</span>
                        </div>

                        <hr className="my-3 opacity-10" />

                        <div className="d-flex justify-content-between align-items-center mb-1">
                            <span className="text-muted small">Fare per passenger</span>
                            <span>{formatINR(train.fare)}</span>
                        </div>
                        <div className="d-flex justify-content-between align-items-center">
                            <span className="text-muted small">Available Seats</span>
                            <span className="badge bg-success bg-opacity-10 text-success rounded-pill px-2">{train.available_seats}</span>
                        </div>
                    </div>
                </div>
                
                <div className="card-premium mt-4 position-sticky" style={{ top: '20px' }}>
                    <div className="card-body text-center p-4">
                        <h6 className="text-uppercase text-muted fw-bold tracking-wide mb-2">Total Amount</h6>
                        <h2 className="text-gold fw-bold mb-1">{formatINR(totalFare)}</h2>
                        <p className="text-muted small mb-0">For {passengers.length} passenger(s)</p>
                    </div>
                </div>
            </div>

            <div className="col-lg-8 order-lg-1">
                <div className="card-premium">
                    <div className="card-header-premium h5 mb-0">Passenger Details</div>
                    <div className="card-body p-4">
                        <form onSubmit={handleSubmit}>
                            {passengers.map((passenger, index) => (
                                <div key={index} className="row border border-light rounded-3 p-3 mb-4 bg-light bg-opacity-50 position-relative">
                                    <div className="col-12 mb-3 d-flex justify-content-between align-items-center border-bottom pb-2">
                                        <strong className="text-navy">Passenger {index + 1}</strong>
                                        {passengers.length > 1 && (
                                            <button type="button" className="btn btn-sm btn-outline-danger rounded-pill px-3" onClick={() => removePassenger(index)}>Remove</button>
                                        )}
                                    </div>
                                    <div className="col-md-6 mb-3">
                                        <label className="form-label text-muted small fw-bold">Full Name</label>
                                        <input type="text" className="form-control" name="name" value={passenger.name} onChange={(e) => handlePassengerChange(index, e)} required />
                                    </div>
                                    <div className="col-md-3 mb-3">
                                        <label className="form-label text-muted small fw-bold">Age</label>
                                        <input type="number" className="form-control" name="age" min="1" max="120" value={passenger.age} onChange={(e) => handlePassengerChange(index, e)} required />
                                    </div>
                                    <div className="col-md-3 mb-3">
                                        <label className="form-label text-muted small fw-bold">Gender</label>
                                        <select className="form-select" name="gender" value={passenger.gender} onChange={(e) => handlePassengerChange(index, e)}>
                                            <option value="Male">Male</option>
                                            <option value="Female">Female</option>
                                            <option value="Other">Other</option>
                                        </select>
                                    </div>
                                </div>
                            ))}

                            <button type="button" className="btn btn-premium-outline mb-4 rounded-pill" onClick={addPassenger}>+ Add Another Passenger</button>
                            
                            <hr className="my-4 opacity-10" />
                            
                            <div className="d-grid gap-2">
                                <button type="submit" className="btn btn-premium btn-lg py-3 fs-5" disabled={loading || passengers.length === 0}>
                                    {loading ? <span className="spinner-border spinner-border-sm"></span> : `Confirm Booking & Pay ${formatINR(totalFare)}`}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default BookTicket;
