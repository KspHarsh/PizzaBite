/**
 * Navbar – Main navigation component.
 * Features: sticky header, cart badge, user dropdown, mobile menu.
 */
import { useState, useEffect } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { FiShoppingCart, FiMenu, FiX, FiUser, FiLogOut, FiPackage, FiSettings } from 'react-icons/fi';
import { GiPizzaSlice } from 'react-icons/gi';
import { useAuth } from '../../contexts/AuthContext';
import { useCart } from '../../contexts/CartContext';

const Navbar = () => {
    const { user, isAdmin, isAuthenticated, logout } = useAuth();
    const { itemCount } = useCart();
    const navigate = useNavigate();
    const [scrolled, setScrolled] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);
    const [userMenuOpen, setUserMenuOpen] = useState(false);

    useEffect(() => {
        const handleScroll = () => setScrolled(window.scrollY > 20);
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const handleLogout = async () => {
        await logout();
        setUserMenuOpen(false);
        navigate('/');
    };

    const closeMobile = () => setMobileOpen(false);

    return (
        <nav className={`navbar ${scrolled ? 'scrolled' : ''}`}>
            <div className="navbar-inner">
                {/* Logo */}
                <Link to="/" className="navbar-logo">
                    {/* <GiPizzaSlice className="logo-icon" /> */}
                    <img src="/logo.png" alt="Cafe Logo" className="logo-icon" />

                    Pizza Bite Cafe
                </Link>

                {/* Desktop Nav Links */}
                <div className="navbar-links">
                    <NavLink to="/" end>Home</NavLink>
                    <NavLink to="/menu">Menu</NavLink>
                    {isAuthenticated && <NavLink to="/order-history">My Orders</NavLink>}
                    {isAdmin && <NavLink to="/admin">Admin</NavLink>}
                    <NavLink to="/download" className="navbar-download-link">📲 Download App</NavLink>
                </div>

                {/* Actions */}
                <div className="navbar-actions">
                    <button className="cart-btn" onClick={() => navigate('/cart')}>
                        <FiShoppingCart />
                        {itemCount > 0 && <span className="cart-badge">{itemCount}</span>}
                    </button>

                    {isAuthenticated ? (
                        <div className="user-menu">
                            <button
                                className="user-menu-btn"
                                onClick={() => setUserMenuOpen(!userMenuOpen)}
                            >
                                <FiUser />
                                {user?.displayName?.split(' ')[0] || 'Account'}
                            </button>

                            {userMenuOpen && (
                                <div className="user-menu-dropdown">
                                    <Link to="/order-history" onClick={() => setUserMenuOpen(false)}>
                                        <FiPackage /> My Orders
                                    </Link>
                                    {isAdmin && (
                                        <Link to="/admin" onClick={() => setUserMenuOpen(false)}>
                                            <FiSettings /> Admin Panel
                                        </Link>
                                    )}
                                    <button onClick={handleLogout}>
                                        <FiLogOut /> Logout
                                    </button>
                                </div>
                            )}
                        </div>
                    ) : (
                        <Link to="/login" className="btn btn-primary btn-sm">
                            Login
                        </Link>
                    )}

                    {/* Mobile toggle */}
                    <button className="menu-toggle" onClick={() => setMobileOpen(!mobileOpen)}>
                        {mobileOpen ? <FiX /> : <FiMenu />}
                    </button>
                </div>
            </div>

            {/* Mobile Menu */}
            <div className={`mobile-menu ${mobileOpen ? 'open' : ''}`}>
                <NavLink to="/" onClick={closeMobile}>Home</NavLink>
                <NavLink to="/menu" onClick={closeMobile}>Menu</NavLink>
                <NavLink to="/cart" onClick={closeMobile}>Cart {itemCount > 0 && `(${itemCount})`}</NavLink>
                <NavLink to="/download" onClick={closeMobile}>📲 Download App</NavLink>
                {isAuthenticated && (
                    <NavLink to="/order-history" onClick={closeMobile}>My Orders</NavLink>
                )}
                {isAdmin && (
                    <NavLink to="/admin" onClick={closeMobile}>Admin Panel</NavLink>
                )}
                {isAuthenticated ? (
                    <button onClick={() => { handleLogout(); closeMobile(); }}>
                        Logout
                    </button>
                ) : (
                    <NavLink to="/login" onClick={closeMobile}>Login</NavLink>
                )}
            </div>
        </nav>
    );
};

export default Navbar;
