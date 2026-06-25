/**
 * Order Confirmation Page – Displays order ID, items, and payment status.
 */
import { useEffect, useState } from 'react';
import { useParams, useSearchParams, useNavigate } from 'react-router-dom';
import { FiCheckCircle, FiXCircle, FiArrowRight } from 'react-icons/fi';
import { getOrder } from '../services/orderService';
import { formatPrice, shortOrderId } from '../utils/helpers';
import '../styles/auth.css';

const OrderConfirmation = () => {
    const { id } = useParams();
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(true);

    const paymentStatus = searchParams.get('status');

    useEffect(() => {
        const loadOrder = async () => {
            try {
                const data = await getOrder(id);
                setOrder(data);
            } catch (err) {
                console.error('Failed to load order:', err);
            } finally {
                setLoading(false);
            }
        };
        loadOrder();
    }, [id]);

    if (loading) {
        return (
            <div className="order-page">
                <div className="container">
                    <div className="loader"><div className="spinner" /></div>
                </div>
            </div>
        );
    }

    const isSuccess = paymentStatus !== 'failure';

    return (
        <div className="order-page">
            <div className="container">
                <div className="order-confirmation-card animate-fade-in-up">
                    {isSuccess ? (
                        <>
                            <div className="order-success-icon"><FiCheckCircle /></div>
                            <h1 style={{ color: 'var(--primary-dark)', marginBottom: '0.5rem' }}>Order Confirmed!</h1>
                            <p style={{ color: 'var(--text-secondary)' }}>
                                Your order {shortOrderId(id)} has been placed successfully.
                            </p>
                        </>
                    ) : (
                        <>
                            <div className="order-success-icon" style={{ color: 'var(--error)' }}><FiXCircle /></div>
                            <h1 style={{ color: 'var(--error)', marginBottom: '0.5rem' }}>Payment Failed</h1>
                            <p style={{ color: 'var(--text-secondary)' }}>
                                Your payment could not be processed. You can retry or choose Cash on Delivery.
                            </p>
                        </>
                    )}

                    {order && (
                        <div className="order-details">
                            <div className="order-detail-row">
                                <span>Order ID</span>
                                <strong>{shortOrderId(id)}</strong>
                            </div>
                            <div className="order-detail-row">
                                <span>Items</span>
                                <span>{order.items?.length} item(s)</span>
                            </div>
                            <div className="order-detail-row">
                                <span>Order Type</span>
                                <span style={{ textTransform: 'capitalize' }}>{order.orderType}</span>
                            </div>
                            <div className="order-detail-row">
                                <span>Payment</span>
                                <span style={{ textTransform: 'capitalize' }}>{order.paymentMethod}</span>
                            </div>
                            <div className="order-detail-row" style={{ fontWeight: 700, fontSize: '1.1rem', color: 'var(--primary)' }}>
                                <span>Total</span>
                                <span>{formatPrice(order.total)}</span>
                            </div>
                        </div>
                    )}

                    <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', marginTop: '2rem', flexWrap: 'wrap' }}>
                        <button className="btn btn-primary" onClick={() => navigate(`/order-tracking/${id}`)}>
                            Track Order <FiArrowRight />
                        </button>
                        <button className="btn btn-secondary" onClick={() => navigate('/menu')}>
                            Order More
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default OrderConfirmation;
