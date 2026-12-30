
import React from "react";
import { Link } from "react-router-dom";

function Home() {
  const categories = [
    { icon: "🎓", name: "Education", desc: "Colleges, schools & institutions" },
    { icon: "🏥", name: "Healthcare", desc: "Hospitals & medical clinics" },
    { icon: "🏢", name: "Business", desc: "Companies & organizations" },
    { icon: "🛒", name: "Wholesale & Retail", desc: "Shops & product businesses" },
    { icon: "🍽️", name: "Restaurant", desc: "Restaurants & food services" },
    { icon: "🏭", name: "Manufacturing", desc: "Industries & factories" }
  ];

  return (
    <div className="app">

      {/* NAVIGATION */}
      <nav className="navbar">
        <div className="logo">AI-Powered Universal Website</div>

        <div className="nav-links">
          <a href="#home">Home</a>
          <a href="#categories">Categories</a>
          <a href="#features">Features</a>
        </div>

        <div className="nav-buttons">
          <Link to="/login" className="login-btn">Login</Link>
          <Link to="/register" className="start-btn">Get Started</Link>
        </div>
      </nav>

      <main>

        {/* HERO SECTION */}
        <section className="hero" id="home">

          <div className="hero-content">
            <span className="tag">✦ AI-POWERED WEBSITE BUILDER</span>

            <h1>
              Your Website.<br />
              Your Vision.<br />
              <span>Built with AI.</span>
            </h1>

            <p>
              Create, customize and publish your professional website
              without coding. One platform for every business and organization.
            </p>

            <Link to="/register" className="hero-btn">
              Create Your Website →
            </Link>

            <div className="hero-note">
              No coding required · Easy customization
            </div>
          </div>

          {/* AI CREATION STUDIO */}
          <div className="preview-card ai-studio">

            <div className="studio-header">
              <div className="studio-brand">
                <span className="studio-logo">✦</span>
                <span>AI Creation Studio</span>
              </div>
              <span className="studio-status">
                <i></i> AI READY
              </span>
            </div>

            <div className="studio-main">

              <div className="ai-orb-area">
                <div className="ai-orbit orbit-one"></div>
                <div className="ai-orbit orbit-two"></div>
                <div className="ai-orb">
                  <span>✦</span>
                </div>
                <div className="ai-spark spark-one">✧</div>
                <div className="ai-spark spark-two">✦</div>
                <div className="ai-spark spark-three">✧</div>
              </div>

              <h2>Imagine it. Build it.</h2>
              <p className="studio-description">
                Your ideas, transformed into websites.
              </p>

              <div className="studio-prompt">
                <div>
                  <span className="prompt-icon">✎</span>
                  <span>Create a professional website...</span>
                </div>
                <span className="prompt-send">↑</span>
              </div>

              <div className="studio-progress">
                <div className="progress-heading">
                  <span>AI creativity process</span>
                  <span>Ready</span>
                </div>
                <div className="progress-track">
                  <div className="progress-fill"></div>
                </div>
              </div>

              {/* THREE FEATURE BOXES */}
              <div className="studio-feature-grid">

                <div className="studio-feature">
                  <div className="studio-feature-icon prompt-color">✎</div>
                  <h3>AI Prompt</h3>
                  <p>Describe your idea</p>
                  <span className="feature-number">01</span>
                </div>

                <div className="studio-feature">
                  <div className="studio-feature-icon design-color">✧</div>
                  <h3>AI Design</h3>
                  <p>Create your layout</p>
                  <span className="feature-number">02</span>
                </div>

                <div className="studio-feature">
                  <div className="studio-feature-icon preview-color">▣</div>
                  <h3>Live Preview</h3>
                  <p>See your website</p>
                  <span className="feature-number">03</span>
                </div>

              </div>
            </div>
          </div>

        </section>

        {/* CATEGORIES SECTION */}
        <section className="categories" id="categories">
          <span className="section-tag">ONE PLATFORM. EVERY INDUSTRY.</span>
          <h2>What type of website do you need?</h2>
          <p>Select your category and let AI help build your website.</p>

          <div className="category-grid">
            {categories.map((category) => (
              <div className="category-card" key={category.name}>
                <div className="category-icon">{category.icon}</div>
                <h3>{category.name}</h3>
                <p>{category.desc}</p>
                <Link to="/register" className="category-link">
                  Select Category →
                </Link>
              </div>
            ))}
          </div>
        </section>

        {/* FEATURES SECTION */}
        <section className="features" id="features">
          <span className="section-tag">SIMPLE. SMART. POWERFUL.</span>
          <h2>Everything you need to build your website</h2>

          <div className="feature-grid">
            <div>
              🤖
              <h3>AI Website Generation</h3>
              <p>Generate website layouts from your requirements.</p>
            </div>

            <div>
              🎨
              <h3>Easy Customization</h3>
              <p>Customize your website design and content.</p>
            </div>

            <div>
              👁️
              <h3>Live Preview</h3>
              <p>Preview your website before publishing.</p>
            </div>

            <div>
              🚀
              <h3>Easy Publishing</h3>
              <p>Publish your generated website online.</p>
            </div>
          </div>
        </section>

      </main>

      {/* FOOTER */}
      <footer>
        <div className="logo">AI-Powered Universal Website</div>
        <p>Build your digital presence with AI.</p>
        <small>
          © 2026 AI-Powered Universal Website. All rights reserved.
        </small>
      </footer>

    </div>
  );
}

export default Home;

