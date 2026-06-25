/**
 * Admin Menu Management – CRUD for menu items with image URL input.
 */
import { useEffect, useState } from 'react';
import { FiPlus, FiEdit2, FiTrash2, FiLink, FiX } from 'react-icons/fi';
import { GiPizzaSlice } from 'react-icons/gi';
import {
    getMenuItems,
    getCategories,
    addMenuItem,
    updateMenuItem,
    deleteMenuItem,
    addCategory,
    deleteCategory,
} from '../../services/menuService';
import { formatPrice } from '../../utils/helpers';
import toast from 'react-hot-toast';
import '../../styles/admin.css';

const emptyItem = { name: '', description: '', price: '', categoryId: '', image: '', isFeatured: false, isAvailable: true };

const AdminMenu = () => {
    const [items, setItems] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [showCategoryModal, setShowCategoryModal] = useState(false);
    const [editingItem, setEditingItem] = useState(null);
    const [form, setForm] = useState(emptyItem);

    const [saving, setSaving] = useState(false);
    const [newCategory, setNewCategory] = useState({ name: '', order: 0 });

    const loadData = async () => {
        try {
            const [menuData, catData] = await Promise.all([getMenuItems(), getCategories()]);
            setItems(menuData);
            setCategories(catData);
        } catch (err) {
            toast.error('Failed to load menu data');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { loadData(); }, []);

    const getCategoryName = (id) => categories.find((c) => c.id === id)?.name || '—';

    const openAdd = () => {
        setEditingItem(null);
        setForm(emptyItem);
        setShowModal(true);
    };

    const openEdit = (item) => {
        setEditingItem(item);
        setForm({
            name: item.name,
            description: item.description || '',
            price: item.price,
            categoryId: item.categoryId || '',
            image: item.image || '',
            isFeatured: item.isFeatured || false,
            isAvailable: item.isAvailable !== false,
        });

        setShowModal(true);
    };

    const handleSave = async () => {
        if (!form.name || !form.price) {
            toast.error('Name and price are required');
            return;
        }

        setSaving(true);
        try {
            const data = {
                name: form.name,
                description: form.description,
                price: parseFloat(form.price),
                categoryId: form.categoryId,
                image: form.image,
                isFeatured: form.isFeatured,
                isAvailable: form.isAvailable,
            };

            if (editingItem) {
                await updateMenuItem(editingItem.id, data);
                toast.success('Item updated!');
            } else {
                await addMenuItem(data);
                toast.success('Item added!');
            }

            setShowModal(false);
            loadData();
        } catch (err) {
            toast.error('Failed to save item');
            console.error(err);
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (item) => {
        if (!window.confirm(`Delete "${item.name}"?`)) return;
        try {
            await deleteMenuItem(item.id);
            toast.success('Item deleted');
            loadData();
        } catch (err) {
            toast.error('Failed to delete item');
        }
    };

    const handleAddCategory = async () => {
        if (!newCategory.name) { toast.error('Category name required'); return; }
        try {
            await addCategory({ name: newCategory.name, order: parseInt(newCategory.order) || 0 });
            toast.success('Category added!');
            setNewCategory({ name: '', order: 0 });
            setShowCategoryModal(false);
            loadData();
        } catch (err) {
            toast.error('Failed to add category');
        }
    };

    const handleDeleteCategory = async (cat) => {
        if (!window.confirm(`Delete category "${cat.name}"?`)) return;
        try {
            await deleteCategory(cat.id);
            toast.success('Category deleted');
            loadData();
        } catch (err) {
            toast.error('Failed to delete category');
        }
    };

    if (loading) return <div className="loader"><div className="spinner" /></div>;

    return (
        <div className="admin-page">
            <h1>Menu Management</h1>

            {/* Category Management */}
            <div style={{ marginBottom: 'var(--space-xl)', display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
                <span style={{ fontWeight: 600, marginRight: '0.5rem' }}>Categories:</span>
                {categories.map((cat) => (
                    <span key={cat.id} className="badge badge-primary" style={{ gap: '4px', cursor: 'pointer' }}>
                        {cat.name}
                        <FiX style={{ fontSize: '0.7rem' }} onClick={() => handleDeleteCategory(cat)} />
                    </span>
                ))}
                <button className="btn btn-sm btn-secondary" onClick={() => setShowCategoryModal(true)}>
                    <FiPlus /> Add Category
                </button>
            </div>

            {/* Menu Items Table */}
            <div className="admin-table-wrapper">
                <div className="admin-table-header">
                    <h2>Menu Items ({items.length})</h2>
                    <button className="btn btn-primary btn-sm" onClick={openAdd}>
                        <FiPlus /> Add Item
                    </button>
                </div>
                <table className="admin-table">
                    <thead>
                        <tr>
                            <th>Item</th>
                            <th>Category</th>
                            <th>Price</th>
                            <th>Status</th>
                            <th>Featured</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {items.map((item) => (
                            <tr key={item.id}>
                                <td>
                                    <div className="item-cell">
                                        {item.image ? (
                                            <img src={item.image} alt={item.name} className="item-img" />
                                        ) : (
                                            <div className="item-img" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--killarney-300)' }}>
                                                <GiPizzaSlice />
                                            </div>
                                        )}
                                        <span>{item.name}</span>
                                    </div>
                                </td>
                                <td>{getCategoryName(item.categoryId)}</td>
                                <td><strong>{formatPrice(item.price)}</strong></td>
                                <td>
                                    <span className={`badge ${item.isAvailable ? 'badge-success' : 'badge-error'}`}>
                                        {item.isAvailable ? 'Available' : 'Unavailable'}
                                    </span>
                                </td>
                                <td>{item.isFeatured ? '⭐' : '—'}</td>
                                <td>
                                    <div className="actions-cell">
                                        <button onClick={() => openEdit(item)}><FiEdit2 /></button>
                                        <button className="delete-btn" onClick={() => handleDelete(item)}><FiTrash2 /></button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                        {items.length === 0 && (
                            <tr><td colSpan="6" style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>No menu items. Click "Add Item" to get started.</td></tr>
                        )}
                    </tbody>
                </table>
            </div>

            {/* Add/Edit Item Modal */}
            {showModal && (
                <div className="admin-modal-overlay" onClick={() => setShowModal(false)}>
                    <div className="admin-modal" onClick={(e) => e.stopPropagation()}>
                        <h2>{editingItem ? 'Edit Item' : 'Add New Item'}</h2>

                        <div className="form-group">
                            <label className="form-label">Name *</label>
                            <input className="form-input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Margherita Pizza" />
                        </div>

                        <div className="form-group">
                            <label className="form-label">Description</label>
                            <textarea className="form-input" rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="A classic cheese pizza..." style={{ resize: 'vertical' }} />
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                            <div className="form-group">
                                <label className="form-label">Price (₹) *</label>
                                <input className="form-input" type="number" min="0" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} placeholder="199" />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Category</label>
                                <select className="form-input" value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })}>
                                    <option value="">Select category</option>
                                    {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                                </select>
                            </div>
                        </div>

                        <div className="form-group">
                            <label className="form-label"><FiLink style={{ marginRight: 4 }} />Image URL</label>
                            <input className="form-input" value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} placeholder="https://example.com/pizza.jpg" />
                            <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>Paste an image URL from <a href="https://imgbb.com" target="_blank" rel="noreferrer" style={{ color: 'var(--primary)' }}>imgbb.com</a> or any image host</p>
                            {form.image && (
                                <div className="image-preview">
                                    <img src={form.image} alt="Preview" onError={(e) => e.target.style.display = 'none'} />
                                </div>
                            )}
                        </div>

                        <div style={{ display: 'flex', gap: '1.5rem' }}>
                            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                                <input type="checkbox" checked={form.isFeatured} onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })} style={{ accentColor: 'var(--primary)' }} />
                                Featured Item
                            </label>
                            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                                <input type="checkbox" checked={form.isAvailable} onChange={(e) => setForm({ ...form, isAvailable: e.target.checked })} style={{ accentColor: 'var(--primary)' }} />
                                Available
                            </label>
                        </div>

                        <div className="admin-modal-actions">
                            <button className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                            <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
                                {saving ? 'Saving...' : editingItem ? 'Update Item' : 'Add Item'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Add Category Modal */}
            {showCategoryModal && (
                <div className="admin-modal-overlay" onClick={() => setShowCategoryModal(false)}>
                    <div className="admin-modal" onClick={(e) => e.stopPropagation()}>
                        <h2>Add Category</h2>
                        <div className="form-group">
                            <label className="form-label">Category Name</label>
                            <input className="form-input" value={newCategory.name} onChange={(e) => setNewCategory({ ...newCategory, name: e.target.value })} placeholder="e.g. Pizzas" />
                        </div>
                        <div className="form-group">
                            <label className="form-label">Sort Order</label>
                            <input className="form-input" type="number" value={newCategory.order} onChange={(e) => setNewCategory({ ...newCategory, order: e.target.value })} placeholder="0" />
                        </div>
                        <div className="admin-modal-actions">
                            <button className="btn btn-secondary" onClick={() => setShowCategoryModal(false)}>Cancel</button>
                            <button className="btn btn-primary" onClick={handleAddCategory}>Add Category</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminMenu;
