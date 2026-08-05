const { useState, useEffect, useMemo } = React;

const MENU_ITEMS = [
  {
    id: 1,
    name: "Artisan Velvet Espresso",
    category: "Coffee",
    price: 4.99,
    description: "Single-origin Ethiopian Yirgacheffe beans with notes of jasmine, bergamot, and cocoa.",
    image: "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: 2,
    name: "Caramel Cloud Cappuccino",
    category: "Coffee",
    price: 5.75,
    description: "Double shot espresso with silky micro-foam, drizzled with house-made salted caramel syrup.",
    image: "https://images.unsplash.com/photo-1534778101976-62847782c213?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: 3,
    name: "Truffle Avocado Sourdough",
    category: "Fast Food",
    price: 12.50,
    description: "Toasted organic sourdough topped with smashed avocado, poached eggs, and white truffle oil.",
    image: "https://images.unsplash.com/photo-1525351484163-7529414344d8?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: 4,
    name: "Smoked Wagyu Gourmet Burger",
    category: "Fast Food",
    price: 16.99,
    description: "Prime Wagyu beef patty, aged cheddar, caramelized onions, and truffle aioli on brioche.",
    image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: 5,
    name: "Valrhona Dark Chocolate Lava Cake",
    category: "Desserts",
    price: 8.95,
    description: "Warm molten chocolate cake served with Madagascar vanilla bean gelato.",
    image: "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: 6,
    name: "Pistachio Raspberry Tarte",
    category: "Desserts",
    price: 7.50,
    description: "Crisp butter pastry crust layered with rich pistachio cream and fresh raspberries.",
    image: "https://images.unsplash.com/photo-1519869325930-281384150729?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: 7,
    name: "Iced Matcha Lavender Latte",
    category: "Beverages",
    price: 6.25,
    description: "Ceremonial grade Uji matcha whisked with oat milk and infused with organic lavender syrup.",
    image: "https://images.unsplash.com/photo-1536256263959-770b48d82b0a?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: 8,
    name: "Sparkling Hibiscus Berry Elixir",
    category: "Beverages",
    price: 5.50,
    description: "Cold-brewed hibiscus tea infused with fresh mint, lime juice, and sparkling soda.",
    image: "https://images.unsplash.com/photo-1551024709-8f23befc6f87?auto=format&fit=crop&w=600&q=80"
  }
];

