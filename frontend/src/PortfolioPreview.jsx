
import React from "react";

const API = "http://127.0.0.1:5000";

function getValue(details, key, fallback = "") {
  const value = details?.[key];
  return value === undefined || value === null ? fallback : String(value);
}

function getItems(value) {
  if (!value) return [];

  if (Array.isArray(value)) return value;

  return String(value)
    .split(/\n|,/)
    .map((item) => item.trim())
    .filter(Boolean);
}

function getImageUrl(url) {
  if (!url) return "";
  if (url.startsWith("http://") || url.startsWith("https://")) return url;
  return `${API}${url.startsWith("/") ? "" : "/"}${url}`;
}

function PortfolioPreview({ website, details: receivedDetails }) {
  let details = receivedDetails || website?.details || {};

  if (typeof details === "string") {
    try {
      details = JSON.parse(details);
    } catch {
      details = {};
    }
  }

  const name = getValue(details, "organizationName", "Your Name");
  const profession = getValue(details, "profession", "Creative Professional");
  const tagline = getValue(
    details,
    "tagline",
    "Turning ideas into meaningful digital experiences."
  );
  const location = getValue(details, "location");
  const about = getValue(details, "about");
  const focus = getValue(details, "focus");
  const skills = getItems(details.skills);
  const projects = getItems(details.projects);
  const experience = getItems(details.experience);
  const education = getItems(details.education);
  const certifications = getItems(details.certifications);
  const achievements = getItems(details.achievements);
  const testimonials = getItems(details.testimonials);
  const clients = getItems(details.clients);

  const profileImage = getImageUrl(details.profileImage);
  const bannerImage = getImageUrl(details.bannerImage);
  const resumeUrl = getImageUrl(details.resumeUrl);

  const projectsCompleted = getValue(details, "projectsCompleted");
  const experienceYears = getValue(details, "experienceYears");

  const socialLinks = [
    ["LinkedIn", details.linkedin],
    ["GitHub", details.github],
    ["Instagram", details.instagram],
    ["Website", details.website],
  ].filter((item) => item[1]);

  const sectionStyle = {
    maxWidth: "1150px",
    margin: "auto",
    padding: "75px 7%",
  };

  const headingStyle = {
    color: "#f5c76b",
    fontSize: "13px",
    letterSpacing: "4px",
    textTransform: "uppercase",
    marginBottom: "12px",
  };

  const titleStyle = {
    color: "#ffffff",
    fontSize: "clamp(28px, 4vw, 42px)",
    margin: "0 0 25px",
    fontWeight: 800,
  };

  const cardStyle = {
    background: "#171717",
    border: "1px solid #333",
    borderRadius: "16px",
    padding: "25px",
    color: "#ddd",
  };

  const gridStyle = {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))",
    gap: "20px",
  };

  const renderItems = (items, emptyText) => {
    if (!items.length) {
      return <p style={{ color: "#888" }}>{emptyText}</p>;
    }

    return (
      <div style={gridStyle}>
        {items.map((item, index) => {
          const parts = String(item).split("|");

          return (
            <div key={index} style={cardStyle}>
              <h3 style={{ color: "#f5c76b", marginTop: 0 }}>
                {parts[0]}
              </h3>
              {parts[1] && (
                <p style={{ lineHeight: 1.8, color: "#bbb" }}>
                  {parts.slice(1).join("|")}
                </p>
              )}
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div
      style={{
        background: "#0b0b0b",
        color: "#fff",
        minHeight: "100vh",
        fontFamily: "Arial, sans-serif",
      }}
    >
      <style>{`
        * { box-sizing: border-box; }
        html { scroll-behavior: smooth; }
        .portfolio-nav {
          position: sticky;
          top: 0;
          z-index: 20;
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 20px;
          flex-wrap: wrap;
          padding: 18px 7%;
          background: rgba(10,10,10,.95);
          border-bottom: 1px solid #292929;
          backdrop-filter: blur(12px);
        }
        .portfolio-nav a {
          color: #ddd;
          text-decoration: none;
          font-size: 13px;
          margin-left: 18px;
        }
        .portfolio-nav a:hover { color: #f5c76b; }
        .portfolio-button {
          display: inline-block;
          background: #f5c76b;
          color: #111;
          padding: 13px 23px;
          border-radius: 7px;
          text-decoration: none;
          font-weight: bold;
          margin: 8px 8px 0 0;
        }
        .portfolio-outline {
          display: inline-block;
          border: 1px solid #f5c76b;
          color: #f5c76b;
          padding: 12px 22px;
          border-radius: 7px;
          text-decoration: none;
          margin: 8px 8px 0 0;
        }
        .portfolio-skill {
          display: inline-block;
          background: #1d1d1d;
          color: #f5c76b;
          border: 1px solid #414141;
          border-radius: 30px;
          padding: 11px 18px;
          margin: 6px;
          font-size: 14px;
        }
        .portfolio-section { scroll-margin-top: 80px; }
        .portfolio-card:hover {
          border-color: #b58b42 !important;
          transform: translateY(-4px);
          transition: .25s ease;
        }
        @media(max-width:650px) {
          .portfolio-nav { justify-content: center; }
          .portfolio-nav nav { text-align: center; }
          .portfolio-nav a { margin: 6px; display: inline-block; }
        }
      `}</style>

      {/* Navigation */}
      <header className="portfolio-nav">
        <div style={{ color: "#f5c76b", fontSize: 23, fontWeight: 900 }}>
          {name}
          <span style={{ color: "#fff" }}>.</span>
        </div>

        <nav>
          <a href="#home">Home</a>
          <a href="#about">About</a>
          <a href="#skills">Skills</a>
          <a href="#projects">Projects</a>
          <a href="#experience">Experience</a>
          <a href="#contact">Contact</a>
        </nav>
      </header>

      {/* Hero */}
      <section
        id="home"
        className="portfolio-section"
        style={{
          ...sectionStyle,
          minHeight: 540,
          display: "flex",
          alignItems: "center",
          gap: 55,
          flexWrap: "wrap",
          backgroundImage: bannerImage
            ? `linear-gradient(90deg, rgba(8,8,8,.96), rgba(8,8,8,.72)), url("${bannerImage}")`
            : "radial-gradient(circle at 80% 30%, #29200e 0%, #0b0b0b 48%)",
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div style={{ flex: "1 1 350px" }}>
          <p style={headingStyle}>WELCOME TO MY PORTFOLIO</p>
          <h1
            style={{
              fontSize: "clamp(42px, 7vw, 76px)",
              lineHeight: 1.08,
              margin: "15px 0",
              fontWeight: 900,
            }}
          >
            I'm <span style={{ color: "#f5c76b" }}>{name}</span>
          </h1>
          <h2 style={{ color: "#ddd", fontSize: 24 }}>{profession}</h2>
          <p style={{ color: "#aaa", fontSize: 18, lineHeight: 1.8 }}>
            {tagline}
          </p>

          {location && (
            <p style={{ color: "#999" }}>📍 {location}</p>
          )}

          <a className="portfolio-button" href="#projects">
            Explore My Work
          </a>

          <a className="portfolio-outline" href="#contact">
            Contact Me
          </a>

          {resumeUrl && (
            <p>
              <a
                className="portfolio-outline"
                href={resumeUrl}
                target="_blank"
                rel="noreferrer"
              >
                Download Resume ↗
              </a>
            </p>
          )}
        </div>

        <div
          style={{
            flex: "0 1 300px",
            display: "flex",
            justifyContent: "center",
          }}
        >
          {profileImage ? (
            <img
              src={profileImage}
              alt={name}
              style={{
                width: "min(300px, 75vw)",
                height: 350,
                objectFit: "cover",
                borderRadius: "25px",
                border: "2px solid #c69b50",
                boxShadow: "0 15px 50px #000",
              }}
            />
          ) : (
            <div
              style={{
                width: 260,
                height: 260,
                borderRadius: "50%",
                border: "2px solid #c69b50",
                display: "grid",
                placeItems: "center",
                color: "#f5c76b",
                fontSize: 90,
                fontWeight: 900,
                background: "#171717",
              }}
            >
              {name.charAt(0).toUpperCase()}
            </div>
          )}
        </div>
      </section>

      {/* Statistics */}
      {(projectsCompleted || experienceYears || clients.length > 0) && (
        <section
          style={{
            ...sectionStyle,
            paddingTop: 25,
            paddingBottom: 25,
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
            gap: 20,
            background: "#151515",
          }}
        >
          {[
            ["Projects Completed", projectsCompleted],
            ["Years of Experience", experienceYears],
            ["Clients & Organizations", clients.length ? clients.length : ""],
          ]
            .filter((item) => item[1])
            .map((item) => (
              <div key={item[0]} style={{ textAlign: "center", padding: 15 }}>
                <h2 style={{ color: "#f5c76b", fontSize: 32, margin: 0 }}>
                  {item[1]}
                </h2>
                <p style={{ color: "#aaa" }}>{item[0]}</p>
              </div>
            ))}
        </section>
      )}

      {/* About */}
      <section id="about" className="portfolio-section" style={sectionStyle}>
        <p style={headingStyle}>GET TO KNOW ME</p>
        <h2 style={titleStyle}>About Me</h2>
        <p style={{ color: "#bbb", fontSize: 17, lineHeight: 2 }}>
          {about || "Add your professional biography in the Portfolio Setup section."}
        </p>

        {focus && (
          <div style={{ ...cardStyle, marginTop: 25 }}>
            <h3 style={{ color: "#f5c76b" }}>Professional Focus</h3>
            <p style={{ lineHeight: 1.8 }}>{focus}</p>
          </div>
        )}
      </section>

      {/* Skills */}
      <section
        id="skills"
        className="portfolio-section"
        style={{ ...sectionStyle, background: "#111" }}
      >
        <p style={headingStyle}>WHAT I DO BEST</p>
        <h2 style={titleStyle}>Skills & Expertise</h2>
        {skills.length ? (
          <div>
            {skills.map((skill, index) => (
              <span className="portfolio-skill" key={index}>
                {skill}
              </span>
            ))}
          </div>
        ) : (
          <p style={{ color: "#888" }}>Add your skills in Portfolio Setup.</p>
        )}
      </section>

      {/* Projects */}
      <section id="projects" className="portfolio-section" style={sectionStyle}>
        <p style={headingStyle}>MY RECENT WORK</p>
        <h2 style={titleStyle}>Featured Projects</h2>
        {renderItems(projects, "Your featured projects will appear here.")}
      </section>

      {/* Experience */}
      <section
        id="experience"
        className="portfolio-section"
        style={{ ...sectionStyle, background: "#111" }}
      >
        <p style={headingStyle}>MY JOURNEY</p>
        <h2 style={titleStyle}>Work Experience</h2>
        {renderItems(experience, "Add your work experience to display it here.")}
      </section>

      {/* Education */}
      <section className="portfolio-section" style={sectionStyle}>
        <p style={headingStyle}>MY QUALIFICATIONS</p>
        <h2 style={titleStyle}>Education</h2>
        {renderItems(education, "Add your educational qualifications.")}
      </section>

      {/* Certifications */}
      {certifications.length > 0 && (
        <section
          className="portfolio-section"
          style={{ ...sectionStyle, background: "#111" }}
        >
          <p style={headingStyle}>CONTINUOUS LEARNING</p>
          <h2 style={titleStyle}>Certifications</h2>
          {renderItems(certifications, "")}
        </section>
      )}

      {/* Achievements */}
      {achievements.length > 0 && (
        <section className="portfolio-section" style={sectionStyle}>
          <p style={headingStyle}>MILESTONES</p>
          <h2 style={titleStyle}>Achievements & Awards</h2>
          {renderItems(achievements, "")}
        </section>
      )}

      {/* Clients */}
      {clients.length > 0 && (
        <section
          className="portfolio-section"
          style={{ ...sectionStyle, background: "#111" }}
        >
          <p style={headingStyle}>TRUST & COLLABORATION</p>
          <h2 style={titleStyle}>Clients & Organizations</h2>
          <div style={gridStyle}>
            {clients.map((client, index) => (
              <div
                key={index}
                style={{ ...cardStyle, textAlign: "center" }}
              >
                <h3 style={{ color: "#f5c76b" }}>{client}</h3>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Testimonials */}
      {testimonials.length > 0 && (
        <section className="portfolio-section" style={sectionStyle}>
          <p style={headingStyle}>WHAT PEOPLE SAY</p>
          <h2 style={titleStyle}>Testimonials</h2>
          {renderItems(testimonials, "")}
        </section>
      )}

      {/* Contact */}
      <section
        id="contact"
        className="portfolio-section"
        style={{ ...sectionStyle, background: "#15120c" }}
      >
        <p style={headingStyle}>LET'S CONNECT</p>
        <h2 style={titleStyle}>Have a Project in Mind?</h2>
        <p style={{ color: "#bbb", lineHeight: 1.8 }}>
          Interested in working together? Reach out using the contact details below.
        </p>

        {details.email && (
          <p style={{ color: "#ddd" }}>
            Email: <a href={`mailto:${details.email}`} style={{ color: "#f5c76b" }}>{details.email}</a>
          </p>
        )}

        {details.contact && (
          <p style={{ color: "#ddd" }}>
            Phone: <a href={`tel:${details.contact}`} style={{ color: "#f5c76b" }}>{details.contact}</a>
          </p>
        )}

        {socialLinks.length > 0 && (
          <div style={{ marginTop: 25 }}>
            {socialLinks.map(([label, url]) => (
              <a
                key={label}
                className="portfolio-outline"
                href={url}
                target="_blank"
                rel="noreferrer"
              >
                {label} ↗
              </a>
            ))}
          </div>
        )}
      </section>

      {/* Footer */}
      <footer
        style={{
          background: "#080808",
          borderTop: "1px solid #292929",
          padding: 28,
          textAlign: "center",
          color: "#888",
        }}
      >
        <p>
          © {new Date().getFullYear()} {name}. All Rights Reserved.
        </p>
        <p style={{ color: "#c69b50" }}>Designed with creativity and passion.</p>
      </footer>
    </div>
  );
}

export default PortfolioPreview;
