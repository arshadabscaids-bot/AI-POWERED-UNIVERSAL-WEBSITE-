
import React from "react";

const API = "http://127.0.0.1:5000";

function getValue(details, keys, fallback = "") {
  for (const key of keys) {
    const value = details?.[key];
    if (value && String(value).trim()) return value;
  }
  return fallback;
}

function toList(value) {
  if (Array.isArray(value)) {
    return value
      .map((item) =>
        typeof item === "object"
          ? item.name || item.title || item.productName || ""
          : item
      )
      .filter(Boolean);
  }

  if (typeof value === "string" && value.trim()) {
    return value
      .split(/\n|,|;/)
      .map((item) => item.trim())
      .filter(Boolean);
  }

  return [];
}

function getImageUrl(url) {
  if (!url) return "";
  if (url.startsWith("http")) return url;
  return `${API}${url.startsWith("/") ? "" : "/"}${url}`;
}

function ManufacturingPreview({
  website,
  websiteId,
  details: suppliedDetails = {},
  design = {},
}) {
  const details = {
    ...(website?.details || {}),
    ...suppliedDetails,
  };

  const company = getValue(
    details,
    ["organizationName", "companyName", "businessName", "name"],
    website?.name || "Manufacturing Company"
  );

  const industry = getValue(
    details,
    ["manufacturerType", "industry", "companyType"],
    "Advanced Manufacturing"
  );

  const tagline = getValue(
    details,
    ["tagline"],
    "Engineering Excellence. Manufacturing the Future."
  );

  const location = getValue(
    details,
    ["location", "address"],
    "India"
  );

  const about = getValue(
    details,
    ["about", "description", "companyProfile"],
    `${company} is committed to delivering reliable products through advanced manufacturing, innovation and quality-focused processes.`
  );

  const products = toList(
    details.products || details.productCategories
  );

  const categories = toList(details.productCategories);

  const capabilities = toList(details.capabilities);
  const machinery = toList(details.machinery);
  const processes = toList(details.process);
  const industries = toList(details.industries);
  const certifications = toList(details.certifications);
  const markets = toList(details.exportMarkets);
  const clients = toList(details.clients);

  const productImages = Array.isArray(details.productImages)
    ? details.productImages
    : [];

  const capacity = getValue(
    details,
    ["productionCapacity"],
    "Advanced production capabilities"
  );

  const quality = getValue(
    details,
    ["qualityControl"],
    "Quality checks at every stage of production."
  );

  const sustainability = getValue(
    details,
    ["sustainability"],
    "Building a responsible and sustainable manufacturing future."
  );

  const customization = getValue(
    details,
    ["customization"],
    "Custom manufacturing solutions based on customer requirements."
  );

  const achievements = getValue(
    details,
    ["achievements"],
    "Committed to continuous growth and manufacturing excellence."
  );

  const email = getValue(details, ["email"], "contact@company.com");
  const phone = getValue(details, ["contact", "phone"], "");
  const hours = getValue(details, ["businessHours"], "");

  const themeColor = design?.primaryColor || "#d6a84b";

  const productItems = products.length
    ? products
    : ["Industrial Products", "Custom Manufacturing", "Advanced Components"];

  const capabilityItems = capabilities.length
    ? capabilities
    : ["Advanced Production", "Precision Engineering", "Custom Solutions"];

  const processItems = processes.length
    ? processes
    : ["Design & Planning", "Production", "Quality Testing", "Delivery"];

  return (
    <div className="mf-site">
      <style>{`
        .mf-site {
          --mf-gold: ${themeColor};
          --mf-dark: #101419;
          --mf-muted: #aab2bb;
          font-family: Arial, Helvetica, sans-serif;
          color: #18212a;
          background: #ffffff;
          overflow: hidden;
        }

        .mf-site * { box-sizing: border-box; }

        .mf-container {
          width: min(1160px, 90%);
          margin: auto;
        }

        .mf-topbar {
          background: #101419;
          color: #d9dfe5;
          padding: 10px 5%;
          display: flex;
          justify-content: space-between;
          gap: 15px;
          flex-wrap: wrap;
          font-size: 12px;
        }

        .mf-header {
          background: #fff;
          padding: 19px 5%;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 20px;
          border-bottom: 1px solid #e9ecef;
        }

        .mf-brand {
          font-size: 23px;
          font-weight: 900;
          letter-spacing: -1px;
          color: #101419;
          text-transform: uppercase;
          max-width: 310px;
        }

        .mf-brand span { color: var(--mf-gold); }

        .mf-nav {
          display: flex;
          align-items: center;
          gap: 23px;
          flex-wrap: wrap;
        }

        .mf-nav a {
          text-decoration: none;
          color: #26313b;
          font-size: 13px;
          font-weight: 700;
        }

        .mf-nav a:hover { color: #b58a31; }

        .mf-contact-btn {
          background: #111820;
          color: white !important;
          padding: 13px 19px;
          text-decoration: none;
          font-size: 12px;
          font-weight: 800;
          letter-spacing: 1px;
        }

        .mf-hero {
          min-height: 490px;
          position: relative;
          display: flex;
          align-items: center;
          color: white;
          background:
            linear-gradient(90deg, rgba(9,15,21,.97), rgba(9,15,21,.82) 48%, rgba(9,15,21,.35)),
            radial-gradient(ellipse at 80% 45%, #53616d 0%, #26333d 35%, #111820 75%);
        }

        .mf-hero::after {
          content: "";
          position: absolute;
          right: 8%;
          top: 12%;
          width: 330px;
          height: 330px;
          border: 1px solid rgba(255,255,255,.16);
          border-radius: 50%;
          box-shadow: 0 0 0 35px rgba(255,255,255,.025),
                      0 0 0 70px rgba(255,255,255,.02);
        }

        .mf-hero-content {
          position: relative;
          z-index: 1;
          max-width: 720px;
          padding: 80px 0;
        }

        .mf-eyebrow {
          color: var(--mf-gold);
          text-transform: uppercase;
          letter-spacing: 4px;
          font-size: 12px;
          font-weight: 800;
          margin-bottom: 22px;
        }

        .mf-hero h1 {
          font-size: clamp(38px, 6vw, 70px);
          line-height: 1.04;
          letter-spacing: -2px;
          margin: 0 0 22px;
          text-transform: uppercase;
        }

        .mf-hero h1 span { color: var(--mf-gold); }

        .mf-hero p {
          color: #d0d6dc;
          font-size: 16px;
          line-height: 1.8;
          max-width: 580px;
          margin-bottom: 30px;
        }

        .mf-primary-btn {
          display: inline-block;
          background: var(--mf-gold);
          color: #111820;
          padding: 16px 25px;
          text-decoration: none;
          font-size: 12px;
          font-weight: 900;
          letter-spacing: 1.2px;
          margin-right: 12px;
        }

        .mf-outline-btn {
          display: inline-block;
          border: 1px solid rgba(255,255,255,.6);
          color: white;
          padding: 15px 24px;
          text-decoration: none;
          font-size: 12px;
          font-weight: 800;
          letter-spacing: 1px;
        }

        .mf-stats {
          background: #111820;
          color: white;
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          padding: 30px 5%;
        }

        .mf-stat {
          padding: 12px 20px;
          border-right: 1px solid #3a434b;
          text-align: center;
        }

        .mf-stat:last-child { border: none; }

        .mf-stat strong {
          display: block;
          color: var(--mf-gold);
          font-size: 23px;
          margin-bottom: 7px;
        }

        .mf-stat span {
          font-size: 11px;
          color: #c2c9cf;
          text-transform: uppercase;
          letter-spacing: 1px;
        }

        .mf-section { padding: 85px 0; }

        .mf-section-label {
          color: #b58a31;
          font-size: 11px;
          font-weight: 900;
          letter-spacing: 3px;
          text-transform: uppercase;
          margin-bottom: 13px;
        }

        .mf-section h2 {
          font-size: clamp(28px, 4vw, 43px);
          line-height: 1.15;
          margin: 0 0 18px;
          color: #17212a;
          letter-spacing: -1px;
        }

        .mf-section-intro {
          color: #66717b;
          font-size: 15px;
          line-height: 1.8;
          max-width: 720px;
        }

        .mf-about-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 65px;
          align-items: center;
        }

        .mf-about-visual {
          min-height: 340px;
          background:
            linear-gradient(135deg, rgba(15,24,33,.15), rgba(15,24,33,.85)),
            repeating-linear-gradient(135deg, #c6ccd0 0px, #c6ccd0 2px, #8c969d 3px, #8c969d 5px);
          display: flex;
          align-items: end;
          padding: 28px;
          color: white;
          position: relative;
        }

        .mf-about-visual strong {
          font-size: 26px;
          max-width: 280px;
          line-height: 1.2;
        }

        .mf-about-copy p {
          color: #65717c;
          font-size: 15px;
          line-height: 1.9;
        }

        .mf-products { background: #f4f6f7; }

        .mf-card-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 22px;
          margin-top: 35px;
        }

        .mf-product-card {
          background: white;
          border: 1px solid #e7eaed;
          transition: .25s ease;
        }

        .mf-product-card:hover {
          transform: translateY(-5px);
          box-shadow: 0 15px 35px rgba(0,0,0,.09);
        }

        .mf-product-image {
          height: 185px;
          background: linear-gradient(135deg, #28343e, #687680);
          display: flex;
          align-items: center;
          justify-content: center;
          color: rgba(255,255,255,.75);
          font-size: 48px;
          overflow: hidden;
        }

        .mf-product-image img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .mf-product-content { padding: 23px; }

        .mf-product-content h3 {
          font-size: 18px;
          margin: 0 0 10px;
          color: #18212a;
        }

        .mf-product-content p {
          font-size: 13px;
          color: #77818a;
          line-height: 1.7;
          margin: 0;
        }

        .mf-feature-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 18px;
          margin-top: 35px;
        }

        .mf-feature {
          padding: 28px;
          border: 1px solid #e5e8eb;
          background: white;
        }

        .mf-feature-icon {
          width: 45px;
          height: 45px;
          display: grid;
          place-items: center;
          background: #f6edda;
          color: #9d7628;
          font-size: 21px;
          margin-bottom: 18px;
        }

        .mf-feature h3 {
          font-size: 17px;
          margin: 0 0 10px;
        }

        .mf-feature p {
          color: #74808a;
          font-size: 13px;
          line-height: 1.7;
          margin: 0;
        }

        .mf-dark-section {
          background: #111820;
          color: white;
        }

        .mf-dark-section .mf-section-label { color: var(--mf-gold); }
        .mf-dark-section .mf-section h2,
        .mf-dark-section h2 { color: white; }

        .mf-dark-section .mf-section-intro { color: #b8c1c8; }

        .mf-process {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 15px;
          margin-top: 38px;
        }

        .mf-process-item {
          padding: 25px 20px;
          border-top: 2px solid var(--mf-gold);
          background: #1b252e;
        }

        .mf-process-item span {
          color: var(--mf-gold);
          font-size: 12px;
          font-weight: 900;
        }

        .mf-process-item h3 {
          font-size: 16px;
          margin: 15px 0 8px;
        }

        .mf-process-item p {
          font-size: 12px;
          color: #b3bdc5;
          line-height: 1.7;
        }

        .mf-list {
          display: flex;
          flex-wrap: wrap;
          gap: 12px;
          margin-top: 25px;
        }

        .mf-list-item {
          border: 1px solid #e1e5e8;
          padding: 13px 17px;
          color: #34414c;
          font-size: 13px;
          background: #fff;
        }

        .mf-cert-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 14px;
          margin-top: 30px;
        }

        .mf-cert {
          background: #f4f6f7;
          padding: 20px 12px;
          text-align: center;
          font-size: 13px;
          font-weight: 800;
          color: #35414a;
        }

        .mf-cta {
          background: linear-gradient(110deg, #b88c36, #e2c276);
          padding: 60px 5%;
          text-align: center;
          color: #111820;
        }

        .mf-cta h2 {
          font-size: clamp(27px, 4vw, 40px);
          margin: 0 0 15px;
        }

        .mf-cta p {
          max-width: 650px;
          margin: 0 auto 25px;
          line-height: 1.8;
        }

        .mf-cta a {
          display: inline-block;
          background: #111820;
          color: white;
          padding: 15px 24px;
          text-decoration: none;
          font-size: 12px;
          font-weight: 900;
          letter-spacing: 1px;
        }

        .mf-footer {
          background: #0b1015;
          color: #d2d8dd;
          padding: 55px 5% 25px;
        }

        .mf-footer-grid {
          display: grid;
          grid-template-columns: 2fr 1fr 1fr;
          gap: 35px;
          padding-bottom: 35px;
        }

        .mf-footer h3 {
          color: white;
          font-size: 18px;
          margin: 0 0 15px;
        }

        .mf-footer p,
        .mf-footer a {
          color: #aab3bb;
          font-size: 13px;
          line-height: 1.9;
          text-decoration: none;
        }

        .mf-footer-bottom {
          border-top: 1px solid #29323a;
          padding-top: 20px;
          color: #89939c;
          font-size: 11px;
          display: flex;
          justify-content: space-between;
          gap: 12px;
          flex-wrap: wrap;
        }

        @media (max-width: 800px) {
          .mf-header { align-items: flex-start; flex-direction: column; }
          .mf-nav { gap: 14px; }
          .mf-about-grid { grid-template-columns: 1fr; gap: 30px; }
          .mf-card-grid, .mf-feature-grid { grid-template-columns: repeat(2, 1fr); }
          .mf-process { grid-template-columns: repeat(2, 1fr); }
          .mf-stats { grid-template-columns: repeat(2, 1fr); }
          .mf-stat:nth-child(2) { border-right: none; }
          .mf-stat:nth-child(-n+2) { border-bottom: 1px solid #3a434b; }
          .mf-cert-grid { grid-template-columns: repeat(2, 1fr); }
          .mf-footer-grid { grid-template-columns: 1fr 1fr; }
        }

        @media (max-width: 520px) {
          .mf-hero { min-height: 440px; }
          .mf-hero::after { width: 200px; height: 200px; right: -50px; }
          .mf-card-grid, .mf-feature-grid, .mf-process { grid-template-columns: 1fr; }
          .mf-footer-grid { grid-template-columns: 1fr; }
          .mf-nav { gap: 11px; }
          .mf-nav a { font-size: 11px; }
          .mf-section { padding: 60px 0; }
        }
      `}</style>

      <div className="mf-topbar">
        <span>INDUSTRY: {industry}</span>
        <span>MANUFACTURING LOCATION: {location}</span>
      </div>

      <header className="mf-header">
        <div className="mf-brand">
          {company} <span>.</span>
        </div>

        <nav className="mf-nav">
          <a href="#mf-home">Home</a>
          <a href="#mf-about">About</a>
          <a href="#mf-products">Products</a>
          <a href="#mf-capabilities">Capabilities</a>
          <a href="#mf-quality">Quality</a>
          <a href="#mf-contact" className="mf-contact-btn">
            CONTACT US
          </a>
        </nav>
      </header>

      <section className="mf-hero" id="mf-home">
        <div className="mf-container">
          <div className="mf-hero-content">
            <div className="mf-eyebrow">
              {industry} · Manufacturing Excellence
            </div>

            <h1>
              BUILDING
              <br />
              <span>THE FUTURE.</span>
            </h1>

            <p>{tagline}</p>

            <a href="#mf-products" className="mf-primary-btn">
              EXPLORE OUR PRODUCTS
            </a>

            <a href="#mf-about" className="mf-outline-btn">
              DISCOVER MORE
            </a>
          </div>
        </div>
      </section>

      <section className="mf-stats">
        <div className="mf-stat">
          <strong>01</strong>
          <span>Quality First</span>
        </div>
        <div className="mf-stat">
          <strong>02</strong>
          <span>Advanced Technology</span>
        </div>
        <div className="mf-stat">
          <strong>03</strong>
          <span>Reliable Production</span>
        </div>
        <div className="mf-stat">
          <strong>04</strong>
          <span>Customer Focus</span>
        </div>
      </section>

      <section className="mf-section" id="mf-about">
        <div className="mf-container mf-about-grid">
          <div className="mf-about-visual">
            <strong>ENGINEERING A BETTER TOMORROW</strong>
          </div>

          <div className="mf-about-copy">
            <div className="mf-section-label">WHO WE ARE</div>
            <h2>Manufacturing Excellence Starts Here.</h2>
            <p>{about}</p>
            <p>
              We combine manufacturing expertise, modern technology and
              quality-focused operations to create products that meet
              evolving industry requirements.
            </p>
            <a href="#mf-capabilities" className="mf-primary-btn">
              OUR CAPABILITIES
            </a>
          </div>
        </div>
      </section>

      <section className="mf-section mf-products" id="mf-products">
        <div className="mf-container">
          <div className="mf-section-label">WHAT WE MANUFACTURE</div>
          <h2>Our Products & Solutions</h2>
          <p className="mf-section-intro">
            Explore the products and solutions manufactured by {company}.
          </p>

          <div className="mf-card-grid">
            {productItems.map((product, index) => {
              const productObject =
                typeof product === "object" ? product : null;

              const productName =
                productObject?.name ||
                productObject?.title ||
                productObject?.productName ||
                product;

              const image =
                productObject?.imageUrl ||
                productObject?.image ||
                productImages[index]?.imageUrl ||
                productImages[index]?.url ||
                (typeof productImages[index] === "string"
                  ? productImages[index]
                  : "");

              return (
                <article className="mf-product-card" key={index}>
                  <div className="mf-product-image">
                    {image ? (
                      <img
                        src={getImageUrl(image)}
                        alt={productName}
                      />
                    ) : (
                      <span>⚙</span>
                    )}
                  </div>

                  <div className="mf-product-content">
                    <h3>{productName}</h3>
                    <p>
                      {productObject?.description ||
                        `Manufactured with a focus on performance, reliability and quality.`}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="mf-section" id="mf-capabilities">
        <div className="mf-container">
          <div className="mf-section-label">OUR EXPERTISE</div>
          <h2>Manufacturing Capabilities</h2>
          <p className="mf-section-intro">
            Our manufacturing capabilities are designed to support
            performance, precision and consistent product quality.
          </p>

          <div className="mf-feature-grid">
            {capabilityItems.map((item, index) => (
              <div className="mf-feature" key={index}>
                <div className="mf-feature-icon">
                  {["⚙", "◆", "▣", "✦", "◈", "◎"][index % 6]}
                </div>
                <h3>{item}</h3>
                <p>
                  Supporting efficient operations and dependable
                  manufacturing outcomes.
                </p>
              </div>
            ))}
          </div>

          {machinery.length > 0 && (
            <>
              <h2 style={{ marginTop: 55, fontSize: 27 }}>
                Machinery & Technology
              </h2>
              <div className="mf-list">
                {machinery.map((item, index) => (
                  <span className="mf-list-item" key={index}>
                    {item}
                  </span>
                ))}
              </div>
            </>
          )}
        </div>
      </section>

      <section className="mf-section mf-dark-section">
        <div className="mf-container">
          <div className="mf-section-label">FROM CONCEPT TO CREATION</div>
          <h2>Our Manufacturing Process</h2>
          <p className="mf-section-intro">
            A structured workflow focused on efficiency, consistency and
            product quality.
          </p>

          <div className="mf-process">
            {processItems.slice(0, 4).map((item, index) => (
              <div className="mf-process-item" key={index}>
                <span>STEP 0{index + 1}</span>
                <h3>{item}</h3>
                <p>
                  A dedicated stage in our manufacturing and production
                  workflow.
                </p>
              </div>
            ))}
          </div>

          <h2 style={{ marginTop: 55, fontSize: 27 }}>
            Production Capacity
          </h2>
          <p className="mf-section-intro">{capacity}</p>
        </div>
      </section>

      <section className="mf-section" id="mf-quality">
        <div className="mf-container">
          <div className="mf-section-label">COMMITMENT TO EXCELLENCE</div>
          <h2>Quality Is Our Priority</h2>
          <p className="mf-section-intro">{quality}</p>

          {certifications.length > 0 && (
            <>
              <h3 style={{ marginTop: 35 }}>Certifications & Standards</h3>
              <div className="mf-cert-grid">
                {certifications.map((item, index) => (
                  <div className="mf-cert" key={index}>
                    ✓ {item}
                  </div>
                ))}
              </div>
            </>
          )}

          <div className="mf-feature-grid">
            <div className="mf-feature">
              <div className="mf-feature-icon">✓</div>
              <h3>Quality Control</h3>
              <p>Quality-focused production and inspection procedures.</p>
            </div>
            <div className="mf-feature">
              <div className="mf-feature-icon">♻</div>
              <h3>Sustainability</h3>
              <p>{sustainability}</p>
            </div>
            <div className="mf-feature">
              <div className="mf-feature-icon">✧</div>
              <h3>Custom Solutions</h3>
              <p>{customization}</p>
            </div>
          </div>
        </div>
      </section>

      {(industries.length > 0 || categories.length > 0) && (
        <section className="mf-section mf-products">
          <div className="mf-container">
            {categories.length > 0 && (
              <>
                <div className="mf-section-label">OUR PRODUCT RANGE</div>
                <h2>Product Categories</h2>
                <div className="mf-list">
                  {categories.map((item, index) => (
                    <span className="mf-list-item" key={index}>
                      {item}
                    </span>
                  ))}
                </div>
              </>
            )}

            {industries.length > 0 && (
              <>
                <h2 style={{ marginTop: 45 }}>Industries We Serve</h2>
                <div className="mf-list">
                  {industries.map((item, index) => (
                    <span className="mf-list-item" key={index}>
                      {item}
                    </span>
                  ))}
                </div>
              </>
            )}
          </div>
        </section>
      )}

      {(markets.length > 0 || clients.length > 0) && (
        <section className="mf-section">
          <div className="mf-container">
            <div className="mf-section-label">OUR BUSINESS NETWORK</div>
            <h2>Markets & Partnerships</h2>

            {markets.length > 0 && (
              <>
                <h3>Export Markets & Supply Locations</h3>
                <div className="mf-list">
                  {markets.map((item, index) => (
                    <span className="mf-list-item" key={index}>
                      {item}
                    </span>
                  ))}
                </div>
              </>
            )}

            {clients.length > 0 && (
              <>
                <h3 style={{ marginTop: 30 }}>Clients & Business Partners</h3>
                <div className="mf-list">
                  {clients.map((item, index) => (
                    <span className="mf-list-item" key={index}>
                      {item}
                    </span>
                  ))}
                </div>
              </>
            )}
          </div>
        </section>
      )}

      <section className="mf-cta">
        <h2>Let's Build Something Great Together.</h2>
        <p>
          Connect with {company} for manufacturing enquiries,
          business partnerships and customized solutions.
        </p>
        <a href="#mf-contact">START A BUSINESS ENQUIRY</a>
      </section>

      <footer className="mf-footer" id="mf-contact">
        <div className="mf-container">
          <div className="mf-footer-grid">
            <div>
              <h3>{company}</h3>
              <p>{tagline}</p>
              <p>{about}</p>
            </div>

            <div>
              <h3>Contact Information</h3>
              <p>Location: {location}</p>
              <p>Email: {email}</p>
              {phone && <p>Phone: {phone}</p>}
              {hours && <p>Working Hours: {hours}</p>}
            </div>

            <div>
              <h3>Quick Links</h3>
              <p><a href="#mf-home">Home</a></p>
              <p><a href="#mf-about">About Us</a></p>
              <p><a href="#mf-products">Products</a></p>
              <p><a href="#mf-quality">Quality</a></p>
            </div>
          </div>

          <div className="mf-footer-bottom">
            <span>© {new Date().getFullYear()} {company}. All Rights Reserved.</span>
            <span>Designed with Manufacturing Excellence.</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default ManufacturingPreview;
