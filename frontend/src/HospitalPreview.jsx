
import React, { useState } from "react";

const splitItems = (value) =>
  String(value || "")
    .split(/[\n,;]+/)
    .map((item) => item.trim())
    .filter(Boolean);

function HospitalPreview({ website, websiteId, details = {}, design = {} }) {
  const name = details.organizationName || "Your Hospital";
  const hospitalType =
    details.hospitalType || "Advanced Multi-Speciality Hospital";

  const location = details.location || "Hospital location";

  const about =
    details.about ||
    `Welcome to ${name}. We are committed to providing quality healthcare and patient-focused medical services.`;

  const departments = splitItems(details.departments);
  const treatments = splitItems(details.treatments);
  const facilities = splitItems(details.facilities);
  const doctors = splitItems(details.doctors);

  const primaryColor = design.primaryColor || "#087f8c";
  const backgroundColor = design.backgroundColor || "#f4f9fa";

  const heading = design.heading || name;
  const description = design.description || about;
  const buttonText = design.buttonText || "CONTACT FOR APPOINTMENT";

  const headingSize = Math.min(
    90,
    Math.max(24, Number(design.headingSize) || 58)
  );

  const cardRadius = Math.min(
    40,
    Math.max(0, Number(design.cardRadius ?? 16))
  );

  const heroAlignment = design.heroAlignment || "left";
  const bannerUrl = design.bannerUrl || website?.banner || "";
  const logoUrl = design.logoUrl || "";

  const emergency = details.emergency || details.contact || "";
  const contact = details.contact || "";
  const email = details.email || "";
  const timings =
    details.timings || "Contact hospital for visiting hours.";

  // ---------------- APPOINTMENT FORM STATE ----------------

  const [appointment, setAppointment] = useState({
    patientName: "",
    email: "",
    phone: "",
    department: "",
    doctor: "",
    date: "",
    time: "",
    message: ""
  });

  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingMessage, setBookingMessage] = useState("");
  const [bookingError, setBookingError] = useState("");

  const handleAppointmentChange = (e) => {
    const { name, value } = e.target;

    setAppointment((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  const handleAppointmentSubmit = async (e) => {
    e.preventDefault();

    setBookingLoading(true);
    setBookingMessage("");
    setBookingError("");

    try {
      const response = await fetch(
        `http://127.0.0.1:5000/api/hospital-appointments/${websiteId}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify(appointment)
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.error || "Appointment request failed."
        );
      }

      setBookingMessage(
        "Your appointment request has been submitted successfully!"
      );

      setAppointment({
        patientName: "",
        email: "",
        phone: "",
        department: "",
        doctor: "",
        date: "",
        time: "",
        message: ""
      });
    } catch (error) {
      setBookingError(
        error.message || "Something went wrong."
      );
    } finally {
      setBookingLoading(false);
    }
  };

  const today = new Date().toLocaleDateString("en-CA");

  const displayItems = (items, emptyMessage) =>
    items.length ? items : [emptyMessage];

  return (
    <div
      className="hospital-preview"
      style={{
        "--hospital-primary": primaryColor,
        "--hospital-background": backgroundColor,
        background: backgroundColor,
        fontFamily:
          design.fontFamily ||
          "Inter, Segoe UI, Arial, sans-serif"
      }}
    >
      <style>{`
        .hospital-preview {
          min-height: 100vh;
          color: #19333c;
          overflow: hidden;
        }

        .hospital-preview * {
          box-sizing: border-box;
        }

        .hp-nav {
          min-height: 82px;
          padding: 16px 7%;
          background: white;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 20px;
          flex-wrap: wrap;
          box-shadow: 0 3px 18px rgba(0,0,0,.04);
          position: relative;
          z-index: 2;
        }

        .hp-brand {
          display: flex;
          align-items: center;
          gap: 12px;
          color: #173b43;
          font-size: 20px;
          font-weight: 850;
          text-decoration: none;
        }

        .hp-logo {
          width: 45px;
          height: 45px;
          object-fit: contain;
          border-radius: 12px;
        }

        .hp-logo-fallback {
          width: 45px;
          height: 45px;
          display: grid;
          place-items: center;
          border-radius: 12px;
          background: var(--hospital-primary);
          color: white;
          font-size: 25px;
          font-weight: 900;
        }

        .hp-links {
          display: flex;
          gap: 25px;
          flex-wrap: wrap;
          align-items: center;
        }

        .hp-links a {
          text-decoration: none;
          color: #526b72;
          font-size: 13px;
          font-weight: 750;
        }

        .hp-links a:hover {
          color: var(--hospital-primary);
        }

        .hp-nav-button {
          background: var(--hospital-primary);
          color: white !important;
          padding: 12px 19px;
          border-radius: 8px;
        }

        .hp-hero {
          min-height: 570px;
          padding: 95px 8%;
          display: flex;
          align-items: center;
          justify-content: ${
            heroAlignment === "center"
              ? "center"
              : heroAlignment === "right"
              ? "flex-end"
              : "flex-start"
          };
          text-align: ${heroAlignment};
          color: white;
          background:
            linear-gradient(100deg, rgba(5,38,49,.91), rgba(5,38,49,.60)),
            ${
              bannerUrl
                ? `url("${bannerUrl}")`
                : "linear-gradient(135deg, #075d69, #12a3a0)"
            };
          background-size: cover;
          background-position: center;
        }

        .hp-hero-content {
          max-width: 760px;
        }

        .hp-eyebrow {
          display: inline-block;
          color: #a8f0e8;
          font-size: 12px;
          font-weight: 850;
          letter-spacing: 3px;
          text-transform: uppercase;
        }

        .hp-hero h1 {
          color: white;
          font-size: clamp(35px, 5vw, ${headingSize}px);
          line-height: 1.12;
          margin: 22px 0;
        }

        .hp-hero p {
          color: #e3f0f1;
          font-size: 17px;
          line-height: 1.9;
          max-width: 690px;
        }

        .hp-primary-button {
          display: inline-block;
          margin-top: 18px;
          padding: 16px 24px;
          border-radius: 9px;
          background: white;
          color: var(--hospital-primary);
          text-decoration: none;
          font-size: 12px;
          font-weight: 900;
          letter-spacing: .5px;
        }

        .hp-primary-button:hover {
          transform: translateY(-2px);
        }

        .hp-stats {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          background: white;
          max-width: 1050px;
          margin: -42px auto 0;
          position: relative;
          z-index: 1;
          border-radius: 15px;
          padding: 25px;
          box-shadow: 0 15px 45px rgba(0,0,0,.08);
        }

        .hp-stat {
          text-align: center;
          padding: 12px;
          border-right: 1px solid #e7eeee;
        }

        .hp-stat:last-child {
          border-right: none;
        }

        .hp-stat strong {
          display: block;
          color: var(--hospital-primary);
          font-size: 18px;
          margin-bottom: 7px;
        }

        .hp-stat span {
          color: #75878c;
          font-size: 12px;
        }

        .hp-section {
          padding: 75px 8%;
          scroll-margin-top: 25px;
        }

        .hp-heading {
          text-align: center;
          max-width: 720px;
          margin: 0 auto 40px;
        }

        .hp-heading span {
          color: var(--hospital-primary);
          font-size: 12px;
          font-weight: 900;
          letter-spacing: 2px;
          text-transform: uppercase;
        }

        .hp-heading h2 {
          color: #173b43;
          font-size: clamp(27px, 4vw, 38px);
          margin: 13px 0;
        }

        .hp-heading p {
          color: #74878d;
          line-height: 1.8;
        }

        .hp-about-grid {
          display: grid;
          grid-template-columns: 1.1fr .9fr;
          gap: 35px;
          align-items: center;
        }

        .hp-about-copy h3 {
          color: #173b43;
          font-size: 27px;
          margin-top: 0;
        }

        .hp-about-copy p {
          color: #6d8187;
          line-height: 1.9;
          white-space: pre-line;
        }

        .hp-highlight {
          padding: 28px;
          border-radius: 16px;
          background: #e4f4f3;
          border-left: 5px solid var(--hospital-primary);
        }

        .hp-highlight h3 {
          color: #17464b;
          margin-top: 0;
        }

        .hp-highlight p {
          color: #557278;
          line-height: 1.8;
          overflow-wrap: anywhere;
        }

        .hp-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
          gap: 20px;
        }

        .hp-card {
          background: white;
          border: 1px solid #e5eeee;
          border-radius: ${cardRadius}px;
          padding: 25px;
          box-shadow: 0 8px 25px rgba(10,60,70,.04);
          transition: .2s ease;
        }

        .hp-card:hover {
          transform: translateY(-5px);
          box-shadow: 0 14px 32px rgba(10,60,70,.10);
        }

        .hp-card-icon {
          width: 49px;
          height: 49px;
          display: grid;
          place-items: center;
          background: #e7f5f4;
          color: var(--hospital-primary);
          border-radius: 13px;
          font-size: 23px;
          margin-bottom: 18px;
        }

        .hp-card h3 {
          color: #20434a;
          font-size: 17px;
          margin: 0 0 10px;
          overflow-wrap: anywhere;
        }

        .hp-card p {
          color: #788b90;
          font-size: 13px;
          line-height: 1.8;
          margin-bottom: 0;
          white-space: pre-line;
          overflow-wrap: anywhere;
        }

        .hp-doctor-label {
          color: var(--hospital-primary);
          font-size: 11px;
          font-weight: 900;
          letter-spacing: 1px;
          text-transform: uppercase;
          margin-bottom: 12px;
        }

        .hp-doctor-note {
          margin-top: 25px;
          color: #75878c;
          font-size: 12px;
          text-align: center;
        }

        .hp-services,
        .hp-booking {
          background: #eaf5f5;
        }

        .hp-emergency {
          background: #fff0ed;
          border: 1px solid #ffd9d2;
          border-radius: 16px;
          padding: 30px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 20px;
          flex-wrap: wrap;
        }

        .hp-emergency h3 {
          color: #b63c32;
          margin-top: 0;
        }

        .hp-emergency p {
          color: #805b57;
          line-height: 1.7;
        }

        .hp-emergency a {
          display: inline-block;
          background: #d94d40;
          color: white;
          padding: 14px 23px;
          border-radius: 8px;
          text-decoration: none;
          font-weight: 850;
        }

        /* APPOINTMENT BOOKING */

        .hp-booking-form {
          max-width: 850px;
          margin: auto;
          background: white;
          padding: 35px;
          border-radius: 18px;
          box-shadow: 0 12px 35px rgba(10,60,70,.07);
        }

        .hp-form-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 20px;
        }

        .hp-form-group {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .hp-form-group.full {
          grid-column: 1 / -1;
        }

        .hp-form-group label {
          color: #25474e;
          font-size: 13px;
          font-weight: 750;
        }

        .hp-form-group input,
        .hp-form-group select,
        .hp-form-group textarea {
          width: 100%;
          padding: 14px;
          border: 1px solid #dce8e9;
          border-radius: 8px;
          background: #fbfdfd;
          color: #25474e;
          font: inherit;
          outline: none;
        }

        .hp-form-group input:focus,
        .hp-form-group select:focus,
        .hp-form-group textarea:focus {
          border-color: var(--hospital-primary);
        }

        .hp-form-group textarea {
          min-height: 100px;
          resize: vertical;
        }

        .hp-submit {
          width: 100%;
          border: none;
          padding: 16px;
          margin-top: 22px;
          background: var(--hospital-primary);
          color: white;
          border-radius: 9px;
          font-weight: 850;
          cursor: pointer;
        }

        .hp-submit:disabled {
          opacity: .6;
          cursor: not-allowed;
        }

        .hp-booking-success {
          padding: 14px;
          margin-bottom: 20px;
          border-radius: 8px;
          background: #e5f7eb;
          color: #16743c;
        }

        .hp-booking-error {
          padding: 14px;
          margin-bottom: 20px;
          border-radius: 8px;
          background: #fff0ed;
          color: #b63c32;
        }

        .hp-contact {
          background: #12353e;
          color: white;
        }

        .hp-contact .hp-heading h2 {
          color: white;
        }

        .hp-contact .hp-heading p {
          color: #c1d4d6;
        }

        .hp-contact .hp-card {
          background: #1b4650;
          border-color: #315b63;
        }

        .hp-contact .hp-card h3 {
          color: white;
        }

        .hp-contact .hp-card p,
        .hp-contact .hp-card a {
          color: #c8dcde;
          line-height: 1.8;
          overflow-wrap: anywhere;
        }

        .hp-contact a {
          text-decoration: none;
        }

        .hp-footer {
          background: #0b2830;
          color: #b7cbce;
          padding: 25px 15px;
          text-align: center;
          font-size: 12px;
        }

        @media(max-width: 750px) {
          .hp-nav {
            padding: 16px 5%;
          }

          .hp-links {
            gap: 14px;
          }

          .hp-hero {
            min-height: 480px;
            padding: 70px 7%;
          }

          .hp-section {
            padding: 55px 6%;
          }

          .hp-about-grid {
            grid-template-columns: 1fr;
          }

          .hp-stats {
            margin: -25px 15px 0;
            padding: 12px;
          }

          .hp-stat {
            padding: 10px 5px;
          }

          .hp-stat strong {
            font-size: 14px;
          }

          .hp-stat span {
            font-size: 10px;
          }
        }

        @media(max-width: 600px) {
          .hp-form-grid {
            grid-template-columns: 1fr;
          }

          .hp-form-group.full {
            grid-column: auto;
          }

          .hp-booking-form {
            padding: 20px;
          }
        }

        @media(max-width: 480px) {
          .hp-links {
            width: 100%;
            justify-content: center;
          }

          .hp-brand {
            font-size: 17px;
          }

          .hp-hero p {
            font-size: 14px;
          }

          .hp-stats {
            grid-template-columns: 1fr;
          }

          .hp-stat {
            border-right: none;
            border-bottom: 1px solid #e7eeee;
          }

          .hp-stat:last-child {
            border-bottom: none;
          }
        }
      `}</style>

      {/* NAVIGATION */}

      <nav className="hp-nav">
        <a href="#home" className="hp-brand">
          {logoUrl ? (
            <img
              className="hp-logo"
              src={logoUrl}
              alt="Hospital logo"
            />
          ) : (
            <span className="hp-logo-fallback">+</span>
          )}

          <span>{name}</span>
        </a>

        <div className="hp-links">
          <a href="#home">HOME</a>
          <a href="#about">ABOUT</a>
          <a href="#departments">DEPARTMENTS</a>
          <a href="#doctors">DOCTORS</a>
          <a href="#appointment">APPOINTMENT</a>
          <a href="#contact" className="hp-nav-button">
            GET IN TOUCH
          </a>
        </div>
      </nav>

      {/* HERO */}

      <header className="hp-hero" id="home">
        <div className="hp-hero-content">
          <span className="hp-eyebrow">{hospitalType}</span>

          <h1>{heading}</h1>

          <p>{description}</p>

          <a className="hp-primary-button" href="#appointment">
            {buttonText}
          </a>
        </div>
      </header>

      {/* HIGHLIGHTS */}

      <div className="hp-stats">
        <div className="hp-stat">
          <strong>24/7</strong>
          <span>Emergency Contact</span>
        </div>

        <div className="hp-stat">
          <strong>Patient First</strong>
          <span>Care & Commitment</span>
        </div>

        <div className="hp-stat">
          <strong>Quality Care</strong>
          <span>Healthcare Services</span>
        </div>
      </div>

      {/* ABOUT */}

      <section className="hp-section" id="about">
        <div className="hp-heading">
          <span>Who We Are</span>
          <h2>About Our Hospital</h2>
          <p>Healthcare built around people, care and trust.</p>
        </div>

        <div className="hp-about-grid">
          <div className="hp-about-copy">
            <h3>{name}</h3>
            <p>{about}</p>
            <p>📍 {location}</p>
          </div>

          <div className="hp-highlight">
            <h3>Our Commitment</h3>

            <p>
              Providing patient-focused medical care, accessible
              information and a welcoming healthcare experience.
            </p>

            <p>
              <strong>Hospital Type:</strong> {hospitalType}
            </p>

            <p>
              <strong>OPD Hours:</strong> {timings}
            </p>
          </div>
        </div>
      </section>

      {/* DEPARTMENTS */}

      <section className="hp-section hp-services" id="departments">
        <div className="hp-heading">
          <span>Medical Expertise</span>
          <h2>Our Departments</h2>
          <p>
            Explore the medical departments available at our hospital.
          </p>
        </div>

        <div className="hp-grid">
          {displayItems(
            departments,
            "Departments will be announced"
          ).map((item, index) => (
            <article className="hp-card" key={`department-${index}`}>
              <div className="hp-card-icon">✚</div>
              <h3>{item}</h3>
              <p>
                Contact our hospital for department information.
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* DOCTORS */}

      <section className="hp-section" id="doctors">
        <div className="hp-heading">
          <span>Our Medical Team</span>
          <h2>Doctors & Specialists</h2>
          <p>
            Medical professionals and specializations provided by the hospital.
          </p>
        </div>

        <div className="hp-grid">
          {displayItems(
            doctors,
            "Doctor information will be updated"
          ).map((item, index) => (
            <article className="hp-card" key={`doctor-${index}`}>
              <div className="hp-card-icon">♙</div>
              <div className="hp-doctor-label">Medical Team</div>
              <h3>{item}</h3>
              <p>
                Contact the hospital to confirm doctor availability
                and consultation timings.
              </p>
            </article>
          ))}
        </div>

        <p className="hp-doctor-note">
          Doctor availability and consultation schedules must be
          confirmed with the hospital.
        </p>
      </section>

      {/* TREATMENTS */}

      <section className="hp-section hp-services" id="treatments">
        <div className="hp-heading">
          <span>Patient Care</span>
          <h2>Treatments & Medical Services</h2>
          <p>
            Medical services and treatments listed by the hospital.
          </p>
        </div>

        <div className="hp-grid">
          {displayItems(
            treatments,
            "Treatment information will be updated"
          ).map((item, index) => (
            <article className="hp-card" key={`treatment-${index}`}>
              <div className="hp-card-icon">♡</div>
              <h3>{item}</h3>
              <p>
                Contact the hospital for details about this service.
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* FACILITIES */}

      <section className="hp-section" id="facilities">
        <div className="hp-heading">
          <span>Hospital Infrastructure</span>
          <h2>Our Facilities</h2>
          <p>
            Facilities and patient support information.
          </p>
        </div>

        <div className="hp-grid">
          {displayItems(
            facilities,
            "Facility information will be updated"
          ).map((item, index) => (
            <article className="hp-card" key={`facility-${index}`}>
              <div className="hp-card-icon">✧</div>
              <h3>{item}</h3>
              <p>
                Contact our hospital to learn more about this facility.
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* APPOINTMENT BOOKING */}

      <section
        className="hp-section hp-booking"
        id="appointment"
      >
        <div className="hp-heading">
          <span>Online Appointment</span>
          <h2>Book Your Appointment</h2>
          <p>
            Submit your appointment request. The hospital will
            contact you to confirm the appointment.
          </p>
        </div>

        <form
          className="hp-booking-form"
          onSubmit={handleAppointmentSubmit}
        >
          {bookingMessage && (
            <div className="hp-booking-success">
              ✓ {bookingMessage}
            </div>
          )}

          {bookingError && (
            <div className="hp-booking-error">
              {bookingError}
            </div>
          )}

          <div className="hp-form-grid">
            <div className="hp-form-group">
              <label>Patient Name *</label>

              <input
                type="text"
                name="patientName"
                value={appointment.patientName}
                onChange={handleAppointmentChange}
                placeholder="Enter patient name"
                required
              />
            </div>

            <div className="hp-form-group">
              <label>Email Address *</label>

              <input
                type="email"
                name="email"
                value={appointment.email}
                onChange={handleAppointmentChange}
                placeholder="Enter email address"
                required
              />
            </div>

            <div className="hp-form-group">
              <label>Phone Number *</label>

              <input
                type="tel"
                name="phone"
                value={appointment.phone}
                onChange={handleAppointmentChange}
                placeholder="Enter phone number"
                required
              />
            </div>

            <div className="hp-form-group">
              <label>Department *</label>

              <select
                name="department"
                value={appointment.department}
                onChange={handleAppointmentChange}
                required
              >
                <option value="">Select Department</option>

                {departments.map((item, index) => (
                  <option key={index} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <div className="hp-form-group">
              <label>Doctor (Optional)</label>

              <select
                name="doctor"
                value={appointment.doctor}
                onChange={handleAppointmentChange}
              >
                <option value="">Select Doctor (Optional)</option>

                {doctors.map((item, index) => (
                  <option key={index} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <div className="hp-form-group">
              <label>Appointment Date *</label>

              <input
                type="date"
                name="date"
                min={today}
                value={appointment.date}
                onChange={handleAppointmentChange}
                required
              />
            </div>

            <div className="hp-form-group">
              <label>Appointment Time *</label>

              <input
                type="time"
                name="time"
                value={appointment.time}
                onChange={handleAppointmentChange}
                required
              />
            </div>

            <div className="hp-form-group full">
              <label>Additional Message</label>

              <textarea
                name="message"
                value={appointment.message}
                onChange={handleAppointmentChange}
                placeholder="Enter your message or health enquiry..."
              />
            </div>
          </div>

          <button
            className="hp-submit"
            type="submit"
            disabled={bookingLoading}
          >
            {bookingLoading
              ? "SUBMITTING..."
              : "SUBMIT APPOINTMENT REQUEST"}
          </button>
        </form>
      </section>

      {/* EMERGENCY */}

      <section className="hp-section">
        <div className="hp-emergency">
          <div>
            <h3>Emergency Assistance</h3>

            <p>
              For emergency assistance, contact the hospital directly.
              Please verify the emergency number before calling.
            </p>

            <strong>
              {emergency || "Emergency number not provided."}
            </strong>
          </div>

          {emergency && (
            <a
              href={`tel:${emergency.replace(/[^\d+]/g, "")}`}
            >
              CALL NOW
            </a>
          )}
        </div>
      </section>

      {/* CONTACT */}

      <section className="hp-section hp-contact" id="contact">
        <div className="hp-heading">
          <span>Get In Touch</span>
          <h2>Contact Our Hospital</h2>
          <p>
            Reach out to our hospital for appointments and enquiries.
          </p>
        </div>

        <div className="hp-grid">
          <article className="hp-card">
            <div className="hp-card-icon">⌖</div>
            <h3>Hospital Location</h3>
            <p>{location}</p>
          </article>

          <article className="hp-card">
            <div className="hp-card-icon">☎</div>
            <h3>Phone Number</h3>
            <p>
              {contact ? (
                <a href={`tel:${contact.replace(/[^\d+]/g, "")}`}>
                  {contact}
                </a>
              ) : (
                "Contact number not provided."
              )}
            </p>
          </article>

          <article className="hp-card">
            <div className="hp-card-icon">✉</div>
            <h3>Email Address</h3>
            <p>
              {email ? (
                <a href={`mailto:${email}`}>{email}</a>
              ) : (
                "Email not provided."
              )}
            </p>
          </article>

          <article className="hp-card">
            <div className="hp-card-icon">◷</div>
            <h3>OPD / Visiting Hours</h3>
            <p>{timings}</p>
          </article>

          <article className="hp-card">
            <div className="hp-card-icon">▣</div>
            <h3>Bed Availability</h3>
            <p>
              {details.bedAvailability ||
                "Contact hospital to confirm current bed availability."}
            </p>
          </article>

          <article className="hp-card">
            <div className="hp-card-icon">✓</div>
            <h3>Insurance & Payments</h3>
            <p>
              {details.insurance ||
                "Contact hospital for insurance and payment details."}
            </p>
          </article>
        </div>
      </section>

      {/* FOOTER */}

      <footer className="hp-footer">
        © {new Date().getFullYear()} {name}. All rights reserved.
        <br />
        Healthcare information provided by the hospital.
      </footer>
    </div>
  );
}

export default HospitalPreview;
