
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

function Categories() {
  const navigate = useNavigate();
  const [selected, setSelected] = useState("");

  const categories = [
    { name: "Education", icon: "🎓", desc: "Colleges, schools and universities" },
    { name: "Healthcare", icon: "🏥", desc: "Hospitals and medical clinics" },
    { name: "Business", icon: "🏢", desc: "Companies and organizations" },
    { name: "Wholesale & Retail", icon: "🛒", desc: "Shops and product businesses" },
    { name: "Restaurant", icon: "🍽️", desc: "Restaurants and food services" },
    { name: "Manufacturing", icon: "🏭", desc: "Industries and factories" },
    { name: "Real Estate", icon: "🏠", desc: "Property and real estate services" },
    { name: "Portfolio", icon: "💼", desc: "Personal and professional portfolios" },
    { name: "Other", icon: "🌐", desc: "Any other type of organization" }
  ];

  const handleContinue = () => {
    if (!selected) {
      alert("Please select a website category.");
      return;
    }

    navigate(`/website-setup/${encodeURIComponent(selected)}`);
  };

  return (
    <div className="category-page">
      <nav className="category-nav">
        <Link to="/" className="auth-logo">
          AI-Powered Universal Website
        </Link>
        <Link to="/dashboard" className="category-back">Dashboard</Link>
      </nav>

      <main className="category-content">
        <span className="section-tag">STEP 1 · WEBSITE CREATION</span>
        <h1>What type of website do you need?</h1>
        <p>Select the category that best describes your organization.</p>

        <div className="selection-grid">
          {categories.map((category) => (
            <button
              type="button"
              key={category.name}
              className={`selection-card ${selected === category.name ? "selected" : ""}`}
              onClick={() => setSelected(category.name)}
            >
              <span className="selection-icon">{category.icon}</span>
              <span className="selection-name">{category.name}</span>
              <span className="selection-desc">{category.desc}</span>
              <span className="selection-check">
                {selected === category.name ? "✓ Selected" : "Select →"}
              </span>
            </button>
          ))}
        </div>

        <div className="category-actions">
          <button
            type="button"
            className="continue-btn"
            onClick={handleContinue}
          >
            Continue to Details →
          </button>
        </div>
      </main>
    </div>
  );
}

export default Categories;
