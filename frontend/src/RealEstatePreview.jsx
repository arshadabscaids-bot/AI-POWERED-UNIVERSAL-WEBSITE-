
import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";

const API = "";

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=1200";

const DEFAULT_BANNER =
  "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=2000";

const getImages = (property) => {
  const urls = [
    ...(Array.isArray(property.imageUrls) ? property.imageUrls : []),
    property.imageUrl,
  ];

  return [
    ...new Set(
      urls
        .filter(
          (url) =>
            typeof url === "string" &&
            /^https?:\/\/.+/i.test(url.trim())
        )
        .map((url) => url.trim())
    ),
  ];
};

const getAssetUrl = (url) => {
  if (!url) return "";
  if (url.startsWith("/")) return `${API}${url}`;
  return url;
};

export default function RealEstatePreview({
  website,
  websiteId,
  details = {},
}) {
  const [search, setSearch] = useState("");
  const [activeType, setActiveType] = useState("All");
  const [selectedProperty, setSelectedProperty] = useState(null);
  const [activeImage, setActiveImage] = useState(0);
  const [fullscreen, setFullscreen] = useState(false);
  const [downloading, setDownloading] = useState(false);

  const properties = Array.isArray(details.properties)
    ? details.properties
    : [];

  const design = website?.design || {};

  const companyName =
    details.organizationName ||
    details.companyName ||
    details.businessName ||
    website?.name ||
    "LUXURY ESTATES";

  const primaryColor = design.primaryColor || "#D5B16F";
  const backgroundColor = design.backgroundColor || "#101216";
  const fontFamily = design.fontFamily || "Arial, sans-serif";
  const cardRadius = `${Number(design.cardRadius ?? 0)}px`;

  const heading =
    design.heading || "Discover A Life Beyond Ordinary.";

  const description =
    design.description ||
    details.description ||
    "Discover exceptional properties, extraordinary architecture and premium living spaces. Find a place that reflects your lifestyle and ambitions.";

  const buttonText = design.buttonText || "EXPLORE PROPERTIES";
  const headingSize = Number(design.headingSize) || 76;
  const heroAlignment = design.heroAlignment || "left";

  const phone = details.phone || details.contactNumber || "";
  const email = details.email || "";

  const logoUrl = getAssetUrl(design.logoUrl || "");
  const bannerUrl = getAssetUrl(design.bannerUrl || "");

  const whatsappLink = phone
    ? `https://wa.me/${phone.replace(/\D/g, "")}`
    : "";

  const getPropertyImages = (property) => {
    const images = getImages(property);
    return images.length ? images : [FALLBACK_IMAGE];
  };

  // DOWNLOAD COMPLETE WEBSITE ZIP
  const handleDownloadZip = async () => {
    if (!websiteId) {
      alert("Website ID not found. Please open your saved website.");
      return;
    }

    try {
      setDownloading(true);

      const token = localStorage.getItem("webforge_token");

      if (!token) {
        alert("Please login again to download your website.");
        return;
      }

      const response = await fetch(
        `${API}/api/websites/${websiteId}/download`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        let errorMessage = "ZIP download failed.";

        try {
          const errorData = await response.json();
          errorMessage = errorData.error || errorMessage;
        } catch {
          // Keep default error message.
        }

        throw new Error(errorMessage);
      }

      const blob = await response.blob();
      const downloadUrl = window.URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = downloadUrl;
      link.download = `${companyName
        .replace(/[^a-z0-9]/gi, "-")
        .replace(/-+/g, "-")}-Website.zip`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.URL.revokeObjectURL(downloadUrl);

    } catch (error) {
      console.error("ZIP Download Error:", error);
      alert(error.message || "Unable to download website ZIP.");
    } finally {
      setDownloading(false);
    }
  };

  const filteredProperties = useMemo(() => {
    return properties.filter((property) => {
      const term = search.toLowerCase();

      const searchableText = [
        property.projectName,
        property.location,
        property.price,
        property.bhk,
        property.propertyType,
        property.area,
      ]
        .join(" ")
        .toLowerCase();

      const matchesSearch = searchableText.includes(term);

      const matchesType =
        activeType === "All" ||
        property.propertyType === activeType;

      return matchesSearch && matchesType;
    });
  }, [properties, search, activeType]);

  const selectedImages = selectedProperty
    ? getPropertyImages(selectedProperty)
    : [];

  const openProperty = (property) => {
    setSelectedProperty(property);
    setActiveImage(0);
    setFullscreen(false);
  };

  const closeProperty = () => {
    setSelectedProperty(null);
    setFullscreen(false);
  };

  const previousImage = () => {
    setActiveImage((current) =>
      (current - 1 + selectedImages.length) %
      selectedImages.length
    );
  };

  const nextImage = () => {
    setActiveImage((current) =>
      (current + 1) % selectedImages.length
    );
  };

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        if (fullscreen) {
          setFullscreen(false);
        } else if (selectedProperty) {
          closeProperty();
        }
      }

      if (selectedProperty && !fullscreen) {
        if (event.key === "ArrowLeft") previousImage();
        if (event.key === "ArrowRight") nextImage();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () =>
      window.removeEventListener("keydown", handleKeyDown);
  }, [selectedProperty, fullscreen, selectedImages.length]);

  const propertyTypes = [
    ...new Set(
      properties.map((p) => p.propertyType).filter(Boolean)
    ),
  ];

  return (
    <div
      className="lux-estate"
      style={{
        "--gold": primaryColor,
        "--black": backgroundColor,
        "--panel":
          design.template === "minimal"
            ? backgroundColor
            : "#17191D",
        "--card-radius": cardRadius,
        fontFamily,
      }}
    >
      <style>{`
        .lux-estate {
          min-height: 100vh;
          background: var(--black);
          color: #fff;
          overflow-x: hidden;
        }

        .lux-estate * {
          box-sizing: border-box;
        }

        .lux-estate a {
          text-decoration: none;
        }

        .lux-estate .lux-nav {
          min-height: 82px;
          width: 100%;
          padding: 15px 5%;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 25px;
          background: #171512;
          border-bottom: 1px solid var(--gold);
          position: sticky;
          top: 0;
          z-index: 9999;
          overflow: visible;
        }

        .lux-estate .lux-brand {
          display: flex;
          align-items: center;
          gap: 13px;
          flex-shrink: 0;
          min-width: 0;
        }

        .lux-estate .lux-brand img {
          width: 45px;
          height: 45px;
          object-fit: contain;
          background: white;
          border-radius: 8px;
          flex-shrink: 0;
        }

        .lux-estate .lux-logo {
          color: var(--gold) !important;
          font-size: 20px;
          font-weight: 900;
          letter-spacing: 1px;
          font-family: Georgia, serif;
          overflow-wrap: anywhere;
        }

        .lux-estate .lux-nav-links {
          display: flex !important;
          align-items: center;
          justify-content: flex-end;
          gap: 24px;
          flex-wrap: wrap;
          visibility: visible !important;
          opacity: 1 !important;
          flex-shrink: 0;
        }

        .lux-estate .lux-nav-links a {
          display: inline-block !important;
          color: #F5EAD2 !important;
          font-size: 12px;
          font-weight: 700;
          letter-spacing: 1px;
          text-decoration: none !important;
          white-space: nowrap;
          visibility: visible !important;
          opacity: 1 !important;
          transition: color .3s ease;
        }

        .lux-estate .lux-nav-links a:hover {
          color: var(--gold) !important;
        }

        .lux-estate .lux-nav-links .lux-edit-button {
          padding: 11px 18px;
          border: 1px solid var(--gold);
          color: var(--gold) !important;
          border-radius: 5px;
          font-size: 11px;
          font-weight: 900;
        }

        .lux-estate .lux-nav-links .lux-edit-button:hover {
          background: var(--gold);
          color: #101216 !important;
        }

        /* DOWNLOAD BUTTON */
        .lux-estate .lux-download-button {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 9px;
          padding: 12px 18px;
          background: var(--gold);
          color: #17130F !important;
          border: 1px solid var(--gold);
          border-radius: 5px;
          font-size: 11px;
          font-weight: 900;
          letter-spacing: 1px;
          cursor: pointer;
          transition: .3s;
        }

        .lux-estate .lux-download-button:hover {
          background: transparent;
          color: var(--gold) !important;
        }

        .lux-estate .lux-download-button:disabled {
          opacity: .6;
          cursor: not-allowed;
        }

        .lux-hero {
          min-height: 650px;
          display: flex;
          align-items: center;
          padding: 100px 9%;
          background:
            linear-gradient(
              90deg,
              rgba(10,11,13,.96),
              rgba(10,11,13,.76),
              rgba(10,11,13,.25)
            ),
            var(--hero-image) center/cover no-repeat;
        }

        .lux-hero-content {
          width: 100%;
          max-width: 850px;
        }

        .lux-eyebrow {
          color: var(--gold);
          font-size: 12px;
          font-weight: bold;
          letter-spacing: 5px;
          margin-bottom: 25px;
        }

        .lux-hero h1 {
          color: #fff;
          font-family: Georgia, serif;
          line-height: 1.12;
          margin: 0 0 25px;
          font-weight: 500;
          overflow-wrap: anywhere;
        }

        .lux-hero p {
          color: #D0CCC4;
          font-size: 16px;
          line-height: 1.9;
          max-width: 600px;
          overflow-wrap: anywhere;
        }

        .lux-button {
          display: inline-block;
          padding: 15px 30px;
          background: var(--gold);
          color: #17130F;
          border: 1px solid var(--gold);
          font-size: 12px;
          font-weight: 900;
          letter-spacing: 1.5px;
          cursor: pointer;
          transition: .3s;
          margin-top: 25px;
          border-radius: var(--card-radius);
        }

        .lux-button:hover {
          background: transparent;
          color: var(--gold);
        }

        .lux-section {
          padding: 90px 8%;
        }

        .lux-section-heading {
          text-align: center;
          margin-bottom: 45px;
        }

        .lux-section-heading small {
          color: var(--gold);
          letter-spacing: 4px;
          font-weight: bold;
        }

        .lux-section-heading h2 {
          font-family: Georgia, serif;
          font-size: clamp(30px, 4vw, 45px);
          font-weight: 500;
          margin: 17px 0;
        }

        .lux-section-heading p {
          color: #AAA;
          line-height: 1.8;
        }

        .lux-search {
          display: flex;
          gap: 14px;
          margin: 35px 0 40px;
          flex-wrap: wrap;
        }

        .lux-search input,
        .lux-search select {
          flex: 1;
          min-width: 200px;
          padding: 16px;
          background: #191B20;
          border: 1px solid #49443A;
          color: white;
          outline: none;
          border-radius: var(--card-radius);
        }

        .lux-search input:focus,
        .lux-search select:focus {
          border-color: var(--gold);
        }

        .lux-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(270px, 1fr));
          gap: 28px;
        }

        .lux-card {
          background: var(--panel);
          border: 1px solid #ffffff20;
          overflow: hidden;
          cursor: pointer;
          transition: .35s;
          border-radius: var(--card-radius);
        }

        .lux-card:hover {
          transform: translateY(-9px);
          border-color: var(--gold);
          box-shadow: 0 15px 35px #0008;
        }

        .lux-card-image {
          height: 245px;
          position: relative;
          overflow: hidden;
          background: #222;
        }

        .lux-card-image img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: transform .5s;
        }

        .lux-card:hover .lux-card-image img {
          transform: scale(1.07);
        }

        .lux-photo-count {
          position: absolute;
          bottom: 13px;
          right: 13px;
          padding: 7px 12px;
          background: #000C;
          color: white;
          font-size: 11px;
        }

        .lux-card-content {
          padding: 25px;
        }

        .lux-card-content h3 {
          font-family: Georgia, serif;
          font-size: 22px;
          font-weight: 500;
          margin: 0 0 12px;
        }

        .lux-location {
          color: #AAA;
          font-size: 13px;
          line-height: 1.6;
        }

        .lux-price {
          color: var(--gold);
          font-size: 22px;
          font-weight: bold;
          margin: 18px 0;
        }

        .lux-card-details {
          display: flex;
          gap: 14px;
          flex-wrap: wrap;
          border-top: 1px solid #ffffff18;
          padding-top: 17px;
          color: #C4BBAE;
          font-size: 12px;
        }

        .lux-view {
          display: block;
          color: var(--gold);
          font-size: 11px;
          font-weight: bold;
          letter-spacing: 1.5px;
          margin-top: 22px;
        }

        .lux-empty {
          text-align: center;
          padding: 55px 20px;
          border: 1px dashed #62543D;
          color: #AAA;
        }

        .lux-about {
          background: var(--panel);
          display: grid;
          grid-template-columns: 1.2fr 1fr;
          align-items: center;
          gap: 60px;
        }

        .lux-about-image {
          min-height: 370px;
          background:
            url("https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?w=1000")
            center/cover;
          border: 1px solid var(--gold);
          border-radius: var(--card-radius);
        }

        .lux-about h2 {
          font-family: Georgia, serif;
          font-size: clamp(32px, 4vw, 48px);
          font-weight: 500;
          line-height: 1.25;
        }

        .lux-about h2 span {
          color: var(--gold);
        }

        .lux-about p {
          color: #B7B7B7;
          line-height: 2;
          white-space: pre-wrap;
        }

        .lux-contact {
          text-align: center;
          background:
            linear-gradient(#101216E8, #101216F0),
            url("https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=1400")
            center/cover;
        }

        .lux-contact h2 {
          font-family: Georgia, serif;
          font-size: clamp(32px, 4vw, 46px);
          font-weight: 500;
        }

        .lux-contact p {
          color: #B9B9B9;
          line-height: 1.9;
        }

        .lux-contact-info {
          color: var(--gold);
          margin-top: 25px;
        }

        .lux-footer {
          padding: 35px 20px;
          background: #090A0C;
          text-align: center;
          color: #858585;
          border-top: 1px solid var(--gold);
          font-size: 12px;
        }

        .lux-modal {
          position: fixed;
          inset: 0;
          z-index: 10000;
          background: #000E;
          display: flex;
          justify-content: center;
          align-items: center;
          padding: 20px;
          overflow-y: auto;
        }

        .lux-modal-box {
          width: min(1000px, 100%);
          background: #17191D;
          border: 1px solid var(--gold);
          padding: 25px;
          position: relative;
          margin: auto;
        }

        .lux-close {
          position: absolute;
          right: 17px;
          top: 17px;
          z-index: 2;
          background: #252525;
          border: 1px solid var(--gold);
          color: white;
          padding: 10px 15px;
          cursor: pointer;
        }

        .lux-gallery-main {
          position: relative;
          margin-top: 35px;
          background: #080808;
        }

        .lux-gallery-main img {
          width: 100%;
          height: 460px;
          object-fit: contain;
          cursor: zoom-in;
          display: block;
        }

        .lux-arrow {
          position: absolute;
          top: 50%;
          transform: translateY(-50%);
          background: #000B;
          border: 1px solid var(--gold);
          color: white;
          font-size: 30px;
          width: 45px;
          height: 55px;
          cursor: pointer;
        }

        .lux-arrow.left { left: 10px; }
        .lux-arrow.right { right: 10px; }

        .lux-counter {
          text-align: center;
          color: var(--gold);
          padding: 15px;
          font-size: 12px;
        }

        .lux-thumbnails {
          display: flex;
          gap: 12px;
          overflow-x: auto;
          padding: 10px 0 20px;
        }

        .lux-thumbnails img {
          width: 95px;
          height: 70px;
          object-fit: cover;
          cursor: pointer;
          opacity: .5;
          border: 2px solid transparent;
          flex-shrink: 0;
        }

        .lux-thumbnails img.active {
          opacity: 1;
          border-color: var(--gold);
        }

        .lux-property-info h2 {
          font-family: Georgia, serif;
          font-size: 30px;
          font-weight: 500;
        }

        .lux-property-info p {
          color: #BBB;
          line-height: 1.8;
        }

        .lux-fullscreen {
          position: fixed;
          inset: 0;
          z-index: 10001;
          background: #000;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .lux-fullscreen img {
          max-width: 95%;
          max-height: 90%;
          object-fit: contain;
        }

        .lux-fullscreen button {
          position: absolute;
          top: 20px;
          right: 20px;
          background: #222;
          color: white;
          border: 1px solid var(--gold);
          padding: 12px 18px;
          cursor: pointer;
        }

        @media(max-width: 900px) {
          .lux-estate .lux-nav {
            flex-direction: column;
            padding: 18px 5%;
            gap: 15px;
          }

          .lux-estate .lux-nav-links {
            justify-content: center;
            gap: 16px;
          }
        }

        @media(max-width: 750px) {
          .lux-hero {
            min-height: 530px;
            padding: 75px 7%;
          }

          .lux-section {
            padding: 65px 6%;
          }

          .lux-about {
            grid-template-columns: 1fr;
          }

          .lux-gallery-main img {
            height: 280px;
          }
        }

        @media(max-width: 450px) {
          .lux-estate .lux-logo {
            font-size: 17px;
          }

          .lux-estate .lux-nav-links {
            gap: 12px;
          }

          .lux-estate .lux-nav-links a {
            font-size: 10px;
          }

          .lux-card-image {
            height: 210px;
          }

          .lux-modal {
            padding: 8px;
          }

          .lux-modal-box {
            padding: 14px;
          }
        }
      `}</style>

      {/* NAVBAR */}
      <nav className="lux-nav">
        <div className="lux-brand">
          {logoUrl && (
            <img src={logoUrl} alt="Organization logo" />
          )}

          <div className="lux-logo">{companyName}</div>
        </div>

        <div className="lux-nav-links">
          <a href="#home">HOME</a>
          <a href="#properties">PROPERTIES</a>
          <a href="#about">ABOUT</a>
          <a href="#contact">CONTACT</a>

          <button
            type="button"
            className="lux-download-button"
            onClick={handleDownloadZip}
            disabled={downloading}
          >
            {downloading ? "GENERATING ZIP..." : "↓ DOWNLOAD WEBSITE ZIP"}
          </button>

          <Link
            to={`/editor/${websiteId}`}
            className="lux-edit-button"
          >
            ✦ EDIT WEBSITE
          </Link>
        </div>
      </nav>

      {/* HERO */}
      <section
        className="lux-hero"
        id="home"
        style={{
          "--hero-image": `url("${bannerUrl || DEFAULT_BANNER}")`,
          textAlign: heroAlignment,
          justifyContent:
            heroAlignment === "center"
              ? "center"
              : heroAlignment === "right"
              ? "flex-end"
              : "flex-start",
        }}
      >
        <div className="lux-hero-content">
          <div className="lux-eyebrow">
            EXCLUSIVE REAL ESTATE COLLECTION
          </div>

          <h1
            style={{
              fontSize: `clamp(36px, 6vw, ${headingSize}px)`,
            }}
          >
            {heading}
          </h1>

          <p
            style={{
              margin:
                heroAlignment === "center"
                  ? "0 auto"
                  : heroAlignment === "right"
                  ? "0 0 0 auto"
                  : "0",
            }}
          >
            {description}
          </p>

          <a href="#properties" className="lux-button">
            {buttonText} →
          </a>
        </div>
      </section>

      {/* PROPERTIES */}
      <section
        className="lux-section"
        id="properties"
        style={{ background: backgroundColor }}
      >
        <div className="lux-section-heading">
          <small>OUR EXCLUSIVE COLLECTION</small>
          <h2>Featured Properties</h2>
          <p>
            Explore exceptional homes and investment opportunities
            selected for you.
          </p>
        </div>

        <div className="lux-search">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search property, location, BHK..."
          />

          <select
            value={activeType}
            onChange={(e) => setActiveType(e.target.value)}
          >
            <option value="All">All Property Types</option>

            {propertyTypes.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </div>

        {filteredProperties.length === 0 ? (
          <div className="lux-empty">
            <h3>No Properties Found</h3>
            <p>
              Add property details from Website Setup to display
              your property collection here.
            </p>
          </div>
        ) : (
          <div className="lux-grid">
            {filteredProperties.map((property, index) => {
              const images = getPropertyImages(property);

              return (
                <article
                  className="lux-card"
                  key={property.id || index}
                  onClick={() => openProperty(property)}
                >
                  <div className="lux-card-image">
                    <img
                      src={images[0]}
                      alt={property.projectName || "Luxury Property"}
                      onError={(e) => {
                        e.currentTarget.src = FALLBACK_IMAGE;
                      }}
                    />

                    <span className="lux-photo-count">
                      ▧ {images.length} PHOTOS
                    </span>
                  </div>

                  <div className="lux-card-content">
                    <h3>
                      {property.projectName || "Premium Property"}
                    </h3>

                    <div className="lux-location">
                      📍 {property.location || "Location not specified"}
                    </div>

                    <div className="lux-price">
                      {property.price || "Price on Request"}
                    </div>

                    <div className="lux-card-details">
                      <span>⌂ {property.bhk || "N/A"} BHK</span>
                      <span>▢ {property.area || "Area N/A"}</span>
                      <span>◇ {property.propertyType || "Property"}</span>
                    </div>

                    <span className="lux-view">
                      VIEW PROPERTY DETAILS →
                    </span>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* ABOUT */}
      <section className="lux-section lux-about" id="about">
        <div className="lux-about-image"></div>

        <div>
          <div className="lux-eyebrow">
            YOUR TRUSTED PROPERTY PARTNER
          </div>

          <h2>
            Your Vision.
            <br />
            <span>Our Expertise.</span>
          </h2>

          <p>
            {details.about ||
              "We believe finding a property is more than just choosing a building. It is about discovering a place where your future begins. Our commitment is to help you find the right property with confidence and clarity."}
          </p>

          <a href="#contact" className="lux-button">
            CONNECT WITH US →
          </a>
        </div>
      </section>

      {/* CONTACT */}
      <section className="lux-section lux-contact" id="contact">
        <div className="lux-eyebrow">
          LET'S BEGIN YOUR JOURNEY
        </div>

        <h2>Find Your Perfect Property</h2>

        <p>
          Have questions or want to schedule a property visit?
          Our team is ready to help.
        </p>

        {phone && (
          <a
            href={whatsappLink}
            target="_blank"
            rel="noreferrer"
            className="lux-button"
          >
            CONTACT ON WHATSAPP
          </a>
        )}

        {email && (
          <div className="lux-contact-info">
            <a
              href={`mailto:${email}`}
              style={{ color: "var(--gold)" }}
            >
              ✉ {email}
            </a>
          </div>
        )}

        {phone && (
          <div className="lux-contact-info">
            ☎ {phone}
          </div>
        )}
      </section>

      {/* FOOTER */}
      <footer className="lux-footer">
        © {new Date().getFullYear()} {companyName}.
        All Rights Reserved.
      </footer>

      {/* PROPERTY DETAILS */}
      {selectedProperty && (
        <div className="lux-modal" onClick={closeProperty}>
          <div
            className="lux-modal-box"
            onClick={(e) => e.stopPropagation()}
          >
            <button className="lux-close" onClick={closeProperty}>
              ✕ CLOSE
            </button>

            <div className="lux-gallery-main">
              <img
                src={selectedImages[activeImage]}
                alt="Property gallery"
                onClick={() => setFullscreen(true)}
                onError={(e) => {
                  e.currentTarget.src = FALLBACK_IMAGE;
                }}
              />

              {selectedImages.length > 1 && (
                <>
                  <button
                    className="lux-arrow left"
                    onClick={previousImage}
                  >
                    ‹
                  </button>

                  <button
                    className="lux-arrow right"
                    onClick={nextImage}
                  >
                    ›
                  </button>
                </>
              )}
            </div>

            <div className="lux-counter">
              IMAGE {activeImage + 1} / {selectedImages.length}
              {" · CLICK IMAGE TO VIEW FULLSCREEN"}
            </div>

            <div className="lux-thumbnails">
              {selectedImages.map((image, index) => (
                <img
                  key={`${image}-${index}`}
                  src={image}
                  alt={`Property image ${index + 1}`}
                  className={
                    activeImage === index ? "active" : ""
                  }
                  onClick={() => setActiveImage(index)}
                />
              ))}
            </div>

            <div className="lux-property-info">
              <div className="lux-eyebrow">PROPERTY DETAILS</div>

              <h2>
                {selectedProperty.projectName || "Premium Property"}
              </h2>

              <div className="lux-price">
                {selectedProperty.price || "Price on Request"}
              </div>

              <p>
                📍 {selectedProperty.location || "Location not specified"}
              </p>

              <p>
                {selectedProperty.bhk || "N/A"} BHK
                {" · "}
                {selectedProperty.propertyType || "Property"}
                {" · "}
                {selectedProperty.area || "Area not specified"}
              </p>

              <p>
                {selectedProperty.description ||
                  "Contact us to learn more about this property."}
              </p>

              {phone && (
                <a
                  href={whatsappLink}
                  target="_blank"
                  rel="noreferrer"
                  className="lux-button"
                >
                  ENQUIRE ON WHATSAPP
                </a>
              )}

              {email && (
                <a
                  href={`mailto:${email}`}
                  className="lux-button"
                  style={{ marginLeft: 12 }}
                >
                  EMAIL US
                </a>
              )}
            </div>
          </div>
        </div>
      )}

      {/* FULLSCREEN IMAGE */}
      {fullscreen && selectedImages.length > 0 && (
        <div
          className="lux-fullscreen"
          onClick={() => setFullscreen(false)}
        >
          <button onClick={() => setFullscreen(false)}>
            ✕ CLOSE FULLSCREEN
          </button>

          <img
            src={selectedImages[activeImage]}
            alt="Fullscreen property"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
}
