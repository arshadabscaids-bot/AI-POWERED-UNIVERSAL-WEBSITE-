
import React, { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

const API = "http://127.0.0.1:5000";

const templates = [
  { id: "modern", name: "Modern", color: "#2563eb", description: "Professional and stylish" },
  { id: "classic", name: "Classic", color: "#92400e", description: "Elegant and traditional" },
  { id: "minimal", name: "Minimal", color: "#475569", description: "Clean and simple" }
];

const fonts = [
  "Arial, sans-serif",
  "Georgia, serif",
  "Trebuchet MS, sans-serif",
  "Verdana, sans-serif",
  "Tahoma, sans-serif",
  "Times New Roman, serif"
];

const defaultDesign = {
  primaryColor: "#4A2C24",
  backgroundColor: "#F2E8DA",
  heading: "",
  description: "",
  logoUrl: "",
  bannerUrl: "",
  template: "modern",
  fontFamily: "Arial, sans-serif",
  headingSize: "48",
  heroAlignment: "center",
  buttonText: "Explore More",
  cardRadius: "14"
};

function Editor() {
  const { websiteId } = useParams();
  const navigate = useNavigate();

  const [website, setWebsite] = useState(null);
  const [details, setDetails] = useState({});
  const [design, setDesign] = useState(defaultDesign);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState("");
  const [message, setMessage] = useState("");

  // Admission enquiry states
  const [enquiries, setEnquiries] = useState([]);
  const [enquiryLoading, setEnquiryLoading] = useState(false);
  const [showEnquiries, setShowEnquiries] = useState(false);
  const [enquiryError, setEnquiryError] = useState("");

  const getToken = () => localStorage.getItem("webforge_token");

  const logoutToLogin = () => {
    localStorage.removeItem("webforge_token");
    localStorage.removeItem("webforge_user");
    navigate("/login");
  };

  useEffect(() => {
    const fetchWebsite = async () => {
      try {
        const token = getToken();

        if (!token) {
          navigate("/login");
          return;
        }

        const response = await fetch(`${API}/api/websites/${websiteId}`, {
          headers: { Authorization: `Bearer ${token}` }
        });

        const data = await response.json();

        if (!response.ok) {
          if (response.status === 401) {
            logoutToLogin();
            return;
          }
          throw new Error(data.error || "Website not found");
        }

        const record = data.website || data;

        setWebsite(record);
        setDetails(record.details || {});
        setDesign({
          ...defaultDesign,
          ...(record.design || {})
        });
      } catch (error) {
        setMessage(error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchWebsite();
  }, [websiteId, navigate]);

  const updateDetail = (key, value) => {
    setDetails(prev => ({ ...prev, [key]: value }));
  };

  const updateDesign = (key, value) => {
    setDesign(prev => ({ ...prev, [key]: value }));
  };

  const uploadImage = async (event, type) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const allowedTypes = [
      "image/png",
      "image/jpeg",
      "image/webp",
      "image/gif"
    ];

    if (!allowedTypes.includes(file.type)) {
      setMessage("Please select PNG, JPG, WEBP or GIF.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setMessage("Image size must be below 5 MB.");
      event.target.value = "";
      return;
    }

    const token = getToken();
    if (!token) {
      navigate("/login");
      return;
    }

    setUploading(type);
    setMessage("");

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("type", type);

      const response = await fetch(`${API}/api/upload`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: formData
      });

      const result = await response.json();

      if (!response.ok) {
        if (response.status === 401) {
          logoutToLogin();
          return;
        }
        throw new Error(result.error || "Image upload failed");
      }

      const key = type === "logo" ? "logoUrl" : "bannerUrl";
      updateDesign(key, `${API}${result.imageUrl}`);

      setMessage(`${type === "logo" ? "Logo" : "Banner"} uploaded. Remember to save your changes.`);
    } catch (error) {
      setMessage("Upload failed: " + error.message);
    } finally {
      setUploading("");
      event.target.value = "";
    }
  };

  // Load admission enquiries for this website
  const loadAdmissionEnquiries = async () => {
    const token = getToken();

    if (!token) {
      navigate("/login");
      return;
    }

    setEnquiryLoading(true);
    setEnquiryError("");

    try {
      const response = await fetch(
        `${API}/api/admissions/${websiteId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const result = await response.json();

      if (!response.ok) {
        if (response.status === 401) {
          logoutToLogin();
          return;
        }

        throw new Error(
          result.error || "Unable to load admission enquiries"
        );
      }

      setEnquiries(
        Array.isArray(result)
          ? result
          : result.enquiries || []
      );

      setShowEnquiries(true);
    } catch (error) {
      setEnquiryError(error.message);
    } finally {
      setEnquiryLoading(false);
    }
  };

  const saveChanges = async () => {
    const token = getToken();

    if (!token) {
      navigate("/login");
      return;
    }

    setSaving(true);
    setMessage("");

    try {
      const response = await fetch(`${API}/api/websites/${websiteId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ details, design })
      });

      const result = await response.json();

      if (!response.ok) {
        if (response.status === 401) {
          logoutToLogin();
          return;
        }
        throw new Error(result.error || "Unable to save changes");
      }

      setWebsite(result.website || website);
      setMessage("Your website changes have been saved successfully!");
    } catch (error) {
      setMessage("Save failed: " + error.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="editor-loading">Loading your Design Studio...</div>;
  }

  if (!website) {
    return (
      <div className="editor-loading">
        <h2>{message || "Website not found"}</h2>
        <Link to="/dashboard">Back to Dashboard</Link>
      </div>
    );
  }

  const name = details.organizationName || "My Website";
  const selectedTemplate = templates.find(item => item.id === design.template) || templates[0];

  const fieldLabel = key =>
    key.replace(/([A-Z])/g, " $1").replace(/^./, letter => letter.toUpperCase());

  const previewBackground = design.bannerUrl
    ? `linear-gradient(#00000066,#00000066), url("${design.bannerUrl}")`
    : design.backgroundColor;

  const previewTextColor = design.bannerUrl ? "#ffffff" : "#30251f";

  return (
    <div className="studio">
      <style>{`
        * { box-sizing: border-box; }

        .studio {
          min-height: 100vh;
          background: #f5f0e9;
          color: #38251f;
          font-family: Arial, sans-serif;
        }

        .studio-header {
          background: #38251f;
          color: white;
          padding: 17px 4%;
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 15px;
          flex-wrap: wrap;
          box-shadow: 0 5px 20px #0002;
        }

        .studio-header h2 { margin: 0; font-size: 19px; }
        .studio-actions { display: flex; gap: 10px; flex-wrap: wrap; }

        .studio-btn {
          border: 0;
          border-radius: 8px;
          padding: 12px 19px;
          font-weight: bold;
          cursor: pointer;
          text-decoration: none;
          display: inline-flex;
          justify-content: center;
          align-items: center;
          transition: .25s;
        }

        .studio-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 7px 18px #0002;
        }

        .studio-btn:disabled {
          opacity: .6;
          cursor: not-allowed;
          transform: none;
        }

        .save-btn { background: #bd8b60; color: white; }
        .view-btn { color: white; border: 1px solid #d8bfa5; }

        .studio-layout {
          display: grid;
          grid-template-columns: minmax(290px, 390px) minmax(0, 1fr);
          gap: 22px;
          padding: 24px;
          align-items: start;
        }

        .editor-panel, .preview-panel {
          background: white;
          border-radius: 17px;
          box-shadow: 0 8px 30px #38251f12;
          overflow: hidden;
        }

        .editor-panel { padding: 23px; }
        .panel-title { margin: 0 0 7px; font-size: 23px; }
        .panel-subtitle { color: #8b776b; line-height: 1.6; font-size: 13px; }

        .editor-section {
          border-top: 1px solid #eee5dc;
          padding-top: 19px;
          margin-top: 21px;
        }

        .editor-section h3 { font-size: 16px; margin: 0 0 15px; }
        .editor-field { margin-bottom: 15px; }

        .editor-field label {
          display: block;
          font-size: 13px;
          font-weight: bold;
          margin-bottom: 7px;
          color: #594238;
        }

        .editor-field input:not([type="color"]):not([type="file"]),
        .editor-field textarea, .editor-field select {
          width: 100%;
          padding: 11px 12px;
          border: 1px solid #e2d5ca;
          border-radius: 8px;
          background: #fffdfa;
          color: #38251f;
          font: inherit;
          font-size: 13px;
          outline: none;
          transition: .2s;
        }

        .editor-field textarea { resize: vertical; min-height: 75px; }

        .editor-field input:focus, .editor-field textarea:focus,
        .editor-field select:focus {
          border-color: #bd8b60;
          box-shadow: 0 0 0 3px #bd8b6022;
        }

        .editor-field input[type="color"] {
          width: 100%;
          height: 43px;
          border: 1px solid #e2d5ca;
          border-radius: 8px;
          padding: 4px;
          background: white;
          cursor: pointer;
        }

        .template-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0,1fr));
          gap: 9px;
        }

        .template-choice {
          border: 2px solid #eee5dc;
          border-radius: 10px;
          padding: 9px 5px;
          background: white;
          cursor: pointer;
          color: #38251f;
        }

        .template-choice.active {
          border-color: #bd8b60;
          background: #fbf5ee;
        }

        .template-swatch {
          height: 38px;
          border-radius: 6px;
          margin-bottom: 8px;
        }

        .template-choice strong { font-size: 12px; }

        .upload-box {
          border: 1px dashed #cbb7a6;
          background: #fcf9f5;
          border-radius: 10px;
          padding: 12px;
        }

        .upload-box input { width: 100%; font-size: 12px; }

        .upload-preview {
          max-width: 100%;
          max-height: 115px;
          object-fit: contain;
          display: block;
          margin-top: 12px;
          border-radius: 8px;
        }

        .remove-btn {
          margin-top: 8px;
          border: 0;
          background: transparent;
          color: #b33b35;
          cursor: pointer;
          font-weight: bold;
        }

        .preview-toolbar {
          background: #eee8e1;
          padding: 13px 17px;
          font-size: 13px;
          font-weight: bold;
          display: flex;
          justify-content: space-between;
          gap: 8px;
          flex-wrap: wrap;
        }

        .preview-site { overflow: hidden; }

        .preview-nav {
          padding: 18px 5%;
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 15px;
          flex-wrap: wrap;
          color: white;
        }

        .preview-brand { display: flex; align-items: center; gap: 12px; }

        .preview-brand img {
          width: 48px;
          height: 48px;
          object-fit: contain;
          background: white;
          border-radius: 8px;
        }

        .preview-brand h2 { margin: 0; font-size: 20px; }

        .preview-hero {
          min-height: 360px;
          padding: 65px 8%;
          background-size: cover;
          background-position: center;
          display: flex;
          flex-direction: column;
          justify-content: center;
        }

        .preview-hero h1 { line-height: 1.15; margin: 0 0 18px; }
        .preview-hero p { font-size: 16px; line-height: 1.8; max-width: 680px; }

        .preview-cta {
          border: 0;
          padding: 13px 23px;
          color: white;
          font-weight: bold;
          cursor: pointer;
          width: fit-content;
          margin-top: 12px;
        }

        .preview-content { padding: 35px 5%; }
        .preview-content h2 { margin-top: 0; }

        .preview-cards {
          display: grid;
          grid-template-columns: repeat(auto-fit,minmax(160px,1fr));
          gap: 14px;
          margin-top: 20px;
        }

        .preview-card {
          padding: 17px;
          background: #fffdfa;
          border: 1px solid #eee5dc;
        }

        .preview-card strong { font-size: 13px; }

        .preview-card p {
          font-size: 13px;
          line-height: 1.6;
          overflow-wrap: anywhere;
        }

        .preview-footer {
          padding: 25px;
          text-align: center;
          color: white;
          font-size: 13px;
        }

        .editor-message {
          margin-top: 16px;
          padding: 12px;
          border-radius: 8px;
          background: #f8f1e9;
          color: #65432f;
          font-size: 13px;
          line-height: 1.5;
          overflow-wrap: anywhere;
        }

        /* Admission Enquiry Management */
        .enquiry-toolbar {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 10px;
          flex-wrap: wrap;
          margin-bottom: 15px;
        }

        .enquiry-count {
          background: #f8f1e9;
          color: #65432f;
          border-radius: 8px;
          padding: 9px 12px;
          font-size: 13px;
          font-weight: bold;
        }

        .enquiry-card {
          background: #fcf9f5;
          border: 1px solid #e2d5ca;
          border-radius: 10px;
          padding: 15px;
          margin-bottom: 12px;
          overflow-wrap: anywhere;
        }

        .enquiry-card h4 {
          margin: 0 0 12px;
          color: #38251f;
          font-size: 15px;
        }

        .enquiry-card p {
          margin: 7px 0;
          color: #654f43;
          font-size: 13px;
          line-height: 1.5;
        }

        .enquiry-date {
          border-top: 1px solid #eadfd4;
          padding-top: 10px;
          margin-top: 12px !important;
          color: #8b776b !important;
          font-size: 11px !important;
        }

        .enquiry-empty {
          padding: 20px;
          text-align: center;
          border: 1px dashed #cbb7a6;
          border-radius: 10px;
          color: #8b776b;
          font-size: 13px;
          line-height: 1.6;
        }

        .editor-loading { padding: 40px; color: #38251f; }

        @media(max-width: 950px) {
          .studio-layout { grid-template-columns: 1fr; padding: 15px; }
          .editor-panel { order: 1; }
          .preview-panel { order: 2; }
        }

        @media(max-width: 520px) {
          .studio-header { padding: 15px; }
          .studio-header h2 { font-size: 16px; }
          .studio-actions { width: 100%; }
          .studio-actions > * { flex: 1; }
          .editor-panel { padding: 17px; }
          .preview-hero { min-height: 300px; padding: 40px 7%; }
        }
      `}</style>

      <header className="studio-header">
        <h2>✦ Website Design Studio</h2>

        <div className="studio-actions">
          <Link className="studio-btn view-btn" to={`/preview/${websiteId}`}>
            👁 View Website
          </Link>

          <button
            className="studio-btn save-btn"
            onClick={saveChanges}
            disabled={saving || uploading !== ""}
          >
            {saving ? "Saving..." : "✦ Save Changes"}
          </button>
        </div>
      </header>

      <div className="studio-layout">
        <aside className="editor-panel">
          <h2 className="panel-title">Customize Website</h2>

          <p className="panel-subtitle">
            Personalize your website design and watch your changes appear instantly in the preview.
          </p>

          <div className="editor-section">
            <h3>01 · Organization Details</h3>

            {Object.entries(details).map(([key, value]) => (
              <div className="editor-field" key={key}>
                <label>{fieldLabel(key)}</label>

                <textarea
                  value={String(value ?? "")}
                  onChange={e => updateDetail(key, e.target.value)}
                  rows={2}
                />
              </div>
            ))}
          </div>

          {/* Admission Enquiry Management */}
          {website.category === "Education" && (
            <div className="editor-section">
              <h3>🎓 Admission Enquiry Management</h3>

              <p className="panel-subtitle">
                View and manage admission enquiries submitted by students through your education website.
              </p>

              <button
                type="button"
                className="studio-btn save-btn"
                style={{ width: "100%" }}
                onClick={loadAdmissionEnquiries}
                disabled={enquiryLoading}
              >
                {enquiryLoading
                  ? "Loading Enquiries..."
                  : "📩 View Admission Enquiries"}
              </button>

              {enquiryError && (
                <div className="editor-message">
                  {enquiryError}
                </div>
              )}

              {showEnquiries && (
                <div style={{ marginTop: 18 }}>
                  <div className="enquiry-toolbar">
                    <strong>Admission Enquiries</strong>

                    <span className="enquiry-count">
                      Total: {enquiries.length}
                    </span>
                  </div>

                  {enquiries.length === 0 ? (
                    <div className="enquiry-empty">
                      <div style={{ fontSize: 28, marginBottom: 8 }}>📭</div>
                      No admission enquiries received yet.
                      <br />
                      Student enquiries will appear here.
                    </div>
                  ) : (
                    enquiries.map((item, index) => (
                      <div
                        className="enquiry-card"
                        key={item.id || index}
                      >
                        <h4>
                          {index + 1}. {item.studentName || "Student"}
                        </h4>

                        <p>
                          <strong>Email:</strong> {item.email || "Not provided"}
                        </p>

                        <p>
                          <strong>Phone:</strong> {item.phone || "Not provided"}
                        </p>

                        <p>
                          <strong>Course:</strong> {item.course || "Not selected"}
                        </p>

                        <p>
                          <strong>Message:</strong> {item.message || "No message"}
                        </p>

                        <p className="enquiry-date">
                          Submitted:{" "}
                          {item.createdAt || item.created_at
                            ? new Date(
                                item.createdAt || item.created_at
                              ).toLocaleString()
                            : "Date unavailable"}
                        </p>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          )}

          <div className="editor-section">
            <h3>02 · Choose Your Template</h3>

            <div className="template-grid">
              {templates.map(item => (
                <button
                  type="button"
                  key={item.id}
                  className={`template-choice ${design.template === item.id ? "active" : ""}`}
                  onClick={() => updateDesign("template", item.id)}
                >
                  <div
                    className="template-swatch"
                    style={{ background: item.color }}
                  />

                  <strong>{item.name}</strong>

                  {design.template === item.id && (
                    <div style={{ fontSize: 10, marginTop: 5 }}>
                      ✓ Selected
                    </div>
                  )}
                </button>
              ))}
            </div>

            <p className="panel-subtitle">{selectedTemplate.description}</p>
          </div>

          <div className="editor-section">
            <h3>03 · Website Branding</h3>

            <div className="editor-field">
              <label>Upload Organization Logo</label>

              <div className="upload-box">
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/gif"
                  onChange={e => uploadImage(e, "logo")}
                />

                {uploading === "logo" && <p>Uploading logo...</p>}

                {design.logoUrl && (
                  <>
                    <img
                      className="upload-preview"
                      src={design.logoUrl}
                      alt="Website logo"
                    />

                    <button
                      type="button"
                      className="remove-btn"
                      onClick={() => updateDesign("logoUrl", "")}
                    >
                      Remove Logo
                    </button>
                  </>
                )}
              </div>
            </div>

            <div className="editor-field">
              <label>Upload Hero Banner Image</label>

              <div className="upload-box">
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/gif"
                  onChange={e => uploadImage(e, "banner")}
                />

                {uploading === "banner" && <p>Uploading banner...</p>}

                {design.bannerUrl && (
                  <>
                    <img
                      className="upload-preview"
                      style={{
                        width: "100%",
                        height: 110,
                        objectFit: "cover"
                      }}
                      src={design.bannerUrl}
                      alt="Website banner"
                    />

                    <button
                      type="button"
                      className="remove-btn"
                      onClick={() => updateDesign("bannerUrl", "")}
                    >
                      Remove Banner
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="editor-section">
            <h3>04 · Colours & Appearance</h3>

            <div className="editor-field">
              <label>Primary Colour</label>
              <input
                type="color"
                value={design.primaryColor}
                onChange={e => updateDesign("primaryColor", e.target.value)}
              />
            </div>

            <div className="editor-field">
              <label>Background Colour</label>
              <input
                type="color"
                value={design.backgroundColor}
                onChange={e => updateDesign("backgroundColor", e.target.value)}
              />
            </div>

            <div className="editor-field">
              <label>Font Family</label>

              <select
                value={design.fontFamily}
                onChange={e => updateDesign("fontFamily", e.target.value)}
              >
                {fonts.map(font => (
                  <option key={font} value={font}>
                    {font.split(",")[0]}
                  </option>
                ))}
              </select>
            </div>

            <div className="editor-field">
              <label>Hero Heading Size</label>

              <select
                value={design.headingSize}
                onChange={e => updateDesign("headingSize", e.target.value)}
              >
                <option value="32">Small</option>
                <option value="40">Medium</option>
                <option value="48">Large</option>
                <option value="56">Extra Large</option>
                <option value="64">Display</option>
              </select>
            </div>

            <div className="editor-field">
              <label>Hero Text Alignment</label>

              <select
                value={design.heroAlignment}
                onChange={e => updateDesign("heroAlignment", e.target.value)}
              >
                <option value="left">Left</option>
                <option value="center">Center</option>
                <option value="right">Right</option>
              </select>
            </div>

            <div className="editor-field">
              <label>Card Corner Style</label>

              <select
                value={design.cardRadius}
                onChange={e => updateDesign("cardRadius", e.target.value)}
              >
                <option value="0">Square</option>
                <option value="8">Soft</option>
                <option value="14">Rounded</option>
                <option value="24">Extra Rounded</option>
              </select>
            </div>
          </div>

          <div className="editor-section">
            <h3>05 · Hero Content</h3>

            <div className="editor-field">
              <label>Hero Heading</label>

              <textarea
                rows={3}
                value={design.heading}
                onChange={e => updateDesign("heading", e.target.value)}
                placeholder={`Welcome to ${name}`}
              />
            </div>

            <div className="editor-field">
              <label>Website Description</label>

              <textarea
                rows={4}
                value={design.description}
                onChange={e => updateDesign("description", e.target.value)}
                placeholder="Write a professional description for your website..."
              />
            </div>

            <div className="editor-field">
              <label>Hero Button Text</label>

              <input
                value={design.buttonText}
                onChange={e => updateDesign("buttonText", e.target.value)}
                placeholder="Explore More"
              />
            </div>
          </div>

          <button
            className="studio-btn save-btn"
            style={{ width: "100%", padding: 15, marginTop: 22 }}
            onClick={saveChanges}
            disabled={saving || uploading !== ""}
          >
            {saving ? "Saving..." : "✦ Save All Changes"}
          </button>

          {message && (
            <div className="editor-message">
              {message}
            </div>
          )}
        </aside>

        <main className="preview-panel">
          <div className="preview-toolbar">
            <span>● LIVE WEBSITE PREVIEW</span>
            <span>{selectedTemplate.name} Design</span>
          </div>

          <div
            className="preview-site"
            style={{ fontFamily: design.fontFamily }}
          >
            <nav
              className="preview-nav"
              style={{ background: design.primaryColor }}
            >
              <div className="preview-brand">
                {design.logoUrl && (
                  <img src={design.logoUrl} alt="Logo" />
                )}

                <h2>{name}</h2>
              </div>

              <span>{website.category}</span>
            </nav>

            <section
              className="preview-hero"
              style={{
                background: previewBackground,
                textAlign: design.heroAlignment,
                alignItems:
                  design.heroAlignment === "center"
                    ? "center"
                    : design.heroAlignment === "right"
                      ? "flex-end"
                      : "flex-start",
                borderRadius:
                  design.template === "minimal" ? "18px" : "0"
              }}
            >
              <h1
                style={{
                  color: previewTextColor,
                  fontSize: `clamp(30px, 5vw, ${Number(design.headingSize) || 48}px)`,
                  maxWidth: 850
                }}
              >
                {design.heading || `Welcome to ${name}`}
              </h1>

              <p style={{ color: previewTextColor, maxWidth: 680 }}>
                {design.description ||
                  `Discover ${name} and explore our services, information and opportunities.`}
              </p>

              <button
                className="preview-cta"
                style={{
                  background: design.primaryColor,
                  borderRadius: `${Number(design.cardRadius)}px`
                }}
              >
                {design.buttonText || "Explore More"}
              </button>
            </section>

            <section
              className="preview-content"
              style={{ background: design.backgroundColor }}
            >
              <h2 style={{ color: design.primaryColor }}>
                About Us
              </h2>

              <p style={{ lineHeight: 1.8 }}>
                {details.about ||
                  `Welcome to ${name}. We are pleased to introduce our organization and the services we provide.`}
              </p>

              <h2 style={{ color: design.primaryColor, marginTop: 35 }}>
                Discover More
              </h2>

              <div className="preview-cards">
                {Object.entries(details)
                  .filter(([, value]) => value)
                  .map(([key, value]) => (
                    <div
                      className="preview-card"
                      key={key}
                      style={{
                        borderRadius: `${Number(design.cardRadius)}px`
                      }}
                    >
                      <strong style={{ color: design.primaryColor }}>
                        {fieldLabel(key)}
                      </strong>

                      <p>{String(value)}</p>
                    </div>
                  ))}
              </div>
            </section>

            <footer
              className="preview-footer"
              style={{ background: design.primaryColor }}
            >
              © {new Date().getFullYear()} {name}. All rights reserved.
            </footer>
          </div>
        </main>
      </div>
    </div>
  );
}

export default Editor;
