/**
 * NotFound – 404 page for unknown routes.
 */
import { useNavigate } from 'react-router-dom';

const NotFound = () => {
    const navigate = useNavigate();

    return (
        <div style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            minHeight: '100vh',
            padding: '2rem',
            textAlign: 'center',
            background: 'var(--bg-secondary)',
        }}>
            <div style={{ fontSize: '5rem', marginBottom: '1rem' }}>🍕</div>
            <h1 style={{ fontSize: '3rem', fontWeight: 800, color: 'var(--primary-dark)', marginBottom: '0.5rem' }}>
                404
            </h1>
            <p style={{ fontSize: '1.1rem', color: 'var(--text-secondary)', marginBottom: '2rem', maxWidth: '400px' }}>
                This page doesn't exist — but our pizza does! Head back and grab a slice.
            </p>
            <button
                className="btn btn-primary btn-lg"
                onClick={() => navigate('/')}
            >
                Back to Home
            </button>
        </div>
    );
};

export default NotFound;
