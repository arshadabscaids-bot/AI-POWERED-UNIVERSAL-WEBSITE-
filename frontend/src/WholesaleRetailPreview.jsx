
import React, { useMemo, useState } from "react";

const API = "http://127.0.0.1:5000";

function WholesaleRetailPreview({
  website,
  websiteId,
  details = {},
  design = {}
}) {
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);

  const name = details.organizationName || "YOUR STORE";
  const tagline = details.tagline || "Quality Products. Better Value.";
  const about =
    details.about || "Discover quality products at competitive prices.";
  const location = details.location || "";
  const contact = details.contact || "";
  const email = details.email || "";
  const primaryColor = design.primaryColor || "#c69b45";
  const banner = website?.banner || design.bannerUrl || "";

  const parseList = (value) => {
    if (Array.isArray(value)) return value;

    if (typeof value === "string") {
      return value
        .split(/[\n;,]+/)
        .map((item) => item.trim())
        .filter(Boolean);
    }

    return [];
  };

  // Convert backend relative upload paths into complete URLs.
  const getImageUrl = (image) => {
    if (!image) return "";

    const value =
      typeof image === "object"
        ? image.imageUrl || image.image || image.url || ""
        : String(image);

    if (!value) return "";

    if (/^https?:\/\//i.test(value) || value.startsWith("data:")) {
      return value;
    }

    if (value.startsWith("/")) {
      return `${API}${value}`;
    }

    return `${API}/${value}`;
  };

  const rawProducts = parseList(details.products);

  const rawProductImages = details.productImages || [];
  const productImages = Array.isArray(rawProductImages)
    ? rawProductImages
    : typeof rawProductImages === "object"
    ? rawProductImages
    : parseList(rawProductImages);

  const categories = [
    "All",
    ...new Set(
      parseList(details.productCategories || details.categories)
    )
  ];

  const products = useMemo(() => {
    return rawProducts.map((item, index) => {
      const uploadedImage = Array.isArray(productImages)
        ? productImages[index]
        : productImages[
            typeof item === "object"
              ? item.name || item.productName
              : item
          ];

      if (typeof item === "object" && item !== null) {
        return {
          id: index,
          name:
            item.name ||
            item.productName ||
            `Product ${index + 1}`,
          description:
            item.description ||
            item.details ||
            "Quality product available.",
          category: item.category || "General",
          image: getImageUrl(
            item.image ||
              item.imageUrl ||
              uploadedImage
          ),
          retailPrice: item.retailPrice || item.price || "",
          wholesalePrice: item.wholesalePrice || "",
          stock: item.stock || item.stockStatus || "Available",
          moq: item.moq || item.minimumOrderQuantity || ""
        };
      }

      return {
        id: index,
        name: String(item),
        description: "Explore product details and availability.",
        category: "General",
        image: getImageUrl(uploadedImage),
        retailPrice: "",
        wholesalePrice: "",
        stock: "Available",
        moq: ""
      };
    });
  }, [details.products, details.productImages]);

  const filteredProducts = products.filter((product) => {
    const matchesSearch =
      product.name.toLowerCase().includes(search.toLowerCase()) ||
      product.description.toLowerCase().includes(search.toLowerCase());

    const matchesCategory =
      activeCategory === "All" ||
      product.category.toLowerCase() === activeCategory.toLowerCase();

    return matchesSearch && matchesCategory;
  });

  const scrollTo = (id) => {
    document.getElementById(id)?.scrollIntoView({
      behavior: "smooth"
    });
    setMenuOpen(false);
  };

  return (
    <div className="wr-store">
      <style>{`
        .wr-store {
          --wr-gold: ${primaryColor};
          background: #090a0d;
          color: #f5f2eb;
          min-height: 100vh;
          font-family: Inter, Arial, sans-serif;
        }

        .wr-store * { box-sizing: border-box; }

        .wr-nav {
          position: sticky;
          top: 0;
          z-index: 20;
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 20px 7%;
          background: #101114f2;
          backdrop-filter: blur(15px);
          border-bottom: 1px solid #ffffff16;
        }

        .wr-brand {
          color: var(--wr-gold);
          font-size: 22px;
          font-weight: 900;
          text-decoration: none;
        }

        .wr-links {
          display: flex;
          gap: 25px;
          align-items: center;
        }

        .wr-links button,
        .wr-menu {
          color: #ddd;
          background: none;
          border: 0;
          cursor: pointer;
          font-weight: 700;
          font-size: 12px;
        }

        .wr-menu {
          display: none;
          font-size: 23px;
        }

        .wr-hero {
          min-height: 510px;
          display: flex;
          align-items: center;
          padding: 85px 9%;
          background:
            linear-gradient(90deg,#08090df2,#08090d88),
            ${banner ? `url("${banner}")` : "linear-gradient(135deg,#28231a,#111318)"};
          background-size: cover;
          background-position: center;
        }

        .wr-hero-content { max-width: 750px; }

        .wr-eyebrow {
          color: var(--wr-gold);
          letter-spacing: 4px;
          font-size: 12px;
          font-weight: 800;
        }

        .wr-hero h1 {
          font-size: clamp(38px,6vw,72px);
          line-height: 1.08;
          margin: 22px 0;
        }

        .wr-hero p {
          color: #c5c5c5;
          line-height: 1.8;
          font-size: 17px;
        }

        .wr-btn {
          border: 1px solid var(--wr-gold);
          background: var(--wr-gold);
          color: #111;
          padding: 14px 23px;
          border-radius: 5px;
          font-weight: 900;
          cursor: pointer;
          margin-top: 18px;
        }

        .wr-section {
          padding: 75px 8%;
          scroll-margin-top: 75px;
        }

        .wr-heading {
          text-align: center;
          margin-bottom: 35px;
        }

        .wr-heading span {
          color: var(--wr-gold);
          font-size: 11px;
          letter-spacing: 3px;
          font-weight: 800;
        }

        .wr-heading h2 {
          font-size: clamp(27px,4vw,40px);
          margin: 12px 0;
        }

        .wr-heading p {
          color: #999;
          line-height: 1.7;
        }

        .wr-about {
          max-width: 950px;
          margin: auto;
          text-align: center;
          color: #bcbcbc;
          line-height: 1.9;
          font-size: 16px;
        }

        .wr-toolbar {
          display: flex;
          justify-content: space-between;
          gap: 15px;
          flex-wrap: wrap;
          margin-bottom: 25px;
        }

        .wr-search {
          flex: 1;
          min-width: 220px;
          padding: 14px 16px;
          background: #15171b;
          border: 1px solid #343434;
          color: white;
          border-radius: 6px;
          outline: none;
        }

        .wr-search:focus { border-color: var(--wr-gold); }

        .wr-filters {
          display: flex;
          gap: 8px;
          flex-wrap: wrap;
        }

        .wr-filter {
          padding: 11px 16px;
          background: #17191d;
          border: 1px solid #393939;
          color: #ddd;
          border-radius: 5px;
          cursor: pointer;
        }

        .wr-filter.active {
          background: var(--wr-gold);
          color: #111;
          border-color: var(--wr-gold);
        }

        .wr-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit,minmax(235px,1fr));
          gap: 22px;
        }

        .wr-card {
          background: #141519;
          border: 1px solid #292a2d;
          border-radius: 10px;
          overflow: hidden;
          transition: .25s;
        }

        .wr-card:hover {
          transform: translateY(-6px);
          border-color: var(--wr-gold);
        }

        .wr-product-image {
          height: 220px;
          background: #202126;
          display: grid;
          place-items: center;
          overflow: hidden;
        }

        .wr-product-image img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: transform .4s ease;
        }

        .wr-card:hover .wr-product-image img {
          transform: scale(1.06);
        }

        .wr-image-placeholder {
          font-size: 48px;
          color: var(--wr-gold);
        }

        .wr-card-body { padding: 20px; }

        .wr-card-body h3 {
          margin: 0 0 10px;
          font-size: 19px;
        }

        .wr-card-body p {
          color: #999;
          font-size: 13px;
          line-height: 1.7;
        }

        .wr-tag {
          display: inline-block;
          color: var(--wr-gold);
          font-size: 10px;
          letter-spacing: 1px;
          font-weight: 800;
          text-transform: uppercase;
        }

        .wr-price {
          color: var(--wr-gold);
          font-weight: 800;
          margin-top: 13px;
        }

        .wr-stock {
          color: #83c99b;
          font-size: 12px;
          margin-top: 10px;
        }

        .wr-card button {
          width: 100%;
          padding: 12px;
          margin-top: 15px;
          border: 1px solid var(--wr-gold);
          color: var(--wr-gold);
          background: transparent;
          border-radius: 5px;
          cursor: pointer;
          font-weight: 800;
        }

        .wr-card button:hover {
          background: var(--wr-gold);
          color: #111;
        }

        .wr-info-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit,minmax(220px,1fr));
          gap: 18px;
          margin-top: 30px;
        }

        .wr-info {
          padding: 25px;
          background: #141519;
          border: 1px solid #292a2d;
          border-radius: 9px;
        }

        .wr-info h3 { color: var(--wr-gold); }

        .wr-info p {
          color: #aaa;
          line-height: 1.7;
          white-space: pre-line;
        }

        .wr-contact { background: #111216; }

        .wr-footer {
          padding: 30px 15px;
          text-align: center;
          background: #050608;
          color: #888;
          font-size: 12px;
          border-top: 1px solid #ffffff15;
        }

        .wr-modal-backdrop {
          position: fixed;
          inset: 0;
          z-index: 50;
          background: #000b;
          display: grid;
          place-items: center;
          padding: 20px;
        }

        .wr-modal {
          width: min(480px,100%);
          max-height: 85vh;
          overflow-y: auto;
          background: #17181c;
          border: 1px solid var(--wr-gold);
          border-radius: 12px;
          padding: 28px;
          position: relative;
        }

        .wr-modal h2 { color: var(--wr-gold); }

        .wr-modal p {
          color: #bbb;
          line-height: 1.7;
        }

        .wr-modal-image {
          width: 100%;
          max-height: 230px;
          object-fit: cover;
          border-radius: 8px;
          margin: 12px 0;
        }

        .wr-close {
          position: absolute;
          top: 12px;
          right: 15px;
          border: 0;
          background: none;
          color: white;
          font-size: 25px;
          cursor: pointer;
        }

        .wr-empty {
          text-align: center;
          color: #999;
          padding: 45px 10px;
        }

        @media(max-width:650px) {
          .wr-nav { padding: 17px 5%; }
          .wr-menu { display: block; }

          .wr-links {
            display: ${menuOpen ? "flex" : "none"};
            position: absolute;
            top: 65px;
            left: 0;
            right: 0;
            padding: 22px;
            background: #111216;
            flex-direction: column;
            align-items: flex-start;
          }

          .wr-hero {
            padding: 65px 7%;
            min-height: 430px;
          }

          .wr-section { padding: 55px 6%; }
          .wr-toolbar { flex-direction: column; }
        }
      `}</style>

      <nav className="wr-nav">
        <a className="wr-brand" href="#wr-home">{name}</a>

        <button
          className="wr-menu"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          ☰
        </button>

        <div className="wr-links">
          <button onClick={() => scrollTo("wr-home")}>HOME</button>
          <button onClick={() => scrollTo("wr-about")}>ABOUT</button>
          <button onClick={() => scrollTo("wr-products")}>PRODUCTS</button>
          <button onClick={() => scrollTo("wr-services")}>SERVICES</button>
          <button onClick={() => scrollTo("wr-contact")}>CONTACT</button>
        </div>
      </nav>

      <header className="wr-hero" id="wr-home">
        <div className="wr-hero-content">
          <span className="wr-eyebrow">
            WHOLESALE • RETAIL • DISTRIBUTION
          </span>

          <h1>{name}</h1>
          <p>{tagline}</p>
          <p>{about}</p>

          <button
            className="wr-btn"
            onClick={() => scrollTo("wr-products")}
          >
            EXPLORE PRODUCTS ↗
          </button>
        </div>
      </header>

      <section className="wr-section" id="wr-about">
        <div className="wr-heading">
          <span>OUR STORY</span>
          <h2>About Our Store</h2>
          <p>Building trust through quality and value.</p>
        </div>

        <p className="wr-about">{about}</p>
      </section>

      <section className="wr-section" id="wr-products">
        <div className="wr-heading">
          <span>OUR COLLECTION</span>
          <h2>Explore Our Products</h2>
          <p>Find the products that match your needs.</p>
        </div>

        <div className="wr-toolbar">
          <input
            className="wr-search"
            placeholder="Search products..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <div className="wr-filters">
            {categories.map((category) => (
              <button
                key={category}
                className={`wr-filter ${
                  activeCategory === category ? "active" : ""
                }`}
                onClick={() => setActiveCategory(category)}
              >
                {category}
              </button>
            ))}
          </div>
        </div>

        {filteredProducts.length > 0 ? (
          <div className="wr-grid">
            {filteredProducts.map((product) => (
              <article className="wr-card" key={product.id}>
                <div className="wr-product-image">
                  {product.image ? (
                    <img
                      src={product.image}
                      alt={product.name}
                      loading="lazy"
                      onError={(event) => {
                        event.currentTarget.style.display = "none";
                      }}
                    />
                  ) : (
                    <span className="wr-image-placeholder">◇</span>
                  )}
                </div>

                <div className="wr-card-body">
                  <span className="wr-tag">{product.category}</span>
                  <h3>{product.name}</h3>
                  <p>{product.description}</p>

                  {product.retailPrice && (
                    <div className="wr-price">
                      Retail: {product.retailPrice}
                    </div>
                  )}

                  {product.wholesalePrice && (
                    <div className="wr-price">
                      Wholesale: {product.wholesalePrice}
                    </div>
                  )}

                  <div className="wr-stock">● {product.stock}</div>

                  <button onClick={() => setSelectedProduct(product)}>
                    VIEW PRODUCT DETAILS
                  </button>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="wr-empty">
            No matching products found. Try another search.
          </div>
        )}
      </section>

      <section className="wr-section" id="wr-services">
        <div className="wr-heading">
          <span>SHOP WITH CONFIDENCE</span>
          <h2>Wholesale & Retail Services</h2>
        </div>

        <div className="wr-info-grid">
          <div className="wr-info">
            <h3>◆ Retail Shopping</h3>
            <p>
              Explore products and purchase according to your individual requirements.
            </p>
          </div>

          <div className="wr-info">
            <h3>◆ Bulk Orders</h3>
            <p>
              {details.bulkOrders ||
                "Bulk purchasing options for businesses and resellers."}
            </p>
          </div>

          <div className="wr-info">
            <h3>◆ Delivery & Shipping</h3>
            <p>
              {details.delivery ||
                details.shipping ||
                "Contact our team for delivery and shipping information."}
            </p>
          </div>

          <div className="wr-info">
            <h3>◆ Payment Options</h3>
            <p>
              {details.paymentMethods ||
                details.payment ||
                "Contact us to learn about available payment methods."}
            </p>
          </div>

          <div className="wr-info">
            <h3>◆ Offers & Discounts</h3>
            <p>
              {details.discounts ||
                details.offers ||
                "Ask our team about current offers and special pricing."}
            </p>
          </div>

          <div className="wr-info">
            <h3>◆ Returns & Support</h3>
            <p>
              {details.returnPolicy ||
                details.returns ||
                "Contact our support team for return and refund information."}
            </p>
          </div>
        </div>
      </section>

      <section className="wr-section wr-contact" id="wr-contact">
        <div className="wr-heading">
          <span>GET IN TOUCH</span>
          <h2>Contact Our Team</h2>
          <p>
            For product availability, bulk orders and pricing enquiries.
          </p>
        </div>

        <div className="wr-info-grid">
          <div className="wr-info">
            <h3>Location</h3>
            <p>{location || "Contact us for store location."}</p>
          </div>

          <div className="wr-info">
            <h3>Phone</h3>
            <p>{contact || "Contact number not provided."}</p>
          </div>

          <div className="wr-info">
            <h3>Email</h3>
            <p>{email || "Email not provided."}</p>
          </div>

          <div className="wr-info">
            <h3>Minimum Order Quantity</h3>
            <p>
              {details.minimumOrderQuantity ||
                details.moq ||
                "Contact us for minimum order details."}
            </p>
          </div>
        </div>

        {contact && (
          <div style={{ textAlign: "center" }}>
            <a
              className="wr-btn"
              style={{
                display: "inline-block",
                textDecoration: "none"
              }}
              href={`tel:${contact.replace(/[^\d+]/g, "")}`}
            >
              CALL OUR TEAM
            </a>
          </div>
        )}
      </section>

      <footer className="wr-footer">
        © {new Date().getFullYear()} {name}. All Rights Reserved.
      </footer>

      {selectedProduct && (
        <div
          className="wr-modal-backdrop"
          onClick={() => setSelectedProduct(null)}
        >
          <div
            className="wr-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="wr-close"
              onClick={() => setSelectedProduct(null)}
            >
              ×
            </button>

            <span className="wr-tag">PRODUCT DETAILS</span>
            <h2>{selectedProduct.name}</h2>

            {selectedProduct.image && (
              <img
                className="wr-modal-image"
                src={selectedProduct.image}
                alt={selectedProduct.name}
              />
            )}

            <p>{selectedProduct.description}</p>
            <p>
              <strong>Category:</strong> {selectedProduct.category}
            </p>

            {selectedProduct.retailPrice && (
              <p>
                <strong>Retail Price:</strong> {selectedProduct.retailPrice}
              </p>
            )}

            {selectedProduct.wholesalePrice && (
              <p>
                <strong>Wholesale Price:</strong> {selectedProduct.wholesalePrice}
              </p>
            )}

            {selectedProduct.moq && (
              <p>
                <strong>Minimum Order:</strong> {selectedProduct.moq}
              </p>
            )}

            <p>
              <strong>Availability:</strong> {selectedProduct.stock}
            </p>

            {email && (
              <a
                href={`mailto:${email}?subject=${encodeURIComponent(
                  `Product Enquiry - ${selectedProduct.name}`
                )}`}
                className="wr-btn"
                style={{
                  display: "inline-block",
                  textDecoration: "none"
                }}
              >
                ENQUIRE ABOUT PRODUCT
              </a>
            )}

            {contact && <p>Phone: {contact}</p>}
          </div>
        </div>
      )}
    </div>
  );
}

export default WholesaleRetailPreview;
