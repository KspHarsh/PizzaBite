/**
 * Order History Page – List of past orders for the logged-in user.
 */
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiPackage } from 'react-icons/fi';
import { useAuth } from '../contexts/AuthContext';
import { getUserOrders } from '../services/orderService';
import { formatPrice, formatDate, shortOrderId } from '../utils/helpers';
import '../styles/auth.css';

const OrderHistory = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadOrders = async () => {
            if (!user) return;
            try {
                const data = await getUserOrders(user.uid);
                setOrders(data);
            } catch (err) {
                console.error('Failed to load orders:', err);
            } finally {
                setLoading(false);
            }
        };
        loadOrders();
    }, [user]);

    if (loading) {
        return (
            <div className="order-page">
                <div className="container">
                    <div className="loader"><div className="spinner" /></div>
                </div>
            </div>
        );
    }

    return (
        <div className="order-page">
            <div className="container" style={{ maxWidth: '800px' }}>
                <h1 style={{ marginBottom: 'var(--space-xl)', color: 'var(--primary-dark)' }}>My Orders</h1>

                {orders.length === 0 ? (
                    <div className="cart-empty">
                        <div className="cart-empty-icon"><FiPackage /></div>
                        <h2>No orders yet</h2>
                        <p>You haven't placed any orders. Start exploring our menu!</p>
                        <button className="btn btn-primary" style={{ marginTop: '1rem' }} onClick={() => navigate('/menu')}>
                            Browse Menu
                        </button>
                    </div>
                ) : (
                    <div className="order-history-list">
                        {orders.map((order) => (
                            <div
                                key={order.id}
                                className="order-history-card"
                                onClick={() => navigate(`/order-tracking/${order.id}`)}
                            >
                                <div className="order-history-info">
                                    <h3>Order {shortOrderId(order.id)}</h3>
                                    <p>
                                        {order.items?.length} item(s) · {order.createdAt ? formatDate(order.createdAt) : 'Just now'}
                                    </p>
                                </div>
                                <div className="order-history-right">
                                    <span className="order-amount">{formatPrice(order.total)}</span>
                                    <div>
                                        <span className={`badge ${order.status === 'Delivered' ? 'badge-success' :
                                            order.status === 'Cancelled' ? 'badge-error' :
                                                order.status === 'Preparing' || order.status === 'Out for Delivery' ? 'badge-primary' :
                                                    'badge-warning'
                                            }`}>
                                            {order.status}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default OrderHistory;
