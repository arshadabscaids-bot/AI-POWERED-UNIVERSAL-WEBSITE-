
import os
import io
import json
import html
import zipfile
import re
from urllib.parse import urlparse, unquote


BASE_DIR = os.path.dirname(os.path.abspath(__file__))
UPLOAD_FOLDER = os.path.join(BASE_DIR, "static", "uploads")


def split_items(value):
    """Convert lists or text into a clean list."""
    if isinstance(value, list):
        return [
            str(item).strip()
            for item in value
            if str(item).strip()
        ]

    if isinstance(value, str):
        return [
            item.strip()
            for item in re.split(r"[\n,;]+", value)
            if item.strip()
        ]

    return []


def get_first(details, *keys, default=""):
    for key in keys:
        value = details.get(key)
        if value is not None and str(value).strip():
            return value
    return default


def export_healthcare_zip(website):

    details = website.get("details") or {}
    design = website.get("design") or {}

    zip_buffer = io.BytesIO()

    hospital_name = get_first(
        details,
        "organizationName",
        "hospitalName",
        "companyName",
        "businessName",
        default="Healthcare Center"
    )

    description = get_first(
        details,
        "description",
        "about",
        "aboutUs",
        "hospitalDescription",
        default="Providing quality healthcare with care, compassion and commitment."
    )

    tagline = get_first(
        details,
        "tagline",
        "heading",
        "headline",
        default="Your Health, Our Priority"
    )

    address = get_first(
        details,
        "address",
        "location",
        "hospitalAddress"
    )

    phone = get_first(
        details,
        "phone",
        "phoneNumber",
        "contactNumber",
        "mobile"
    )

    email = get_first(
        details,
        "email",
        "emailAddress",
        "contactEmail"
    )

    timings = get_first(
        details,
        "timings",
        "openingHours",
        "workingHours",
        default="Contact us for consultation timings"
    )

    emergency = get_first(
        details,
        "emergencyNumber",
        "emergencyContact",
        "ambulanceNumber",
        default=phone
    )

    departments = split_items(
        get_first(details, "departments", "departmentList", default=[])
    )

    services = split_items(
        get_first(
            details,
            "services",
            "medicalServices",
            "treatments",
            "facilities",
            default=[]
        )
    )

    doctors = split_items(
        get_first(details, "doctors", "specialists", "doctorList", default=[])
    )

    facilities = split_items(
        get_first(details, "facilities", "hospitalFacilities", default=[])
    )

    # Support both details and design image fields.
    logo = get_first(
        details, "logo", "logoUrl", "hospitalLogo",
        default=get_first(design, "logo", "logoUrl")
    )

    banner = get_first(
        details,
        "banner",
        "bannerImage",
        "heroImage",
        "coverImage",
        default=get_first(
            design, "banner", "bannerImage", "heroImage"
        )
    )

    primary_color = get_first(
        design, "primaryColor", "primary", "themeColor",
        default=get_first(details, "primaryColor", default="#087F8C")
    )

    background_color = get_first(
        design, "backgroundColor", "background",
        default="#F5FAFA"
    )

    font_family = get_first(
        design, "fontFamily",
        default="Arial, sans-serif"
    )

    def process_image(image_path, filename):
        if not image_path:
            return ""

        image_path = str(image_path).strip()

        if image_path.startswith(("http://", "https://", "data:")):
            return image_path

        clean_path = unquote(urlparse(image_path).path)
        clean_path = clean_path.replace("\\", "/")

        if "/static/uploads/" in clean_path:
            relative_path = clean_path.split("/static/uploads/", 1)[1]
        elif clean_path.startswith("static/uploads/"):
            relative_path = clean_path[len("static/uploads/"):]
        elif clean_path.startswith("/uploads/"):
            relative_path = clean_path[len("/uploads/"):]
        elif clean_path.startswith("uploads/"):
            relative_path = clean_path[len("uploads/"):]
        else:
            return image_path

        source_path = os.path.join(
            UPLOAD_FOLDER,
            *relative_path.split("/")
        )

        if not os.path.isfile(source_path):
            return ""

        extension = os.path.splitext(source_path)[1] or ".jpg"
        destination = f"images/{filename}{extension}"

        image_files[destination] = source_path
        return destination

    image_files = {}

    logo = process_image(logo, "hospital-logo")
    banner = process_image(banner, "hospital-banner")

    def safe_json(value):
        return (
            json.dumps(value, ensure_ascii=False)
            .replace("</", "<\\/")
            .replace("\u2028", "\\u2028")
            .replace("\u2029", "\\u2029")
        )

    data = {
        "hospital": str(hospital_name),
        "tagline": str(tagline),
        "description": str(description),
        "address": str(address),
        "phone": str(phone),
        "email": str(email),
        "timings": str(timings),
        "emergency": str(emergency),
        "departments": departments,
        "services": services,
        "doctors": doctors,
        "facilities": facilities,
        "logo": logo,
        "banner": banner,
        "primaryColor": str(primary_color),
        "backgroundColor": str(background_color),
        "fontFamily": str(font_family)
    }

    html_template = r"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<meta name="description" content="Hospital and healthcare website">
