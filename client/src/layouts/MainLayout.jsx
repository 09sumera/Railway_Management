import { Outlet, Link, useNavigate } from 'react-router-dom';
import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';

const MainLayout = () => {
    const { user, logout } = useContext(AuthContext);
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <div className="d-flex flex-column min-vh-100 bg-railway-full">
            <nav className="navbar navbar-expand-lg navbar-custom">
                <div className="container">
                    <Link className="navbar-brand navbar-brand-custom" to="/">🚆 Bharat Rail</Link>
                    <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav">
                        <span className="navbar-toggler-icon"></span>
                    </button>
                    <div className="collapse navbar-collapse" id="navbarNav">
                        <ul className="navbar-nav me-auto">
                            <li className="nav-item">
                                <Link className="nav-link nav-link-custom" to="/search">Search Trains</Link>
                            </li>
                            {user && (
                                <li className="nav-item">
                                    <Link className="nav-link nav-link-custom" to="/bookings">My Bookings</Link>
                                </li>
                            )}
                            {user && user.role === 'admin' && (
                                <li className="nav-item">
                                    <Link className="nav-link nav-link-custom text-gold" to="/admin">Admin Panel</Link>
                                </li>
                            )}
                        </ul>
                        <ul className="navbar-nav">
                            {user ? (
                                <li className="nav-item dropdown">
                                    <a className="nav-link nav-link-custom dropdown-toggle" href="#" id="navbarDropdown" role="button" data-bs-toggle="dropdown">
                                        {user.name}
                                    </a>
                                    <ul className="dropdown-menu dropdown-menu-end">
                                        <li><Link className="dropdown-item" to="/profile">Profile</Link></li>
                                        <li><hr className="dropdown-divider" /></li>
                                        <li><button className="dropdown-item text-danger" onClick={handleLogout}>Logout</button></li>
                                    </ul>
                                </li>
                            ) : (
                                <>
                                    <li className="nav-item">
                                        <Link className="nav-link nav-link-custom" to="/login">Login</Link>
                                    </li>
                                    <li className="nav-item ms-2">
                                        <Link className="btn btn-premium px-4" to="/register">Register</Link>
                                    </li>
                                </>
                            )}
                        </ul>
                    </div>
                </div>
            </nav>
            
            <main className="flex-grow-1 container py-4 content-above-bg">
                <Outlet />
            </main>
        </div>
    );
};

export default MainLayout;
