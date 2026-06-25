/**
 * Register Page – New user registration.
 */
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { GiPizzaSlice } from 'react-icons/gi';
import { FiMail, FiLock, FiUser, FiPhone } from 'react-icons/fi';
import { useAuth } from '../contexts/AuthContext';
import { isValidEmail, isValidPhone } from '../utils/helpers';
import toast from 'react-hot-toast';
import '../styles/auth.css';

const Register = () => {
    const navigate = useNavigate();
    const { register } = useAuth();
    const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', confirmPassword: '' });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        // Validation
        if (!form.name || !form.email || !form.password) {
            setError('Name, email, and password are required');
            return;
        }
        if (!isValidEmail(form.email)) {
            setError('Please enter a valid email address');
            return;
        }
        if (form.phone && !isValidPhone(form.phone)) {
            setError('Please enter a valid 10-digit phone number');
            return;
        }
        if (form.password.length < 6) {
            setError('Password must be at least 6 characters');
            return;
        }
        if (form.password !== form.confirmPassword) {
            setError('Passwords do not match');
            return;
        }

        setLoading(true);
        try {
            await register(form.email, form.password, form.name, form.phone);
            toast.success('Account created successfully!');
            navigate('/');
        } catch (err) {
            console.error('Registration error:', err);
            const errorMessages = {
                'auth/email-already-in-use': 'An account already exists with this email',
                'auth/weak-password': 'Password is too weak (min 6 characters)',
                'auth/invalid-email': 'Invalid email address',
                'auth/operation-not-allowed': 'Email/Password sign-in is not enabled. Please enable it in Firebase Console → Authentication → Sign-in method.',
                'auth/network-request-failed': 'Network error. Please check your internet connection.',
                'auth/too-many-requests': 'Too many attempts. Please try again later.',
                'auth/configuration-not-found': 'Firebase Auth is not set up. Please enable Email/Password in Firebase Console → Authentication → Sign-in method.',
            };
            setError(errorMessages[err.code] || `Registration failed: ${err.message}`);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-page">
            <div className="auth-card">
                <div className="auth-header">
                    <div className="auth-logo"><GiPizzaSlice /></div>
                    <h1>Create Account</h1>
                    <p>Join Pizza Bite Cafe today</p>
                </div>

                {error && <div className="auth-error">{error}</div>}

                <form className="auth-form" onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label className="form-label"><FiUser style={{ marginRight: 6 }} />Full Name</label>
                        <input
                            type="text"
                            className="form-input"
                            name="name"
                            placeholder="John Doe"
                            value={form.name}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label"><FiMail style={{ marginRight: 6 }} />Email</label>
                        <input
                            type="email"
                            className="form-input"
                            name="email"
                            placeholder="you@example.com"
                            value={form.email}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label"><FiPhone style={{ marginRight: 6 }} />Phone (Optional)</label>
                        <input
                            type="tel"
                            className="form-input"
                            name="phone"
                            placeholder="9876543210"
                            value={form.phone}
                            onChange={handleChange}
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label"><FiLock style={{ marginRight: 6 }} />Password</label>
                        <input
                            type="password"
                            className="form-input"
                            name="password"
                            placeholder="Min 6 characters"
                            value={form.password}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label"><FiLock style={{ marginRight: 6 }} />Confirm Password</label>
                        <input
                            type="password"
                            className="form-input"
                            name="confirmPassword"
                            placeholder="Repeat password"
                            value={form.confirmPassword}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <button type="submit" className="btn btn-primary btn-lg" disabled={loading}>
                        {loading ? 'Creating Account...' : 'Create Account'}
                    </button>
                </form>

                <div className="auth-footer">
                    Already have an account? <Link to="/login">Sign In</Link>
                </div>
            </div>
        </div>
    );
};

export default Register;
