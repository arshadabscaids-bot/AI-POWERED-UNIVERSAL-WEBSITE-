
import React, { useMemo } from "react";

const API = "http://127.0.0.1:5000";

const getText = (value, fallback = "") => {
  if (Array.isArray(value)) return value.join("\n");
  return String(value || fallback);
};

const getLines = (value) =>
  getText(value)
    .split(/\n|;|\|/)
    .map((item) => item.trim())
    .filter(Boolean);

const getImageUrl = (value) => {
  if (!value) return "";
  return value.startsWith("http") ? value : `${API}${value}`;
};

const parseMenu = (value) => {
  return getLines(value).map((line, index) => {
    const parts = line.split(/\s[-–—:]\s/);
    return {
      id: index,
      name: parts[0] || line,
      price: parts.length > 1 ? parts.slice(1).join(" - ") : "",
      description: ""
    };
  });
};

function RestaurantPreview({
  website = {},
  websiteId,
  details: incomingDetails = {},
  design = {}
}) {
  const details = {
    ...(website.details || {}),
    ...incomingDetails
  };

  const restaurantName = getText(
    details.organizationName,
    "The Grand Restaurant"
  );

  const restaurantType = getText(
    details.restaurantType,
    "Fine Dining Experience"
  );

  const tagline = getText(
    details.tagline,
    "A memorable dining experience"
  );

  const location = getText(details.location, "Your City");

  const about = getText(
    details.about,
    "Discover exceptional flavours, carefully prepared dishes and warm hospitality. We bring people together through unforgettable food experiences."
  );

  const cuisine = getLines(details.cuisine);
  const menuCategories = getLines(details.menuCategories);
  const specialities = getLines(details.specialities);
  const menuItems = useMemo(
    () => parseMenu(details.menu),
    [details.menu]
  );

  const chefs = getLines(details.chefDetails);
  const facilities = getLines(details.facilities);
  const offers = getLines(details.offers);
  const reviews = getLines(details.reviews);
  const events = getLines(details.events);
  const galleryDescriptions = getLines(details.foodGallery);

  const [unused] = [null];

  const phone = getText(details.contact);
  const email = getText(details.email);
  const hours = getText(details.businessHours);
  const booking = getText(details.booking);
  const ordering = getText(details.ordering);
  const delivery = getText(details.delivery);
  const ambience = getText(details.ambience);
  const hygiene = getText(details.hygiene);
  const paymentMethods = getText(details.paymentMethods);
  const socialLinks = getText(details.socialLinks);
  const tableCapacity = getText(details.tableCapacity);

  const images = [
    "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=1000",
    "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=1000",
    "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=1000",
    "https://images.unsplash.com/photo-1547592180-85f173990554?w=1000",
    "https://images.unsplash.com/photo-1559339352-11d035aa65de?w=1000",
    "https://images.unsplash.com/photo-1515003197210-e0cd7184f8b5?w=1000"
  ];

  const scrollTo = (id) => {
    document.getElementById(id)?.scrollIntoView({
      behavior: "smooth"
    });
  };

  const whatsappNumber = phone.replace(/\D/g, "");

  const whatsappLink = whatsappNumber
    ? `https://wa.me/${whatsappNumber}`
    : "";

  const sectionStyle = {
    maxWidth: "1200px",
    margin: "0 auto",
    padding: "95px 6%"
  };

  return (
    <div className="restaurant-site">
      <style>{`
        .restaurant-site {
          --gold: #D7AD68;
          --dark: #10100F;
          --cream: #F5EFE5;
          background: var(--dark);
          color: #F9F5EE;
          font-family: 'Segoe UI', Arial, sans-serif;
          min-height: 100vh;
          overflow: hidden;
        }

        .restaurant-site * { box-sizing: border-box; }

        .restaurant-site a {
          color: inherit;
          text-decoration: none;
        }

        .restaurant-nav {
          padding: 20px 6%;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 20px;
          background: #10100F;
          border-bottom: 1px solid #ffffff15;
        }

        .restaurant-brand {
          color: var(--gold);
          font-size: 23px;
          font-weight: 850;
          letter-spacing: 1px;
        }

        .restaurant-brand small {
          display: block;
          color: #B8AA95;
          font-size: 9px;
          letter-spacing: 4px;
          margin-top: 5px;
          text-transform: uppercase;
        }

        .restaurant-nav-links {
          display: flex;
          align-items: center;
          gap: 25px;
          flex-wrap: wrap;
          font-size: 12px;
          color: #D6CFC3;
        }

        .restaurant-nav-links a:hover { color: var(--gold); }

        .restaurant-nav-button,
        .restaurant-button {
          border: 1px solid var(--gold);
          background: var(--gold);
          color: #15120E !important;
          padding: 13px 22px;
          font-size: 11px;
          font-weight: 850;
          letter-spacing: 1px;
          text-transform: uppercase;
          cursor: pointer;
          display: inline-block;
          transition: .3s;
        }

        .restaurant-button:hover,
        .restaurant-nav-button:hover {
          background: transparent;
          color: var(--gold) !important;
          transform: translateY(-2px);
        }

        .restaurant-hero {
          min-height: 660px;
          display: flex;
          align-items: center;
          position: relative;
          background:
            linear-gradient(90deg, #080807 0%, #080807E8 40%, #08080755 100%),
            url("https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=1800")
            center/cover;
        }

        .restaurant-hero-content {
          width: min(1200px, 100%);
          padding: 110px 7%;
          position: relative;
          z-index: 1;
        }

        .restaurant-eyebrow {
          color: var(--gold);
          font-size: 11px;
          letter-spacing: 5px;
          font-weight: 800;
          text-transform: uppercase;
        }

        .restaurant-hero h1 {
          max-width: 750px;
          font-family: Georgia, serif;
          font-size: clamp(42px, 7vw, 82px);
          font-weight: 500;
          line-height: 1.08;
          margin: 25px 0;
        }

        .restaurant-hero h1 span { color: var(--gold); }

        .restaurant-hero p {
          color: #D1C6B6;
          font-size: 15px;
          line-height: 1.9;
          max-width: 540px;
          margin-bottom: 32px;
        }

        .restaurant-hero-actions {
          display: flex;
          gap: 14px;
          flex-wrap: wrap;
        }

        .restaurant-outline-button {
          border: 1px solid #C9BBA6;
          color: white !important;
          padding: 13px 22px;
          font-size: 11px;
          font-weight: 800;
          letter-spacing: 1px;
          cursor: pointer;
          background: transparent;
        }

        .restaurant-outline-button:hover {
          border-color: var(--gold);
          color: var(--gold) !important;
        }

        .restaurant-intro {
          text-align: center;
          background: #F5EFE5;
          color: #29231C;
        }

        .restaurant-intro h2,
        .restaurant-section-title {
          font-family: Georgia, serif;
          font-size: clamp(31px, 4vw, 48px);
          font-weight: 500;
          margin: 17px 0;
        }

        .restaurant-intro p {
          max-width: 780px;
          margin: 20px auto 0;
          color: #74695C;
          font-size: 14px;
          line-height: 2;
        }

        .restaurant-section-dark { background: #151513; }

        .restaurant-section-light {
          background: #F5EFE5;
          color: #29231C;
        }

        .restaurant-section-heading {
          margin-bottom: 40px;
        }

        .restaurant-section-heading.center { text-align: center; }

        .restaurant-section-heading p {
          color: #AFA394;
          font-size: 13px;
          line-height: 1.8;
        }

        .restaurant-section-light .restaurant-section-heading p {
          color: #7C7062;
        }

        .restaurant-gold-label {
          color: #B88B4D;
          font-size: 10px;
          letter-spacing: 4px;
          font-weight: 900;
          text-transform: uppercase;
        }

        .restaurant-cuisine-list {
          display: flex;
          justify-content: center;
          gap: 12px;
          flex-wrap: wrap;
          margin-top: 30px;
        }

        .restaurant-cuisine-list span {
          border: 1px solid #D6C5AB;
          padding: 11px 18px;
          color: #574736;
          font-size: 12px;
        }

        .restaurant-menu-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 15px;
        }

        .restaurant-menu-item {
          display: flex;
          justify-content: space-between;
          gap: 15px;
          align-items: center;
          padding: 20px;
          border-bottom: 1px solid #ffffff20;
        }

        .restaurant-menu-item h3 {
          font-family: Georgia, serif;
          font-size: 18px;
          font-weight: 500;
          margin: 0 0 7px;
        }

        .restaurant-menu-item p {
          color: #AFA394;
          font-size: 11px;
          margin: 0;
        }

        .restaurant-menu-price {
          color: var(--gold);
          font-weight: 800;
          white-space: nowrap;
          font-size: 14px;
        }

        .restaurant-menu-category {
          color: var(--gold);
          font-size: 10px;
          letter-spacing: 2px;
          margin: 35px 0 10px;
          text-transform: uppercase;
        }

        .restaurant-special-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 20px;
        }

        .restaurant-special-card {
          background: #201E1A;
          border: 1px solid #ffffff12;
          overflow: hidden;
        }

        .restaurant-special-card img {
          width: 100%;
          height: 220px;
          object-fit: cover;
          display: block;
        }

        .restaurant-special-card-content { padding: 22px; }

        .restaurant-special-card h3 {
          font-family: Georgia, serif;
          font-weight: 500;
          font-size: 20px;
          margin: 0 0 10px;
        }

        .restaurant-special-card p {
          color: #AFA394;
          font-size: 12px;
          line-height: 1.8;
          margin: 0;
        }

        .restaurant-gallery {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 12px;
        }

        .restaurant-gallery img {
          display: block;
          width: 100%;
          height: 245px;
          object-fit: cover;
          transition: .4s;
        }

        .restaurant-gallery img:hover { transform: scale(1.025); }

        .restaurant-info-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 17px;
        }

        .restaurant-info-card {
          padding: 26px;
          background: #201E1A;
          border: 1px solid #ffffff15;
        }

        .restaurant-info-card span {
          color: var(--gold);
          font-size: 25px;
        }

        .restaurant-info-card h3 {
          font-family: Georgia, serif;
          font-size: 20px;
          font-weight: 500;
          margin: 15px 0 10px;
        }

        .restaurant-info-card p {
          color: #B4A999;
          font-size: 12px;
          line-height: 1.8;
          white-space: pre-line;
        }

        .restaurant-review-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 17px;
        }

        .restaurant-review-card {
          padding: 27px;
          background: white;
          border: 1px solid #E8DED0;
        }

        .restaurant-review-card .stars {
          color: #BD8E4B;
          letter-spacing: 4px;
        }

        .restaurant-review-card p {
          color: #665B4E;
          font-family: Georgia, serif;
          font-size: 16px;
          line-height: 1.8;
        }

        .restaurant-booking {
          background:
            linear-gradient(90deg, #0A0908E8, #0A0908C9),
            url("https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=1600")
            center/cover;
          text-align: center;
        }

        .restaurant-booking h2 {
          font-family: Georgia, serif;
          font-size: clamp(32px, 5vw, 53px);
          font-weight: 500;
          margin: 18px 0;
        }

        .restaurant-booking p {
          color: #C5B9A9;
          max-width: 650px;
          margin: 0 auto 27px;
          font-size: 13px;
          line-height: 1.9;
        }

        .restaurant-footer {
          background: #090908;
          padding: 60px 7% 25px;
        }

        .restaurant-footer-grid {
          display: grid;
          grid-template-columns: 1.5fr 1fr 1fr;
          gap: 35px;
          padding-bottom: 40px;
        }

        .restaurant-footer h3 {
          color: var(--gold);
          font-family: Georgia, serif;
          font-size: 22px;
          font-weight: 500;
        }

        .restaurant-footer p,
        .restaurant-footer a {
          color: #AFA394;
          font-size: 12px;
          line-height: 2;
          overflow-wrap: anywhere;
        }

        .restaurant-footer a:hover { color: var(--gold); }

        .restaurant-footer-bottom {
          border-top: 1px solid #ffffff20;
          padding-top: 22px;
          text-align: center;
          color: #83796D;
          font-size: 11px;
        }

        .restaurant-empty {
          color: #AFA394;
          font-size: 13px;
          line-height: 1.8;
        }

        @media(max-width: 800px) {
          .restaurant-nav-links { display: none; }
          .restaurant-special-grid,
          .restaurant-review-grid,
          .restaurant-info-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
          .restaurant-footer-grid { grid-template-columns: 1fr 1fr; }
        }

        @media(max-width: 550px) {
          .restaurant-nav { padding: 16px 5%; }
          .restaurant-brand { font-size: 18px; }
          .restaurant-nav-button { padding: 10px 12px; font-size: 9px; }
          .restaurant-hero { min-height: 570px; }
          .restaurant-hero-content { padding: 80px 7%; }
          .restaurant-menu-grid,
          .restaurant-special-grid,
          .restaurant-gallery,
          .restaurant-review-grid,
          .restaurant-info-grid,
          .restaurant-footer-grid {
            grid-template-columns: 1fr;
          }
          .restaurant-gallery img { height: 230px; }
          .restaurant-menu-item { padding: 17px 5px; }
        }
      `}</style>

      <nav className="restaurant-nav">
        <a href="#home" className="restaurant-brand">
          {restaurantName}
          <small>{restaurantType}</small>
        </a>

        <div className="restaurant-nav-links">
          <a href="#about">Our Story</a>
          <a href="#menu">Menu</a>
          <a href="#specials">Specials</a>
          <a href="#gallery">Gallery</a>
          <a href="#contact">Contact</a>
        </div>

        <button
          className="restaurant-nav-button"
          onClick={() => scrollTo("booking")}
        >
          Reserve a Table
        </button>
      </nav>

      <section className="restaurant-hero" id="home">
        <div className="restaurant-hero-content">
          <span className="restaurant-eyebrow">
            ✦ {restaurantType}
          </span>

          <h1>
            {restaurantName}
            <br />
            <span>{tagline}</span>
          </h1>

          <p>
            {about}
          </p>

          <div className="restaurant-hero-actions">
            <button
              className="restaurant-button"
              onClick={() => scrollTo("menu")}
            >
              Explore Our Menu
            </button>

            <button
              className="restaurant-outline-button"
              onClick={() => scrollTo("booking")}
            >
              Book Your Experience
            </button>
          </div>
        </div>
      </section>

      <section
        className="restaurant-intro"
        id="about"
        style={sectionStyle}
      >
        <span className="restaurant-gold-label">A Taste of Excellence</span>
        <h2>More Than Just a Meal</h2>
        <p>{about}</p>

        <div className="restaurant-cuisine-list">
          {cuisine.length > 0 ? (
            cuisine.map((item, index) => (
              <span key={index}>{item}</span>
            ))
          ) : (
            <span>{restaurantType}</span>
          )}
        </div>
      </section>

      <section
        className="restaurant-section-dark"
        id="menu"
        style={sectionStyle}
      >
        <div className="restaurant-section-heading center">
          <span className="restaurant-gold-label">Discover Our Selection</span>
          <h2 className="restaurant-section-title">Our Signature Menu</h2>
          <p>Carefully selected flavours, made for memorable moments.</p>
        </div>

        {menuCategories.length > 0 && (
          <div className="restaurant-cuisine-list">
            {menuCategories.map((item, index) => (
              <span key={index}>{item}</span>
            ))}
          </div>
        )}

        {menuItems.length > 0 ? (
          <div className="restaurant-menu-grid">
            {menuItems.map((item) => (
              <div className="restaurant-menu-item" key={item.id}>
                <div>
                  <h3>{item.name}</h3>
                  <p>Prepared with care by our culinary team.</p>
                </div>
                {item.price && (
                  <span className="restaurant-menu-price">
                    {item.price}
                  </span>
                )}
              </div>
            ))}
          </div>
        ) : (
          <p className="restaurant-empty">
            Menu details will be displayed here once added during setup.
          </p>
        )}
      </section>

      <section
        className="restaurant-section-light"
        id="specials"
        style={sectionStyle}
      >
        <div className="restaurant-section-heading center">
          <span className="restaurant-gold-label">Recommended by Our Chef</span>
          <h2 className="restaurant-section-title">Chef's Specialities</h2>
          <p>Discover the dishes that make our restaurant special.</p>
        </div>

        <div className="restaurant-special-grid">
          {specialities.length > 0 ? (
            specialities.slice(0, 6).map((item, index) => (
              <div className="restaurant-special-card" key={index}>
                <img
                  src={images[index % images.length]}
                  alt={item}
                  loading="lazy"
                />
                <div className="restaurant-special-card-content">
                  <h3>{item}</h3>
                  <p>A special selection from our restaurant kitchen.</p>
                </div>
              </div>
            ))
          ) : (
            <p className="restaurant-empty">
              Add your signature dishes in the Restaurant Setup form.
            </p>
          )}
        </div>
      </section>

      <section
        className="restaurant-section-dark"
        id="gallery"
        style={sectionStyle}
      >
        <div className="restaurant-section-heading center">
          <span className="restaurant-gold-label">Visual Experience</span>
          <h2 className="restaurant-section-title">Food & Dining Gallery</h2>
          <p>Explore our food, dining atmosphere and culinary creations.</p>
        </div>

        <div className="restaurant-gallery">
          {images.map((image, index) => (
            <img
              src={image}
              alt={galleryDescriptions[index] || "Restaurant food gallery"}
              key={index}
              loading="lazy"
            />
          ))}
        </div>
      </section>

      <section
        className="restaurant-section-dark"
        style={{ ...sectionStyle, paddingTop: 20 }}
      >
        <div className="restaurant-section-heading center">
          <span className="restaurant-gold-label">The Experience</span>
          <h2 className="restaurant-section-title">Our Restaurant</h2>
        </div>

        <div className="restaurant-info-grid">
          <div className="restaurant-info-card">
            <span>✦</span>
            <h3>Ambience</h3>
            <p>{ambience || "A welcoming dining atmosphere for every occasion."}</p>
          </div>

          <div className="restaurant-info-card">
            <span>♧</span>
            <h3>Facilities</h3>
            <p>{facilities.length ? facilities.join(", ") : "Comfortable dining and hospitality."}</p>
          </div>

          <div className="restaurant-info-card">
            <span>◈</span>
            <h3>Seating</h3>
            <p>{tableCapacity || "Contact us for seating and table availability."}</p>
          </div>
        </div>

        {chefs.length > 0 && (
          <div style={{ marginTop: 45 }}>
            <div className="restaurant-section-heading">
              <span className="restaurant-gold-label">Our Culinary Team</span>
              <h2 className="restaurant-section-title">Meet Our Chefs</h2>
            </div>
            <div className="restaurant-info-grid">
              {chefs.map((chef, index) => (
                <div className="restaurant-info-card" key={index}>
                  <span>♨</span>
                  <h3>{chef}</h3>
                  <p>Our culinary team brings passion and creativity to every dish.</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {hygiene && (
          <div style={{ marginTop: 30 }}>
            <div className="restaurant-info-card">
              <span>✓</span>
              <h3>Food Safety & Hygiene</h3>
              <p>{hygiene}</p>
            </div>
          </div>
        )}
      </section>

      {offers.length > 0 && (
        <section
          className="restaurant-section-light"
          style={sectionStyle}
        >
          <div className="restaurant-section-heading center">
            <span className="restaurant-gold-label">Something Special</span>
            <h2 className="restaurant-section-title">Offers & Experiences</h2>
          </div>

          <div className="restaurant-info-grid">
            {offers.slice(0, 6).map((offer, index) => (
              <div className="restaurant-info-card" key={index}>
                <span>✧</span>
                <h3>Special Offer {index + 1}</h3>
                <p>{offer}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {reviews.length > 0 && (
        <section
          className="restaurant-section-light"
          style={sectionStyle}
        >
          <div className="restaurant-section-heading center">
            <span className="restaurant-gold-label">Guest Experiences</span>
            <h2 className="restaurant-section-title">What Our Guests Say</h2>
          </div>

          <div className="restaurant-review-grid">
            {reviews.slice(0, 6).map((review, index) => (
              <div className="restaurant-review-card" key={index}>
                <div className="stars">★★★★★</div>
                <p>"{review}"</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {events.length > 0 && (
        <section
          className="restaurant-section-dark"
          style={sectionStyle}
        >
          <div className="restaurant-section-heading center">
            <span className="restaurant-gold-label">Celebrate With Us</span>
            <h2 className="restaurant-section-title">Events & Catering</h2>
          </div>

          <div className="restaurant-info-grid">
            {events.map((event, index) => (
              <div className="restaurant-info-card" key={index}>
                <span>✦</span>
                <h3>Event {index + 1}</h3>
                <p>{event}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      <section
        className="restaurant-booking"
        id="booking"
        style={sectionStyle}
      >
        <span className="restaurant-gold-label">Your Table Awaits</span>
        <h2>Make Every Moment Special</h2>
        <p>
          {booking || "Contact our restaurant to enquire about table reservations and availability."}
        </p>

        <div className="restaurant-hero-actions" style={{ justifyContent: "center" }}>
          {phone && (
            <a className="restaurant-button" href={`tel:${phone}`}>
              Call to Reserve
            </a>
          )}

          {whatsappLink && (
            <a
              className="restaurant-outline-button"
              href={whatsappLink}
              target="_blank"
              rel="noreferrer"
            >
              WhatsApp Us
            </a>
          )}
        </div>

        {(ordering || delivery) && (
          <div style={{ marginTop: 40 }}>
            <h3 style={{ color: "var(--gold)", fontFamily: "Georgia, serif" }}>
              Online Ordering & Delivery
            </h3>
            <p>
              {[ordering, delivery].filter(Boolean).join(" · ")}
            </p>
          </div>
        )}
      </section>

      <footer className="restaurant-footer" id="contact">
        <div className="restaurant-footer-grid">
          <div>
            <h3>{restaurantName}</h3>
            <p>{tagline}</p>
            <p>{about}</p>
          </div>

          <div>
            <h3>Visit Us</h3>
            <p>{location}</p>
            {hours && <p>Opening Hours: {hours}</p>}
            {paymentMethods && <p>Payments: {paymentMethods}</p>}
          </div>

          <div>
            <h3>Contact</h3>
            {phone && <p>Phone: <a href={`tel:${phone}`}>{phone}</a></p>}
            {email && <p>Email: <a href={`mailto:${email}`}>{email}</a></p>}
            {socialLinks && <p>{socialLinks}</p>}
          </div>
        </div>

        <div className="restaurant-footer-bottom">
          © {new Date().getFullYear()} {restaurantName}. All Rights Reserved.
          <br />
          Restaurant Website Experience
        </div>
      </footer>
    </div>
  );
}

export default RestaurantPreview;
