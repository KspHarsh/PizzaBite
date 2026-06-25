/**
 * Admin Customers – View customer list with order details.
 */
import { useEffect, useState } from 'react';
import { collection, getDocs, query, orderBy } from 'firebase/firestore';
import { db } from '../../services/firebase';
import { getUserOrders } from '../../services/orderService';
import { formatDate } from '../../utils/helpers';
import { FiUsers } from 'react-icons/fi';
import '../../styles/admin.css';

const AdminCustomers = () => {
    const [customers, setCustomers] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadCustomers = async () => {
            try {
                const q = query(collection(db, 'users'), orderBy('createdAt', 'desc'));
                const snapshot = await getDocs(q);
                const users = snapshot.docs
                    .map((d) => ({ id: d.id, ...d.data() }))
                    .filter((u) => u.role !== 'admin');

                // Fetch order counts for each customer
                const customersWithOrders = await Promise.all(
                    users.map(async (u) => {
                        try {
                            const orders = await getUserOrders(u.uid);
                            return { ...u, orderCount: orders.length, totalSpent: orders.reduce((s, o) => s + (o.total || 0), 0) };
                        } catch {
                            return { ...u, orderCount: 0, totalSpent: 0 };
                        }
                    })
                );

                setCustomers(customersWithOrders);
            } catch (err) {
                console.error('Failed to load customers:', err);
            } finally {
                setLoading(false);
            }
        };

        loadCustomers();
    }, []);

    if (loading) return <div className="loader"><div className="spinner" /></div>;

    return (
        <div className="admin-page">
            <h1>Customer Management</h1>

            <div className="admin-table-wrapper">
                <div className="admin-table-header">
                    <h2><FiUsers style={{ marginRight: 8 }} />Customers ({customers.length})</h2>
                </div>
                <table className="admin-table">
                    <thead>
                        <tr>
                            <th>Name</th>
                            <th>Email</th>
                            <th>Phone</th>
                            <th>Orders</th>
                            <th>Joined</th>
                        </tr>
                    </thead>
                    <tbody>
                        {customers.map((c) => (
                            <tr key={c.id}>
                                <td><strong>{c.name}</strong></td>
                                <td>{c.email}</td>
                                <td>{c.phone || '—'}</td>
                                <td>{c.orderCount}</td>
                                <td style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                                    {c.createdAt ? formatDate(c.createdAt) : '—'}
                                </td>
                            </tr>
                        ))}
                        {customers.length === 0 && (
                            <tr><td colSpan="5" style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>No customers yet</td></tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default AdminCustomers;
