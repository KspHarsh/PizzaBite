/**
 * AdminSidebar – Navigation sidebar for admin dashboard.
 */
import { NavLink } from 'react-router-dom';
import { FiGrid, FiList, FiShoppingBag, FiUsers, FiBarChart2 } from 'react-icons/fi';

const navItems = [
    { path: '/admin', icon: <FiGrid />, label: 'Dashboard', end: true },
    { path: '/admin/menu', icon: <FiList />, label: 'Menu Management' },
    { path: '/admin/orders', icon: <FiShoppingBag />, label: 'Orders' },
    { path: '/admin/customers', icon: <FiUsers />, label: 'Customers' },
    { path: '/admin/reports', icon: <FiBarChart2 />, label: 'Reports' },
];

const AdminSidebar = ({ isOpen }) => {
    return (
        <aside className={`admin-sidebar ${isOpen ? 'open' : ''}`}>
            <div className="admin-sidebar-header">
                <h3>Admin Panel</h3>
                <p>Restaurant Management</p>
            </div>

            <nav>
                {navItems.map((item) => (
                    <NavLink
                        key={item.path}
                        to={item.path}
                        end={item.end}
                        className={({ isActive }) =>
                            `admin-nav-item ${isActive ? 'active' : ''}`
                        }
                    >
                        {item.icon}
                        {item.label}
                    </NavLink>
                ))}
            </nav>
        </aside>
    );
};

export default AdminSidebar;
