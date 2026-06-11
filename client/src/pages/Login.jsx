import { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import api from '../services/api';
import { AuthContext } from '../context/AuthContext';

const Login = () => {
    const [formData, setFormData] = useState({ email: '', password: '' });
    const { login } = useContext(AuthContext);
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const res = await api.post('/auth/login', formData);
            login(res.data);
            toast.success('Login successful!');
            if (res.data.role === 'admin') {
                navigate('/admin');
            } else {
                navigate('/');
            }
        } catch (error) {
            toast.error(error.response?.data?.message || 'Login failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="row justify-content-center align-items-center" style={{ minHeight: '80vh' }}>
            <div className="col-md-6 col-lg-5">
                <div className="glass-pane p-5">
                    <h2 className="text-center mb-4 fw-bold text-gold">Welcome Back</h2>
                    <form onSubmit={handleSubmit}>
                        <div className="mb-3">
                            <label className="form-label text-light">Email address</label>
                            <input 
                                type="email" 
                                className="form-control glass-input" 
                                name="email" 
                                value={formData.email} 
                                onChange={handleChange} 
                                required 
                            />
                        </div>
                        <div className="mb-4">
                            <label className="form-label text-light">Password</label>
                            <input 
                                type="password" 
                                className="form-control glass-input" 
                                name="password" 
                                value={formData.password} 
                                onChange={handleChange} 
                                required 
                            />
                        </div>
                        <button type="submit" className="btn btn-premium w-100 mb-4" disabled={loading}>
                            {loading ? <span className="spinner-border spinner-border-sm"></span> : 'Login'}
                        </button>
                    </form>
                    <div className="text-center mt-3">
                        <p className="mb-0 text-light opacity-75">Don't have an account? <Link to="/register" className="text-gold fw-bold text-decoration-none">Register here</Link></p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Login;
