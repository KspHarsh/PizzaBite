/**
 * Menu Page – Browse items by category with search and add-to-cart.
 */
import { useEffect, useState } from 'react';
import { FiSearch, FiPlus } from 'react-icons/fi';
import { GiPizzaSlice } from 'react-icons/gi';
import { getMenuItems, getCategories } from '../services/menuService';
import { useCart } from '../contexts/CartContext';
import { formatPrice } from '../utils/helpers';
import toast from 'react-hot-toast';
import '../styles/menu.css';

const Menu = () => {
    const { addItem } = useCart();
    const [items, setItems] = useState([]);
    const [categories, setCategories] = useState([]);
    const [activeCategory, setActiveCategory] = useState('all');
    const [searchQuery, setSearchQuery] = useState('');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadData = async () => {
            try {
                const [menuData, catData] = await Promise.all([getMenuItems(), getCategories()]);
                setItems(menuData);
                setCategories(catData);
            } catch (err) {
                console.error('Failed to load menu:', err);
                toast.error('Failed to load menu items');
            } finally {
                setLoading(false);
            }
        };
        loadData();
    }, []);

    // Filter items by category and search
    const filteredItems = items.filter((item) => {
        const matchCategory = activeCategory === 'all' || item.categoryId === activeCategory;
        const matchSearch =
            searchQuery === '' ||
            item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            item.description?.toLowerCase().includes(searchQuery.toLowerCase());
        return matchCategory && matchSearch;
    });

    const handleAddToCart = (item) => {
        if (!item.isAvailable) {
            toast.error('This item is currently unavailable');
            return;
        }
        addItem(item);
        toast.success(`${item.name} added to cart!`);
    };

    if (loading) {
        return (
            <div className="menu-page">
                <div className="container">
                    <div className="loader"><div className="spinner" /></div>
                </div>
            </div>
        );
    }

    return (
        <div className="menu-page">
            <div className="container">
                <div className="menu-header">
                    <h1>Our Menu</h1>
                    <p className="section-subtitle">Explore our delicious range of handcrafted items</p>
                </div>

                {/* Controls: Category Filter + Search */}
                <div className="menu-controls">
                    <div className="category-filters">
                        <button
                            className={`category-btn ${activeCategory === 'all' ? 'active' : ''}`}
                            onClick={() => setActiveCategory('all')}
                        >
                            All
                        </button>
                        {categories.map((cat) => (
                            <button
                                key={cat.id}
                                className={`category-btn ${activeCategory === cat.id ? 'active' : ''}`}
                                onClick={() => setActiveCategory(cat.id)}
                            >
                                {cat.name}
                            </button>
                        ))}
                    </div>

                    <div className="menu-search">
                        <FiSearch className="search-icon" />
                        <input
                            type="text"
                            placeholder="Search items..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>
                </div>

                {/* Menu Grid */}
                <div className="menu-grid">
                    {filteredItems.length > 0 ? (
                        filteredItems.map((item) => (
                            <div key={item.id} className="menu-card">
                                <div className="menu-card-img-wrapper">
                                    {item.image ? (
                                        <img src={item.image} alt={item.name} />
                                    ) : (
                                        <div className="menu-card-placeholder">
                                            <GiPizzaSlice />
                                        </div>
                                    )}
                                    {!item.isAvailable && <span className="unavailable-badge">Unavailable</span>}
                                    {item.isFeatured && <span className="featured-badge">⭐ Featured</span>}
                                </div>
                                <div className="menu-card-body">
                                    <h3>{item.name}</h3>
                                    <p className="menu-desc">{item.description || 'Delicious and freshly prepared.'}</p>
                                    <div className="menu-card-footer">
                                        <span className="menu-card-price">{formatPrice(item.price)}</span>
                                        <button
                                            className="btn btn-primary btn-sm"
                                            onClick={() => handleAddToCart(item)}
                                            disabled={!item.isAvailable}
                                        >
                                            <FiPlus /> Add
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="menu-empty">
                            <div className="menu-empty-icon"><GiPizzaSlice /></div>
                            <h3>No items found</h3>
                            <p>Try a different category or search term.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Menu;
