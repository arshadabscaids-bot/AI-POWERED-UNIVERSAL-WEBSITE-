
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

// ---------------- BACKEND API ----------------

const API = "https://ai-universal-backend.onrender.com";

// ---------------- GENERAL PREVIEW ----------------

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

// ---------------- MAIN PREVIEW ----------------

function Preview() {
  const { websiteId } = useParams();
  const navigate = useNavigate();

  const [website, setWebsite] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [deploying, setDeploying] = useState(false);
  const [deployError, setDeployError] = useState("");
  const [deployedUrl, setDeployedUrl] = useState("");

  // ---------------- LOAD WEBSITE ----------------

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

          throw new Error(
            result.error || "Unable to load website."
          );
        }

        if (isMounted) {
          const websiteData = result.website || result;

          setWebsite(websiteData);

          if (websiteData.render?.url) {
            setDeployedUrl(websiteData.render.url);
          }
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

  // ---------------- DEPLOY WEBSITE TO RENDER ----------------

  const handleDeploy = async () => {
    const token = localStorage.getItem("webforge_token");

    if (!token) {
      navigate("/login");
      return;
    }

    try {
      setDeploying(true);
      setDeployError("");

      const response = await fetch(
        `${API}/api/websites/${websiteId}/deploy`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.error || "Website deployment failed."
        );
      }

      const liveUrl = result.deployment?.url;

      if (!liveUrl) {
        throw new Error(
          "Deployment URL was not returned."
        );
      }

      setDeployedUrl(liveUrl);

      setWebsite((previous) => ({
        ...previous,
        render: {
          ...previous?.render,
          url: liveUrl
        }
      }));

    } catch (err) {
      setDeployError(
        err.message || "Unable to deploy website."
      );
    } finally {
      setDeploying(false);
    }
  };

  // ---------------- LOADING ----------------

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

  // ---------------- ERROR ----------------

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

  // ---------------- RENDER ----------------

  return (
    <div>
      <style>{`
        .deploy-toolbar {
          position: relative;
          z-index: 9999;
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 15px;
          padding: 16px 5%;
          background: #101010;
          color: white;
          border-bottom: 1px solid #b99451;
          font-family: "Segoe UI", Arial, sans-serif;
        }
        .deploy-brand {
          font-size: 18px;
          font-weight: 800;
          color: #e4c27e;
          letter-spacing: 1px;
        }
        .deploy-actions {
          display: flex;
          align-items: center;
          gap: 12px;
          flex-wrap: wrap;
        }
        .deploy-button {
          border: 1px solid #d7b36c;
          border-radius: 8px;
          padding: 12px 24px;
          background: linear-gradient(135deg, #e8c982, #b58b43);
          color: #17120a;
          font-size: 14px;
          font-weight: 800;
          cursor: pointer;
          transition: .2s ease;
        }
        .deploy-button:hover {
          transform: translateY(-2px);
          box-shadow: 0 5px 20px #d7b36c44;
        }
        .deploy-button:disabled {
          opacity: .6;
          cursor: not-allowed;
          transform: none;
        }
        .deploy-live-link {
          display: inline-block;
          padding: 11px 17px;
          border: 1px solid #68bd89;
          border-radius: 8px;
          color: #9be0b2;
          text-decoration: none;
          font-size: 13px;
          font-weight: 700;
        }
        .deploy-error {
          padding: 12px 5%;
          color: #ffb5b5;
          background: #451919;
          font: 13px "Segoe UI", Arial, sans-serif;
        }
        .deploy-success {
          padding: 12px 5%;
          color: #b9f2c9;
          background: #123422;
          font: 13px "Segoe UI", Arial, sans-serif;
        }
        @media(max-width: 600px) {
          .deploy-toolbar {
            align-items: flex-start;
            flex-direction: column;
          }
        }
      `}</style>

      <div className="deploy-toolbar">
        <div className="deploy-brand">
          AI UNIVERSE
        </div>

        <div className="deploy-actions">
          {deployedUrl && (
            <a
              className="deploy-live-link"
              href={deployedUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              ↗ Open Live Website
            </a>
          )}

          <button
            type="button"
            className="deploy-button"
            onClick={handleDeploy}
            disabled={deploying}
          >
            {deploying
              ? "Deploying Website..."
              : deployedUrl
                ? "↻ Redeploy Website"
                : "🚀 Deploy Now"}
          </button>
        </div>
      </div>

      {deploying && (
        <div className="deploy-success">
          Please wait. Your website is being uploaded to Render.
          Do not close this page.
        </div>
      )}

      {deployError && (
        <div className="deploy-error">
          Deployment error: {deployError}
        </div>
      )}

      {deployedUrl && !deploying && !deployError && (
        <div className="deploy-success">
          Your website has been deployed. Live URL:{" "}
          <a
            href={deployedUrl}
            target="_blank"
            rel="noopener noreferrer"
            style={{ color: "#b9f2c9" }}
          >
            {deployedUrl}
          </a>
        </div>
      )}

      {/* REAL ESTATE */}

      {website.category === "Real Estate" && (
        <RealEstatePreview
          website={website}
          websiteId={websiteId}
          details={details}
        />
      )}

      {/* EDUCATION */}

      {website.category === "Education" && (
        <EducationPreview
          website={website}
          websiteId={websiteId}
          details={details}
          design={design}
        />
      )}

      {/* HEALTHCARE */}

      {website.category === "Healthcare" && (
        <HospitalPreview
          website={website}
          websiteId={websiteId}
          details={details}
          design={design}
        />
      )}

      {/* BUSINESS */}

      {website.category === "Business" && (
        <BusinessPreview
          website={website}
          websiteId={websiteId}
          details={details}
          design={design}
        />
      )}

      {/* WHOLESALE & RETAIL */}

      {website.category === "Wholesale & Retail" && (
        <WholesaleRetailPreview
          website={website}
          websiteId={websiteId}
          details={details}
          design={design}
        />
      )}

      {/* MANUFACTURING */}

      {website.category === "Manufacturing" && (
        <ManufacturingPreview
          website={website}
          websiteId={websiteId}
          details={details}
          design={design}
        />
      )}

      {/* RESTAURANT */}

      {website.category === "Restaurant" && (
        <RestaurantPreview
          website={website}
          websiteId={websiteId}
          details={details}
          design={design}
        />
      )}

      {/* PORTFOLIO */}

      {website.category === "Portfolio" && (
        <PortfolioPreview
          website={website}
          websiteId={websiteId}
          details={details}
          design={design}
        />
      )}

      {/* GENERAL CATEGORY */}

      {![
        "Real Estate",
        "Education",
        "Healthcare",
        "Business",
        "Wholesale & Retail",
        "Manufacturing",
        "Restaurant",
        "Portfolio"
      ].includes(website.category) && (
        <GeneralPreview
          website={website}
          websiteId={websiteId}
          details={details}
        />
      )}
    </div>
  );
}

export default Preview;
