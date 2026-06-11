import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import api from '../services/api';
import { jsPDF } from 'jspdf';

const MyBookings = () => {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    
    // Modal states
    const [showCancelModal, setShowCancelModal] = useState(false);
    const [showDetailsModal, setShowDetailsModal] = useState(false);
    const [selectedBooking, setSelectedBooking] = useState(null);
    const [actionLoading, setActionLoading] = useState(false);
    
    const navigate = useNavigate();

    const fetchBookings = async () => {
        try {
            const res = await api.get('/bookings/my-bookings');
            setBookings(res.data);
        } catch (error) {
            toast.error('Failed to load bookings');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchBookings();
    }, []);

    const formatINR = (amount) => {
        if (amount === undefined || amount === null) return '₹0.00';
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR'
        }).format(amount);
    };

    const handleRebook = () => {
        navigate('/search');
    };

    const promptCancel = (booking) => {
        setSelectedBooking(booking);
        setShowCancelModal(true);
    };

    const executeCancel = async () => {
        if (!selectedBooking) return;
        setActionLoading(true);
        try {
            await api.put(`/bookings/${selectedBooking.booking_id}/cancel`);
            toast.success('Booking cancelled successfully');
            setShowCancelModal(false);
            fetchBookings();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to cancel booking');
        } finally {
            setActionLoading(false);
        }
    };

    const viewDetails = (booking) => {
        setSelectedBooking(booking);
        setShowDetailsModal(true);
    };

    const downloadTicket = (booking) => {
        const doc = new jsPDF();
        
        doc.setFontSize(22);
        doc.setTextColor(26, 42, 108);
        doc.text('RailConnect Pass', 20, 20);
        
        doc.setFontSize(12);
        doc.setTextColor(0, 0, 0);
        doc.text(`Booking ID: ${booking.booking_id}`, 20, 35);
        doc.text(`Train: ${booking.train_name}`, 20, 45);
        
        doc.text(`Source: ${booking.source_station}`, 20, 55);
        doc.text(`Destination: ${booking.destination_station}`, 100, 55);
        
        doc.text(`Journey Date: ${new Date(booking.booking_date).toLocaleDateString()}`, 20, 65);
        doc.text(`Passenger Name: ${booking.passenger_name}`, 100, 65);
        
        doc.text(`Age: ${booking.age}`, 20, 75);
        doc.text(`Gender: ${booking.gender}`, 100, 75);
        
        doc.text(`Seat Number: ${booking.seat_number}`, 20, 85);
        doc.text(`Status: ${booking.status}`, 100, 85);
        
        doc.line(20, 95, 190, 95);
        
        doc.setFontSize(16);
        doc.setTextColor(42, 157, 143);
        doc.text(`Fare Amount: INR ${Number(booking.amount || 0).toFixed(2)}`, 20, 110);
        
        doc.save(`Ticket_${booking.booking_id}.pdf`);
    };

    if (loading) return <div className="text-center mt-5"><div className="spinner-border text-primary"></div></div>;

    return (
        <div>
            <h2 className="mb-4 text-primary fw-bold">My Bookings</h2>
            {bookings.length === 0 ? (
                <div className="card shadow-sm p-5 text-center border-0 rounded-4">
                    <h5 className="text-muted">You have no bookings yet.</h5>
                    <button className="btn btn-primary mt-3 mx-auto" onClick={() => navigate('/search')} style={{ maxWidth: '200px' }}>
                        Book a Ticket
                    </button>
                </div>
            ) : (
                <div className="table-responsive bg-white rounded-3 shadow-sm p-3">
                    <table className="table table-hover align-middle mb-0">
                        <thead className="table-light">
                            <tr>
                                <th>ID</th>
                                <th>Train Route</th>
                                <th>Passenger</th>
                                <th>Date & Seat</th>
                                <th>Status</th>
                                <th className="text-center">Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {bookings.map((booking) => (
                                <tr key={booking.booking_id}>
                                    <td className="fw-semibold text-secondary">#{booking.booking_id}</td>
                                    <td>
                                        <div className="fw-bold">{booking.train_name}</div>
                                        <small className="text-muted">{booking.source_station} &rarr; {booking.destination_station}</small>
                                    </td>
                                    <td>
                                        <div>{booking.passenger_name}</div>
                                        <small className="text-muted">{booking.age} yrs, {booking.gender.charAt(0)}</small>
                                    </td>
                                    <td>
                                        <div>{new Date(booking.booking_date).toLocaleDateString()}</div>
                                        <small className="text-muted">Seat: <span className="fw-bold text-dark">{booking.seat_number}</span></small>
                                    </td>
                                    <td>
                                        <span className={`badge rounded-pill ${booking.status === 'Booked' ? 'bg-success' : 'bg-danger'}`}>
                                            {booking.status}
                                        </span>
                                    </td>
                                    <td>
                                        <div className="d-flex justify-content-center gap-2">
                                            {booking.status === 'Booked' ? (
                                                <>
                                                    <button className="btn btn-sm btn-outline-primary" onClick={() => viewDetails(booking)} title="View Ticket">
                                                        <i className="bi bi-eye"></i>
                                                    </button>
                                                    <button className="btn btn-sm btn-outline-success" onClick={() => downloadTicket(booking)} title="Download Ticket">
                                                        <i className="bi bi-download"></i>
                                                    </button>
                                                    <button className="btn btn-sm btn-outline-danger" onClick={() => promptCancel(booking)} title="Cancel Booking">
                                                        <i className="bi bi-x-circle"></i>
                                                    </button>
                                                </>
                                            ) : (
                                                <>
                                                    <button className="btn btn-sm btn-outline-secondary" onClick={() => viewDetails(booking)} title="View Details">
                                                        <i className="bi bi-eye"></i>
                                                    </button>
                                                    <button className="btn btn-sm btn-outline-primary" onClick={handleRebook} title="Rebook">
                                                        <i className="bi bi-arrow-repeat"></i>
                                                    </button>
                                                </>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Cancel Confirmation Modal */}
            {showCancelModal && (
                <div className="modal fade show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }} tabIndex="-1">
                    <div className="modal-dialog modal-dialog-centered">
                        <div className="modal-content border-0 shadow">
                            <div className="modal-header bg-danger text-white">
                                <h5 className="modal-title"><i className="bi bi-exclamation-triangle-fill me-2"></i> Confirm Cancellation</h5>
                                <button type="button" className="btn-close btn-close-white" onClick={() => setShowCancelModal(false)}></button>
                            </div>
                            <div className="modal-body p-4">
                                <p className="mb-0 fs-5">Are you sure you want to cancel booking <strong>#{selectedBooking?.booking_id}</strong>?</p>
                                <p className="text-muted mt-2 mb-0 small">This action cannot be undone.</p>
                            </div>
                            <div className="modal-footer border-0 pb-4 pe-4">
                                <button type="button" className="btn btn-light" onClick={() => setShowCancelModal(false)} disabled={actionLoading}>Keep Booking</button>
                                <button type="button" className="btn btn-danger px-4" onClick={executeCancel} disabled={actionLoading}>
                                    {actionLoading ? <span className="spinner-border spinner-border-sm"></span> : 'Yes, Cancel'}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* View Details Modal */}
            {showDetailsModal && selectedBooking && (
                <div className="modal fade show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }} tabIndex="-1">
                    <div className="modal-dialog modal-dialog-centered">
                        <div className="modal-content border-0 shadow">
                            <div className="modal-header bg-primary text-white">
                                <h5 className="modal-title"><i className="bi bi-ticket-detailed me-2"></i> Ticket Details</h5>
                                <button type="button" className="btn-close btn-close-white" onClick={() => setShowDetailsModal(false)}></button>
                            </div>
                            <div className="modal-body p-4">
                                <div className="row g-3">
                                    <div className="col-6">
                                        <small className="text-muted d-block">Booking ID</small>
                                        <span className="fw-bold">#{selectedBooking.booking_id}</span>
                                    </div>
                                    <div className="col-6">
                                        <small className="text-muted d-block">Status</small>
                                        <span className={`badge rounded-pill ${selectedBooking.status === 'Booked' ? 'bg-success' : 'bg-danger'}`}>
                                            {selectedBooking.status}
                                        </span>
                                    </div>
                                    
                                    <div className="col-12 mt-3 mb-2"><hr className="m-0" /></div>
                                    
                                    <div className="col-12">
                                        <small className="text-muted d-block">Train</small>
                                        <span className="fw-bold">{selectedBooking.train_name}</span>
                                    </div>
                                    <div className="col-6">
                                        <small className="text-muted d-block">From</small>
                                        <span className="fw-bold">{selectedBooking.source_station}</span>
                                    </div>
                                    <div className="col-6">
                                        <small className="text-muted d-block">To</small>
                                        <span className="fw-bold">{selectedBooking.destination_station}</span>
                                    </div>
                                    <div className="col-6">
                                        <small className="text-muted d-block">Journey Date</small>
                                        <span className="fw-bold">{new Date(selectedBooking.booking_date).toLocaleDateString()}</span>
                                    </div>
                                    
                                    <div className="col-12 mt-3 mb-2"><hr className="m-0" /></div>
                                    
                                    <div className="col-12">
                                        <small className="text-muted d-block">Passenger Name</small>
                                        <span className="fw-bold">{selectedBooking.passenger_name}</span>
                                    </div>
                                    <div className="col-4">
                                        <small className="text-muted d-block">Age</small>
                                        <span className="fw-bold">{selectedBooking.age}</span>
                                    </div>
                                    <div className="col-4">
                                        <small className="text-muted d-block">Gender</small>
                                        <span className="fw-bold">{selectedBooking.gender}</span>
                                    </div>
                                    <div className="col-4">
                                        <small className="text-muted d-block">Seat</small>
                                        <span className="fw-bold">{selectedBooking.seat_number}</span>
                                    </div>

                                    <div className="col-12 mt-3 mb-2"><hr className="m-0" /></div>

                                    <div className="col-12 text-end">
                                        <small className="text-muted d-block">Total Fare</small>
                                        <span className="fs-4 fw-bold text-success">{formatINR(selectedBooking.amount || 0)}</span>
                                    </div>
                                </div>
                            </div>
                            <div className="modal-footer border-0">
                                <button type="button" className="btn btn-secondary" onClick={() => setShowDetailsModal(false)}>Close</button>
                                {selectedBooking.status === 'Booked' && (
                                    <button type="button" className="btn btn-success" onClick={() => downloadTicket(selectedBooking)}>
                                        <i className="bi bi-download me-2"></i>Download
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default MyBookings;
