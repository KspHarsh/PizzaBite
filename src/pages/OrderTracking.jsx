/**
 * Order Tracking Page – Real-time order status with timeline and cancel support.
 */
import { useEffect, useState, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { FiCheckCircle, FiClock, FiTruck, FiPackage, FiXCircle, FiAlertTriangle, FiInbox } from 'react-icons/fi';
import { subscribeToOrder, cancelOrder } from '../services/orderService';
import {
    formatPrice, formatDate, shortOrderId,
    ORDER_STATUSES, CANCELLED_STATUS, getStatusIndex, isCancellable
} from '../utils/helpers';
import toast from 'react-hot-toast';
import '../styles/auth.css';

const statusIcons = [<FiInbox />, <FiCheckCircle />, <FiClock />, <FiTruck />, <FiPackage />];

/** Format remaining milliseconds as mm:ss */
const formatCountdown = (ms) => {
    if (ms <= 0) return '0:00';
    const totalSec = Math.ceil(ms / 1000);
    const min = Math.floor(totalSec / 60);
    const sec = totalSec % 60;
    return `${min}:${sec.toString().padStart(2, '0')}`;
};

const OrderTracking = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(true);
    const [cancelling, setCancelling] = useState(false);
    const [showCancelConfirm, setShowCancelConfirm] = useState(false);
    const [cancelInfo, setCancelInfo] = useState({ allowed: false, remainingMs: 0 });
    const timerRef = useRef(null);

    useEffect(() => {
        const unsubscribe = subscribeToOrder(id, (data) => {
            setOrder(data);
            setLoading(false);
        });
        return () => unsubscribe();
    }, [id]);

    // Countdown timer — updates every second
    const updateCancelInfo = useCallback(() => {
        if (!order) return;
        const info = isCancellable(order.status, order.createdAt);
        setCancelInfo(info);
        if (!info.allowed && timerRef.current) {
            clearInterval(timerRef.current);
            timerRef.current = null;
        }
    }, [order]);

    useEffect(() => {
        updateCancelInfo();
        if (timerRef.current) clearInterval(timerRef.current);
        timerRef.current = setInterval(updateCancelInfo, 1000);
        return () => { if (timerRef.current) clearInterval(timerRef.current); };
    }, [updateCancelInfo]);

    const handleCancelOrder = async () => {
        setCancelling(true);
        try {
            await cancelOrder(id, 'User');
            toast.success('Order cancelled successfully');
            setShowCancelConfirm(false);
        } catch (err) {
            console.error('Failed to cancel order:', err);
            toast.error('Failed to cancel order. Please try again.');
        } finally {
            setCancelling(false);
        }
    };

    if (loading) {
        return (
            <div className="order-page">
                <div className="container">
                    <div className="loader"><div className="spinner" /></div>
                </div>
            </div>
        );
    }

    if (!order) {
        return (
            <div className="order-page">
                <div className="container" style={{ textAlign: 'center', paddingTop: '4rem' }}>
                    <h2>Order not found</h2>
                    <p style={{ color: 'var(--text-secondary)' }}>The order you're looking for doesn't exist.</p>
                    <button className="btn btn-primary" style={{ marginTop: '1rem' }} onClick={() => navigate('/')}>
                        Go Home
                    </button>
                </div>
            </div>
        );
    }

    const isCancelled = order.status === CANCELLED_STATUS;
    const currentIndex = getStatusIndex(order.status);
    const { allowed: canCancel, remainingMs } = cancelInfo;
    // Show expired message if the order is in a cancellable status but time ran out
    const showExpiredMsg = !canCancel && !isCancelled
        && ['Waiting Confirmation', 'Confirmed'].includes(order.status);

    return (
        <div className="order-page">
            <div className="container" style={{ maxWidth: '700px' }}>
                <div className="order-confirmation-card">
                    <h1 style={{ color: isCancelled ? 'var(--error)' : 'var(--primary-dark)', marginBottom: '0.25rem', fontSize: '1.5rem' }}>
                        Order {shortOrderId(id)}
                    </h1>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                        {order.createdAt ? formatDate(order.createdAt) : 'Just now'}
                    </p>

                    {/* Cancelled Banner */}
                    {isCancelled ? (
                        <div className="cancel-banner animate-fade-in-up">
                            <div className="cancel-banner-icon"><FiXCircle /></div>
                            <h2>Order Cancelled</h2>
                            <p>This order has been cancelled{order.cancelledBy ? ` by ${order.cancelledBy}` : ''} and will not be processed.</p>
                        </div>
                    ) : (
                        /* Order Timeline */
                        <div className="order-timeline">
                            {ORDER_STATUSES.map((status, i) => {
                                const isCompleted = i < currentIndex;
                                const isActive = i === currentIndex;
                                return (
                                    <div
                                        key={status}
                                        className={`timeline-step ${isCompleted ? 'completed' : ''} ${isActive ? 'active' : ''}`}
                                    >
                                        <div className="timeline-dot">{statusIcons[i]}</div>
                                        <span className="timeline-label">{status}</span>
                                    </div>
                                );
                            })}
                        </div>
                    )}

                    {/* Order Items */}
                    <div className="order-details">
                        <h3 style={{ marginBottom: '0.75rem', fontSize: '1rem' }}>Order Items</h3>
                        {order.items?.map((item, i) => (
                            <div key={i} className="order-detail-row">
                                <span>{item.name} × {item.quantity}</span>
                                <span>{formatPrice(item.price * item.quantity)}</span>
                            </div>
                        ))}
                        <div className="order-detail-row" style={{ fontWeight: 700, borderTop: '1px solid var(--border-light)', marginTop: '0.5rem', paddingTop: '0.5rem', color: 'var(--primary)' }}>
                            <span>Total</span>
                            <span>{formatPrice(order.total)}</span>
                        </div>
                    </div>

                    {/* Action Buttons */}
                    <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
                        <button className="btn btn-secondary" onClick={() => navigate('/menu')}>
                            Order Again
                        </button>
                        {canCancel && (
                            <button
                                className="btn btn-cancel"
                                onClick={() => setShowCancelConfirm(true)}
                            >
                                <FiXCircle /> Cancel ({formatCountdown(remainingMs)})
                            </button>
                        )}
                    </div>

                    {/* Expired message */}
                    {showExpiredMsg && (
                        <p className="cancel-expired-msg">
                            ⏱ Order can only be cancelled within 10 minutes.
                        </p>
                    )}
                </div>
            </div>

            {/* Cancel Confirmation Modal */}
            {showCancelConfirm && (
                <div className="admin-modal-overlay" onClick={() => !cancelling && setShowCancelConfirm(false)}>
                    <div className="admin-modal cancel-confirm-modal animate-fade-in-up" onClick={(e) => e.stopPropagation()}>
                        <div className="cancel-confirm-icon"><FiAlertTriangle /></div>
                        <h2>Cancel this order?</h2>
                        <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
                            This action cannot be undone. Your order will not be prepared.
                        </p>
                        <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center' }}>
                            <button
                                className="btn btn-secondary"
                                onClick={() => setShowCancelConfirm(false)}
                                disabled={cancelling}
                            >
                                Keep Order
                            </button>
                            <button
                                className="btn btn-cancel"
                                onClick={handleCancelOrder}
                                disabled={cancelling}
                            >
                                {cancelling ? 'Cancelling…' : 'Yes, Cancel'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default OrderTracking;
