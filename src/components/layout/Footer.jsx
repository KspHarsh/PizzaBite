/**
 * Footer – Site footer with branding, links, and social icons.
 */
import { Link } from 'react-router-dom';
import { FiInstagram, FiTwitter, FiFacebook, FiMapPin, FiPhone, FiClock, FiYoutube } from 'react-icons/fi';
import { GiPizzaSlice } from 'react-icons/gi';

const Footer = () => {
    return (
        <footer className="footer">
            <div className="container">
                <div className="footer-grid">
                    {/* Brand */}
                    <div className="footer-brand">
                        <h3><GiPizzaSlice style={{ marginRight: '8px' }} />Pizza Bite Cafe</h3>
                        <p>
                            Serving fresh, hand-crafted pizzas made with love and the finest ingredients.
                            Your favorite flavors, delivered hot to your doorstep.
                        </p>
                        <div className="footer-social">
                            <a href="#" aria-label="Facebook"><FiFacebook /></a>
                            <a href="#" aria-label="Instagram"><FiInstagram /></a>
                            <a href="#" aria-label="Youtube"><FiYoutube /></a>
                        </div>
                    </div>

                    {/* Quick Links */}
                    <div className="footer-col">
                        <h4>Quick Links</h4>
                        <Link to="/">Home</Link>
                        <Link to="/menu">Our Menu</Link>
                        <Link to="/cart">Cart</Link>
                        <Link to="/login">Login</Link>
                        <Link to="/download">📲 Download App</Link>
                    </div>

                    {/* Support */}
                    <div className="footer-col">
                        <h4>Support</h4>
                        <a href="#">Privacy Policy</a>
                        <a href="#">Terms of Service</a>
                        <a href="#">Refund Policy</a>
                        <a href="#">FAQ</a>
                    </div>

                    {/* Contact */}
                    <div className="footer-col">
                        <h4>Contact Us</h4>
                        <a href="#"><FiMapPin style={{ marginRight: 6 }} />Budanpur Road , Pundrak  Karnal</a>
                        <a href="tel:+918818018211"><FiPhone style={{ marginRight: 6 }} />+91 88180 18211</a>
                        <a href="#"><FiClock style={{ marginRight: 6 }} />11 AM – 7 PM, Daily</a>
                    </div>
                </div>

                <div className="footer-bottom">
                    <p>&copy; {new Date().getFullYear()} Pizza Bite Cafe. All rights reserved.</p>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