<title>__HOSPITAL__</title>

<style>
:root {
    --primary: __PRIMARY__;
    --background: __BACKGROUND__;
    --font: __FONT__;
}

* {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
    scroll-behavior: smooth;
}

body {
    font-family: var(--font);
    background: var(--background);
    color: #243746;
    line-height: 1.6;
}

a {
    text-decoration: none;
    color: inherit;
}

button, input, textarea {
    font: inherit;
}

.topbar {
    background: #102F38;
    color: white;
    padding: 9px 7%;
    display: flex;
    justify-content: space-between;
    gap: 12px;
    flex-wrap: wrap;
    font-size: 13px;
}

.navbar {
    background: white;
    padding: 15px 7%;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 20px;
    flex-wrap: wrap;
    box-shadow: 0 3px 15px #0000000c;
    position: sticky;
    top: 0;
    z-index: 10;
}

.brand {
    display: flex;
    align-items: center;
    gap: 12px;
    font-size: 21px;
    font-weight: 800;
    color: var(--primary);
}

.brand img {
    width: 48px;
    height: 48px;
    object-fit: contain;
}

.nav-links {
    display: flex;
    gap: 22px;
    flex-wrap: wrap;
    font-size: 14px;
    font-weight: 600;
}

.nav-links a:hover {
    color: var(--primary);
}

.hero {
    min-height: 480px;
    padding: 75px 8%;
    display: flex;
    align-items: center;
    background:
        linear-gradient(90deg, #092D35E8, #092D3590),
        var(--hero-image),
        linear-gradient(120deg, #0B5964, #123A49);
    background-size: cover;
    background-position: center;
    color: white;
}

.hero-content {
    max-width: 720px;
}

.hero-tag {
    color: #A7F3E8;
    font-size: 13px;
    letter-spacing: 3px;
    font-weight: 800;
    text-transform: uppercase;
}

.hero h1 {
    font-size: clamp(36px, 5vw, 60px);
    line-height: 1.15;
    margin: 18px 0;
}

.hero p {
    font-size: 17px;
    max-width: 650px;
    color: #E5F3F3;
}

.actions {
    display: flex;
    gap: 12px;
    flex-wrap: wrap;
    margin-top: 28px;
}

.btn {
    display: inline-block;
    padding: 13px 22px;
    border: none;
    border-radius: 7px;
    cursor: pointer;
    font-weight: 700;
}

.btn-primary {
    background: var(--primary);
    color: white;
}

.btn-light {
    background: white;
    color: #17424A;
}

.section {
    padding: 70px 7%;
}

.section-heading {
    text-align: center;
    max-width: 700px;
    margin: 0 auto 38px;
}

.section-heading span {
    color: var(--primary);
    text-transform: uppercase;
    font-size: 12px;
    letter-spacing: 2px;
    font-weight: 800;
}

.section-heading h2 {
    font-size: 34px;
    color: #153A43;
    margin: 8px 0;
}

.section-heading p {
    color: #71828A;
}

.info-grid, .card-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
    gap: 22px;
}

.info-card, .item-card {
    background: white;
    border: 1px solid #E5EEEE;
    padding: 25px;
    border-radius: 13px;
    box-shadow: 0 8px 25px #183B4308;
    transition: .2s;
}

.info-card:hover, .item-card:hover {
    transform: translateY(-5px);
    box-shadow: 0 14px 32px #183B4315;
}

.info-icon {
    width: 48px;
    height: 48px;
    display: grid;
    place-items: center;
    border-radius: 12px;
    background: #E6F5F3;
    color: var(--primary);
    font-size: 23px;
    margin-bottom: 14px;
}

.info-card h3, .item-card h3 {
    color: #173C45;
    margin-bottom: 7px;
}

.info-card p, .item-card p {
    color: #71828A;
    font-size: 14px;
}

.about {
    background: white;
}

.about-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 45px;
    align-items: center;
}

