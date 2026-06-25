/**
 * ErrorBoundary – Catches unhandled React errors and shows a recovery UI.
 */
import { Component } from 'react';

class ErrorBoundary extends Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false, error: null };
    }

    static getDerivedStateFromError(error) {
        return { hasError: true, error };
    }

    componentDidCatch(error, info) {
        console.error('ErrorBoundary caught:', error, info.componentStack);
    }

    handleReload = () => {
        window.location.href = '/';
    };

    render() {
        if (this.state.hasError) {
            return (
                <div style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    minHeight: '100vh',
                    padding: '2rem',
                    textAlign: 'center',
                    background: '#fafafa',
                    fontFamily: 'Inter, system-ui, sans-serif',
                }}>
                    <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>😵</div>
                    <h1 style={{ fontSize: '1.5rem', marginBottom: '0.5rem', color: '#1a1a2e' }}>
                        Something went wrong
                    </h1>
                    <p style={{ color: '#666', marginBottom: '1.5rem', maxWidth: '400px' }}>
                        An unexpected error occurred. Please try refreshing the page.
                    </p>
                    <button
                        onClick={this.handleReload}
                        style={{
                            padding: '0.75rem 2rem',
                            background: '#2d6a4f',
                            color: '#fff',
                            border: 'none',
                            borderRadius: '8px',
                            fontSize: '1rem',
                            fontWeight: 600,
                            cursor: 'pointer',
                        }}
                    >
                        Go to Home
                    </button>
                </div>
            );
        }

        return this.props.children;
    }
}

export default ErrorBoundary;