const GALLERY_IMAGES = [
  { url: "https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=600&q=80", title: "Warm Interior Seating" },
  { url: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=600&q=80", title: "Barista Pour-Over Coffee" },
  { url: "https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=600&q=80", title: "Freshly Roasted Beans" },
  { url: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=600&q=80", title: "Patio Terrace Atmosphere" }
];

function App() {
  const [theme, setTheme] = useState(localStorage.getItem('ac_theme') || 'dark');
  const [activeCategory, setActiveCategory] = useState('All');
  const [cart, setCart] = useState(() => {
    const saved = localStorage.getItem('ac_cart');
    return saved ? JSON.parse(saved) : [];
  });
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [reservations, setReservations] = useState(() => {
    const saved = localStorage.getItem('ac_reservations');
    return saved ? JSON.parse(saved) : [];
  });
  const [reservationForm, setReservationForm] = useState({
    name: '',
    email: '',
    phone: '',
    date: new Date().toISOString().split('T')[0],
    time: '19:00',
    guests: 2,
    area: 'Indoor Lounge',
    notes: ''
  });
  const [confirmedReservation, setConfirmedReservation] = useState(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('ac_theme', theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem('ac_cart', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem('ac_reservations', JSON.stringify(reservations));
  }, [reservations]);

  const toggleTheme = () => setTheme(prev => prev === 'dark' ? 'light' : 'dark');

  const filteredMenu = useMemo(() => {
    return activeCategory === 'All' 
      ? MENU_ITEMS 
      : MENU_ITEMS.filter(item => item.category === activeCategory);
  }, [activeCategory]);

  const addToCart = (item) => {
    setCart(prev => {
      const existing = prev.find(i => i.id === item.id);
      if (existing) {
        return prev.map(i => i.id === item.id ? { ...i, qty: i.qty + 1 } : i);
      }
      return [...prev, { ...item, qty: 1 }];
    });
    setIsCartOpen(true);
  };

  const updateCartQty = (id, delta) => {
    setCart(prev => prev.map(item => {
      if (item.id === id) {
        const newQty = item.qty + delta;
        return newQty > 0 ? { ...item, qty: newQty } : null;
      }
      return item;
    }).filter(Boolean));
  };

  const cartTotal = useMemo(() => {
    return cart.reduce((sum, item) => sum + (item.price * item.qty), 0).toFixed(2);
  }, [cart]);

  const handleReserveTable = (e) => {
    e.preventDefault();
    const newReservation = {
      id: 'RES-' + Math.floor(1000 + Math.random() * 9000),
      ...reservationForm,
      createdAt: new Date().toLocaleDateString()
    };
    setReservations([newReservation, ...reservations]);
    setConfirmedReservation(newReservation);
  };

  return (
    <div className="app">
      {/* Header */}
      <nav className="navbar">
        <div className="container nav-container">
          <a href="#" className="brand-logo">
            <i className="fa-solid fa-mug-hot"></i> Aroma Craft
          </a>
          <ul className="nav-menu">
            <li><a href="#home" className="nav-item">Home</a></li>
            <li><a href="#menu" className="nav-item">Menu</a></li>
            <li><a href="#about" className="nav-item">About Us</a></li>
            <li><a href="#reservation" className="nav-item">Table Reservation</a></li>
            <li><a href="#gallery" className="nav-item">Gallery</a></li>
          </ul>
          <div className="nav-actions">
            <button className="btn-icon" onClick={toggleTheme} title="Toggle Theme">
              <i className={`fa-solid ${theme === 'dark' ? 'fa-sun' : 'fa-moon'}`}></i>
            </button>
            <button className="btn-icon" onClick={() => setIsCartOpen(true)} title="View Cart">
              <i className="fa-solid fa-basket-shopping"></i>
              {cart.length > 0 && <span className="cart-badge">{cart.reduce((a,b) => a + b.qty, 0)}</span>}
            </button>
            <a href="#reservation" className="btn btn-gold">Book a Table</a>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section id="home" className="hero">
        <div className="container hero-grid">
          <div className="hero-text">
            <span className="section-subtitle">Artisan Roastery & Bistro</span>
            <h1>Crafted Coffee & Gourmet Gastronomy</h1>
            <p>Step into a world of freshly roasted single-origin coffees, handcrafted pastries, and delicious gourmet dishes served in a cozy ambiance.</p>
            <div className="hero-btns">
              <a href="#menu" className="btn btn-gold">Explore Menu <i className="fa-solid fa-arrow-right"></i></a>
              <a href="#reservation" className="btn btn-outline">Reserve a Table</a>
            </div>
          </div>
          <div className="hero-img-box">
            <img src="https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=800&q=80" alt="Cafe Interior" />
          </div>
        </div>
      </section>

      {/* Menu Section */}
      <section id="menu" className="section">
        <div className="container">
          <div className="section-header">
            <span className="section-subtitle">Freshly Prepared Everyday</span>
            <h2 className="section-title">Our Gourmet Menu</h2>
          </div>

          <div className="menu-tabs">
            {['All', 'Coffee', 'Fast Food', 'Desserts', 'Beverages'].map(cat => (
              <button 
                key={cat} 
                className={`tab-pill ${activeCategory === cat ? 'active' : ''}`}
                onClick={() => setActiveCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="menu-grid">
            {filteredMenu.map(item => (
              <div key={item.id} className="menu-card glass-panel">
                <div className="menu-img-wrap">
                  <img src={item.image} alt={item.name} />
                </div>
                <div className="menu-info">
                  <h3>{item.name}</h3>
                  <p>{item.description}</p>
                  <div className="menu-bottom">
                    <span className="price">${item.price.toFixed(2)}</span>
                    <button className="btn btn-gold" style={{ padding: '0.5rem 1rem', fontSize: '0.85rem' }} onClick={() => addToCart(item)}>
                      <i className="fa-solid fa-plus"></i> Order
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="section" style={{ background: 'var(--bg-surface)' }}>
        <div className="container about-grid">
          <div>
            <img src="https://images.unsplash.com/photo-1442512595331-e89e73853f31?auto=format&fit=crop&w=800&q=80" alt="Barista at work" style={{ width: '100%', borderRadius: '20px' }} />
          </div>
          <div>
            <span className="section-subtitle">Our Heritage</span>
            <h2 className="section-title">Passion in Every Cup</h2>
            <p style={{ color: 'var(--text-secondary)', margin: '1rem 0' }}>
              Founded in 2018, Aroma Craft brings together master baristas and executive chefs to deliver an unmissable culinary experience. We source organic beans directly from ethical fair-trade farms.
            </p>
            <div className="about-features">
              <div className="feature-box glass-panel">
                <i className="fa-solid fa-seedling"></i>
                <h4>Organic Beans</h4>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>100% fair-trade certified</p>
              </div>
              <div className="feature-box glass-panel">
                <i className="fa-solid fa-utensils"></i>
                <h4>Artisan Pastries</h4>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Baked fresh every morning</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Reservation Section */}
      <section id="reservation" className="section">
        <div className="container">
          <div className="section-header">
            <span className="section-subtitle">Book Your Seat</span>
            <h2 className="section-title">Online Table Reservation</h2>
          </div>

          <div className="glass-panel reservation-card">
            {!confirmedReservation ? (
              <form onSubmit={handleReserveTable}>
                <div className="form-grid">
                  <div className="input-group">
                    <label>Full Name</label>
                    <input 
                      type="text" 
                      required 
                      className="input-ctrl" 
                      placeholder="Jane Doe" 
                      value={reservationForm.name} 
                      onChange={e => setReservationForm({ ...reservationForm, name: e.target.value })} 
                    />
                  </div>
                  <div className="input-group">
                    <label>Phone Number</label>
                    <input 
                      type="tel" 
                      required 
                      className="input-ctrl" 
                      placeholder="+1 (555) 000-0000" 
                      value={reservationForm.phone} 
                      onChange={e => setReservationForm({ ...reservationForm, phone: e.target.value })} 
                    />
                  </div>
                  <div className="input-group">
                    <label>Date</label>
                    <input 
                      type="date" 
                      required 
                      className="input-ctrl" 
                      value={reservationForm.date} 
                      onChange={e => setReservationForm({ ...reservationForm, date: e.target.value })} 
                    />
                  </div>
                  <div className="input-group">
                    <label>Time Slot</label>
                    <select className="input-ctrl" value={reservationForm.time} onChange={e => setReservationForm({ ...reservationForm, time: e.target.value })}>
                      <option value="12:00">12:00 PM (Lunch)</option>
                      <option value="14:00">02:00 PM</option>
                      <option value="17:00">05:00 PM</option>
                      <option value="19:00">07:00 PM (Dinner)</option>
                      <option value="21:00">09:00 PM</option>
                    </select>
                  </div>
                  <div className="input-group">
                    <label>Guests</label>
                    <input 
                      type="number" 
                      min="1" 
                      max="12" 
                      required 
                      className="input-ctrl" 
                      value={reservationForm.guests} 
                      onChange={e => setReservationForm({ ...reservationForm, guests: Number(e.target.value) })} 
                    />
                  </div>
                  <div className="input-group">
                    <label>Seating Area</label>
                    <select className="input-ctrl" value={reservationForm.area} onChange={e => setReservationForm({ ...reservationForm, area: e.target.value })}>
                      <option value="Indoor Lounge">Indoor Main Lounge</option>
                      <option value="Garden Patio">Outdoor Garden Patio</option>
                      <option value="Rooftop Terrace">Rooftop Terrace</option>
                    </select>
                  </div>
                </div>
                <button type="submit" className="btn btn-gold" style={{ width: '100%', marginTop: '2rem', justifyContent: 'center' }}>
                  Confirm Reservation
                </button>
              </form>
            ) : (
              <div style={{ textAlign: 'center', padding: '1rem 0' }}>
                <i className="fa-solid fa-circle-check" style={{ fontSize: '3.5rem', color: 'var(--accent-gold)', marginBottom: '1rem' }}></i>
                <h2>Table Reserved Successfully!</h2>
                <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>We look forward to serving you, {confirmedReservation.name}.</p>
                <div style={{ background: 'var(--bg-surface)', padding: '1.5rem', borderRadius: '12px', textAlign: 'left', border: '1px solid var(--border-color)' }}>
                  <p><strong>Reservation Ref:</strong> #{confirmedReservation.id}</p>
                  <p><strong>Date & Time:</strong> {confirmedReservation.date} at {confirmedReservation.time}</p>
                  <p><strong>Party Size:</strong> {confirmedReservation.guests} Guests ({confirmedReservation.area})</p>
                </div>
                <button className="btn btn-gold" style={{ marginTop: '1.5rem' }} onClick={() => setConfirmedReservation(null)}>Make Another Reservation</button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Gallery Section */}
      <section id="gallery" className="section" style={{ background: 'var(--bg-surface)' }}>
        <div className="container">
          <div className="section-header">
            <span className="section-subtitle">Visual Experience</span>
            <h2 className="section-title">Atmosphere & Creations</h2>
          </div>
          <div className="gallery-grid">
            {GALLERY_IMAGES.map((img, idx) => (
              <div key={idx} className="gallery-item">
                <img src={img.url} alt={img.title} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Cart Drawer */}
      {isCartOpen && (
        <div className="cart-drawer">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem' }}>
            <h3>Your Order Basket</h3>
            <button className="btn-icon" onClick={() => setIsCartOpen(false)}><i className="fa-solid fa-xmark"></i></button>
          </div>

          {cart.length === 0 ? (
            <div style={{ textAlign: 'center', margin: 'auto 0' }}>
              <i className="fa-solid fa-basket-shopping" style={{ fontSize: '3rem', color: 'var(--text-muted)', marginBottom: '1rem' }}></i>
              <p>Your cart is empty.</p>
            </div>
          ) : (
            <>
              <div style={{ flexGrow: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {cart.map(item => (
                  <div key={item.id} style={{ display: 'flex', alignItems: 'center', gap: '1rem', background: 'var(--bg-card)', padding: '0.75rem', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
                    <img src={item.image} alt={item.name} style={{ width: '60px', height: '60px', borderRadius: '8px', objectFit: 'cover' }} />
                    <div style={{ flexGrow: 1 }}>
                      <h4 style={{ fontSize: '0.95rem' }}>{item.name}</h4>
                      <span style={{ color: 'var(--accent-gold)', fontWeight: '700' }}>${item.price.toFixed(2)}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <button className="btn-icon" style={{ width: '28px', height: '28px' }} onClick={() => updateCartQty(item.id, -1)}>-</button>
                      <span>{item.qty}</span>
                      <button className="btn-icon" style={{ width: '28px', height: '28px' }} onClick={() => updateCartQty(item.id, 1)}>+</button>
                    </div>
                  </div>
                ))}
              </div>

              <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '1.5rem', marginTop: '1rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.2rem', fontWeight: '700', marginBottom: '1rem' }}>
                  <span>Total Amount:</span>
                  <span style={{ color: 'var(--accent-gold)' }}>${cartTotal}</span>
                </div>
                <button className="btn btn-gold" style={{ width: '100%', justifyContent: 'center' }} onClick={() => { alert('Order placed successfully!'); setCart([]); setIsCartOpen(false); }}>
                  Place Order Now
                </button>
              </div>
            </>
          )}
        </div>
      )}

      {/* Footer */}
      <footer className="footer">
        <div className="container" style={{ textAlign: 'center' }}>
          <a href="#" className="brand-logo" style={{ justifyContent: 'center', marginBottom: '1rem' }}>
            <i className="fa-solid fa-mug-hot"></i> Aroma Craft
          </a>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
            Sqrock IT Solutions Internship Task 2 — Cafe Website & Reservation Platform.
          </p>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>© 2026 Aroma Craft Roastery. Built with React 18 & Vanilla CSS.</p>
        </div>
      </footer>
    </div>
  );
}

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);
