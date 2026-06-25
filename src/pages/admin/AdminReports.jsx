/**
 * Admin Reports – Sales reports with custom date range and PDF export.
 * Revenue only counts delivered, non-cancelled orders.
 */
import { useEffect, useState } from 'react';
import { FiBarChart2, FiCalendar, FiTrendingUp, FiXCircle, FiDownload } from 'react-icons/fi';
import { getAllOrders } from '../../services/orderService';
import { formatPrice, CANCELLED_STATUS } from '../../utils/helpers';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import '../../styles/admin.css';

/** Revenue = Delivered orders that are NOT cancelled */
const isRevenueOrder = (o) =>
    o.status === 'Delivered' && o.status !== CANCELLED_STATUS;

const AdminReports = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);

    // Date range state
    const today = new Date();
    const [rangeFrom, setRangeFrom] = useState(() => {
        const d = new Date();
        d.setDate(d.getDate() - 7);
        return d.toISOString().split('T')[0];
    });
    const [rangeTo, setRangeTo] = useState(() => today.toISOString().split('T')[0]);

    useEffect(() => {
        const loadOrders = async () => {
            try {
                const data = await getAllOrders();
                setOrders(data);
            } catch (err) {
                console.error('Failed to load orders:', err);
            } finally {
                setLoading(false);
            }
        };
        loadOrders();
    }, []);

    const todayStr = today.toDateString();

    const getOrderDate = (order) => {
        if (!order.createdAt) return null;
        return order.createdAt.toDate ? order.createdAt.toDate() : new Date(order.createdAt);
    };

    // Helper to check if date is in range
    const isInRange = (date) => {
        if (!date) return false;
        const from = new Date(rangeFrom);
        from.setHours(0, 0, 0, 0);
        const to = new Date(rangeTo);
        to.setHours(23, 59, 59, 999);
        return date >= from && date <= to;
    };

    // All orders
    const cancelledOrders = orders.filter((o) => o.status === CANCELLED_STATUS);
    const revenueOrders = orders.filter(isRevenueOrder);

    // ── Today ──
    const todayAll = orders.filter((o) => getOrderDate(o)?.toDateString() === todayStr);
    const todayRevOrders = todayAll.filter(isRevenueOrder);
    const todayRevenue = todayRevOrders.reduce((s, o) => s + (o.total || 0), 0);
    const todayCancelled = todayAll.filter((o) => o.status === CANCELLED_STATUS).length;

    // ── Custom Range ──
    const rangeOrders = orders.filter((o) => isInRange(getOrderDate(o)));
    const rangeRevOrders = rangeOrders.filter(isRevenueOrder);
    const rangeRevenue = rangeRevOrders.reduce((s, o) => s + (o.total || 0), 0);
    const rangeCancelled = rangeOrders.filter((o) => o.status === CANCELLED_STATUS).length;
    const rangeCOD = rangeOrders.filter((o) => o.paymentMethod === 'cod').length;
    const rangeUPI = rangeOrders.filter((o) => o.paymentMethod === 'UPI_QR').length;

    // ── All Time ──
    const totalRevenue = revenueOrders.reduce((s, o) => s + (o.total || 0), 0);
    const avgOrderValue = revenueOrders.length > 0 ? totalRevenue / revenueOrders.length : 0;

    // ── Last 7 Days (for chart-like breakdown) ──
    const last7Days = [];
    for (let i = 6; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        const ds = d.toDateString();
        const dayAll = orders.filter((o) => getOrderDate(o)?.toDateString() === ds);
        const dayValid = dayAll.filter((o) => o.status !== CANCELLED_STATUS);
        const dayRevenue = dayAll.filter(isRevenueOrder).reduce((s, o) => s + (o.total || 0), 0);
        last7Days.push({
            label: d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' }),
            orders: dayValid.length,
            revenue: dayRevenue,
        });
    }

    // ── PDF Generation ──
    const generatePDF = (type) => {
        const doc = new jsPDF();
        const pageWidth = doc.internal.pageSize.getWidth();

        // Header
        doc.setFontSize(20);
        doc.setTextColor(40, 40, 40);
        doc.text('Pizza Bite Cafe', pageWidth / 2, 20, { align: 'center' });
        doc.setFontSize(12);
        doc.setTextColor(100);
        doc.text('Sales Report', pageWidth / 2, 28, { align: 'center' });

        let yPos = 38;

        if (type === 'range') {
            doc.setFontSize(10);
            doc.setTextColor(80);
            doc.text(`Period: ${rangeFrom} to ${rangeTo}`, pageWidth / 2, yPos, { align: 'center' });
            yPos += 10;

            // Summary table
            autoTable(doc, {
                startY: yPos,
                head: [['Metric', 'Value']],
                body: [
                    ['Total Orders', String(rangeOrders.length)],
                    ['Delivered Orders', String(rangeRevOrders.length)],
                    ['Cancelled Orders', String(rangeCancelled)],
                    ['COD Orders', String(rangeCOD)],
                    ['UPI Orders', String(rangeUPI)],
                    ['Total Revenue', `Rs. ${rangeRevenue.toFixed(2)}`],
                    ['Avg. Order Value', `Rs. ${rangeRevOrders.length > 0 ? (rangeRevenue / rangeRevOrders.length).toFixed(2) : '0.00'}`],
                ],
                theme: 'grid',
                headStyles: { fillColor: [255, 107, 53] },
                styles: { fontSize: 10 },
            });

            yPos = doc.lastAutoTable.finalY + 10;

            // Order details table
            if (rangeOrders.length > 0) {
                doc.setFontSize(12);
                doc.text('Order Details', 14, yPos);
                yPos += 4;

                autoTable(doc, {
                    startY: yPos,
                    head: [['#', 'Date', 'Customer', 'Amount', 'Payment', 'Status']],
                    body: rangeOrders.map((o, i) => [
                        String(i + 1),
                        getOrderDate(o)?.toLocaleDateString('en-IN') || '—',
                        o.customerInfo?.name || 'Guest',
                        `Rs. ${(o.total || 0).toFixed(2)}`,
                        o.paymentMethod === 'UPI_QR' ? 'UPI' : 'COD',
                        o.status,
                    ]),
                    theme: 'striped',
                    headStyles: { fillColor: [255, 107, 53] },
                    styles: { fontSize: 8 },
                    columnStyles: { 0: { cellWidth: 10 } },
                });
            }

            doc.save(`PizzaBite_Report_${rangeFrom}_to_${rangeTo}.pdf`);

        } else {
            // All-time report
            doc.setFontSize(10);
            doc.setTextColor(80);
            doc.text('All-Time Report', pageWidth / 2, yPos, { align: 'center' });
            yPos += 10;

            autoTable(doc, {
                startY: yPos,
                head: [['Metric', 'Value']],
                body: [
                    ['Total Orders', String(orders.length)],
                    ['Delivered Orders', String(revenueOrders.length)],
                    ['Cancelled Orders', String(cancelledOrders.length)],
                    ['Total Revenue', `Rs. ${totalRevenue.toFixed(2)}`],
                    ['Avg. Order Value', `Rs. ${avgOrderValue.toFixed(2)}`],
                ],
                theme: 'grid',
                headStyles: { fillColor: [255, 107, 53] },
                styles: { fontSize: 10 },
            });

            yPos = doc.lastAutoTable.finalY + 10;

            // All orders table
            if (orders.length > 0) {
                doc.setFontSize(12);
                doc.text('All Orders', 14, yPos);
                yPos += 4;

                autoTable(doc, {
                    startY: yPos,
                    head: [['#', 'Date', 'Customer', 'Amount', 'Payment', 'Status']],
                    body: orders.map((o, i) => [
                        String(i + 1),
                        getOrderDate(o)?.toLocaleDateString('en-IN') || '—',
                        o.customerInfo?.name || 'Guest',
                        `Rs. ${(o.total || 0).toFixed(2)}`,
                        o.paymentMethod === 'UPI_QR' ? 'UPI' : 'COD',
                        o.status,
                    ]),
                    theme: 'striped',
                    headStyles: { fillColor: [255, 107, 53] },
                    styles: { fontSize: 8 },
                    columnStyles: { 0: { cellWidth: 10 } },
                });
            }

            doc.save('PizzaBite_AllTime_Report.pdf');
        }
    };

    if (loading) return <div className="loader"><div className="spinner" /></div>;

    return (
        <div className="admin-page">
            <h1>Sales Reports</h1>

            {/* Summary Stats */}
            <div className="stats-grid" style={{ marginBottom: 'var(--space-2xl)' }}>
                <div className="stat-card">
                    <div className="stat-icon green"><FiCalendar /></div>
                    <div className="stat-info">
                        <h3>{formatPrice(todayRevenue)}</h3>
                        <p>Today ({todayRevOrders.length} delivered, {todayCancelled} cancelled)</p>
                    </div>
                </div>
                <div className="stat-card">
                    <div className="stat-icon blue"><FiBarChart2 /></div>
                    <div className="stat-info">
                        <h3>{formatPrice(totalRevenue)}</h3>
                        <p>All-Time Revenue ({revenueOrders.length} orders)</p>
                    </div>
                </div>
                <div className="stat-card">
                    <div className="stat-icon amber"><FiTrendingUp /></div>
                    <div className="stat-info">
                        <h3>{formatPrice(avgOrderValue)}</h3>
                        <p>Avg. Order Value</p>
                    </div>
                </div>
                <div className="stat-card">
                    <div className="stat-icon red"><FiXCircle /></div>
                    <div className="stat-info">
                        <h3>{cancelledOrders.length}</h3>
                        <p>Total Cancelled</p>
                    </div>
                </div>
            </div>

            {/* Custom Date Range */}
            <div className="report-card" style={{ marginBottom: 'var(--space-xl)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1rem' }}>
                    <h3>📅 Custom Range Report</h3>
                    <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                        <button className="btn btn-primary" style={{ fontSize: '0.85rem' }} onClick={() => generatePDF('range')}>
                            <FiDownload style={{ marginRight: 4 }} /> Download PDF
                        </button>
                        <button className="btn btn-secondary" style={{ fontSize: '0.85rem' }} onClick={() => generatePDF('all')}>
                            <FiDownload style={{ marginRight: 4 }} /> All-Time PDF
                        </button>
                    </div>
                </div>

                <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap', marginBottom: '1rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <label style={{ fontSize: '0.85rem', fontWeight: 600 }}>From:</label>
                        <input type="date" className="form-input" value={rangeFrom} onChange={(e) => setRangeFrom(e.target.value)} style={{ width: 'auto' }} />
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <label style={{ fontSize: '0.85rem', fontWeight: 600 }}>To:</label>
                        <input type="date" className="form-input" value={rangeTo} onChange={(e) => setRangeTo(e.target.value)} style={{ width: 'auto' }} />
                    </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '0.75rem', marginBottom: '1rem' }}>
                    <div className="report-stat-mini">
                        <span className="report-stat-value">{rangeOrders.length}</span>
                        <span className="report-stat-label">Total Orders</span>
                    </div>
                    <div className="report-stat-mini">
                        <span className="report-stat-value">{formatPrice(rangeRevenue)}</span>
                        <span className="report-stat-label">Revenue</span>
                    </div>
                    <div className="report-stat-mini">
                        <span className="report-stat-value">{rangeCOD}</span>
                        <span className="report-stat-label">COD</span>
                    </div>
                    <div className="report-stat-mini">
                        <span className="report-stat-value">{rangeUPI}</span>
                        <span className="report-stat-label">UPI</span>
                    </div>
                    <div className="report-stat-mini">
                        <span className="report-stat-value" style={{ color: 'var(--error)' }}>{rangeCancelled}</span>
                        <span className="report-stat-label">Cancelled</span>
                    </div>
                </div>

                {/* Orders in range */}
                {rangeOrders.length > 0 ? (
                    <div style={{ overflowX: 'auto' }}>
                        <table className="admin-table" style={{ fontSize: '0.85rem' }}>
                            <thead>
                                <tr>
                                    <th>#</th>
                                    <th>Date</th>
                                    <th>Customer</th>
                                    <th>Amount</th>
                                    <th>Payment</th>
                                    <th>Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {rangeOrders.map((o, i) => (
                                    <tr key={o.id}>
                                        <td>{i + 1}</td>
                                        <td>{getOrderDate(o)?.toLocaleDateString('en-IN') || '—'}</td>
                                        <td>{o.customerInfo?.name || 'Guest'}</td>
                                        <td>{formatPrice(o.total || 0)}</td>
                                        <td>{o.paymentMethod === 'UPI_QR' ? '📱 UPI' : '💵 COD'}</td>
                                        <td>
                                            <span className={`badge ${o.status === 'Delivered' ? 'badge-success' : o.status === 'Cancelled' ? 'badge-error' : 'badge-warning'}`} style={{ fontSize: '0.75rem' }}>
                                                {o.status}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <p style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: '2rem 0' }}>No orders in this date range.</p>
                )}
            </div>

            <div className="report-grid">
                {/* Last 7 Days */}
                <div className="report-card">
                    <h3>📊 Last 7 Days</h3>
                    {last7Days.map((day, i) => (
                        <div key={i} className="report-row">
                            <span>{day.label}</span>
                            <span>{day.orders} orders · {formatPrice(day.revenue)}</span>
                        </div>
                    ))}
                </div>

                {/* All time */}
                <div className="report-card">
                    <h3>📈 All Time</h3>
                    <div className="report-row">
                        <span>Total Orders</span>
                        <span>{orders.length}</span>
                    </div>
                    <div className="report-row">
                        <span>Delivered</span>
                        <span>{revenueOrders.length}</span>
                    </div>
                    <div className="report-row">
                        <span>Cancelled</span>
                        <span style={{ color: 'var(--error)' }}>{cancelledOrders.length}</span>
                    </div>
                    <div className="report-row">
                        <span>Avg. Order Value</span>
                        <span>{formatPrice(avgOrderValue)}</span>
                    </div>
                    <div className="report-row" style={{ fontWeight: 600 }}>
                        <span>Total Revenue</span>
                        <span>{formatPrice(totalRevenue)}</span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminReports;
