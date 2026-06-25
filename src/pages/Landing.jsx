/**
 * Landing Page – Marketing landing page with Hero, Popular Items,
 * Offers, Testimonials, and Contact sections.
 */
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiArrowRight, FiStar, FiMapPin, FiPhone, FiClock, FiTruck } from 'react-icons/fi';
import { GiPizzaSlice, GiFullPizza } from 'react-icons/gi';
import { getFeaturedItems } from '../services/menuService';
import { useCart } from '../contexts/CartContext';
import { formatPrice } from '../utils/helpers';
import '../styles/landing.css';

/* ── Static Data ── */
const offers = [
    { id: 1, discount: 'FREE', title: 'Free Delivery', desc: 'Free delivery on all orders above ₹150 and more.', code: 'Order Now' },
    { id: 2, discount: '₹69', title: 'White Sauce Pasta', desc: 'A classic Italian dish made with fresh ingredients and served hot to your doorstep.', code: 'Order Now' },
    { id: 3, discount: '₹99', title: 'Combo Meal Deal', desc: 'Any 1 pizzas + 1 beverages starting at just ₹99!', code: 'Order Now' },

];

const testimonials = [
    { id: 1, name: 'Harsh', location: 'Chd City', text: 'Best pizza I have ever had! The crust is perfectly crispy and toppings are always fresh. Highly recommended!', rating: 5 },
    { id: 2, name: 'Prince', location: 'Karnal', text: 'Their delivery is super fast and the food always arrives hot. The garlic bread is to die for!', rating: 5 },
    { id: 3, name: 'Amit Kumar', location: 'Pundrak', text: 'Amazing combo deals. We order every weekend for family dinner. Love the variety on their menu!', rating: 4 },
];

const contactInfo = [
    { icon: <FiMapPin />, title: 'Visit Us', detail: 'Budanpur Road , Pundrak Karnal' },
    { icon: <FiPhone />, title: 'Call Us', detail: '+91 88180 18211' },
    { icon: <FiClock />, title: 'Open Hours', detail: '11 AM – 7 PM, Daily' },
    { icon: <FiTruck />, title: 'Delivery', detail: 'Within 30 minutes' },
];

