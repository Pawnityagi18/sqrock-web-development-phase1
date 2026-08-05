const { useState, useEffect, useMemo } = React;

const INITIAL_CARS = [
  {
    id: 1,
    name: "Range Rover Velar",
    category: "SUV",
    brand: "Land Rover",
    pricePerDay: 600,
    seats: 5,
    fuel: "Gasoline",
    transmission: "Automatic",
    available: true,
    rating: 4.9,
    image: "https://images.unsplash.com/photo-1606664515524-ed2f786a0bd6?auto=format&fit=crop&w=800&q=80",
    features: ["R-Dynamic", "AWD", "Meridian Audio", "Panoramic Roof"]
  },
  {
    id: 2,
    name: "Mercedes S-Class",
    category: "LUXURY",
    brand: "Mercedes-Benz",
    pricePerDay: 400,
    seats: 5,
    fuel: "Gasoline",
    transmission: "Automatic",
    available: true,
    rating: 5.0,
    image: "https://images.unsplash.com/photo-1617788138017-80ad40651399?auto=format&fit=crop&w=800&q=80",
    features: ["S 450", "Executive Rear Seats", "Burmester 3D", "Air Suspension"]
  },
  {
    id: 3,
    name: "Toyota Highlander",
    category: "SUV",
    brand: "Toyota",
    pricePerDay: 300,
    seats: 7,
    fuel: "Hybrid",
    transmission: "Automatic",
    available: true,
    rating: 4.8,
    image: "https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=800&q=80",
    features: ["H 500", "AWD", "Leather Interior", "Safety Sense"]
  },
  {
    id: 4,
    name: "Porsche 911 GT3",
    category: "SPORTCAR",
    brand: "Porsche",
    pricePerDay: 750,
    seats: 2,
    fuel: "Gasoline",
    transmission: "PDK Auto",
    available: true,
    rating: 5.0,
    image: "https://images.unsplash.com/photo-1614162692292-7ac56d7f7f1e?auto=format&fit=crop&w=800&q=80",
    features: ["502 HP", "Track Package", "Sport Exhaust", "Carbon Bucket Seats"]
  },
  {
    id: 5,
    name: "Tesla Model S Plaid",
    category: "LUXURY",
    brand: "Tesla",
    pricePerDay: 500,
    seats: 5,
    fuel: "Electric",
    transmission: "Automatic",
    available: true,
    rating: 4.9,
    image: "https://images.unsplash.com/photo-1617814076367-b759c7d7e738?auto=format&fit=crop&w=800&q=80",
    features: ["1,020 HP", "Tri-Motor AWD", "Autopilot", "Yoke Steering"]
  },
  {
    id: 6,
    name: "BMW M5 Competition",
    category: "SPORTCAR",
    brand: "BMW",
    pricePerDay: 550,
    seats: 5,
    fuel: "Gasoline",
    transmission: "Automatic",
    available: true,
    rating: 4.9,
    image: "https://images.unsplash.com/photo-1555215695-3004980ad54e?auto=format&fit=crop&w=800&q=80",
    features: ["617 HP V8", "xDrive AWD", "M Carbon Ceramic", "Laserlight"]
  }
];

