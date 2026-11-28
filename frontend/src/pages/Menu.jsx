
import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import { API_BASE, getCart, saveCart } from '../api';

const categories = [
  'All',
  'Burgers',
  'Pizza',
  'Biryani',
  'Pasta',
  'Sandwiches',
  'Sides',
  'Desserts',
  'Drinks'
];

const PLACEHOLDER_IMAGE =
  'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800';

// Convert backend image paths into complete URLs
function getFoodImageUrl(imageUrl) {
  if (!imageUrl) {
    return PLACEHOLDER_IMAGE;
  }

  if (
    imageUrl.startsWith('http://') ||
    imageUrl.startsWith('https://')
  ) {
    return imageUrl;
  }

  return `${API_BASE}${imageUrl.startsWith('/') ? '' : '/'}${imageUrl}`;
}

export default function Menu() {
  const navigate = useNavigate();

  // State
  const [foods, setFoods] = useState([]);
  const [cart, setCart] = useState(getCart());
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('default');

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Load available food items from backend
  useEffect(() => {
    async function loadMenu() {
      try {
        const response = await fetch(`${API_BASE}/api/menu`);

        if (!response.ok) {
          throw new Error('Unable to load menu.');
        }

        const data = await response.json();
        setFoods(Array.isArray(data) ? data : []);
      } catch (err) {
        setError(
          `Could not connect to ${API_BASE}/api/menu. Check that backend is running.`
        );
      } finally {
        setLoading(false);
      }
    }

    loadMenu();
  }, []);

  // Search, category filter and price sorting
  const filtered = useMemo(() => {
    let list = foods.filter(food => {
      const matchesCategory =
        category === 'All' ||
        (food.category || '').toLowerCase() === category.toLowerCase();

      const matchesSearch = (food.name || '')
        .toLowerCase()
        .includes(search.toLowerCase());

      return matchesCategory && matchesSearch;
    });

    if (sort === 'low') {
      list = [...list].sort(
        (a, b) => Number(a.price) - Number(b.price)
      );
    }

    if (sort === 'high') {
      list = [...list].sort(
        (a, b) => Number(b.price) - Number(a.price)
      );
    }

    return list;
  }, [foods, category, search, sort]);

  // Save cart
  function updateCart(nextCart) {
    setCart(nextCart);
    saveCart(nextCart);
  }

  // Add food to cart
  function addToCart(food) {
    const existingItem = cart.find(
      item => Number(item.id) === Number(food.id)
    );

    if (existingItem) {
      const updatedCart = cart.map(item =>
        Number(item.id) === Number(food.id)
          ? { ...item, quantity: item.quantity + 1 }
          : item
      );

      updateCart(updatedCart);
    } else {
      updateCart([
        ...cart,
        { ...food, quantity: 1 }
      ]);
    }
  }

  // Change cart quantity
  function changeQuantity(id, delta) {
    const updatedCart = cart
      .map(item =>
        Number(item.id) === Number(id)
          ? { ...item, quantity: item.quantity + delta }
          : item
      )
      .filter(item => item.quantity > 0);

    updateCart(updatedCart);
  }

  // Total cart quantity
  const count = cart.reduce(
    (total, item) => total + Number(item.quantity || 0),
    0
  );

  return (
    <div className="inner-page">

      {/* Navigation */}
      <header className="inner-nav">
        <Link to="/" className="brand">
          <span className="brand-symbol">U</span>

          <span>
            <b>urbanbite<span>.</span></b>
            <small>FOOD · MADE FRESH</small>
          </span>
        </Link>

        <div>
          <Link to="/">Home</Link>
          <Link to="/profile">My Account</Link>

          <button
            className="cart-button"
            onClick={() => navigate('/checkout')}
          >
            Cart <b>{count}</b>
          </button>
        </div>
      </header>

      <main className="menu-wrap">

        {/* Page Heading */}
        <div className="page-intro">
          <label>MADE FRESH, JUST FOR YOU</label>
          <h1>
            Our <em>menu.</em>
          </h1>
          <p>Find something worth looking forward to.</p>
        </div>

        {/* Category, Search and Sort */}
        <div className="menu-tools">

          <div className="category-pills">
            {categories.map(item => (
              <button
                key={item}
                className={category === item ? 'selected' : ''}
                onClick={() => setCategory(item)}
              >
                {item}
              </button>
            ))}
          </div>

          <div className="menu-search">
            <input
              type="text"
              value={search}
              onChange={event => setSearch(event.target.value)}
              placeholder="Search dishes..."
            />

            <select
              value={sort}
              onChange={event => setSort(event.target.value)}
            >
              <option value="default">Featured</option>
              <option value="low">Price: low to high</option>
              <option value="high">Price: high to low</option>
            </select>
          </div>

        </div>

        {/* Loading and Error */}
        {loading && (
          <p className="loading-note">Loading menu...</p>
        )}

        {error && (
          <p className="form-error">{error}</p>
        )}

        {/* Food Items */}
        {!loading && !error && (
          <div className="menu-grid">

            {filtered.map(food => {
              const inCart = cart.find(
                item => Number(item.id) === Number(food.id)
              );

              return (
                <article className="menu-card" key={food.id}>

                  {/* Food Image */}
                  <div className="menu-card-image">
                    <img
                      src={getFoodImageUrl(food.imageUrl)}
                      alt={food.name}
                      onError={event => {
                        event.currentTarget.onerror = null;
                        event.currentTarget.src = PLACEHOLDER_IMAGE;
                      }}
                    />

                    {!food.available && (
                      <span className="sold-out">
                        Currently unavailable
                      </span>
                    )}
                  </div>

                  {/* Food Details */}
                  <div className="menu-card-body">

                    <div className="menu-card-top">
                      <span>{food.category}</span>
                      <b>₹{food.price}</b>
                    </div>

                    <h3>{food.name}</h3>

                    <p>{food.description}</p>

                    {/* Cart Controls */}
                    {inCart ? (
                      <div className="quantity-control">
                        <button
                          onClick={() => changeQuantity(food.id, -1)}
                        >
                          −
                        </button>

                        <b>{inCart.quantity}</b>

                        <button
                          onClick={() => changeQuantity(food.id, 1)}
                        >
                          +
                        </button>
                      </div>
                    ) : (
                      <button
                        className="add-button"
                        disabled={!food.available}
                        onClick={() => addToCart(food)}
                      >
                        Add to cart <span>+</span>
                      </button>
                    )}

                  </div>
                </article>
              );
            })}

          </div>
        )}

        {/* No Results */}
        {!loading && !error && filtered.length === 0 && (
          <p className="loading-note">
            No dishes found for this selection.
          </p>
        )}

        {/* Checkout Bar */}
        <div className="menu-checkout-bar">
          <span>{count} item(s) in your cart</span>

          <button
            className="button button-dark"
            disabled={!count}
            onClick={() => navigate('/checkout')}
          >
            Continue to checkout ↗
          </button>
        </div>

      </main>
    </div>
  );
}
