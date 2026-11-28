
import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { API_BASE, getToken } from '../api';

const STATUSES = [
    'PENDING',
    'CONFIRMED',
    'PREPARING',
    'OUT_FOR_DELIVERY',
    'DELIVERED',
    'CANCELLED'
];

const emptyForm = {
    name: '',
    description: '',
    price: '',
    category: '',
    imageUrl: '',
    available: true
};

function imageSource(url) {
    if (!url) return '';
    if (url.startsWith('http://') || url.startsWith('https://')) return url;
    return `${API_BASE}${url.startsWith('/') ? '' : '/'}${url}`;
}

export default function AdminDashboard() {
    const navigate = useNavigate();
    const token = getToken();

    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [updatingId, setUpdatingId] = useState(null);
    const [revenueData, setRevenueData] = useState(null);
    const [revenueLoading, setRevenueLoading] = useState(true);
    const [revenueError, setRevenueError] = useState('');

    const [menuItems, setMenuItems] = useState([]);
    const [menuLoading, setMenuLoading] = useState(true);
    const [menuError, setMenuError] = useState('');
    const [menuMessage, setMenuMessage] = useState('');
    const [savingItem, setSavingItem] = useState(false);
    const [deletingId, setDeletingId] = useState(null);
    const [editingId, setEditingId] = useState(null);

    const [form, setForm] = useState(emptyForm);
    const [selectedImage, setSelectedImage] = useState(null);
    const [preview, setPreview] = useState('');

    let user = {};
    try {
        user = JSON.parse(sessionStorage.getItem('urbanbiteUser') || '{}');
    } catch {
        user = {};
    }

    const loadOrders = useCallback(async () => {
        setLoading(true);
        setError('');

        try {
            const response = await fetch(`${API_BASE}/api/admin/orders`, {
                headers: { Authorization: `Bearer ${token}` }
            });

            if (response.status === 401 || response.status === 403) {
                throw new Error(
                    'Admin access denied. Please login again with your admin account.'
                );
            }

            if (!response.ok) throw new Error('Unable to load orders.');

            const data = await response.json();
            setOrders(Array.isArray(data) ? data : []);
        } catch (err) {
            setError(err.message || 'Something went wrong.');
        } finally {
            setLoading(false);
        }
    }, [token]);

    const loadMenu = useCallback(async () => {
        setMenuLoading(true);
        setMenuError('');

        try {
            const response = await fetch(`${API_BASE}/api/menu/manage`, {
                headers: { Authorization: `Bearer ${token}` }
            });

            if (response.status === 401 || response.status === 403) {
                throw new Error('Admin access denied. Please login again.');
            }

            if (!response.ok) throw new Error('Unable to load menu items.');

            const data = await response.json();
            setMenuItems(Array.isArray(data) ? data : []);
        } catch (err) {
            setMenuError(err.message || 'Unable to load menu.');
        } finally {
            setMenuLoading(false);
        }
    }, [token]);


    const loadRevenue = useCallback(async () => {
        setRevenueLoading(true);
        setRevenueError('');

        try {
            const response = await fetch(
                `${API_BASE}/api/admin/revenue`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            if (!response.ok) {
                throw new Error(
                    response.status === 403
                        ? 'Admin access denied. Please login again.'
                        : 'Unable to load revenue data.'
                );
            }

            const data = await response.json();
            setRevenueData(data);

        } catch (err) {
            setRevenueError(
                err.message || 'Unable to load revenue.'
            );
        } finally {
            setRevenueLoading(false);
        }
    }, [token]);



    useEffect(() => {
        loadOrders();
        loadMenu();
        loadRevenue();
    }, [loadOrders, loadMenu, loadRevenue]);


    useEffect(() => {
        if (selectedImage) {
            const objectUrl = URL.createObjectURL(selectedImage);
            setPreview(objectUrl);

            return () => URL.revokeObjectURL(objectUrl);
        }

        setPreview(imageSource(form.imageUrl));
    }, [selectedImage, form.imageUrl]);

    async function updateStatus(orderId, status) {
        setUpdatingId(orderId);
        setError('');

        try {
            const response = await fetch(
                `${API_BASE}/api/admin/orders/${orderId}/status`,
                {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify({ status })
                }
            );

            if (!response.ok) {
                const data = await response.json().catch(() => ({}));
                throw new Error(data.message || 'Status update failed.');
            }

            const updatedOrder = await response.json();

            setOrders(current =>
                current.map(order =>
                    order.id === orderId ? updatedOrder : order
                )
            );
        } catch (err) {
            setError(err.message);
        } finally {
            setUpdatingId(null);
        }
    }

    function resetForm() {
        setForm(emptyForm);
        setSelectedImage(null);
        setEditingId(null);
        setPreview('');
    }

    function handleFormChange(event) {
        const { name, value, type, checked } = event.target;

        setForm(current => ({
            ...current,
            [name]: type === 'checkbox' ? checked : value
        }));
    }

    function handleImageChange(event) {
        const file = event.target.files?.[0];

        if (!file) return;

        const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];

        if (!allowedTypes.includes(file.type)) {
            setMenuError('Only JPG, PNG and WEBP images are allowed.');
            event.target.value = '';
            return;
        }

        if (file.size > 10 * 1024 * 1024) {
            setMenuError('Image size must be less than 10 MB.');
            event.target.value = '';
            return;
        }

        setMenuError('');
        setMenuMessage('');
        setSelectedImage(file);
    }

    function editFoodItem(item) {
        setEditingId(item.id);
        setForm({
            name: item.name || '',
            description: item.description || '',
            price: item.price ?? '',
            category: item.category || '',
            imageUrl: item.imageUrl || '',
            available: Boolean(item.available)
        });
        setSelectedImage(null);
        document.getElementById('menu-form')?.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
        });
    }

    async function saveFoodItem(event) {
        event.preventDefault();
        setSavingItem(true);
        setMenuError('');
        setMenuMessage('');

        try {
            const formData = new FormData();

            formData.append('name', form.name.trim());
            formData.append('description', form.description);
            formData.append('price', form.price);
            formData.append('category', form.category.trim());
            formData.append('available', String(form.available));
            formData.append('imageUrl', form.imageUrl.trim());

            if (selectedImage) {
                formData.append('image', selectedImage);
            }

            const url = editingId
                ? `${API_BASE}/api/menu/${editingId}`
                : `${API_BASE}/api/menu`;

            const response = await fetch(url, {
                method: editingId ? 'PUT' : 'POST',
                headers: {
                    Authorization: `Bearer ${token}`
                },
                body: formData
            });

            if (!response.ok) {
                const data = await response.json().catch(() => ({}));
                throw new Error(
                    data.message || data.detail || 'Unable to save food item.'
                );
            }

            await response.json();

            setMenuMessage(
                editingId
                    ? 'Food item updated successfully.'
                    : 'Food item added successfully.'
            );

            resetForm();
            await loadMenu();
        } catch (err) {
            setMenuError(err.message || 'Something went wrong.');
        } finally {
            setSavingItem(false);
        }
    }

    async function toggleAvailability(item) {
        setMenuError('');
        setMenuMessage('');

        try {
            const nextValue = !item.available;

            const response = await fetch(
                `${API_BASE}/api/menu/${item.id}/availability?available=${nextValue}`,
                {
                    method: 'PATCH',
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            if (!response.ok) {
                throw new Error('Unable to update availability.');
            }

            const updatedItem = await response.json();

            setMenuItems(current =>
                current.map(food =>
                    food.id === item.id ? updatedItem : food
                )
            );

            setMenuMessage('Availability updated successfully.');
        } catch (err) {
            setMenuError(err.message);
        }
    }

    async function deleteFoodItem(item) {
        const confirmed = window.confirm(
            `Are you sure you want to delete "${item.name}"?`
        );

        if (!confirmed) return;

        setDeletingId(item.id);
        setMenuError('');
        setMenuMessage('');

        try {
            const response = await fetch(
                `${API_BASE}/api/menu/${item.id}`,
                {
                    method: 'DELETE',
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            if (!response.ok) {
                throw new Error('Unable to delete food item.');
            }

            setMenuItems(current =>
                current.filter(food => food.id !== item.id)
            );

            if (editingId === item.id) resetForm();

            setMenuMessage('Food item deleted successfully.');
        } catch (err) {
            setMenuError(err.message);
        } finally {
            setDeletingId(null);
        }
    }

    function logout() {
        sessionStorage.removeItem('urbanbiteToken');
        sessionStorage.removeItem('urbanbiteUser');
        navigate('/login');
    }

    const revenue = orders.reduce(
        (total, order) => total + Number(order.totalAmount || 0),
        0
    );

    const customerCount = new Set(
        orders.map(order => order.email?.toLowerCase()).filter(Boolean)
    ).size;

    function formatDate(date) {
        if (!date) return 'Date unavailable';

        return new Date(date).toLocaleString('en-IN', {
            dateStyle: 'medium',
            timeStyle: 'short'
        });
    }

    return (
        <div className="admin-layout">
            <aside className="admin-sidebar">
                <Link to="/" className="brand">
                    <span className="brand-symbol">U</span>
                    <span>
                        <b>urbanbite<span>.</span></b>
                        <small>ADMIN PANEL</small>
                    </span>
                </Link>

                <nav className="admin-nav">
                    <a href="#overview" className="active">Overview</a>
                    <a href="#revenue">Revenue Management</a>
                    <a href="#orders">Orders</a>
                    <a href="#menu">Menu Management</a>
                    <a href="#customers">Customers</a>
                </nav>

                <button onClick={logout} className="admin-logout">
                    Sign Out
                </button>
            </aside>

            <main className="admin-main" id="overview">
                <header className="admin-header">
                    <div>
                        <small>ADMINISTRATION</small>
                        <h1>Dashboard</h1>
                    </div>

                    <div className="admin-user">
                        <span className="admin-avatar">A</span>
                        <div>
                            <strong>{user.fullName || 'Admin'}</strong>
                            <small>Administrator</small>
                        </div>
                    </div>
                </header>

                <section className="admin-welcome">
                    <small>WELCOME BACK</small>
                    <h2>Good to see you, {user.fullName || 'Admin'}.</h2>
                    <p>Manage your restaurant operations from one place.</p>
                </section>

                <section className="admin-stats">
                    <article>
                        <small>TOTAL ORDERS</small>
                        <h2>{loading ? '...' : orders.length}</h2>
                        <p>All recorded orders</p>
                    </article>

                    <article>
                        <small>TOTAL ORDER VALUE</small>
                        <h2>{loading ? '...' : `₹${revenue.toFixed(2)}`}</h2>
                        <p>Value of all recorded orders</p>
                    </article>

                    <article>
                        <small>CUSTOMERS</small>
                        <h2>{loading ? '...' : customerCount}</h2>
                        <p>Customers with orders</p>
                    </article>
                </section>


                <section className="admin-section revenue-section" id="revenue">

                    <div className="admin-orders-heading">
                        <div>
                            <h2>Revenue Management</h2>
                            <p>Track your restaurant's actual paid revenue.</p>
                        </div>

                        <button
                            className="admin-refresh"
                            onClick={loadRevenue}
                            disabled={revenueLoading}
                        >
                            {revenueLoading ? 'Loading...' : 'Refresh Revenue'}
                        </button>
                    </div>

                    {revenueError && (
                        <div className="admin-error">{revenueError}</div>
                    )}

                    {revenueLoading && (
                        <p className="admin-empty">Loading revenue data...</p>
                    )}

                    {!revenueLoading && revenueData && (
                        <div className="admin-stats revenue-stats">

                            <article>
                                <small>TOTAL REVENUE</small>
                                <h2>
                                    ₹{Number(revenueData.totalRevenue || 0).toFixed(2)}
                                </h2>
                                <p>Successful paid orders</p>
                            </article>

                            <article>
                                <small>TODAY'S REVENUE</small>
                                <h2>
                                    ₹{Number(revenueData.todayRevenue || 0).toFixed(2)}
                                </h2>
                                <p>Revenue earned today</p>
                            </article>

                            <article>
                                <small>MONTHLY REVENUE</small>
                                <h2>
                                    ₹{Number(revenueData.monthlyRevenue || 0).toFixed(2)}
                                </h2>
                                <p>Revenue earned this month</p>
                            </article>

                            <article>
                                <small>PAID ORDERS</small>
                                <h2>{revenueData.totalPaidOrders || 0}</h2>
                                <p>Successfully paid orders</p>
                            </article>

                        </div>
                    )}

                </section>


                <section className="admin-section" id="orders">
                    <div className="admin-orders-heading">
                        <div>
                            <h2>Order Management</h2>
                            <p>Review customer orders and update their status.</p>
                        </div>

                        <button
                            className="admin-refresh"
                            onClick={loadOrders}
                            disabled={loading}
                        >
                            {loading ? 'Loading...' : 'Refresh Orders'}
                        </button>
                    </div>

                    {error && <div className="admin-error">{error}</div>}

                    {loading && (
                        <p className="admin-empty">Loading orders...</p>
                    )}

                    {!loading && !error && orders.length === 0 && (
                        <p className="admin-empty">No customer orders found yet.</p>
                    )}

                    {!loading && orders.map(order => (
                        <article className="admin-order-card" key={order.id}>
                            <div className="admin-order-top">
                                <div>
                                    <small>ORDER ID</small>
                                    <h3>#{order.id}</h3>
                                </div>
                                <div className="admin-order-date">
                                    {formatDate(order.createdAt)}
                                </div>
                            </div>

                            <div className="admin-customer-info">
                                <strong>{order.customerName}</strong>
                                <span>{order.email}</span>
                                <span>{order.phone}</span>
                            </div>

                            <div className="admin-order-items">
                                {(order.items || []).map((item, index) => (
                                    <div
                                        className="admin-order-item"
                                        key={item.id || index}
                                    >
                                        <span>{item.foodName} × {item.quantity}</span>
                                        <strong>
                                            ₹{Number(item.lineTotal || 0).toFixed(2)}
                                        </strong>
                                    </div>
                                ))}
                            </div>

                            <div className="admin-order-address">
                                <small>DELIVERY ADDRESS</small>
                                <p>{order.deliveryAddress}</p>
                            </div>

                            <div className="admin-order-bottom">
                                <div>
                                    <small>TOTAL AMOUNT</small>
                                    <strong>
                                        ₹{Number(order.totalAmount || 0).toFixed(2)}
                                    </strong>
                                </div>

                                <div className="admin-status-control">
                                    <small>ORDER STATUS</small>
                                    <select
                                        value={order.status || 'PENDING'}
                                        disabled={updatingId === order.id}
                                        onChange={e =>
                                            updateStatus(order.id, e.target.value)
                                        }
                                    >
                                        {STATUSES.map(status => (
                                            <option key={status} value={status}>
                                                {status.replaceAll('_', ' ')}
                                            </option>
                                        ))}
                                    </select>

                                    {updatingId === order.id && (
                                        <small>Updating...</small>
                                    )}
                                </div>
                            </div>
                        </article>
                    ))}
                </section>

                <section className="admin-section" id="menu">
                    <div className="admin-orders-heading">
                        <div>
                            <h2>Menu Management</h2>
                            <p>Add, edit and manage your restaurant food items.</p>
                        </div>

                        <button
                            className="admin-refresh"
                            onClick={loadMenu}
                            disabled={menuLoading}
                        >
                            {menuLoading ? 'Loading...' : 'Refresh Menu'}
                        </button>
                    </div>

                    <form
                        id="menu-form"
                        className="menu-admin-form"
                        onSubmit={saveFoodItem}
                    >
                        <h3>{editingId ? 'Edit Food Item' : 'Add New Food Item'}</h3>

                        <div className="menu-form-grid">
                            <label>
                                Food Name *
                                <input
                                    name="name"
                                    value={form.name}
                                    onChange={handleFormChange}
                                    placeholder="e.g. Paneer Tikka"
                                    required
                                />
                            </label>

                            <label>
                                Price (₹) *
                                <input
                                    name="price"
                                    type="number"
                                    min="0.01"
                                    step="0.01"
                                    value={form.price}
                                    onChange={handleFormChange}
                                    placeholder="e.g. 249"
                                    required
                                />
                            </label>

                            <label>
                                Category *
                                <input
                                    name="category"
                                    value={form.category}
                                    onChange={handleFormChange}
                                    placeholder="e.g. Starters"
                                    required
                                />
                            </label>

                            <label className="menu-full-width">
                                Description
                                <textarea
                                    name="description"
                                    value={form.description}
                                    onChange={handleFormChange}
                                    placeholder="Describe this food item..."
                                    rows="3"
                                />
                            </label>

                            <label className="menu-full-width">
                                Upload Image from Device
                                <input
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp"
                                    onChange={handleImageChange}
                                />
                                <small>JPG, PNG or WEBP. Maximum size: 10 MB.</small>
                            </label>

                            <label className="menu-full-width">
                                Image URL (Optional)
                                <input
                                    type="url"
                                    name="imageUrl"
                                    value={form.imageUrl}
                                    onChange={handleFormChange}
                                    placeholder="https://example.com/food-image.jpg"
                                />
                                <small>
                                    If you upload a device image, it will get priority over this URL.
                                </small>
                            </label>

                            {preview && (
                                <div className="menu-image-preview">
                                    <span>Image Preview</span>
                                    <img src={preview} alt="Food preview" />
                                </div>
                            )}

                            <label className="menu-availability">
                                <input
                                    type="checkbox"
                                    name="available"
                                    checked={form.available}
                                    onChange={handleFormChange}
                                />
                                Available for customers
                            </label>
                        </div>

                        <div className="menu-form-actions">
                            <button
                                type="submit"
                                className="admin-refresh"
                                disabled={savingItem}
                            >
                                {savingItem
                                    ? 'Saving...'
                                    : editingId
                                        ? 'Update Food Item'
                                        : 'Add Food Item'}
                            </button>

                            {editingId && (
                                <button
                                    type="button"
                                    className="menu-cancel"
                                    onClick={resetForm}
                                >
                                    Cancel Edit
                                </button>
                            )}
                        </div>
                    </form>

                    {menuError && (
                        <div className="admin-error">{menuError}</div>
                    )}

                    {menuMessage && (
                        <div className="menu-success">{menuMessage}</div>
                    )}

                    <div className="menu-list-heading">
                        <h3>All Food Items</h3>
                        <span>{menuItems.length} items</span>
                    </div>

                    {menuLoading && (
                        <p className="admin-empty">Loading menu items...</p>
                    )}

                    {!menuLoading && menuItems.length === 0 && (
                        <p className="admin-empty">No food items found.</p>
                    )}

                    <div className="menu-admin-list">
                        {menuItems.map(item => (
                            <article className="menu-admin-card" key={item.id}>
                                <div className="menu-admin-image">
                                    {item.imageUrl ? (
                                        <img
                                            src={imageSource(item.imageUrl)}
                                            alt={item.name}
                                            onError={e => {
                                                e.currentTarget.style.display = 'none';
                                            }}
                                        />
                                    ) : (
                                        <span>No Image</span>
                                    )}
                                </div>

                                <div className="menu-admin-details">
                                    <h4>{item.name}</h4>
                                    <p>{item.category}</p>
                                    <strong>₹{Number(item.price || 0).toFixed(2)}</strong>
                                    <small>
                                        {item.description || 'No description added.'}
                                    </small>
                                    <span
                                        className={
                                            item.available
                                                ? 'menu-status available'
                                                : 'menu-status unavailable'
                                        }
                                    >
                                        {item.available ? 'Available' : 'Unavailable'}
                                    </span>
                                </div>

                                <div className="menu-admin-actions">
                                    <button
                                        type="button"
                                        onClick={() => editFoodItem(item)}
                                    >
                                        Edit
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => toggleAvailability(item)}
                                    >
                                        {item.available ? 'Disable' : 'Enable'}
                                    </button>

                                    <button
                                        type="button"
                                        className="menu-delete-button"
                                        disabled={deletingId === item.id}
                                        onClick={() => deleteFoodItem(item)}
                                    >
                                        {deletingId === item.id ? 'Deleting...' : 'Delete'}
                                    </button>
                                </div>
                            </article>
                        ))}
                    </div>
                </section>

                <section className="admin-section" id="customers">
                    <h2>Customer Management</h2>
                    <p>Customer management will be added next.</p>
                </section>
            </main>
        </div>
    );
}