function App() {
  const [activeTab, setActiveTab] = useState('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCar, setSelectedCar] = useState(null);
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [showAdminModal, setShowAdminModal] = useState(false);
  const [viewMode, setViewMode] = useState('home');

  const [cars, setCars] = useState(() => {
    const saved = localStorage.getItem('bt_cars');
    return saved ? JSON.parse(saved) : INITIAL_CARS;
  });

  const [bookings, setBookings] = useState(() => {
    const saved = localStorage.getItem('bt_bookings');
    return saved ? JSON.parse(saved) : [];
  });

  const [confirmedBooking, setConfirmedBooking] = useState(null);

  const [bookingForm, setBookingForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    pickupDate: new Date().toISOString().split('T')[0],
    returnDate: new Date(Date.now() + 86400000 * 3).toISOString().split('T')[0],
    insurance: true
  });

  const [contactInquiry, setContactInquiry] = useState({
    name: '',
    email: '',
    phone: '',
    message: ''
  });

  useEffect(() => {
    localStorage.setItem('bt_cars', JSON.stringify(cars));
  }, [cars]);

  useEffect(() => {
    localStorage.setItem('bt_bookings', JSON.stringify(bookings));
  }, [bookings]);

  const filteredCars = useMemo(() => {
    return cars.filter(c => {
      const matchCategory = activeTab === 'ALL' || c.category.toUpperCase() === activeTab.toUpperCase();
      const matchSearch = c.name.toLowerCase().includes(searchTerm.toLowerCase()) || c.brand.toLowerCase().includes(searchTerm.toLowerCase());
      return matchCategory && matchSearch;
    });
  }, [cars, activeTab, searchTerm]);

  const calculateCost = (car, form) => {
    if (!car) return { days: 0, total: 0 };
    const start = new Date(form.pickupDate);
    const end = new Date(form.returnDate);
    const diffTime = Math.abs(end - start);
    const days = Math.max(1, Math.ceil(diffTime / (1000 * 60 * 60 * 24)));
    const subtotal = days * car.pricePerDay;
    const insurance = form.insurance ? days * 25 : 0;
    return { days, subtotal, insurance, total: subtotal + insurance };
  };

  const handleOpenBooking = (car) => {
    setSelectedCar(car);
    setShowBookingModal(true);
    setConfirmedBooking(null);
  };

  const handleCreateBooking = (e) => {
    e.preventDefault();
    const costs = calculateCost(selectedCar, bookingForm);
    const record = {
      id: 'BT-' + Math.floor(100000 + Math.random() * 900000),
      car: selectedCar,
      user: { fullName: bookingForm.fullName, email: bookingForm.email, phone: bookingForm.phone },
      dates: { pickup: bookingForm.pickupDate, return: bookingForm.returnDate, days: costs.days },
      costs: costs,
      createdAt: new Date().toLocaleDateString(),
      status: 'VERIFIED'
    };

    setBookings([record, ...bookings]);
    setConfirmedBooking(record);
  };

  const handleInquirySubmit = (e) => {
    e.preventDefault();
    alert(`Thank you ${contactInquiry.name}! Your rental inquiry has been submitted to BoysToys Miami.`);
    setContactInquiry({ name: '', email: '', phone: '', message: '' });
  };

  return (
    <div className="app">
      {/* Top Header Bar */}
      <header className="header-bar">
        <a href="#" className="brand-block" onClick={() => setViewMode('home')}>
          <span className="title-main">BOYS TOYS</span>
          <span className="title-sub">Miami</span>
        </a>

        <ul className="nav-center">
          <li><span className={`nav-link ${viewMode === 'home' ? 'active' : ''}`} onClick={() => setViewMode('home')}>HOME</span></li>
          <li><span className={`nav-link ${viewMode === 'garage' ? 'active' : ''}`} onClick={() => setViewMode('garage')}>GARAGE</span></li>
          <li><a href="#about" className="nav-link">ABOUT US</a></li>
          <li><a href="#specials" className="nav-link">TODAYS SPECIALS</a></li>
          <li><a href="#contact" className="nav-link">CONTACTS</a></li>
        </ul>

        <div className="header-right">
          <a href="tel:+13051216731" className="phone-btn">
            <i className="fa-solid fa-phone"></i> +1 (305) 121 - 6731
          </a>
          <button className="icon-btn" title="View Bookings" onClick={() => setViewMode('garage')}>
            <i className="fa-solid fa-car-side"></i>
          </button>
        </div>
      </header>

      {/* Vertical Social Sidebar */}
      <aside className="social-sidebar">
        <a href="#"><i className="fa-brands fa-facebook-f"></i></a>
        <a href="#"><i className="fa-brands fa-twitter"></i></a>
        <a href="#"><i className="fa-brands fa-instagram"></i></a>
        <a href="#"><i className="fa-brands fa-whatsapp"></i></a>
      </aside>

      {/* Main Content Wrapper */}
      <main className="main-wrapper">
        {viewMode === 'home' && (
          <>
            {/* Hero Section */}
            <section className="hero-section">
              <div className="container hero-grid">
                <div className="hero-content">
                  <h1>LUXURY<br />LIFESTYLE<br />RENTALS</h1>
                  <p className="model-highlight">THE AMG GLE COUPÉ 2018</p>
                  <div className="price-tag-big">$ 600 <span>/ Per Day</span></div>
                  <a href="#specials" className="btn-outline-gold">DRIVE NOW <i className="fa-solid fa-arrow-right"></i></a>
                </div>
                <div className="hero-image-wrap">
                  <img src="https://images.unsplash.com/photo-1617788138017-80ad40651399?auto=format&fit=crop&w=1200&q=80" alt="Mercedes AMG Coupe" />
                </div>
              </div>
            </section>

            {/* Today's Specials Section */}
            <section className="specials-section" id="specials">
              <div className="container">
                <div className="section-header-row">
                  <h2>TODAYS SPECIALS</h2>
                  <div className="filter-pills">
                    {['ALL', 'SUV', 'LUXURY', 'SPORTCAR'].map(cat => (
                      <button 
                        key={cat} 
                        className={`pill-btn ${activeTab === cat ? 'active' : ''}`}
                        onClick={() => setActiveTab(cat)}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="cars-grid">
                  {filteredCars.map(car => (
                    <div key={car.id} className="car-item-card">
                      <img src={car.image} alt={car.name} className="car-thumb" />
                      <h3 className="car-name">{car.name}</h3>
                      <p className="car-subtitle">{car.brand} • {car.category}</p>
                      
                      <div className="car-price-row">
                        <div className="price-text">${car.pricePerDay} <span>/ Per Day</span></div>
                        <button className="btn-drive" onClick={() => handleOpenBooking(car)}>
                          DRIVE NOW <i className="fa-solid fa-arrow-right"></i>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Service Specs Grid */}
                <div className="specs-row" id="about">
                  <div className="spec-block">
                    <i className="fa-solid fa-gauge-high"></i>
                    <div>
                      <h4>MILEAGE UNLIMITED</h4>
                      <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Drive freely across Florida with zero mileage caps.</p>
                    </div>
                  </div>
                  <div className="spec-block">
                    <i className="fa-solid fa-user-check"></i>
                    <div>
                      <h4>PICK UP SERVICE</h4>
                      <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Concierge delivery at Miami International Airport (MIA).</p>
                    </div>
                  </div>
                  <div className="spec-block">
                    <i className="fa-solid fa-truck-ramp-box"></i>
                    <div>
                      <h4>DELIVERY TO DOOR</h4>
                      <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Direct white-glove delivery to your hotel or residence.</p>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Spotlight Banner */}
            <section className="container">
              <div className="spotlight-banner">
                <div className="spotlight-card">
                  <img src="https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=800&q=80" alt="Supercar cockpit" />
                  <div className="spotlight-overlay">
                    <span className="yellow-badge">BOYSTOYS MIAMI</span>
                    <h3 style={{ fontSize: '1.75rem', fontWeight: '800' }}>EXOTIC & SUPERCAR FLEET</h3>
                  </div>
                </div>
                <div className="spotlight-card">
                  <img src="https://images.unsplash.com/photo-1542282088-72c9c27ed0cd?auto=format&fit=crop&w=800&q=80" alt="Luxury car interior" />
                  <div className="spotlight-overlay">
                    <span className="yellow-badge">PREMIUM CONCIERGE</span>
                    <h3 style={{ fontSize: '1.75rem', fontWeight: '800' }}>24/7 VIP ASSISTANCE</h3>
                  </div>
                </div>
              </div>
            </section>

            {/* Inquiry Contact Section */}
            <section className="contact-section" id="contact">
              <div className="container contact-grid">
                <div>
                  <div className="brand-block" style={{ width: '180px', height: '100px', marginBottom: '2rem' }}>
                    <span className="title-main">BOYS TOYS</span>
                    <span className="title-sub">Miami</span>
                  </div>
                  <p style={{ color: 'var(--text-gray)', marginBottom: '1rem' }}>Miami - FL | USA</p>
                  <p style={{ fontWeight: '800', fontSize: '1.2rem', marginBottom: '0.5rem' }}>+1 (305) 121 - 6731</p>
                  <p style={{ color: 'var(--accent-yellow)' }}>info@boystoysmiami.com</p>
                </div>

                <div>
                  <form onSubmit={handleInquirySubmit}>
                    <input 
                      type="text" 
                      required 
                      className="input-dark" 
                      placeholder="Name" 
                      value={contactInquiry.name} 
                      onChange={e => setContactInquiry({ ...contactInquiry, name: e.target.value })} 
                    />
                    <input 
                      type="email" 
                      required 
                      className="input-dark" 
                      placeholder="Email" 
                      value={contactInquiry.email} 
                      onChange={e => setContactInquiry({ ...contactInquiry, email: e.target.value })} 
                    />
                    <input 
                      type="tel" 
                      className="input-dark" 
                      placeholder="Phone" 
                      value={contactInquiry.phone} 
                      onChange={e => setContactInquiry({ ...contactInquiry, phone: e.target.value })} 
                    />
                    <textarea 
                      rows="4" 
                      className="input-dark" 
                      placeholder="Message" 
                      value={contactInquiry.message} 
                      onChange={e => setContactInquiry({ ...contactInquiry, message: e.target.value })}
                    ></textarea>

                    <button type="submit" className="btn-yellow-solid">SEND</button>
                  </form>
                </div>
              </div>
            </section>
          </>
        )}

        {/* Garage View */}
        {viewMode === 'garage' && (
          <div className="container" style={{ padding: '4rem 0' }}>
            <h2 style={{ fontSize: '2.5rem', fontWeight: '900', marginBottom: '2rem' }}>MY GARAGE RESERVATIONS</h2>
            {bookings.length === 0 ? (
              <p style={{ color: 'var(--text-gray)' }}>No active reservations found in your garage history.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                {bookings.map(b => (
                  <div key={b.id} style={{ background: 'var(--bg-card)', padding: '2rem', border: '1px solid var(--border-yellow)', borderRadius: '8px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                      <h3 style={{ color: 'var(--accent-yellow)', fontSize: '1.4rem' }}>{b.car.name}</h3>
                      <span className="yellow-badge">#{b.id}</span>
                    </div>
                    <p style={{ color: 'var(--text-gray)' }}>Renter: {b.user.fullName} ({b.user.phone})</p>
                    <p style={{ color: 'var(--text-gray)' }}>Dates: {b.dates.pickup} to {b.dates.return} ({b.dates.days} Days)</p>
                    <p style={{ fontWeight: '800', color: 'var(--accent-yellow)', marginTop: '0.5rem' }}>Total Paid: ${b.costs.total}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>

      {/* Booking Form Modal */}
      {showBookingModal && selectedCar && (
        <div className="modal-overlay">
          <div className="modal-card">
            <button className="modal-close" onClick={() => setShowBookingModal(false)}>
              <i className="fa-solid fa-xmark"></i>
            </button>

            {!confirmedBooking ? (
              <>
                <span className="yellow-badge">RENTAL RESERVATION</span>
                <h2 style={{ fontSize: '1.8rem', margin: '0.5rem 0 1.5rem' }}>{selectedCar.name}</h2>

                <form onSubmit={handleCreateBooking}>
                  <input 
                    type="text" 
                    required 
                    className="input-dark" 
                    placeholder="Full Name" 
                    value={bookingForm.fullName} 
                    onChange={e => setBookingForm({ ...bookingForm, fullName: e.target.value })} 
                  />
                  <input 
                    type="email" 
                    required 
                    className="input-dark" 
                    placeholder="Email Address" 
                    value={bookingForm.email} 
                    onChange={e => setBookingForm({ ...bookingForm, email: e.target.value })} 
                  />
                  <input 
                    type="tel" 
                    required 
                    className="input-dark" 
                    placeholder="Phone Number" 
                    value={bookingForm.phone} 
                    onChange={e => setBookingForm({ ...bookingForm, phone: e.target.value })} 
                  />

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                    <div>
                      <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>PICKUP DATE</label>
                      <input 
                        type="date" 
                        required 
                        className="input-dark" 
                        value={bookingForm.pickupDate} 
                        onChange={e => setBookingForm({ ...bookingForm, pickupDate: e.target.value })} 
                      />
                    </div>
                    <div>
                      <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>RETURN DATE</label>
                      <input 
                        type="date" 
                        required 
                        className="input-dark" 
                        value={bookingForm.returnDate} 
                        onChange={e => setBookingForm({ ...bookingForm, returnDate: e.target.value })} 
                      />
                    </div>
                  </div>

                  {(() => {
                    const costs = calculateCost(selectedCar, bookingForm);
                    return (
                      <div style={{ background: 'var(--bg-input)', padding: '1rem', borderRadius: '4px', margin: '1rem 0 1.5rem', border: '1px solid var(--border-dark)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', fontSize: '0.9rem' }}>
                          <span>Duration:</span>
                          <strong>{costs.days} Days</strong>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.2rem', fontWeight: '800', color: 'var(--accent-yellow)', borderTop: '1px solid var(--border-dark)', paddingTop: '0.5rem' }}>
                          <span>Total Amount:</span>
                          <span>${costs.total}</span>
                        </div>
                      </div>
                    );
                  })()}

                  <button type="submit" className="btn-yellow-solid">CONFIRM & DRIVE NOW</button>
                </form>
              </>
            ) : (
              <div style={{ textAlign: 'center' }}>
                <i className="fa-solid fa-circle-check" style={{ fontSize: '4rem', color: 'var(--accent-yellow)', marginBottom: '1rem' }}></i>
                <h2>RESERVATION CONFIRMED!</h2>
                <p style={{ color: 'var(--text-gray)', margin: '1rem 0 1.5rem' }}>
                  Booking ID <strong>#{confirmedBooking.id}</strong> issued for {confirmedBooking.car.name}.
                </p>
                <button className="btn-yellow-solid" onClick={() => { setShowBookingModal(false); setViewMode('garage'); }}>
                  VIEW IN MY GARAGE
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="footer">
        <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>© 2026 BoysToys Miami Luxury Rentals. Task 1 Car Rental Management System.</p>
          <p style={{ fontSize: '0.85rem', color: 'var(--accent-yellow)' }}>Sqrock IT Solutions Internship Phase 1</p>
        </div>
      </footer>
    </div>
  );
}

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);
