import { Outlet, Link, useNavigate } from 'react-router-dom';
import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';

const AdminLayout = () => {
    const { logout } = useContext(AuthContext);
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <div className="d-flex min-vh-100">
            <div className="bg-dark text-white p-3" style={{ width: '250px' }}>
                <h4 className="border-bottom pb-2 mb-4">🚆 Admin Panel</h4>
                <ul className="nav flex-column">
                    <li className="nav-item mb-2">
                        <Link to="/admin" className="nav-link text-white">Dashboard</Link>
                    </li>
                    <li className="nav-item mb-2">
                        <Link to="/admin/trains" className="nav-link text-white">Manage Trains</Link>
                    </li>
                    <li className="nav-item mb-2">
                        <Link to="/admin/bookings" className="nav-link text-white">Manage Bookings</Link>
                    </li>
                    <li className="nav-item mb-2">
                        <Link to="/admin/users" className="nav-link text-white">Manage Users</Link>
                    </li>
                    <li className="nav-item mt-4">
                        <Link to="/" className="nav-link text-info">← Back to Site</Link>
                    </li>
                    <li className="nav-item mt-2">
                        <button onClick={handleLogout} className="btn btn-outline-danger w-100 text-start">Logout</button>
                    </li>
                </ul>
            </div>
            
            <div className="flex-grow-1 bg-light">
                <nav className="navbar navbar-expand-lg navbar-light bg-white border-bottom px-4">
                    <span className="navbar-brand mb-0 h1">RailConnect Administration</span>
                </nav>
                <main className="p-4">
                    <Outlet />
                </main>
            </div>
        </div>
    );
};

export default AdminLayout;
