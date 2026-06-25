/**
 * Login Page – Email/password authentication with forgot password.
 */
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { GiPizzaSlice } from 'react-icons/gi';
import { FiMail, FiLock, FiArrowLeft } from 'react-icons/fi';
import { useAuth } from '../contexts/AuthContext';
import { resetPassword } from '../services/authService';
import toast from 'react-hot-toast';
import '../styles/auth.css';

const Login = () => {
    const navigate = useNavigate();
    const { login } = useAuth();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    // Forgot password state
    const [showForgot, setShowForgot] = useState(false);
    const [resetEmail, setResetEmail] = useState('');
    const [resetLoading, setResetLoading] = useState(false);
    const [resetSent, setResetSent] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (!email || !password) {
            setError('Please fill in all fields');
            return;
        }

        setLoading(true);
        try {
            await login(email, password);
            toast.success('Welcome back!');
            navigate('/');
        } catch (err) {
            console.error('Login error:', err);
            const msg =
                err.code === 'auth/user-not-found'
                    ? 'No account found with this email'
                    : err.code === 'auth/wrong-password'
                        ? 'Incorrect password'
                        : err.code === 'auth/invalid-credential'
                            ? 'Invalid email or password'
                            : 'Login failed. Please try again.';
            setError(msg);
        } finally {
            setLoading(false);
        }
    };

    const handleResetPassword = async (e) => {
        e.preventDefault();
        setError('');

        if (!resetEmail) {
            setError('Please enter your email address');
            return;
        }

        setResetLoading(true);
        try {
            await resetPassword(resetEmail);
            setResetSent(true);
            toast.success('Password reset email sent!');
        } catch (err) {
            console.error('Reset error:', err);
            const msg =
                err.code === 'auth/user-not-found'
                    ? 'No account found with this email'
                    : err.code === 'auth/invalid-email'
                        ? 'Invalid email address'
                        : 'Failed to send reset email. Please try again.';
            setError(msg);
        } finally {
            setResetLoading(false);
        }
    };

    // ── Forgot Password View ──
    if (showForgot) {
        return (
            <div className="auth-page">
                <div className="auth-card">
                    <div className="auth-header">
                        <div className="auth-logo"><GiPizzaSlice /></div>
                        <h1>Reset Password</h1>
                        <p>We'll send a reset link to your email</p>
                    </div>

                    {error && <div className="auth-error">{error}</div>}

                    {resetSent ? (
                        <div className="auth-success">
                            <p>✅ Reset link sent to <strong>{resetEmail}</strong></p>
                            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '0.5rem' }}>
                                Check your inbox and spam folder. The link will expire in 1 hour.
                            </p>
                            <button
                                className="btn btn-primary btn-lg"
                                style={{ width: '100%', marginTop: '1.5rem' }}
                                onClick={() => { setShowForgot(false); setResetSent(false); setError(''); }}
                            >
                                <FiArrowLeft style={{ marginRight: 6 }} /> Back to Login
                            </button>
                        </div>
                    ) : (
                        <form className="auth-form" onSubmit={handleResetPassword}>
                            <div className="form-group">
                                <label className="form-label"><FiMail style={{ marginRight: 6 }} />Email</label>
                                <input
                                    type="email"
                                    className="form-input"
                                    placeholder="you@example.com"
                                    value={resetEmail}
                                    onChange={(e) => setResetEmail(e.target.value)}
                                    required
                                />
                            </div>

                            <button type="submit" className="btn btn-primary btn-lg" disabled={resetLoading}>
                                {resetLoading ? 'Sending...' : 'Send Reset Link'}
                            </button>
                        </form>
                    )}

                    {!resetSent && (
                        <div className="auth-footer">
                            <button
                                className="auth-link-btn"
                                onClick={() => { setShowForgot(false); setError(''); }}
                            >
                                <FiArrowLeft style={{ marginRight: 4 }} /> Back to Login
                            </button>
                        </div>
                    )}
                </div>
            </div>
        );
    }

    // ── Login View ──
    return (
        <div className="auth-page">
            <div className="auth-card">
                <div className="auth-header">
                    <div className="auth-logo"><GiPizzaSlice /></div>
                    <h1>Welcome Back</h1>
                    <p>Sign in to your Pizza Bite account</p>
                </div>

                {error && <div className="auth-error">{error}</div>}

                <form className="auth-form" onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label className="form-label"><FiMail style={{ marginRight: 6 }} />Email</label>
                        <input
                            type="email"
                            className="form-input"
                            placeholder="you@example.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label"><FiLock style={{ marginRight: 6 }} />Password</label>
                        <input
                            type="password"
                            className="form-input"
                            placeholder="Enter your password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                        <button
                            type="button"
                            className="auth-link-btn forgot-link"
                            onClick={() => { setShowForgot(true); setResetEmail(email); setError(''); }}
                        >
                            Forgot password?
                        </button>
                    </div>

                    <button type="submit" className="btn btn-primary btn-lg" disabled={loading}>
                        {loading ? 'Signing in...' : 'Sign In'}
                    </button>
                </form>

                <div className="auth-divider">or</div>

                <button
                    className="btn btn-secondary"
                    style={{ width: '100%' }}
                    onClick={() => navigate('/menu')}
                >
                    Continue as Guest
                </button>

                <div className="auth-footer">
                    Don't have an account? <Link to="/register">Create one</Link>
                </div>
            </div>
        </div>
    );
};

export default Login;