.about-image {
    min-height: 310px;
    border-radius: 18px;
    background: linear-gradient(135deg, #D8F0ED, #A8DCD6);
    display: grid;
    place-items: center;
    color: #176C72;
    font-size: 75px;
    overflow: hidden;
}

.about-image img {
    width: 100%;
    height: 100%;
    min-height: 310px;
    object-fit: cover;
}

.about-content h2 {
    font-size: 34px;
    color: #153A43;
    margin: 12px 0;
}

.about-content p {
    color: #71828A;
    margin-bottom: 14px;
}

.emergency {
    background: #9F2933;
    color: white;
    padding: 35px 7%;
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 20px;
    flex-wrap: wrap;
}

.emergency h2 {
    font-size: 27px;
}

.emergency p {
    color: #FFE5E5;
}

.emergency a {
    background: white;
    color: #9F2933;
    padding: 12px 22px;
    border-radius: 7px;
    font-weight: 800;
}

.appointment {
    background: #EAF5F4;
}

.form-wrap {
    background: white;
    max-width: 750px;
    margin: auto;
    padding: 32px;
    border-radius: 15px;
    box-shadow: 0 10px 35px #183B4310;
}

.form-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 17px;
}

.field {
    display: flex;
    flex-direction: column;
    gap: 7px;
}

.field.full {
    grid-column: 1 / -1;
}

.field label {
    font-size: 13px;
    font-weight: 700;
}

.field input, .field textarea, .field select {
    width: 100%;
    padding: 12px;
    border: 1px solid #D7E2E3;
    border-radius: 7px;
    outline: none;
    background: white;
}

.field input:focus, .field textarea:focus, .field select:focus {
    border-color: var(--primary);
}

.field textarea {
    min-height: 100px;
    resize: vertical;
}

.form-wrap .btn {
    margin-top: 20px;
    width: 100%;
}

.contact-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
    gap: 20px;
}

.contact-card {
    background: white;
    padding: 24px;
    border-radius: 12px;
    border: 1px solid #E5EEEE;
}

.contact-card h3 {
    color: var(--primary);
    margin-bottom: 8px;
}

footer {
    background: #102F38;
    color: white;
    padding: 35px 7%;
    text-align: center;
}

footer p {
    color: #C0D3D5;
    font-size: 13px;
    margin-top: 8px;
}

.empty-message {
    color: #829398;
    text-align: center;
    padding: 20px;
    grid-column: 1 / -1;
}

@media(max-width: 700px) {
    .navbar {
        justify-content: center;
    }

    .nav-links {
        justify-content: center;
        gap: 13px;
    }

    .hero {
        min-height: 400px;
        padding: 55px 7%;
    }

    .about-grid {
        grid-template-columns: 1fr;
    }

    .form-grid {
        grid-template-columns: 1fr;
    }

    .field.full {
        grid-column: auto;
    }

    .emergency {
        text-align: center;
        justify-content: center;
    }
}
</style>
</head>

