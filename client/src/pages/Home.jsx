import { Link } from 'react-router-dom';

const Home = () => {
    return (
        <div className="row align-items-center h-100 mt-5">
            <div className="col-md-6 text-center text-md-start mb-5 mb-md-0">
                <h1 className="display-4 fw-bold text-primary mb-3">Welcome to RailConnect</h1>
                <p className="lead text-muted mb-4">
                    Your one-stop solution for booking train tickets seamlessly. Experience fast, reliable, and comfortable journeys.
                </p>
                <div className="d-grid gap-2 d-md-flex justify-content-md-start">
                    <Link to="/search" className="btn btn-primary btn-lg px-4 me-md-2">Book a Ticket</Link>
                    <Link to="/register" className="btn btn-outline-secondary btn-lg px-4">Create Account</Link>
                </div>
            </div>
            <div className="col-md-6">
                <img 
                    src="https://images.unsplash.com/photo-1474487548417-781cb71495f3?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80" 
                    alt="Train" 
                    className="img-fluid rounded shadow-lg"
                />
            </div>
        </div>
    );
};

export default Home;
