/**
 * Admin Dashboard – Overview with stats and recent orders.
 */
import { useEffect, useState } from 'react';
import { FiShoppingBag, FiDollarSign, FiClock, FiUsers } from 'react-icons/fi';
import { subscribeToAllOrders } from '../../services/orderService';
import { formatPrice, formatDate, shortOrderId, CANCELLED_STATUS } from '../../utils/helpers';
import '../../styles/admin.css';

const AdminDashboard = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const unsubscribe = subscribeToAllOrders((data) => {
            setOrders(data);
            setLoading(false);
        });
        return () => unsubscribe();
    }, []);

    // Revenue: only Delivered orders (cancelled excluded)
    const revenueOrders = orders.filter(
        (o) => o.status === 'Delivered'
    );

    const totalOrders = orders.length;
    const activeOrders = orders.filter(
        (o) => o.status !== 'Delivered' && o.status !== CANCELLED_STATUS
    ).length;
    const todaySales = revenueOrders
        .filter((o) => {
            if (!o.createdAt) return false;
            const orderDate = o.createdAt.toDate ? o.createdAt.toDate() : new Date(o.createdAt);
            const today = new Date();
            return orderDate.toDateString() === today.toDateString();
        })
        .reduce((sum, o) => sum + (o.total || 0), 0);
    const totalRevenue = revenueOrders.reduce((sum, o) => sum + (o.total || 0), 0);

    if (loading) {
        return <div className="loader"><div className="spinner" /></div>;
    }

    return (
        <div className="admin-page">
            <h1>Dashboard</h1>

            {/* Stats */}
            <div className="stats-grid">
                <div className="stat-card">
                    <div className="stat-icon green"><FiShoppingBag /></div>
                    <div className="stat-info">
                        <h3>{totalOrders}</h3>
                        <p>Total Orders</p>
                    </div>
                </div>
                <div className="stat-card">
                    <div className="stat-icon amber"><FiClock /></div>
                    <div className="stat-info">
                        <h3>{activeOrders}</h3>
                        <p>Active Orders</p>
                    </div>
                </div>
                <div className="stat-card">
                    <div className="stat-icon blue"><FiDollarSign /></div>
                    <div className="stat-info">
                        <h3>{formatPrice(todaySales)}</h3>
                        <p>Today's Sales</p>
                    </div>
                </div>
                <div className="stat-card">
                    <div className="stat-icon red"><FiUsers /></div>
                    <div className="stat-info">
                        <h3>{formatPrice(totalRevenue)}</h3>
                        <p>Total Revenue</p>
                    </div>
                </div>
            </div>

            {/* Recent Orders */}
            <div className="admin-table-wrapper">
                <div className="admin-table-header">
                    <h2>Recent Orders</h2>
                </div>
                <table className="admin-table">
                    <thead>
                        <tr>
                            <th>Order ID</th>
                            <th>Customer</th>
                            <th>Items</th>
                            <th>Total</th>
                            <th>Status</th>
                            <th>Date</th>
                        </tr>
                    </thead>
                    <tbody>
                        {orders.slice(0, 10).map((order) => (
                            <tr key={order.id}>
                                <td><strong>{shortOrderId(order.id)}</strong></td>
                                <td>{order.customerInfo?.name || 'Guest'}</td>
                                <td>{order.items?.length || 0} item(s)</td>
                                <td>{formatPrice(order.total)}</td>
                                <td>
                                    <span className={`badge ${order.status === 'Delivered' ? 'badge-success' :
                                        order.status === CANCELLED_STATUS ? 'badge-error' :
                                            order.status === 'Preparing' || order.status === 'Out for Delivery' ? 'badge-primary' :
                                                'badge-warning'
                                        }`}>
                                        {order.status}
                                    </span>
                                </td>
                                <td style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                                    {order.createdAt ? formatDate(order.createdAt) : '—'}
                                </td>
                            </tr>
                        ))}
                        {orders.length === 0 && (
                            <tr>
                                <td colSpan="6" style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>
                                    No orders yet
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default AdminDashboard;