<body>

<div class="topbar">
    <span id="topAddress"></span>
    <span id="topTimings"></span>
</div>

<header class="navbar">
    <a class="brand" href="#home">
        <img id="logo" alt="Hospital Logo" hidden>
        <span id="hospitalName"></span>
    </a>

    <nav class="nav-links">
        <a href="#home">Home</a>
        <a href="#about">About</a>
        <a href="#departments">Departments</a>
        <a href="#services">Services</a>
        <a href="#doctors">Doctors</a>
        <a href="#appointment">Appointment</a>
        <a href="#contact">Contact</a>
    </nav>
</header>

<section class="hero" id="home">
    <div class="hero-content">
        <div class="hero-tag">CARE • COMPASSION • COMMITMENT</div>
        <h1 id="tagline"></h1>
        <p id="description"></p>

        <div class="actions">
            <a class="btn btn-light" href="#appointment">Book Appointment</a>
            <a class="btn btn-primary" href="#departments">Explore Departments</a>
        </div>
    </div>
</section>

<section class="section about" id="about">
    <div class="about-grid">
        <div class="about-image" id="aboutImage">
            ✚
        </div>

        <div class="about-content">
            <span style="color:var(--primary);font-weight:800;letter-spacing:2px;">
                ABOUT OUR HOSPITAL
            </span>
            <h2 id="aboutTitle"></h2>
            <p id="aboutDescription"></p>
            <a class="btn btn-primary" href="#contact">Contact Hospital</a>
        </div>
    </div>
</section>

<section class="section" id="departments">
    <div class="section-heading">
        <span>Medical Expertise</span>
        <h2>Our Departments</h2>
        <p>Explore the medical departments available at our hospital.</p>
    </div>
    <div class="card-grid" id="departmentList"></div>
</section>

<section class="section" id="services" style="background:white;">
    <div class="section-heading">
        <span>Patient Care</span>
        <h2>Medical Services & Treatments</h2>
        <p>Healthcare services designed around patient needs.</p>
    </div>
    <div class="card-grid" id="serviceList"></div>
</section>

<section class="section" id="doctors">
    <div class="section-heading">
        <span>Our Medical Team</span>
        <h2>Doctors & Specialists</h2>
        <p>Meet the healthcare professionals at our hospital.</p>
    </div>
    <div class="card-grid" id="doctorList"></div>
</section>

<section class="section" id="facilities" style="background:white;">
    <div class="section-heading">
        <span>Hospital Infrastructure</span>
        <h2>Our Facilities</h2>
        <p>Facilities that support comfortable patient care.</p>
    </div>
    <div class="card-grid" id="facilityList"></div>
</section>

<section class="emergency">
    <div>
        <h2>Medical Emergency?</h2>
        <p>Contact our hospital for emergency assistance.</p>
    </div>
    <a id="emergencyButton" href="#">Call Emergency</a>
</section>

<section class="section appointment" id="appointment">
    <div class="section-heading">
        <span>Patient Services</span>
        <h2>Request an Appointment</h2>
        <p>Fill in your details to prepare an appointment request.</p>
    </div>

    <div class="form-wrap">
        <form id="appointmentForm">
            <div class="form-grid">
                <div class="field">
                    <label for="patientName">Patient Name *</label>
                    <input id="patientName" required>
                </div>

                <div class="field">
                    <label for="patientPhone">Phone Number *</label>
                    <input id="patientPhone" type="tel" required>
                </div>

                <div class="field">
                    <label for="patientEmail">Email</label>
                    <input id="patientEmail" type="email">
                </div>

                <div class="field">
                    <label for="patientDate">Preferred Date *</label>
                    <input id="patientDate" type="date" required>
                </div>

                <div class="field full">
                    <label for="patientDepartment">Department</label>
                    <select id="patientDepartment">
                        <option value="">Select Department</option>
                    </select>
                </div>

                <div class="field full">
                    <label for="patientMessage">Message / Health Concern</label>
                    <textarea id="patientMessage"></textarea>
                </div>
            </div>

            <button class="btn btn-primary" type="submit">
                Download Appointment Request
            </button>

            <p style="font-size:12px;color:#71828A;margin-top:12px;">
                Your request will be saved as a text file on your device.
                It will not be automatically sent to the hospital.
            </p>
        </form>
    </div>
