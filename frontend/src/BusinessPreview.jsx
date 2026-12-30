
import React, { useMemo, useState } from "react";

function BusinessPreview({
  website,
  websiteId,
  details = {},
  design = {}
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeFaq, setActiveFaq] = useState(null);

  const [enquiry, setEnquiry] = useState({
    customerName: "",
    email: "",
    phone: "",
    subject: "",
    message: ""
  });

  const [submitting, setSubmitting] = useState(false);
  const [enquiryStatus, setEnquiryStatus] = useState("");
  const [enquirySuccess, setEnquirySuccess] = useState(false);

  const name = details.organizationName || "YOUR BRAND";
  const businessType = details.businessType || "Premium Business Solutions";
  const tagline = details.tagline || "Building Tomorrow. Creating Excellence.";

  const primaryColor = design.primaryColor || "#d6b36a";
  const backgroundColor = design.backgroundColor || "#08090c";
  const heading = design.heading || name;
  const description = design.description || details.about || tagline;
  const buttonText = design.buttonText || "DISCOVER MORE";
  const bannerUrl = design.bannerUrl || website?.banner || "";
  const logoUrl = design.logoUrl || "";

  const splitItems = (value) =>
    String(value || "")
      .split(/[\n,;]+/)
      .map((item) => item.trim())
      .filter(Boolean);

  const services = splitItems(details.services);
  const products = splitItems(details.products);
  const industries = splitItems(details.industries);
  const process = splitItems(details.process);
  const achievements = splitItems(details.achievements);
  const certifications = splitItems(details.certifications);
  const team = splitItems(details.team);
  const clients = splitItems(details.clients);
  const testimonials = splitItems(details.testimonials);
  const pricing = splitItems(details.pricing);
  const faqs = splitItems(details.faq);

  const socialLinks = useMemo(
    () => splitItems(details.socialLinks),
    [details.socialLinks]
  );

  const sectionLinks = [
    ["ABOUT", "#about"],
    ["SOLUTIONS", "#services"],
    ["INDUSTRIES", "#industries"],
    ["CONTACT", "#contact"]
  ];

  const closeMenu = () => setMenuOpen(false);

  const scrollTo = (id) => {
    document.getElementById(id)?.scrollIntoView({
      behavior: "smooth"
    });
    closeMenu();
  };

  const handleEnquiryChange = (e) => {
    const { name, value } = e.target;

    setEnquiry((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const handleEnquirySubmit = async (e) => {
    e.preventDefault();

    if (!websiteId) {
      setEnquirySuccess(false);
      setEnquiryStatus("Website ID is missing. Please try again.");
      return;
    }

    setSubmitting(true);
    setEnquiryStatus("");
    setEnquirySuccess(false);

    try {
      const response = await fetch(
        `http://127.0.0.1:5000/api/business-enquiries/${websiteId}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify(enquiry)
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.error || "Unable to submit your enquiry."
        );
      }

      setEnquirySuccess(true);
      setEnquiryStatus(
        "Your business enquiry has been submitted successfully! Our team will contact you."
      );

      setEnquiry({
        customerName: "",
        email: "",
        phone: "",
        subject: "",
        message: ""
      });

    } catch (error) {
      setEnquirySuccess(false);
      setEnquiryStatus(
        error.message || "Something went wrong. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const renderCards = (items, icon = "✦") => (
    <div className="biz-grid">
      {items.map((item, index) => (
        <article className="biz-card" key={`${item}-${index}`}>
          <div className="biz-card-icon">{icon}</div>
          <h3>{item}</h3>
          <div className="biz-card-line" />
        </article>
      ))}
    </div>
  );

  const SectionHeading = ({ eyebrow, title, subtitle }) => (
    <div className="biz-section-heading">
      <span className="biz-eyebrow">{eyebrow}</span>
      <h2>{title}</h2>
      {subtitle && <p>{subtitle}</p>}
      <div className="biz-heading-line" />
    </div>
  );

  return (
    <div
      className="business-preview"
      style={{
        "--gold": primaryColor,
        "--business-bg": backgroundColor,
        "--heading-size": `${Math.min(
          90,
          Math.max(24, Number(design.headingSize) || 58)
        )}px`,
        "--card-radius": `${Math.min(
          40,
          Math.max(0, Number(design.cardRadius) || 16)
        )}px`
      }}
    >
      <style>{`
        .business-preview {
          min-height: 100vh;
          background: var(--business-bg);
          color: #f7f2e8;
          font-family: Inter, "Segoe UI", Arial, sans-serif;
          overflow: hidden;
          --gold: #d6b36a;
          --muted: #a7a7a7;
          --panel: #111318;
          --line: rgba(214,179,106,.2);
        }

        .business-preview * {
          box-sizing: border-box;
        }

        .business-preview a {
          color: inherit;
        }

        .biz-nav {
          min-height: 82px;
          padding: 18px 7%;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 25px;
          background: rgba(7,8,11,.94);
          border-bottom: 1px solid var(--line);
          position: sticky;
          top: 0;
          z-index: 100;
          backdrop-filter: blur(18px);
        }

        .biz-brand {
          display: flex;
          align-items: center;
          gap: 13px;
          text-decoration: none;
          font-size: 19px;
          font-weight: 900;
          letter-spacing: 2px;
          color: #fff;
          max-width: 55%;
          overflow-wrap: anywhere;
        }

        .biz-logo {
          width: 42px;
          height: 42px;
          object-fit: contain;
          border-radius: 9px;
        }

        .biz-brand-symbol {
          width: 42px;
          height: 42px;
          display: grid;
          place-items: center;
          border: 1px solid var(--gold);
          color: var(--gold);
          border-radius: 9px;
          font-size: 23px;
        }

        .biz-nav-links {
          display: flex;
          align-items: center;
          gap: 29px;
        }

        .biz-nav-links button {
          border: 0;
          background: transparent;
          color: #d2d0cb;
          font-size: 11px;
          font-weight: 800;
          letter-spacing: 1.5px;
          cursor: pointer;
        }

        .biz-nav-links button:hover {
          color: var(--gold);
        }

        .biz-nav-cta {
          padding: 13px 20px !important;
          border: 1px solid var(--gold) !important;
          color: var(--gold) !important;
          border-radius: 3px;
        }

        .biz-menu-toggle {
          display: none;
          border: 1px solid var(--line);
          color: var(--gold);
          background: transparent;
          padding: 10px 13px;
          font-size: 20px;
          cursor: pointer;
        }

        .biz-hero {
          min-height: 690px;
          padding: 100px 9%;
          display: flex;
          align-items: center;
          position: relative;
          background:
            radial-gradient(ellipse at 78% 35%, rgba(190,146,70,.18), transparent 42%),
            linear-gradient(120deg, #090a0d 5%, #121318 55%, #090a0d 100%);
          background-size: cover;
          background-position: center;
          isolation: isolate;
        }

        .biz-hero::before {
          content: "";
          position: absolute;
          inset: 0;
          z-index: -1;
          background:
            linear-gradient(90deg, rgba(5,6,8,.96), rgba(5,6,8,.55)),
            repeating-linear-gradient(
              90deg,
              transparent 0,
              transparent 79px,
              rgba(214,179,106,.035) 80px
            );
        }

        .biz-hero::after {
          content: "";
          position: absolute;
          width: 400px;
          height: 400px;
          border: 1px solid rgba(214,179,106,.12);
          border-radius: 50%;
          right: 7%;
          top: 16%;
          box-shadow:
            0 0 0 35px rgba(214,179,106,.025),
            0 0 0 75px rgba(214,179,106,.02);
          z-index: -1;
        }

        .biz-hero-content {
          max-width: 850px;
          animation: biz-enter 1s ease both;
        }

        .biz-eyebrow {
          display: inline-block;
          color: var(--gold);
          font-size: 11px;
          font-weight: 900;
          letter-spacing: 4px;
          text-transform: uppercase;
        }

        .biz-hero h1 {
          font-size: clamp(42px, 7vw, var(--heading-size));
          line-height: 1.08;
          margin: 25px 0;
          color: #fff;
          letter-spacing: -2px;
          overflow-wrap: anywhere;
        }

        .biz-hero h1 span {
          color: var(--gold);
        }

        .biz-hero p {
          max-width: 690px;
          color: #c0c0c0;
          font-size: 17px;
          line-height: 1.9;
          white-space: pre-line;
          overflow-wrap: anywhere;
        }

        .biz-hero-actions {
          display: flex;
          flex-wrap: wrap;
          gap: 15px;
          margin-top: 38px;
        }

        .biz-btn {
          display: inline-flex;
          justify-content: center;
          align-items: center;
          padding: 16px 27px;
          border: 1px solid var(--gold);
          background: var(--gold);
          color: #111 !important;
          text-decoration: none;
          font-size: 11px;
          font-weight: 900;
          letter-spacing: 1.5px;
          transition: .3s;
          cursor: pointer;
        }

        .biz-btn:hover {
          background: transparent;
          color: var(--gold) !important;
          transform: translateY(-3px);
        }

        .biz-btn-outline {
          background: transparent;
          color: var(--gold) !important;
        }

        .biz-btn-outline:hover {
          background: var(--gold);
          color: #111 !important;
        }

        .biz-section {
          padding: 100px 9%;
          scroll-margin-top: 80px;
        }

        .biz-section-heading {
          text-align: center;
          max-width: 760px;
          margin: 0 auto 55px;
        }

        .biz-section-heading h2 {
          font-size: clamp(29px, 4vw, 45px);
          color: #fff;
          margin: 17px 0;
          letter-spacing: -1px;
        }

        .biz-section-heading p {
          color: var(--muted);
          line-height: 1.8;
        }

        .biz-heading-line {
          width: 65px;
          height: 2px;
          background: var(--gold);
          margin: 24px auto 0;
        }

        .biz-about {
          background: #0d0f13;
        }

        .biz-about-content {
          display: grid;
          grid-template-columns: 1.1fr .9fr;
          gap: 55px;
          align-items: center;
        }

        .biz-about-text h3 {
          color: var(--gold);
          font-size: 13px;
          letter-spacing: 3px;
          text-transform: uppercase;
        }

        .biz-about-text h2 {
          color: white;
          font-size: clamp(30px, 4vw, 43px);
          line-height: 1.25;
          margin: 20px 0;
        }

        .biz-about-text p {
          color: #a9abb1;
          line-height: 2;
          white-space: pre-line;
          overflow-wrap: anywhere;
        }

        .biz-about-panel {
          min-height: 280px;
          border: 1px solid var(--line);
          border-radius: var(--card-radius);
          padding: 35px;
          background:
            radial-gradient(circle at top right, rgba(214,179,106,.14), transparent 45%),
            #121419;
          display: flex;
          flex-direction: column;
          justify-content: center;
        }

        .biz-about-panel span {
          color: var(--gold);
          font-size: 45px;
        }

        .biz-about-panel h3 {
          font-size: 24px;
          color: white;
        }

        .biz-about-panel p {
          color: var(--muted);
          line-height: 1.8;
          overflow-wrap: anywhere;
        }

        .biz-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
          gap: 22px;
        }

        .biz-card {
          position: relative;
          background: linear-gradient(145deg, #15171d, #0e1014);
          border: 1px solid var(--line);
          border-radius: var(--card-radius);
          padding: 30px;
          min-height: 170px;
          transition: .35s ease;
          overflow-wrap: anywhere;
        }

        .biz-card:hover {
          transform: translateY(-7px);
          border-color: var(--gold);
          box-shadow: 0 15px 45px rgba(0,0,0,.28);
        }

        .biz-card-icon {
          color: var(--gold);
          font-size: 25px;
          margin-bottom: 23px;
        }

        .biz-card h3 {
          color: #f5f1e9;
          font-size: 17px;
          line-height: 1.5;
          margin: 0;
        }

        .biz-card-line {
          height: 2px;
          width: 35px;
          background: var(--gold);
          margin-top: 22px;
        }

        .biz-services,
        .biz-pricing {
          background: #08090c;
        }

        .biz-industries,
        .biz-products,
        .biz-team,
        .biz-testimonials,
        .biz-faq {
          background: #101217;
        }

        .biz-process {
          background: #0c0e12;
        }

        .biz-process .biz-card {
          min-height: 190px;
        }

        .biz-number {
          color: var(--gold);
          font-size: 30px;
          font-weight: 900;
          margin-bottom: 20px;
        }

        .biz-achievements {
          background:
            radial-gradient(ellipse at center, rgba(214,179,106,.07), transparent 65%),
            #08090c;
        }

        .biz-achievement-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
          gap: 18px;
        }

        .biz-achievement {
          border: 1px solid var(--line);
          background: rgba(255,255,255,.025);
          padding: 28px;
          text-align: center;
          border-radius: var(--card-radius);
        }

        .biz-achievement span {
          color: var(--gold);
          font-size: 25px;
        }

        .biz-achievement h3 {
          color: white;
          font-size: 16px;
          line-height: 1.6;
        }

        .biz-clients {
          background: #08090c;
        }

        .biz-faq-item {
          max-width: 850px;
          margin: 0 auto 14px;
          border: 1px solid var(--line);
          background: #15171d;
          border-radius: 9px;
          overflow: hidden;
        }

        .biz-faq-question {
          width: 100%;
          padding: 21px 24px;
          background: transparent;
          border: 0;
          color: white;
          font-size: 15px;
          font-weight: 800;
          text-align: left;
          display: flex;
          justify-content: space-between;
          gap: 20px;
          cursor: pointer;
        }

        .biz-faq-question span {
          color: var(--gold);
        }

        .biz-faq-answer {
          padding: 0 24px 22px;
          color: var(--muted);
          line-height: 1.8;
          white-space: pre-line;
        }

        .biz-contact {
          background:
            radial-gradient(ellipse at top, rgba(214,179,106,.12), transparent 60%),
            #090a0d;
        }

        .biz-contact-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
          gap: 20px;
        }

        .biz-contact-card {
          padding: 30px;
          border: 1px solid var(--line);
          background: #121419;
          border-radius: var(--card-radius);
          text-align: center;
        }

        .biz-contact-card span {
          color: var(--gold);
          font-size: 27px;
        }

        .biz-contact-card h3 {
          color: white;
          font-size: 16px;
        }

        .biz-contact-card p,
        .biz-contact-card a {
          color: var(--muted);
          line-height: 1.8;
          overflow-wrap: anywhere;
          text-decoration: none;
        }

        .biz-enquiry-wrap {
          max-width: 850px;
          margin: 55px auto 0;
          padding: 38px;
          background: linear-gradient(145deg, #15171d, #0b0d11);
          border: 1px solid var(--line);
          border-radius: var(--card-radius);
          box-shadow: 0 20px 60px rgba(0,0,0,.25);
        }

        .biz-enquiry-heading {
          text-align: center;
          margin-bottom: 30px;
        }

        .biz-enquiry-heading h3 {
          color: var(--gold);
          font-size: 25px;
          margin: 15px 0 10px;
        }

        .biz-enquiry-heading p {
          color: var(--muted);
          line-height: 1.7;
        }

        .biz-enquiry-form {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 20px;
        }

        .biz-form-field {
          display: flex;
          flex-direction: column;
          gap: 9px;
        }

        .biz-form-full {
          grid-column: 1 / -1;
        }

        .biz-form-field label {
          color: var(--gold);
          font-size: 12px;
          font-weight: 800;
          letter-spacing: 1px;
        }

        .biz-form-field input,
        .biz-form-field textarea {
          width: 100%;
          padding: 15px;
          border: 1px solid rgba(214,179,106,.22);
          background: #090b0f;
          color: white;
          border-radius: 6px;
          outline: none;
          font: inherit;
        }

        .biz-form-field input:focus,
        .biz-form-field textarea:focus {
          border-color: var(--gold);
          box-shadow: 0 0 0 2px rgba(214,179,106,.1);
        }

        .biz-form-field input::placeholder,
        .biz-form-field textarea::placeholder {
          color: #777;
        }

        .biz-form-field textarea {
          min-height: 140px;
          resize: vertical;
        }

        .biz-form-submit {
          grid-column: 1 / -1;
          width: 100%;
          border: 1px solid var(--gold);
          background: var(--gold);
          color: #111;
          padding: 17px;
          font-weight: 900;
          letter-spacing: 2px;
          cursor: pointer;
          transition: .3s;
        }

        .biz-form-submit:hover:not(:disabled) {
          background: transparent;
          color: var(--gold);
        }

        .biz-form-submit:disabled {
          opacity: .6;
          cursor: not-allowed;
        }

        .biz-form-message {
          grid-column: 1 / -1;
          text-align: center;
          padding: 14px;
          border: 1px solid var(--line);
          border-radius: 6px;
          line-height: 1.6;
          overflow-wrap: anywhere;
        }

        .biz-form-message.success {
          color: #8de0a5;
          border-color: rgba(100,210,130,.3);
        }

        .biz-form-message.error {
          color: #ff9999;
          border-color: rgba(255,100,100,.3);
        }

        .biz-socials {
          display: flex;
          justify-content: center;
          flex-wrap: wrap;
          gap: 15px;
          margin-top: 35px;
        }

        .biz-socials a {
          color: var(--gold);
          text-decoration: none;
          border: 1px solid var(--line);
          padding: 12px 18px;
          font-size: 12px;
          border-radius: 30px;
          overflow-wrap: anywhere;
        }

        .biz-footer {
          padding: 45px 8%;
          border-top: 1px solid var(--line);
          background: #06070a;
          text-align: center;
        }

        .biz-footer h3 {
          color: var(--gold);
          letter-spacing: 3px;
        }

        .biz-footer p {
          color: #777;
          font-size: 13px;
          line-height: 1.8;
        }

        .biz-hours {
          margin-top: 28px;
          color: #aaa;
          font-size: 13px;
          white-space: pre-line;
        }

        @keyframes biz-enter {
          from {
            opacity: 0;
            transform: translateY(25px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @media(max-width: 900px) {
          .biz-nav {
            padding: 16px 5%;
          }

          .biz-menu-toggle {
            display: block;
          }

          .biz-nav-links {
            display: none;
            position: absolute;
            top: 100%;
            left: 0;
            right: 0;
            padding: 25px;
            background: #0b0c10;
            border-bottom: 1px solid var(--line);
            flex-direction: column;
            align-items: stretch;
            gap: 22px;
          }

          .biz-nav-links.open {
            display: flex;
          }

          .biz-nav-links button {
            text-align: left;
            padding: 8px;
          }

          .biz-about-content {
            grid-template-columns: 1fr;
          }

          .biz-hero {
            min-height: 570px;
          }
        }

        @media(max-width: 600px) {
          .biz-hero {
            padding: 75px 7%;
            min-height: 540px;
          }

          .biz-hero h1 {
            letter-spacing: -1px;
          }

          .biz-hero p {
            font-size: 15px;
          }

          .biz-section {
            padding: 70px 6%;
          }

          .biz-card {
            padding: 24px;
          }

          .biz-brand {
            font-size: 15px;
            letter-spacing: 1px;
          }

          .biz-hero-actions {
            flex-direction: column;
            align-items: stretch;
          }

          .biz-btn {
            width: 100%;
          }

          .biz-enquiry-wrap {
            padding: 22px;
          }

          .biz-enquiry-form {
            grid-template-columns: 1fr;
          }

          .biz-form-full,
          .biz-form-submit,
          .biz-form-message {
            grid-column: 1;
          }
        }
      `}</style>

      {/* NAVIGATION */}
      <nav className="biz-nav">
        <a href="#home" className="biz-brand">
          {logoUrl ? (
            <img src={logoUrl} alt={`${name} logo`} className="biz-logo" />
          ) : (
            <span className="biz-brand-symbol">✦</span>
          )}
          {name}
        </a>

        <button
          className="biz-menu-toggle"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle navigation"
        >
          {menuOpen ? "✕" : "☰"}
        </button>

        <div className={`biz-nav-links ${menuOpen ? "open" : ""}`}>
          {sectionLinks.map(([label, target]) => (
            <button
              key={target}
              onClick={() => scrollTo(target.slice(1))}
            >
              {label}
            </button>
          ))}

          <button
            className="biz-nav-cta"
            onClick={() => scrollTo("contact")}
          >
            GET IN TOUCH ↗
          </button>
        </div>
      </nav>

      {/* HERO */}
      <header
        className="biz-hero"
        id="home"
        style={
          bannerUrl
            ? {
                backgroundImage: `
                  linear-gradient(90deg, rgba(5,6,8,.96), rgba(5,6,8,.65)),
                  url("${bannerUrl}")
                `
              }
            : {}
        }
      >
        <div className="biz-hero-content">
          <span className="biz-eyebrow">{businessType}</span>

          <h1>
            {heading}
            <br />
            <span>{tagline}</span>
          </h1>

          <p>{description}</p>

          <div className="biz-hero-actions">
            <button
              className="biz-btn"
              onClick={() => scrollTo("about")}
            >
              {buttonText} ↗
            </button>

            <button
              className="biz-btn biz-btn-outline"
              onClick={() => scrollTo("contact")}
            >
              CONTACT OUR TEAM
            </button>
          </div>
        </div>
      </header>

      {/* ABOUT */}
      {details.about && (
        <section className="biz-section biz-about" id="about">
          <div className="biz-about-content">
            <div className="biz-about-text">
              <h3>Our Identity</h3>
              <h2>Excellence is not a destination. It is our standard.</h2>
              <p>{details.about}</p>

              {details.whyChooseUs && (
                <>
                  <h3>Why Choose Us</h3>
                  <p>{details.whyChooseUs}</p>
                </>
              )}
            </div>

            <div className="biz-about-panel">
              <span>✦</span>
              <h3>{name}</h3>
              <p>{tagline}</p>
              <p>{details.location || businessType}</p>
            </div>
          </div>
        </section>
      )}

      {/* SERVICES */}
      {services.length > 0 && (
        <section className="biz-section biz-services" id="services">
          <SectionHeading
            eyebrow="What We Do"
            title="Our Premium Services"
            subtitle="Solutions and services offered by our organization."
          />
          {renderCards(services, "✧")}
        </section>
      )}

      {/* PRODUCTS */}
      {products.length > 0 && (
        <section className="biz-section biz-products">
          <SectionHeading
            eyebrow="Our Collection"
            title="Products & Offerings"
            subtitle="Explore the products and solutions provided by our company."
          />
          {renderCards(products, "◆")}
        </section>
      )}

      {/* INDUSTRIES */}
      {industries.length > 0 && (
        <section className="biz-section biz-industries" id="industries">
          <SectionHeading
            eyebrow="Our Expertise"
            title="Industries We Serve"
            subtitle="Supporting different sectors through business solutions."
          />
          {renderCards(industries, "◈")}
        </section>
      )}

      {/* PROCESS */}
      {process.length > 0 && (
        <section className="biz-section biz-process">
          <SectionHeading
            eyebrow="How We Work"
            title="Our Business Process"
            subtitle="A structured approach to delivering our services."
          />

          <div className="biz-grid">
            {process.map((item, index) => (
              <article className="biz-card" key={`${item}-${index}`}>
                <div className="biz-number">
                  {String(index + 1).padStart(2, "0")}
                </div>
                <h3>{item}</h3>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* ACHIEVEMENTS */}
      {achievements.length > 0 && (
        <section className="biz-section biz-achievements">
          <SectionHeading
            eyebrow="Our Journey"
            title="Achievements & Milestones"
            subtitle="Milestones provided by our organization."
          />

          <div className="biz-achievement-grid">
            {achievements.map((item, index) => (
              <div className="biz-achievement" key={`${item}-${index}`}>
                <span>✦</span>
                <h3>{item}</h3>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* CERTIFICATIONS */}
      {certifications.length > 0 && (
        <section className="biz-section biz-clients">
          <SectionHeading
            eyebrow="Recognition"
            title="Certifications & Awards"
            subtitle="Credentials and recognitions shared by our organization."
          />
          {renderCards(certifications, "🏅")}
        </section>
      )}

      {/* TEAM */}
      {team.length > 0 && (
        <section className="biz-section biz-team">
          <SectionHeading
            eyebrow="The People Behind Us"
            title="Leadership & Professionals"
            subtitle="Meet the team members listed by our organization."
          />
          {renderCards(team, "♙")}
        </section>
      )}

      {/* CLIENTS */}
      {clients.length > 0 && (
        <section className="biz-section biz-clients">
          <SectionHeading
            eyebrow="Our Network"
            title="Clients & Partners"
            subtitle="Organizations and partners shared by our company."
          />
          {renderCards(clients, "◇")}
        </section>
      )}

      {/* TESTIMONIALS */}
      {testimonials.length > 0 && (
        <section className="biz-section biz-testimonials">
          <SectionHeading
            eyebrow="Client Experiences"
            title="Testimonials & Reviews"
            subtitle="Feedback provided by customers and clients."
          />

          <div className="biz-grid">
            {testimonials.map((item, index) => (
              <article className="biz-card" key={`${item}-${index}`}>
                <div className="biz-card-icon">“</div>
                <h3>{item}</h3>
                <div className="biz-card-line" />
              </article>
            ))}
          </div>
        </section>
      )}

      {/* PRICING */}
      {pricing.length > 0 && (
        <section className="biz-section biz-pricing">
          <SectionHeading
            eyebrow="Our Packages"
            title="Pricing & Business Packages"
            subtitle="Packages and pricing information provided by our company."
          />
          {renderCards(pricing, "◇")}
        </section>
      )}

      {/* FAQ */}
      {faqs.length > 0 && (
        <section className="biz-section biz-faq">
          <SectionHeading
            eyebrow="Need Answers?"
            title="Frequently Asked Questions"
            subtitle="Information about our business and services."
          />

          {faqs.map((item, index) => (
            <div className="biz-faq-item" key={`${item}-${index}`}>
              <button
                className="biz-faq-question"
                onClick={() =>
                  setActiveFaq(activeFaq === index ? null : index)
                }
              >
                {item}
                <span>{activeFaq === index ? "−" : "+"}</span>
              </button>

              {activeFaq === index && (
                <div className="biz-faq-answer">
                  For more information about this question, please contact
                  our team using the contact details below.
                </div>
              )}
            </div>
          ))}
        </section>
      )}

      {/* CONTACT AND BUSINESS ENQUIRY */}
      <section className="biz-section biz-contact" id="contact">
        <SectionHeading
          eyebrow="Start A Conversation"
          title="Let's Build Something Exceptional"
          subtitle="Connect with our team for business enquiries and information."
        />

        <div className="biz-contact-grid">
          {details.location && (
            <div className="biz-contact-card">
              <span>⌖</span>
              <h3>Our Location</h3>
              <p>{details.location}</p>
            </div>
          )}

          {details.contact && (
            <div className="biz-contact-card">
              <span>☎</span>
              <h3>Call Our Team</h3>
              <a href={`tel:${details.contact.replace(/[^\d+]/g, "")}`}>
                {details.contact}
              </a>
            </div>
          )}

          {details.email && (
            <div className="biz-contact-card">
              <span>✉</span>
              <h3>Email Us</h3>
              <a href={`mailto:${details.email}`}>
                {details.email}
              </a>
            </div>
          )}
        </div>

        {/* BUSINESS ENQUIRY FORM */}
        <div className="biz-enquiry-wrap" id="business-enquiry">
          <div className="biz-enquiry-heading">
            <span className="biz-eyebrow">GET IN TOUCH</span>
            <h3>Business Enquiry Form</h3>
            <p>
              Tell us about your requirements. Our team will get in touch
              with you.
            </p>
          </div>

          <form
            className="biz-enquiry-form"
            onSubmit={handleEnquirySubmit}
          >
            <div className="biz-form-field">
              <label htmlFor="biz-customer-name">YOUR NAME *</label>
              <input
                id="biz-customer-name"
                type="text"
                name="customerName"
                placeholder="Enter your full name"
                value={enquiry.customerName}
                onChange={handleEnquiryChange}
                required
                maxLength={100}
              />
            </div>

            <div className="biz-form-field">
              <label htmlFor="biz-customer-email">EMAIL ADDRESS *</label>
              <input
                id="biz-customer-email"
                type="email"
                name="email"
                placeholder="Enter your email"
                value={enquiry.email}
                onChange={handleEnquiryChange}
                required
                maxLength={150}
              />
            </div>

            <div className="biz-form-field">
              <label htmlFor="biz-customer-phone">PHONE NUMBER *</label>
              <input
                id="biz-customer-phone"
                type="tel"
                name="phone"
                placeholder="Enter your phone number"
                value={enquiry.phone}
                onChange={handleEnquiryChange}
                required
                minLength={7}
                maxLength={15}
                pattern="[0-9]{7,15}"
                title="Enter a phone number containing 7 to 15 digits."
              />
            </div>

            <div className="biz-form-field">
              <label htmlFor="biz-enquiry-subject">SUBJECT</label>
              <input
                id="biz-enquiry-subject"
                type="text"
                name="subject"
                placeholder="What is your enquiry about?"
                value={enquiry.subject}
                onChange={handleEnquiryChange}
                maxLength={150}
              />
            </div>

            <div className="biz-form-field biz-form-full">
              <label htmlFor="biz-enquiry-message">YOUR MESSAGE *</label>
              <textarea
                id="biz-enquiry-message"
                name="message"
                placeholder="Describe your requirements..."
                value={enquiry.message}
                onChange={handleEnquiryChange}
                required
                maxLength={3000}
              />
            </div>

            <button
              type="submit"
              className="biz-form-submit"
              disabled={submitting}
            >
              {submitting
                ? "SUBMITTING..."
                : "SUBMIT BUSINESS ENQUIRY ↗"}
            </button>

            {enquiryStatus && (
              <div
                className={`biz-form-message ${
                  enquirySuccess ? "success" : "error"
                }`}
                role="status"
              >
                {enquiryStatus}
              </div>
            )}
          </form>
        </div>

        {socialLinks.length > 0 && (
          <div className="biz-socials">
            {socialLinks.map((item, index) => {
              const url = /^https?:\/\//i.test(item)
                ? item
                : `https://${item}`;

              return (
                <a
                  href={url}
                  target="_blank"
                  rel="noreferrer"
                  key={`${item}-${index}`}
                >
                  {item}
                </a>
              );
            })}
          </div>
        )}
      </section>

      {/* BUSINESS HOURS */}
      {details.businessHours && (
        <div
          className="biz-hours"
          style={{ textAlign: "center", padding: 25 }}
        >
          <strong style={{ color: "var(--gold)" }}>
            BUSINESS HOURS
          </strong>
          <p>{details.businessHours}</p>
        </div>
      )}

      {/* FOOTER */}
      <footer className="biz-footer">
        <h3>{name}</h3>
        <p>{tagline}</p>
        <p>{businessType}</p>
        <p>
          © {new Date().getFullYear()} {name}. All Rights Reserved.
        </p>
        <p>Designed with Excellence ✦</p>
      </footer>
    </div>
  );
}

export default BusinessPreview;
