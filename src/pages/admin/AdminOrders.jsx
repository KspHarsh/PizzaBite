/**
 * Admin Orders – View all orders, update status, and view full order details.
 */
import { useEffect, useState } from 'react';
import { FiX, FiMapPin, FiPhone, FiMail, FiUser, FiPackage, FiCreditCard, FiClock } from 'react-icons/fi';
import { subscribeToAllOrders, updateOrderStatus } from '../../services/orderService';
import { updatePaymentStatus } from '../../services/paymentService';
import { formatPrice, formatDate, shortOrderId, ORDER_STATUSES, CANCELLED_STATUS } from '../../utils/helpers';
import toast from 'react-hot-toast';
import '../../styles/admin.css';

const AdminOrders = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all');
    const [selectedOrder, setSelectedOrder] = useState(null);

    useEffect(() => {
        const unsubscribe = subscribeToAllOrders((data) => {
            setOrders(data);
            setLoading(false);
        });
        return () => unsubscribe();
    }, []);

    const handleStatusChange = async (orderId, newStatus) => {
        try {
            await updateOrderStatus(orderId, newStatus);
            toast.success(`Order updated to "${newStatus}"`);
        } catch (err) {
            toast.error('Failed to update status');
            console.error(err);
        }
    };

    const filteredOrders = filter === 'all'
        ? orders
        : orders.filter((o) => o.status === filter);

    if (loading) return <div className="loader"><div className="spinner" /></div>;

    return (
        <div className="admin-page">
            <h1>Order Management</h1>

            {/* Filter Tabs */}
            <div style={{ display: 'flex', gap: '0.5rem', marginBottom: 'var(--space-xl)', flexWrap: 'wrap' }}>
                {['all', ...ORDER_STATUSES, CANCELLED_STATUS].map((s) => (
                    <button
                        key={s}
                        className={`category-btn ${filter === s ? 'active' : ''}`}
                        onClick={() => setFilter(s)}
                    >
                        {s === 'all' ? 'All' : s}
                        {s !== 'all' && ` (${orders.filter((o) => o.status === s).length})`}
                    </button>
                ))}
            </div>

            <div className="admin-table-wrapper">
                <div className="admin-table-header">
                    <h2>Orders ({filteredOrders.length})</h2>
                </div>
                <table className="admin-table">
                    <thead>
                        <tr>
                            <th>Order ID</th>
                            <th>Customer</th>
                            <th>Items</th>
                            <th>Total</th>
                            <th>Type</th>
                            <th>Payment</th>
                            <th>Status</th>
                            <th>Date</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredOrders.map((order) => (
                            <tr
                                key={order.id}
                                onClick={() => setSelectedOrder(order)}
                                style={{ cursor: 'pointer' }}
                                className="clickable-row"
                            >
                                <td><strong>{shortOrderId(order.id)}</strong></td>
                                <td>{order.customerInfo?.name || 'Guest'}</td>
                                <td>{order.items?.length || 0}</td>
                                <td><strong>{formatPrice(order.total)}</strong></td>
                                <td style={{ textTransform: 'capitalize' }}>{order.orderType}</td>
                                <td>
                                    <span style={{ textTransform: 'capitalize' }}>{order.paymentMethod}</span>
                                </td>
                                <td onClick={(e) => e.stopPropagation()}>
                                    <select
                                        className="status-select"
                                        value={order.status}
                                        onChange={(e) => handleStatusChange(order.id, e.target.value)}
                                    >
                                        {[...ORDER_STATUSES, CANCELLED_STATUS].map((s) => (
                                            <option key={s} value={s}>{s}</option>
                                        ))}
                                    </select>
                                </td>
                                <td style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                                    {order.createdAt ? formatDate(order.createdAt) : '—'}
                                </td>
                            </tr>
                        ))}
                        {filteredOrders.length === 0 && (
                            <tr><td colSpan="8" style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>No orders found</td></tr>
                        )}
                    </tbody>
                </table>
            </div>

            {/* ── Order Detail Modal ── */}
            {selectedOrder && (
                <div className="admin-modal-overlay" onClick={() => setSelectedOrder(null)}>
                    <div className="admin-modal order-detail-modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '640px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                            <h2 style={{ margin: 0 }}>Order {shortOrderId(selectedOrder.id)}</h2>
                            <button
                                onClick={() => setSelectedOrder(null)}
                                style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '1.2rem', color: 'var(--text-secondary)' }}
                            >
                                <FiX />
                            </button>
                        </div>

                        {/* Status & Date */}
                        <div className="order-detail-section">
                            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
                                <span className={`badge ${selectedOrder.status === 'Delivered' ? 'badge-success' :
                                    selectedOrder.status === 'Cancelled' ? 'badge-error' : 'badge-primary'
                                    }`}>
                                    {selectedOrder.status}
                                </span>
                                <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                                    <FiClock /> {selectedOrder.createdAt ? formatDate(selectedOrder.createdAt) : '—'}
                                </span>
                            </div>

                            {/* Update status inline */}
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                <span style={{ fontWeight: 600, fontSize: '0.85rem' }}>Update Status:</span>
                                <select
                                    className="status-select"
                                    value={selectedOrder.status}
                                    onChange={(e) => {
                                        handleStatusChange(selectedOrder.id, e.target.value);
                                        setSelectedOrder({ ...selectedOrder, status: e.target.value });
                                    }}
                                    style={{ flex: 1, maxWidth: '220px' }}
                                >
                                    {[...ORDER_STATUSES, CANCELLED_STATUS].map((s) => (
                                        <option key={s} value={s}>{s}</option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        {/* Customer Info */}
                        <div className="order-detail-section">
                            <h3 style={{ fontSize: '0.95rem', fontWeight: 700, marginBottom: '0.75rem', color: 'var(--primary-dark)' }}>
                                <FiUser style={{ marginRight: 6 }} /> Customer Information
                            </h3>
                            <div className="detail-grid">
                                <div className="detail-item">
                                    <FiUser className="detail-icon" />
                                    <div>
                                        <span className="detail-label">Name</span>
                                        <span className="detail-value">{selectedOrder.customerInfo?.name || 'Guest'}</span>
                                    </div>
                                </div>
                                <div className="detail-item">
                                    <FiMail className="detail-icon" />
                                    <div>
                                        <span className="detail-label">Email</span>
                                        <span className="detail-value">{selectedOrder.customerInfo?.email || '—'}</span>
                                    </div>
                                </div>
                                {selectedOrder.customerInfo?.phone && (
                                    <div className="detail-item">
                                        <FiPhone className="detail-icon" />
                                        <div>
                                            <span className="detail-label">Phone</span>
                                            <span className="detail-value">{selectedOrder.customerInfo.phone}</span>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Delivery Address */}
                        {selectedOrder.orderType === 'delivery' && selectedOrder.address && (
                            <div className="order-detail-section">
                                <h3 style={{ fontSize: '0.95rem', fontWeight: 700, marginBottom: '0.75rem', color: 'var(--primary-dark)' }}>
                                    <FiMapPin style={{ marginRight: 6 }} /> Delivery Address
                                </h3>
                                <div style={{ background: 'var(--bg-light)', padding: '0.75rem 1rem', borderRadius: 'var(--radius)', fontSize: '0.9rem', lineHeight: 1.6 }}>
                                    <div>{selectedOrder.address.line1}</div>
                                    {selectedOrder.address.line2 && <div>{selectedOrder.address.line2}</div>}
                                    <div>
                                        {selectedOrder.address.city && `${selectedOrder.address.city} `}
                                        {selectedOrder.address.pincode && `- ${selectedOrder.address.pincode}`}
                                    </div>
                                </div>
                            </div>
                        )}

                        {selectedOrder.orderType === 'pickup' && (
                            <div className="order-detail-section">
                                <h3 style={{ fontSize: '0.95rem', fontWeight: 700, marginBottom: '0.5rem', color: 'var(--primary-dark)' }}>
                                    <FiPackage style={{ marginRight: 6 }} /> Order Type
                                </h3>
                                <span className="badge badge-primary">🏪 Pickup</span>
                            </div>
                        )}

                        {/* Ordered Items */}
                        <div className="order-detail-section">
                            <h3 style={{ fontSize: '0.95rem', fontWeight: 700, marginBottom: '0.75rem', color: 'var(--primary-dark)' }}>
                                <FiPackage style={{ marginRight: 6 }} /> Ordered Items ({selectedOrder.items?.length || 0})
                            </h3>
                            <div className="order-items-list">
                                {selectedOrder.items?.map((item, idx) => (
                                    <div key={idx} className="order-item-row">
                                        {item.image ? (
                                            <img src={item.image} alt={item.name} className="order-item-img" />
                                        ) : (
                                            <div className="order-item-img order-item-placeholder">🍕</div>
                                        )}
                                        <div className="order-item-info">
                                            <span className="order-item-name">{item.name}</span>
                                            <span className="order-item-qty">Qty: {item.quantity}</span>
                                        </div>
                                        <div className="order-item-price">
                                            {formatPrice(item.price * item.quantity)}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Payment Summary */}
                        <div className="order-detail-section" style={{ borderTop: '2px solid var(--primary)', paddingTop: '1rem' }}>
                            <h3 style={{ fontSize: '0.95rem', fontWeight: 700, marginBottom: '0.75rem', color: 'var(--primary-dark)' }}>
                                <FiCreditCard style={{ marginRight: 6 }} /> Payment Summary
                            </h3>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', fontSize: '0.9rem' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                    <span>Subtotal</span>
                                    <span>{formatPrice(selectedOrder.subtotal)}</span>
                                </div>
                                {selectedOrder.deliveryCharge > 0 && (
                                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                        <span>Delivery</span>
                                        <span>{formatPrice(selectedOrder.deliveryCharge)}</span>
                                    </div>
                                )}
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: '1.05rem', color: 'var(--primary)', paddingTop: '0.5rem', borderTop: '1px solid var(--border-light)' }}>
                                    <span>Total</span>
                                    <span>{formatPrice(selectedOrder.total)}</span>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '0.25rem', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                                    <span>Payment Method</span>
                                    <span style={{ fontWeight: 600 }}>{selectedOrder.paymentMethod === 'UPI_QR' ? '📱 UPI QR' : selectedOrder.paymentMethod === 'cod' ? '💵 COD' : selectedOrder.paymentMethod}</span>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', alignItems: 'center' }}>
                                    <span>Payment Status</span>
                                    <span className={`badge ${selectedOrder.paymentStatus === 'Confirmed' ? 'badge-success' : selectedOrder.paymentStatus === 'Rejected' ? 'badge-error' : 'badge-warning'}`} style={{ fontSize: '0.75rem' }}>
                                        {selectedOrder.paymentStatus || '—'}
                                    </span>
                                </div>
                                {/* Payment Verification Buttons */}
                                {selectedOrder.paymentStatus && selectedOrder.paymentStatus !== 'Confirmed' && selectedOrder.paymentStatus !== 'Rejected' && selectedOrder.paymentStatus !== 'Cancelled' && (
                                    <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.75rem', paddingTop: '0.75rem', borderTop: '1px dashed var(--border-light)' }}>
                                        <button
                                            className="btn btn-primary"
                                            style={{ flex: 1, fontSize: '0.85rem' }}
                                            onClick={async () => {
                                                try {
                                                    await updatePaymentStatus(selectedOrder.id, 'Confirmed');
                                                    setSelectedOrder({ ...selectedOrder, paymentStatus: 'Confirmed' });
                                                    toast.success('Payment confirmed');
                                                } catch (err) {
                                                    toast.error('Failed to update payment');
                                                }
                                            }}
                                        >
                                            ✅ Confirm Payment
                                        </button>
                                        <button
                                            className="btn btn-cancel"
                                            style={{ flex: 1, fontSize: '0.85rem' }}
                                            onClick={async () => {
                                                try {
                                                    await updatePaymentStatus(selectedOrder.id, 'Rejected');
                                                    setSelectedOrder({ ...selectedOrder, paymentStatus: 'Rejected' });
                                                    toast.success('Payment rejected');
                                                } catch (err) {
                                                    toast.error('Failed to update payment');
                                                }
                                            }}
                                        >
                                            ❌ Reject
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="admin-modal-actions" style={{ marginTop: '1.5rem' }}>
                            <button className="btn btn-secondary" onClick={() => setSelectedOrder(null)}>Close</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminOrders;