</section>

<section class="section" id="contact">
    <div class="section-heading">
        <span>Get In Touch</span>
        <h2>Contact Our Hospital</h2>
        <p>Reach out to us for information and assistance.</p>
    </div>

    <div class="contact-grid">
        <div class="contact-card">
            <h3>Address</h3>
            <p id="contactAddress"></p>
        </div>

        <div class="contact-card">
            <h3>Phone</h3>
            <p id="contactPhone"></p>
        </div>

        <div class="contact-card">
            <h3>Email</h3>
            <p id="contactEmail"></p>
        </div>

        <div class="contact-card">
            <h3>Working Hours</h3>
            <p id="contactTimings"></p>
        </div>
    </div>
</section>

<footer>
    <h2 id="footerName"></h2>
    <p id="footerDescription"></p>
    <p>© <span id="year"></span> <span id="footerCopyright"></span>. All rights reserved.</p>
</footer>

<script>
const data = __DATA__;

function setText(id, value) {
    document.getElementById(id).textContent = value || "";
}

function makeCard(title, description, icon) {
    const card = document.createElement("div");
    card.className = "item-card";

    const iconBox = document.createElement("div");
    iconBox.className = "info-icon";
    iconBox.textContent = icon;

    const heading = document.createElement("h3");
    heading.textContent = title;

    const paragraph = document.createElement("p");
    paragraph.textContent = description;

    card.append(iconBox, heading, paragraph);
    return card;
}

function renderList(elementId, items, icon, description) {
    const container = document.getElementById(elementId);
    container.innerHTML = "";

    if (!Array.isArray(items) || items.length === 0) {
        const empty = document.createElement("p");
        empty.className = "empty-message";
        empty.textContent = "Information will be updated soon.";
        container.appendChild(empty);
        return;
    }

    items.forEach(item => {
        const title = typeof item === "string"
            ? item
            : (item.name || item.title || "Healthcare Service");

        const detail = typeof item === "string"
            ? description
            : (item.description || description);

        container.appendChild(makeCard(title, detail, icon));
    });
}

function setImage(id, path) {
    if (!path) return;

    const image = document.getElementById(id);
    image.src = path;
    image.hidden = false;
}

setText("hospitalName", data.hospital);
setText("footerName", data.hospital);
setText("footerCopyright", data.hospital);
setText("tagline", data.tagline);
setText("description", data.description);
setText("aboutTitle", "Committed to Better Healthcare");
setText("aboutDescription", data.description);
setText("footerDescription", data.description);

setText("topAddress", data.address);
setText("topTimings", data.timings);
setText("contactAddress", data.address);
setText("contactPhone", data.phone);
setText("contactEmail", data.email);
setText("contactTimings", data.timings);

setText("year", new Date().getFullYear());

setImage("logo", data.logo);

if (data.banner) {
    document.querySelector(".hero").style.setProperty(
        "--hero-image",
        "url('" + data.banner.replace(/'/g, "%27") + "')"
    );
} else {
    document.querySelector(".hero").style.setProperty(
        "--hero-image",
        "linear-gradient(120deg,#0B5964,#123A49)"
    );
}

if (data.banner) {
    const aboutImage = document.getElementById("aboutImage");
    aboutImage.innerHTML = "";
    const img = document.createElement("img");
    img.src = data.banner;
    img.alt = "Hospital";
    aboutImage.appendChild(img);
}

