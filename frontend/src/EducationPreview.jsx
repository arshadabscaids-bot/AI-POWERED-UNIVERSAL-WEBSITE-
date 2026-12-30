
import React, { useMemo, useState } from "react";

const API = "http://127.0.0.1:5000";

const splitItems = (value) =>
  String(value || "")
    .split(/[\n,;]+/)
    .map((item) => item.trim())
    .filter(Boolean);

function EducationPreview({
  website,
  websiteId,
  details = {},
  design = {}
}) {
  const [courseSearch, setCourseSearch] = useState("");
  const [departmentSearch, setDepartmentSearch] = useState("");

  const [formData, setFormData] = useState({
    studentName: "",
    email: "",
    phone: "",
    course: "",
    message: ""
  });

  const [submitting, setSubmitting] = useState(false);
  const [formMessage, setFormMessage] = useState("");
  const [formError, setFormError] = useState(false);

  const collegeName =
    details.organizationName || "Your Institution";

  const courses = useMemo(
    () => splitItems(details.courses),
    [details.courses]
  );

  const departments = useMemo(
    () => splitItems(details.departments),
    [details.departments]
  );

  const filteredCourses = courses.filter((course) =>
    course.toLowerCase().includes(courseSearch.toLowerCase())
  );

  const filteredDepartments = departments.filter((department) =>
    department.toLowerCase().includes(departmentSearch.toLowerCase())
  );

  const location = details.location || "";
  const admission = details.admission || "";
  const contact = details.contact || "";
  const email = details.email || "";

  // Editor customization settings
  const primaryColor = design.primaryColor || "#102c46";
  const backgroundColor = design.backgroundColor || "#f6f8fb";
  const fontFamily =
    design.fontFamily || 'Inter, "Segoe UI", Arial, sans-serif';

  const heading = design.heading || collegeName;

  const description =
    design.description ||
    `Discover opportunities, develop your knowledge, and build your future with us. ${
      location ? `Located at ${location}.` : ""
    }`;

  const buttonText = design.buttonText || "EXPLORE ADMISSIONS";

  const headingSize = Math.min(
    90,
    Math.max(24, Number(design.headingSize) || 64)
  );

  const cardRadius = Math.min(
    40,
    Math.max(0, Number(design.cardRadius ?? 12))
  );

  const heroAlignment = ["left", "center", "right"].includes(
    design.heroAlignment
  )
    ? design.heroAlignment
    : "left";

  const bannerUrl = design.bannerUrl || website?.banner || "";
  const logoUrl = design.logoUrl || "";

  const handleInputChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value
    }));

    setFormMessage("");
  };

  const handleAdmissionSubmit = async (event) => {
    event.preventDefault();

    setFormMessage("");
    setFormError(false);

    if (!websiteId) {
      setFormMessage(
        "Website ID is missing. Please reopen your website."
      );
      setFormError(true);
      return;
    }

    if (!formData.course) {
      setFormMessage("Please select a course.");
      setFormError(true);
      return;
    }

    try {
      setSubmitting(true);

      const response = await fetch(
        `${API}/api/admissions/${websiteId}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify(formData)
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.error || "Unable to submit admission enquiry."
        );
      }

      setFormError(false);
      setFormMessage(
        "Your admission enquiry has been submitted successfully!"
      );

      setFormData({
        studentName: "",
        email: "",
        phone: "",
        course: "",
        message: ""
      });
    } catch (error) {
      setFormError(true);
      setFormMessage(
        error.message || "Something went wrong. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const themeStyle = {
    "--edu-primary": primaryColor,
    "--edu-accent": "#d6a653",
    "--edu-background": backgroundColor,
    "--edu-radius": `${cardRadius}px`,
    fontFamily
  };

  const heroStyle = {
    backgroundImage: bannerUrl
      ? `linear-gradient(100deg, ${primaryColor}ed, ${primaryColor}99), url("${bannerUrl}")`
      : `linear-gradient(100deg, ${primaryColor}f2, ${primaryColor}df 55%, ${primaryColor}90)`,
    backgroundSize: "cover",
    backgroundPosition: "center",
    justifyContent:
      heroAlignment === "center"
        ? "center"
        : heroAlignment === "right"
        ? "flex-end"
        : "flex-start",
    textAlign: heroAlignment
  };

  const heroContentStyle = {
    textAlign: heroAlignment,
    margin:
      heroAlignment === "center"
        ? "0 auto"
        : heroAlignment === "right"
        ? "0 0 0 auto"
        : "0"
  };

  return (
    <div className="edu-site" style={themeStyle}>
      <style>{`
        .edu-site {
          color: #26384a;
          background: var(--edu-background);
          min-height: 100vh;
        }

        .edu-site * { box-sizing: border-box; }

        .edu-nav {
          min-height: 78px;
          padding: 15px 7%;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 20px;
          background: white;
          box-shadow: 0 3px 18px #102c4610;
          flex-wrap: wrap;
        }

        .edu-brand {
          color: var(--edu-primary);
          font-size: 20px;
          font-weight: 850;
          text-decoration: none;
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .edu-logo {
          width: 45px;
          height: 45px;
          object-fit: contain;
          border-radius: 8px;
        }

        .edu-brand span { color: var(--edu-accent); }

        .edu-links {
          display: flex;
          gap: 25px;
          flex-wrap: wrap;
        }

        .edu-links a {
          color: #40546a;
          text-decoration: none;
          font-size: 13px;
          font-weight: 700;
        }

        .edu-links a:hover { color: var(--edu-primary); }

        .edu-hero {
          min-height: 490px;
          padding: 90px 8%;
          display: flex;
          align-items: center;
          color: white;
          position: relative;
          overflow: hidden;
        }

        .edu-hero::after {
          content: "🎓";
          position: absolute;
          right: 9%;
          bottom: 35px;
          font-size: clamp(100px, 18vw, 230px);
          opacity: .13;
          pointer-events: none;
        }

        .edu-hero-content {
          max-width: 760px;
          width: 100%;
          position: relative;
          z-index: 1;
        }

        .edu-eyebrow {
          color: #f1c77f;
          font-size: 12px;
          font-weight: 800;
          letter-spacing: 3px;
          text-transform: uppercase;
        }

        .edu-hero h1 {
          font-size: clamp(30px, 5vw, var(--edu-heading-size, 64px));
          line-height: 1.12;
          margin: 20px 0;
          color: white;
          overflow-wrap: anywhere;
        }

        .edu-hero p {
          color: #e0e9f1;
          font-size: 17px;
          line-height: 1.8;
          max-width: 620px;
          white-space: pre-line;
        }

        .edu-hero-content[data-align="center"] p {
          margin-left: auto;
          margin-right: auto;
        }

        .edu-hero-content[data-align="right"] p {
          margin-left: auto;
        }

        .edu-hero-button {
          display: inline-block;
          margin-top: 24px;
          padding: 15px 25px;
          background: var(--edu-accent);
          color: #172b40;
          text-decoration: none;
          border-radius: var(--edu-radius);
          font-weight: 800;
          font-size: 13px;
          transition: .2s;
        }

        .edu-hero-button:hover {
          background: #e8bd72;
          transform: translateY(-2px);
        }

        .edu-section {
          padding: 75px 8%;
          scroll-margin-top: 25px;
          background: var(--edu-background);
        }

        .edu-section-heading {
          text-align: center;
          max-width: 700px;
          margin: 0 auto 38px;
        }

        .edu-section-heading span {
          color: #b47c27;
          font-size: 11px;
          letter-spacing: 2px;
          font-weight: 850;
          text-transform: uppercase;
        }

        .edu-section-heading h2 {
          color: var(--edu-primary);
          font-size: clamp(27px, 3vw, 39px);
          margin: 12px 0;
        }

        .edu-section-heading p {
          color: #718093;
          line-height: 1.8;
          font-size: 14px;
        }

        .edu-search-wrap {
          max-width: 520px;
          margin: 0 auto 30px;
        }

        .edu-search {
          width: 100%;
          padding: 15px 18px;
          border: 1px solid #dce3ea;
          border-radius: var(--edu-radius);
          background: white;
          color: #26384a;
          font-size: 14px;
          outline: none;
          transition: .2s;
          font-family: inherit;
        }

        .edu-search:focus {
          border-color: var(--edu-primary);
          box-shadow: 0 0 0 3px #102c4620;
        }

        .edu-results-count {
          text-align: center;
          color: #8793a0;
          font-size: 12px;
          margin: -15px 0 25px;
        }

        .edu-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
          gap: 20px;
        }

        .edu-card {
          background: white;
          border: 1px solid #e6ebf0;
          border-radius: var(--edu-radius);
          padding: 27px;
          box-shadow: 0 8px 25px #102c4608;
          transition: .25s;
        }

        .edu-card:hover {
          transform: translateY(-5px);
          box-shadow: 0 15px 30px #102c4615;
          border-color: var(--edu-primary);
        }

        .edu-card-icon {
          width: 48px;
          height: 48px;
          display: grid;
          place-items: center;
          background: #f7edda;
          border-radius: var(--edu-radius);
          font-size: 23px;
          margin-bottom: 17px;
        }

        .edu-card h3 {
          color: var(--edu-primary);
          font-size: 17px;
          margin: 0 0 10px;
          overflow-wrap: anywhere;
        }

        .edu-card p {
          color: #7b8795;
          font-size: 13px;
          line-height: 1.7;
          margin: 0;
        }

        .edu-empty {
          text-align: center;
          padding: 30px 15px;
          color: #718093;
          background: white;
          border: 1px dashed #dce3ea;
          border-radius: var(--edu-radius);
        }

        .edu-admission {
          background: var(--edu-primary);
          color: white;
          padding: 65px 8%;
          text-align: center;
        }

        .edu-admission h2 {
          font-size: clamp(28px, 4vw, 42px);
          margin: 0 0 18px;
          color: white;
        }

        .edu-admission > p {
          max-width: 780px;
          margin: 0 auto;
          color: #d9e3ec;
          line-height: 1.9;
          white-space: pre-line;
        }

        .edu-form-container {
          max-width: 680px;
          margin: 40px auto 0;
          padding: 32px;
          background: white;
          color: #26384a;
          border-radius: var(--edu-radius);
          text-align: left;
          box-shadow: 0 15px 40px #00000020;
        }

        .edu-form-container h3 {
          color: var(--edu-primary);
          text-align: center;
          font-size: 24px;
          margin: 0 0 8px;
        }

        .edu-form-subtitle {
          text-align: center;
          color: #8190a0;
          font-size: 13px;
          margin: 0 0 25px;
        }

        .edu-form-group { margin-bottom: 18px; }

        .edu-form-group label {
          display: block;
          color: #30475d;
          font-size: 13px;
          font-weight: 750;
          margin-bottom: 8px;
        }

        .edu-form-control {
          width: 100%;
          min-height: 47px;
          padding: 12px 14px;
          border: 1px solid #dce3ea;
          border-radius: var(--edu-radius);
          outline: none;
          background: #fbfcfe;
          color: #26384a;
          font-family: inherit;
          font-size: 14px;
        }

        .edu-form-control:focus {
          border-color: var(--edu-primary);
          box-shadow: 0 0 0 3px #102c4620;
        }

        .edu-form-control::placeholder { color: #a0aab5; }

        .edu-form-control:disabled { opacity: .65; }

        .edu-form-submit {
          width: 100%;
          padding: 15px;
          border: none;
          border-radius: var(--edu-radius);
          background: var(--edu-accent);
          color: #172b40;
          font-size: 14px;
          font-weight: 850;
          cursor: pointer;
          transition: .2s;
        }

        .edu-form-submit:hover {
          background: #e8bd72;
          transform: translateY(-1px);
        }

        .edu-form-submit:disabled {
          opacity: .6;
          cursor: not-allowed;
          transform: none;
        }

        .edu-form-message {
          margin-top: 18px;
          padding: 13px;
          border-radius: var(--edu-radius);
          font-size: 13px;
          line-height: 1.6;
          text-align: center;
        }

        .edu-form-success {
          background: #e7f7ed;
          color: #16713c;
        }

        .edu-form-error {
          background: #fff0ef;
          color: #b52b24;
        }

        .edu-contact-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
          gap: 18px;
        }

        .edu-contact-card {
          padding: 23px;
          background: white;
          border-radius: var(--edu-radius);
          border: 1px solid #e6ebf0;
          overflow-wrap: anywhere;
        }

        .edu-contact-card strong {
          display: block;
          color: var(--edu-primary);
          margin-bottom: 10px;
        }

        .edu-contact-card p {
          color: #718093;
          line-height: 1.7;
          font-size: 14px;
          margin: 0;
        }

        .edu-contact-card a {
          color: var(--edu-primary);
          text-decoration: none;
        }

        .edu-footer {
          background: #091b2d;
          color: #d6e0e9;
          text-align: center;
          padding: 28px 15px;
          font-size: 12px;
          line-height: 1.8;
        }

        @media(max-width: 600px) {
          .edu-nav { padding: 18px 5%; }
          .edu-links { gap: 14px; }
          .edu-hero { min-height: 420px; padding: 65px 7%; }
          .edu-section { padding: 55px 6%; }
          .edu-hero p { font-size: 15px; }
          .edu-form-container { padding: 23px 17px; }
        }
      `}</style>

      <nav className="edu-nav">
        <a className="edu-brand" href="#home">
          {logoUrl && (
            <img
              src={logoUrl}
              alt={`${collegeName} logo`}
              className="edu-logo"
            />
          )}
          {collegeName}<span> ✦</span>
        </a>

        <div className="edu-links">
          <a href="#home">HOME</a>
          <a href="#courses">COURSES</a>
          <a href="#departments">DEPARTMENTS</a>
          <a href="#admission">ADMISSIONS</a>
          <a href="#contact">CONTACT</a>
        </div>
      </nav>

      <header
        className="edu-hero"
        id="home"
        style={heroStyle}
      >
        <div
          className="edu-hero-content"
          data-align={heroAlignment}
          style={heroContentStyle}
        >
          <span className="edu-eyebrow">
            Welcome to our institution
          </span>

          <h1 style={{ fontSize: `clamp(30px, 5vw, ${headingSize}px)` }}>
            {heading}
          </h1>

          <p>{description}</p>

          <a className="edu-hero-button" href="#admission">
            {buttonText} →
          </a>
        </div>
      </header>

      <section className="edu-section" id="courses">
        <div className="edu-section-heading">
          <span>Academic Excellence</span>
          <h2>Explore Our Courses</h2>
          <p>
            Search and discover the programmes offered by our institution.
          </p>
        </div>

        <div className="edu-search-wrap">
          <input
            className="edu-search"
            type="search"
            placeholder="🔍 Search courses... (Example: B.Sc, BCA)"
            value={courseSearch}
            onChange={(event) => setCourseSearch(event.target.value)}
          />
        </div>

        <div className="edu-results-count">
          Showing {filteredCourses.length} of {courses.length} courses
        </div>

        {filteredCourses.length > 0 ? (
          <div className="edu-grid">
            {filteredCourses.map((course, index) => (
              <article className="edu-card" key={`${course}-${index}`}>
                <div className="edu-card-icon">📘</div>
                <h3>{course}</h3>
                <p>Academic programme offered by {collegeName}.</p>
              </article>
            ))}
          </div>
        ) : (
          <div className="edu-empty">
            {courses.length === 0
              ? "Course information will be updated soon."
              : "No matching courses found. Try another search."}
          </div>
        )}
      </section>

      <section
        className="edu-section"
        id="departments"
        style={{ background: "#edf2f7" }}
      >
        <div className="edu-section-heading">
          <span>Learning Communities</span>
          <h2>Our Departments</h2>
          <p>
            Search and explore our academic departments.
          </p>
        </div>

        <div className="edu-search-wrap">
          <input
            className="edu-search"
            type="search"
            placeholder="🔍 Search departments..."
            value={departmentSearch}
            onChange={(event) =>
              setDepartmentSearch(event.target.value)
            }
          />
        </div>

        <div className="edu-results-count">
          Showing {filteredDepartments.length} of {departments.length} departments
        </div>

        {filteredDepartments.length > 0 ? (
          <div className="edu-grid">
            {filteredDepartments.map((department, index) => (
              <article className="edu-card" key={`${department}-${index}`}>
                <div className="edu-card-icon">🏛️</div>
                <h3>{department}</h3>
                <p>Explore learning opportunities in this department.</p>
              </article>
            ))}
          </div>
        ) : (
          <div className="edu-empty">
            {departments.length === 0
              ? "Department information will be updated soon."
              : "No matching departments found. Try another search."}
          </div>
        )}
      </section>

      <section className="edu-admission" id="admission">
        <h2>Admissions</h2>

        <p>
          {admission || "Admission information will be announced soon."}
        </p>

        <div className="edu-form-container">
          <h3>Admission Enquiry</h3>

          <p className="edu-form-subtitle">
            Fill in your details. Our institution can follow up on your enquiry.
          </p>

          <form onSubmit={handleAdmissionSubmit}>
            <div className="edu-form-group">
              <label htmlFor="edu-student-name">Student Name *</label>
              <input
                id="edu-student-name"
                className="edu-form-control"
                type="text"
                name="studentName"
                placeholder="Enter your full name"
                value={formData.studentName}
                onChange={handleInputChange}
                required
                maxLength={100}
                disabled={submitting}
              />
            </div>

            <div className="edu-form-group">
              <label htmlFor="edu-student-email">Email Address *</label>
              <input
                id="edu-student-email"
                className="edu-form-control"
                type="email"
                name="email"
                placeholder="Enter your email address"
                value={formData.email}
                onChange={handleInputChange}
                required
                maxLength={150}
                disabled={submitting}
              />
            </div>

            <div className="edu-form-group">
              <label htmlFor="edu-student-phone">Mobile Number *</label>
              <input
                id="edu-student-phone"
                className="edu-form-control"
                type="tel"
                name="phone"
                placeholder="Enter your mobile number"
                value={formData.phone}
                onChange={handleInputChange}
                required
                minLength={7}
                maxLength={15}
                pattern="[0-9+() -]{7,15}"
                disabled={submitting}
              />
            </div>

            <div className="edu-form-group">
              <label htmlFor="edu-student-course">Select Course *</label>
              <select
                id="edu-student-course"
                className="edu-form-control"
                name="course"
                value={formData.course}
                onChange={handleInputChange}
                required
                disabled={submitting}
              >
                <option value="">Choose your interested course</option>

                {courses.map((course, index) => (
                  <option key={`${course}-${index}`} value={course}>
                    {course}
                  </option>
                ))}
              </select>
            </div>

            <div className="edu-form-group">
              <label htmlFor="edu-student-message">
                Additional Message
              </label>
              <textarea
                id="edu-student-message"
                className="edu-form-control"
                name="message"
                placeholder="Any questions about admission? (Optional)"
                value={formData.message}
                onChange={handleInputChange}
                rows={4}
                maxLength={1000}
                disabled={submitting}
                style={{ resize: "vertical" }}
              />
            </div>

            <button
              type="submit"
              className="edu-form-submit"
              disabled={submitting || courses.length === 0}
            >
              {submitting ? "SUBMITTING..." : "SUBMIT ADMISSION ENQUIRY →"}
            </button>

            {formMessage && (
              <div
                className={`edu-form-message ${
                  formError ? "edu-form-error" : "edu-form-success"
                }`}
                role="status"
              >
                {formMessage}
              </div>
            )}
          </form>
        </div>
      </section>

      <section className="edu-section" id="contact">
        <div className="edu-section-heading">
          <span>Get in Touch</span>
          <h2>Contact Our Institution</h2>
          <p>Connect with us for course and admission enquiries.</p>
        </div>

        <div className="edu-contact-grid">
          <div className="edu-contact-card">
            <strong>📍 Location</strong>
            <p>{location || "Location details not provided."}</p>
          </div>

          <div className="edu-contact-card">
            <strong>📞 Contact Number</strong>
            <p>
              {contact ? (
                <a href={`tel:${contact.replace(/[^\d+]/g, "")}`}>
                  {contact}
                </a>
              ) : "Contact details not provided."}
            </p>
          </div>

          <div className="edu-contact-card">
            <strong>✉️ Email Address</strong>
            <p>
              {email ? (
                <a href={`mailto:${email}`}>{email}</a>
              ) : "Email details not provided."}
            </p>
          </div>
        </div>
      </section>

      <footer className="edu-footer">
        <strong>{collegeName}</strong>
        <br />
        {location}
        <br />
        © {new Date().getFullYear()} {collegeName}. All rights reserved.
      </footer>
    </div>
  );
}

export default EducationPreview;