const Landing = () => {
    const navigate = useNavigate();
    const { addItem } = useCart();
    const [featured, setFeatured] = useState([]);

    useEffect(() => {
        const loadFeatured = async () => {
            try {
                const items = await getFeaturedItems();
                setFeatured(items);
            } catch (err) {
                console.error('Failed to load featured items:', err);
            }
        };
        loadFeatured();
    }, []);

    return (
        <main>
            {/* ── Hero Section ── */}
            <section className="hero">
                <div className="container hero-content">
                    <div className="hero-text">
                        <div className="hero-tag">
                            <GiPizzaSlice /> Fresh & Delicious
                        </div>
                        <h1 className="hero-title">
                            Swad Bhi <span>Dosti</span> Bhi
                        </h1>
                        <p className="hero-subtitle">
                            Hand-crafted pizzas made with premium ingredients, baked to perfection
                            and delivered hot to your doorstep. Experience flavors like never before.
                        </p>
                        <div className="hero-actions">
                            <button className="btn btn-accent btn-lg" onClick={() => navigate('/menu')}>
                                Order Now <FiArrowRight />
                            </button>
                            <button className="btn btn-secondary btn-lg" style={{ borderColor: 'rgba(255,255,255,.3)', color: '#fff' }} onClick={() => navigate('/menu')}>
                                View Menu
                            </button>
                        </div>
                        <div className="hero-stats">
                            <div className="hero-stat">
                                <div className="hero-stat-value">500+</div>
                                <div className="hero-stat-label">Happy Customers</div>
                            </div>
                            <div className="hero-stat">
                                <div className="hero-stat-value">50+</div>
                                <div className="hero-stat-label">Menu Items</div>
                            </div>
                            <div className="hero-stat">
                                <div className="hero-stat-value">4.8</div>
                                <div className="hero-stat-label">Rating</div>
                            </div>
                        </div>
                    </div>
                    <div className="hero-image">
                        <GiFullPizza style={{ fontSize: '20rem', color: 'rgba(245,158,11,0.15)' }} />
                    </div>
                </div>
            </section>

            {/* ── Popular Items ── */}
            <section className="section popular-section">
                <div className="container">
                    <h2 className="section-title" style={{ textAlign: 'center' }}>🔥 Popular Picks</h2>
                    <p className="section-subtitle" style={{ textAlign: 'center' }}>Our most loved items, chosen by customers just like you</p>

                    {featured.length > 0 ? (
                        <div className="popular-grid">
                            {featured.map((item) => (
                                <div key={item.id} className="popular-card" onClick={() => navigate('/menu')}>
                                    {item.image && (
                                        <img src={item.image} alt={item.name} className="popular-card-img" />
                                    )}
                                    <div className="popular-card-body">
                                        <h3>{item.name}</h3>
                                        <p>{item.description}</p>
                                        <div className="popular-card-footer">
                                            <span className="popular-card-price">{formatPrice(item.price)}</span>
                                            <button
                                                className="btn btn-primary btn-sm"
                                                onClick={(e) => { e.stopPropagation(); addItem(item); }}
                                            >
                                                Add to Cart
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>
                            <GiPizzaSlice style={{ fontSize: '3rem', marginBottom: '1rem', color: 'var(--killarney-300)' }} />
                            <p>Our featured menu is being prepared! Check out our full menu.</p>
                            <button className="btn btn-primary" style={{ marginTop: '1rem' }} onClick={() => navigate('/menu')}>
                                Browse Menu
                            </button>
                        </div>
                    )}
                </div>
            </section>

            {/* ── Offers ── */}
            <section className="section offers-section">
                <div className="container">
                    <h2 className="section-title" style={{ textAlign: 'center' }}>🎉 Special Offers</h2>
                    <p className="section-subtitle" style={{ textAlign: 'center' }}>Don't miss out on these amazing deals</p>
                    <div className="offers-grid">
                        {offers.map((offer) => (
                            <div key={offer.id} className="offer-card">
                                <div className="offer-discount">{offer.discount}</div>
                                <h3>{offer.title}</h3>
                                <p>{offer.desc}</p>
                                <span className="offer-code">{offer.code}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ── Testimonials ── */}
            <section className="section testimonials-section">
                <div className="container">
                    <h2 className="section-title" style={{ textAlign: 'center' }}>⭐ What Our Customers Say</h2>
                    <p className="section-subtitle" style={{ textAlign: 'center' }}>Real reviews from happy foodies</p>
                    <div className="testimonials-grid">
                        {testimonials.map((t) => (
                            <div key={t.id} className="testimonial-card">
                                <div className="testimonial-stars">
                                    {Array.from({ length: t.rating }).map((_, i) => (
                                        <FiStar key={i} fill="var(--accent)" stroke="var(--accent)" />
                                    ))}
                                </div>
                                <p className="testimonial-text">"{t.text}"</p>
                                <div className="testimonial-author">
                                    <div className="testimonial-avatar">{t.name[0]}</div>
                                    <div className="testimonial-author-info">
                                        <h4>{t.name}</h4>
                                        <p>{t.location}</p>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ── Contact Info ── */}
            <section className="section contact-section">
                <div className="container">
                    <h2 className="section-title" style={{ textAlign: 'center' }}>📍 Find Us</h2>
                    <p className="section-subtitle" style={{ textAlign: 'center' }}>Visit us or get in touch anytime</p>
                    <div className="contact-grid">
                        {contactInfo.map((c, i) => (
                            <div key={i} className="contact-card">
                                <div className="contact-icon">{c.icon}</div>
                                <h4>{c.title}</h4>
                                <p>{c.detail}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>
        </main>
    );
};

export default Landing;
