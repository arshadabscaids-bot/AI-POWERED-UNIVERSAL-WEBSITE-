
import React, { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

import RealEstatePreview from "../RealEstatePreview";
import EducationPreview from "../EducationPreview";
import HospitalPreview from "../HospitalPreview";
import BusinessPreview from "../BusinessPreview";
import WholesaleRetailPreview from "../WholesaleRetailPreview";
import ManufacturingPreview from "../ManufacturingPreview";
import RestaurantPreview from "../RestaurantPreview";
import PortfolioPreview from "../PortfolioPreview";

const API = "http://127.0.0.1:5000";

function GeneralPreview({ website, websiteId, details }) {
  const category = website.category || "Business";
  const name = details.organizationName || "Your Organization";

  const splitItems = (value) =>
    String(value || "")
      .split(/[\n,;]+/)
      .map((item) => item.trim())
      .filter(Boolean);

  const about = details.about || "";
  const services = splitItems(details.services);
  const products = splitItems(details.products);

  return (
    <div className="general-preview">
      <style>{`
        .general-preview {
          min-height: 100vh;
          background: #f7f8fa;
          color: #263445;
          font-family: "Segoe UI", Arial, sans-serif;
        }
        .general-preview * { box-sizing: border-box; }
        .gp-nav {
          padding: 20px 7%;
          background: white;
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 18px;
          flex-wrap: wrap;
          box-shadow: 0 3px 15px #0000000c;
        }
        .gp-brand {
          color: #183650;
          font-size: 21px;
          font-weight: 800;
          text-decoration: none;
        }
        .gp-nav-links {
          display: flex;
          gap: 22px;
          flex-wrap: wrap;
        }
        .gp-nav-links a {
          color: #526477;
          text-decoration: none;
          font-size: 13px;
          font-weight: 700;
        }
        .gp-hero {
          min-height: 400px;
          padding: 85px 8%;
          display: flex;
          align-items: center;
          color: white;
          background:
            linear-gradient(100deg, #142d46ed, #142d4699),
            linear-gradient(135deg, #315a7b, #142d46);
          background-size: cover;
          background-position: center;
        }
        .gp-hero-content { max-width: 750px; }
        .gp-hero span {
          color: #f0c77d;
          font-size: 12px;
          letter-spacing: 3px;
          font-weight: 800;
          text-transform: uppercase;
        }
        .gp-hero h1 {
          font-size: clamp(34px, 5vw, 58px);
          line-height: 1.15;
          margin: 20px 0;
          color: white;
        }
        .gp-hero p {
          color: #e0e8ef;
          line-height: 1.8;
          font-size: 16px;
        }
        .gp-section {
          padding: 65px 8%;
          scroll-margin-top: 20px;
        }
        .gp-heading {
          text-align: center;
          margin-bottom: 35px;
        }
        .gp-heading h2 {
          color: #183650;
          font-size: 32px;
          margin: 0 0 12px;
        }
        .gp-heading p {
          color: #788696;
          line-height: 1.7;
        }
        .gp-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
          gap: 20px;
        }
        .gp-card {
          background: white;
          border: 1px solid #e6ebf0;
          border-radius: 12px;
          padding: 25px;
          box-shadow: 0 8px 25px #142d4609;
        }
        .gp-card h3 {
          color: #183650;
          margin-top: 0;
        }
        .gp-card p {
          color: #788696;
          line-height: 1.7;
          white-space: pre-line;
          overflow-wrap: anywhere;
        }
        .gp-contact { background: #eaf0f5; }
        .gp-contact a {
          color: #a87527;
          text-decoration: none;
        }
        .gp-footer {
          padding: 28px 15px;
          text-align: center;
          background: #14283c;
          color: #dce5ed;
          font-size: 13px;
        }
        @media(max-width: 600px) {
          .gp-nav { padding: 17px 5%; }
          .gp-nav-links { gap: 13px; }
          .gp-hero { padding: 65px 7%; }
          .gp-section { padding: 48px 6%; }
        }
      `}</style>

      <nav className="gp-nav">
        <a href="#home" className="gp-brand">{name}</a>
        <div className="gp-nav-links">
          <a href="#home">HOME</a>
          <a href="#about">ABOUT</a>
          <a href="#services">DETAILS</a>
          <a href="#contact">CONTACT</a>
        </div>
      </nav>

      <header
        className="gp-hero"
        id="home"
        style={
          website.banner
            ? {
                backgroundImage: `linear-gradient(100deg, #142d46ed, #142d4699), url("${website.banner}")`
              }
            : {}
        }
      >
        <div className="gp-hero-content">
          <span>{category} Website</span>
          <h1>{name}</h1>
          <p>
            {about ||
              `Welcome to ${name}. Discover our organization, services and information.`}
          </p>
        </div>
      </header>

      <section className="gp-section" id="about">
        <div className="gp-heading">
          <h2>About Us</h2>
          <p>Learn more about our organization.</p>
        </div>
        <div className="gp-card">
          <p>{about || `${name} welcomes you.`}</p>
          {details.location && <p>📍 {details.location}</p>}
        </div>
      </section>

      {(services.length > 0 || products.length > 0) && (
        <section className="gp-section" id="services">
          <div className="gp-heading">
            <h2>Our Information</h2>
            <p>Explore what we offer.</p>
          </div>
          <div className="gp-grid">
            {services.map((item, index) => (
              <article className="gp-card" key={`service-${index}`}>
                <h3>✦ {item}</h3>
                <p>Discover more about our services.</p>
              </article>
            ))}
            {products.map((item, index) => (
              <article className="gp-card" key={`product-${index}`}>
                <h3>◆ {item}</h3>
                <p>Explore our available products.</p>
              </article>
            ))}
          </div>
        </section>
      )}

      <section className="gp-section gp-contact" id="contact">
        <div className="gp-heading">
          <h2>Contact Us</h2>
          <p>We would be happy to hear from you.</p>
        </div>
        <div className="gp-grid">
          <div className="gp-card">
            <h3>📍 Location</h3>
            <p>{details.location || "Location not provided."}</p>
          </div>
          <div className="gp-card">
            <h3>📞 Contact</h3>
            <p>
              {details.contact ? (
                <a href={`tel:${details.contact.replace(/[^\d+]/g, "")}`}>
                  {details.contact}
                </a>
              ) : "Contact not provided."}
            </p>
          </div>
          <div className="gp-card">
            <h3>✉️ Email</h3>
            <p>
              {details.email ? (
                <a href={`mailto:${details.email}`}>{details.email}</a>
              ) : "Email not provided."}
            </p>
          </div>
        </div>
      </section>

      <footer className="gp-footer">
        © {new Date().getFullYear()} {name}. All rights reserved.
      </footer>
    </div>
  );
}

function Preview() {
  const { websiteId } = useParams();
  const navigate = useNavigate();

  const [website, setWebsite] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    const fetchWebsite = async () => {
      const token = localStorage.getItem("webforge_token");

      if (!token) {
        navigate("/login");
        return;
      }

      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          `${API}/api/websites/${websiteId}`,
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        const result = await response.json();

        if (!response.ok) {
          if (response.status === 401) {
            localStorage.removeItem("webforge_token");
            localStorage.removeItem("webforge_user");
            navigate("/login");
            return;
          }

          throw new Error(result.error || "Unable to load website.");
        }

        if (isMounted) {
          setWebsite(result.website || result);
        }
      } catch (err) {
        if (isMounted) {
          setError(err.message || "Something went wrong.");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchWebsite();

    return () => {
      isMounted = false;
    };
  }, [websiteId, navigate]);

  if (loading) {
    return (
      <div style={{
        minHeight: "100vh",
        display: "grid",
        placeItems: "center",
        fontFamily: "Segoe UI, Arial"
      }}>
        <h2>Loading your website...</h2>
      </div>
    );
  }

  if (error || !website) {
    return (
      <div style={{
        minHeight: "100vh",
        display: "grid",
        placeItems: "center",
        textAlign: "center",
        padding: 25,
        fontFamily: "Segoe UI, Arial"
      }}>
        <div>
          <h2>Website could not be loaded</h2>
          <p>{error || "Website not found."}</p>
          <Link to="/dashboard">← Back to Dashboard</Link>
        </div>
      </div>
    );
  }

  const details = website.details || {};
  const design = website.design || {};

  if (website.category === "Real Estate") {
    return (
      <RealEstatePreview
        website={website}
        websiteId={websiteId}
        details={details}
      />
    );
  }

  if (website.category === "Education") {
    return (
      <EducationPreview
        website={website}
        websiteId={websiteId}
        details={details}
        design={design}
      />
    );
  }

  if (website.category === "Healthcare") {
    return (
      <HospitalPreview
        website={website}
        websiteId={websiteId}
        details={details}
        design={design}
      />
    );
  }

  if (website.category === "Business") {
    return (
      <BusinessPreview
        website={website}
        websiteId={websiteId}
        details={details}
        design={design}
      />
    );
  }

  if (website.category === "Wholesale & Retail") {
    return (
      <WholesaleRetailPreview
        website={website}
        websiteId={websiteId}
        details={details}
        design={design}
      />
    );
  }

  if (website.category === "Manufacturing") {
    return (
      <ManufacturingPreview
        website={website}
        websiteId={websiteId}
        details={details}
        design={design}
      />
    );
  }

  if (website.category === "Restaurant") {
    return (
      <RestaurantPreview
        website={website}
        websiteId={websiteId}
        details={details}
        design={design}
      />
    );
  }

  if (website.category === "Portfolio") {
    return (
      <PortfolioPreview
        website={website}
        websiteId={websiteId}
        details={details}
        design={design}
      />
    );
  }

  return (
    <GeneralPreview
      website={website}
      websiteId={websiteId}
      details={details}
    />
  );
}

export default Preview;