const emergencyButton = document.getElementById("emergencyButton");

if (data.emergency) {
    emergencyButton.href = "tel:" + data.emergency.replace(/[^\d+]/g, "");
} else {
    emergencyButton.hidden = true;
}

renderList(
    "departmentList",
    data.departments,
    "✚",
    "Medical department and patient care."
);

renderList(
    "serviceList",
    data.services,
    "♡",
    "Healthcare service provided by our hospital."
);

renderList(
    "doctorList",
    data.doctors,
    "⚕",
    "Medical professional at our hospital."
);

renderList(
    "facilityList",
    data.facilities,
    "✦",
    "Hospital facility for patient comfort."
);

const departmentSelect = document.getElementById("patientDepartment");

data.departments.forEach(department => {
    const option = document.createElement("option");
    option.value = department;
    option.textContent = department;
    departmentSelect.appendChild(option);
});

document.getElementById("appointmentForm").addEventListener(
    "submit",
    function(event) {
        event.preventDefault();

        const patient = {
            hospital: data.hospital,
            patientName: document.getElementById("patientName").value.trim(),
            phone: document.getElementById("patientPhone").value.trim(),
            email: document.getElementById("patientEmail").value.trim(),
            date: document.getElementById("patientDate").value,
            department: departmentSelect.value,
            message: document.getElementById("patientMessage").value.trim(),
            requestedAt: new Date().toLocaleString()
        };

        if (!patient.patientName || !patient.phone || !patient.date) {
            alert("Please fill in all required fields.");
            return;
        }

        const content = [
            "HOSPITAL APPOINTMENT REQUEST",
            "----------------------------",
            "Hospital: " + patient.hospital,
            "Patient Name: " + patient.patientName,
            "Phone: " + patient.phone,
            "Email: " + patient.email,
            "Preferred Date: " + patient.date,
            "Department: " + patient.department,
            "Message: " + patient.message,
            "Requested At: " + patient.requestedAt
        ].join("\n");

        const blob = new Blob([content], {
            type: "text/plain;charset=utf-8"
        });

        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");

        link.href = url;
        link.download = "Hospital-Appointment-Request.txt";
        document.body.appendChild(link);
        link.click();
        link.remove();

        URL.revokeObjectURL(url);

        alert("Appointment request file downloaded successfully.");
        this.reset();
    }
);
</script>

</body>
</html>
"""

    # Replace template values safely.
    replacements = {
        "__HOSPITAL__": html.escape(str(hospital_name)),
        "__PRIMARY__": html.escape(str(primary_color)),
        "__BACKGROUND__": html.escape(str(background_color)),
        "__FONT__": html.escape(str(font_family)),
        "__DATA__": safe_json(data)
    }

    final_html = html_template

    for key, value in replacements.items():
        final_html = final_html.replace(key, value)

    with zipfile.ZipFile(
        zip_buffer,
        "w",
        zipfile.ZIP_DEFLATED
    ) as zip_file:

        zip_file.writestr("index.html", final_html)

        for destination, source in image_files.items():
            zip_file.write(source, destination)

        readme = f"""
{hospital_name} - Healthcare Website
=====================================

Thank you for using AI UNIVERSE.

HOW TO OPEN:
1. Extract this ZIP file.
2. Open the extracted folder.
3. Double-click index.html.
4. The website opens in your browser.

FEATURES:
- Hospital information
- Departments
- Medical services
- Doctors and specialists
- Hospital facilities
- Emergency contact
- Appointment request form
- Contact information
- Responsive mobile layout

APPOINTMENT FORM:
The appointment form downloads a text file to the visitor's device.
It does not automatically send the request to the hospital.

This is a standalone website. No Python server or database is
required to open the exported website.

Generated by AI UNIVERSE.
"""

        zip_file.writestr("README.txt", readme.strip())

    zip_buffer.seek(0)
    return zip_buffer
