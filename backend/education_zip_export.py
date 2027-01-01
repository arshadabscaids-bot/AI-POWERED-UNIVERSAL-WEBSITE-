
import os
import io
import json
import html
import zipfile
from urllib.parse import urlparse, unquote

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
UPLOAD_FOLDER = os.path.join(BASE_DIR, "static", "uploads")


def export_education_zip(website):

    details = website.get("details") or {}
    design = website.get("design") or {}

    college = (
        details.get("organizationName")
        or details.get("companyName")
        or "Your Institution"
    )

    def split_items(value):
        if isinstance(value, list):
            return [str(x).strip() for x in value if str(x).strip()]
        if not value:
            return []
        return [
            x.strip()
            for x in str(value).replace(";", "\n").replace(",", "\n").splitlines()
            if x.strip()
        ]

    courses = split_items(details.get("courses"))
    departments = split_items(details.get("departments"))

    image_files = {}

    def process_image(url):
        if not isinstance(url, str) or not url.strip():
            return ""

        url = url.strip()

        if url.startswith(("http://", "https://", "data:")):
            return url

        prefixes = (
            "/static/uploads/",
            "static/uploads/",
            "/uploads/",
            "uploads/"
        )

        local_path = url

        for prefix in prefixes:
            if url.startswith(prefix):
                local_path = url[len(prefix):]
                break
        else:
            return url

        filename = os.path.basename(unquote(local_path))
        source = os.path.join(UPLOAD_FOLDER, filename)

        if not os.path.isfile(source):
            return ""

        destination = "images/" + filename

        if destination not in image_files:
            with open(source, "rb") as image:
                image_files[destination] = image.read()

        return destination

    logo = process_image(
        details.get("logoUrl")
        or details.get("logo")
        or design.get("logoUrl")
        or ""
    )

    banner = process_image(
        design.get("bannerUrl")
        or details.get("bannerUrl")
        or details.get("banner")
        or website.get("banner")
        or ""
    )

    data = {
        "college": college,
        "heading": design.get("heading") or college,
        "description": (
            design.get("description")
            or details.get("description")
            or "Discover opportunities, develop your knowledge, and build your future with us."
        ),
        "admission": details.get("admission") or "",
        "location": details.get("location") or "",
        "contact": (
            details.get("contact")
            or details.get("phone")
            or details.get("contactNumber")
            or ""
        ),
        "email": details.get("email") or "",
        "courses": courses,
        "departments": departments,
        "logo": logo,
        "banner": banner,
        "buttonText": design.get("buttonText") or "EXPLORE ADMISSIONS",
        "primaryColor": design.get("primaryColor") or "#102c46",
        "backgroundColor": design.get("backgroundColor") or "#f6f8fb",
        "fontFamily": design.get("fontFamily") or 'Arial, sans-serif',
        "headingSize": min(90, max(24, int(design.get("headingSize") or 64))),
        "cardRadius": min(40, max(0, int(design.get("cardRadius") or 12))),
        "heroAlignment": (
            design.get("heroAlignment")
            if design.get("heroAlignment") in ("left", "center", "right")
            else "left"
        )
    }

    safe_json = json.dumps(
        data,
        ensure_ascii=False
    ).replace("</", "<\\/")

    page = r"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>__TITLE__</title>

<style>
:root {
    --primary: __PRIMARY__;
    --background: __BACKGROUND__;
    --accent: #d6a653;
    --radius: __RADIUS__px;
}

* { box-sizing: border-box; }

html { scroll-behavior: smooth; }

body {
    margin: 0;
    font-family: __FONT__;
    color: #26384a;
    background: var(--background);
}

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
    display: flex;
    align-items: center;
    gap: 12px;
    color: var(--primary);
    font-size: 20px;
    font-weight: 850;
    text-decoration: none;
}

.edu-logo {
    width: 45px;
    height: 45px;
    object-fit: contain;
}

.edu-links {
    display: flex;
    gap: 22px;
    flex-wrap: wrap;
}

.edu-links a {
    color: #40546a;
    text-decoration: none;
    font-size: 13px;
    font-weight: 700;
}

.edu-links a:hover { color: var(--primary); }

.edu-hero {
    min-height: 490px;
    padding: 90px 8%;
    display: flex;
    align-items: center;
    color: white;
    background-color: var(--primary);
    background-size: cover;
    background-position: center;
    text-align: __ALIGN__;
}

.edu-hero-content {
    width: 100%;
    max-width: 760px;
    margin: __HERO_MARGIN__;
}

.edu-eyebrow {
    color: #f1c77f;
    font-size: 12px;
    font-weight: 800;
    letter-spacing: 3px;
    text-transform: uppercase;
}

.edu-hero h1 {
    font-size: clamp(30px, 5vw, __HEADING_SIZE__px);
    line-height: 1.12;
    margin: 20px 0;
    overflow-wrap: anywhere;
}

.edu-hero p {
    color: #e0e9f1;
    font-size: 17px;
    line-height: 1.8;
    white-space: pre-line;
}

.edu-button {
    display: inline-block;
    margin-top: 24px;
    padding: 15px 25px;
    background: var(--accent);
    color: #172b40;
    text-decoration: none;
    border-radius: var(--radius);
    font-weight: 800;
}

.edu-section {
    padding: 75px 8%;
    scroll-margin-top: 25px;
}

.edu-heading {
    text-align: center;
    max-width: 700px;
    margin: 0 auto 38px;
}

.edu-heading span {
    color: #b47c27;
    font-size: 11px;
    letter-spacing: 2px;
    font-weight: 850;
    text-transform: uppercase;
}

.edu-heading h2 {
    color: var(--primary);
    font-size: clamp(27px, 3vw, 39px);
    margin: 12px 0;
}

.edu-heading p {
    color: #718093;
    line-height: 1.8;
}

.edu-search-wrap {
    max-width: 520px;
    margin: 0 auto 30px;
}

.edu-search {
    width: 100%;
    padding: 15px 18px;
    border: 1px solid #dce3ea;
    border-radius: var(--radius);
    background: white;
    font-size: 14px;
}

.edu-count {
    text-align: center;
    color: #8793a0;
    font-size: 12px;
    margin-bottom: 25px;
}

.edu-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
    gap: 20px;
}

.edu-card {
    background: white;
    border: 1px solid #e6ebf0;
    border-radius: var(--radius);
    padding: 27px;
    box-shadow: 0 8px 25px #102c4608;
    transition: .25s;
}

.edu-card:hover {
    transform: translateY(-5px);
    border-color: var(--primary);
}

.edu-icon {
    width: 48px;
    height: 48px;
    display: grid;
    place-items: center;
    background: #f7edda;
    border-radius: var(--radius);
    font-size: 23px;
    margin-bottom: 17px;
}

.edu-card h3 {
    color: var(--primary);
    font-size: 17px;
    overflow-wrap: anywhere;
}

.edu-card p {
    color: #7b8795;
    font-size: 13px;
    line-height: 1.7;
}

.edu-empty {
    text-align: center;
    padding: 30px 15px;
    color: #718093;
    background: white;
    border: 1px dashed #dce3ea;
    border-radius: var(--radius);
}

.edu-admission {
    background: var(--primary);
    color: white;
    padding: 65px 8%;
    text-align: center;
}

.edu-admission h2 {
    font-size: clamp(28px, 4vw, 42px);
    color: white;
}

.edu-admission > p {
    max-width: 780px;
    margin: auto;
    color: #d9e3ec;
    line-height: 1.9;
    white-space: pre-line;
}

.edu-form {
    max-width: 680px;
    margin: 40px auto 0;
    padding: 32px;
    background: white;
    color: #26384a;
    border-radius: var(--radius);
    text-align: left;
}

.edu-form h3 {
    color: var(--primary);
    text-align: center;
    font-size: 24px;
}

.edu-form-subtitle {
    text-align: center;
    color: #8190a0;
    font-size: 13px;
    margin-bottom: 25px;
}

.edu-form-group { margin-bottom: 18px; }

.edu-form-group label {
    display: block;
    color: #30475d;
    font-size: 13px;
    font-weight: 750;
    margin-bottom: 8px;
}

.edu-control {
    width: 100%;
    min-height: 47px;
    padding: 12px 14px;
    border: 1px solid #dce3ea;
    border-radius: var(--radius);
    background: #fbfcfe;
    font: inherit;
}

.edu-submit {
    width: 100%;
    padding: 15px;
    border: none;
    border-radius: var(--radius);
    background: var(--accent);
    color: #172b40;
    font-size: 14px;
    font-weight: 850;
    cursor: pointer;
}

.edu-form-message {
    margin-top: 15px;
    padding: 12px;
    background: #e7f7ed;
    color: #16713c;
    border-radius: var(--radius);
    text-align: center;
    font-size: 13px;
}

.edu-contact-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
    gap: 18px;
}

.edu-contact-card {
    padding: 23px;
    background: white;
    border-radius: var(--radius);
    border: 1px solid #e6ebf0;
    overflow-wrap: anywhere;
}

.edu-contact-card strong {
    display: block;
    color: var(--primary);
    margin-bottom: 10px;
}

.edu-contact-card p {
    color: #718093;
    line-height: 1.7;
    font-size: 14px;
}

.edu-contact-card a {
    color: var(--primary);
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
    .edu-form { padding: 23px 17px; }
}
</style>
</head>

<body>

<nav class="edu-nav">
    <a class="edu-brand" href="#home">
        <img id="logo" class="edu-logo" alt="Institution logo" hidden>
        <span id="collegeName"></span>
    </a>

    <div class="edu-links">
        <a href="#home">HOME</a>
        <a href="#courses">COURSES</a>
        <a href="#departments">DEPARTMENTS</a>
        <a href="#admission">ADMISSIONS</a>
        <a href="#contact">CONTACT</a>
    </div>
</nav>

<header class="edu-hero" id="home">
    <div class="edu-hero-content">
        <span class="edu-eyebrow">WELCOME TO OUR INSTITUTION</span>
        <h1 id="heading"></h1>
        <p id="description"></p>
        <a class="edu-button" href="#admission" id="buttonText"></a>
    </div>
</header>

<section class="edu-section" id="courses">
    <div class="edu-heading">
        <span>ACADEMIC EXCELLENCE</span>
        <h2>Explore Our Courses</h2>
        <p>Search and discover the programmes offered by our institution.</p>
    </div>
    <div class="edu-search-wrap">
        <input class="edu-search" id="courseSearch" type="search"
            placeholder="Search courses...">
    </div>
    <div class="edu-count" id="courseCount"></div>
    <div class="edu-grid" id="courseGrid"></div>
</section>

<section class="edu-section" id="departments" style="background:#edf2f7">
    <div class="edu-heading">
        <span>LEARNING COMMUNITIES</span>
        <h2>Our Departments</h2>
        <p>Search and explore our academic departments.</p>
    </div>
    <div class="edu-search-wrap">
        <input class="edu-search" id="departmentSearch" type="search"
            placeholder="Search departments...">
    </div>
    <div class="edu-count" id="departmentCount"></div>
    <div class="edu-grid" id="departmentGrid"></div>
</section>

<section class="edu-admission" id="admission">
    <h2>Admissions</h2>
    <p id="admissionText"></p>

    <div class="edu-form">
        <h3>Admission Enquiry</h3>
        <p class="edu-form-subtitle">
            Fill in your details to prepare an admission enquiry.
        </p>

        <form id="admissionForm">
            <div class="edu-form-group">
                <label for="studentName">Student Name *</label>
                <input class="edu-control" id="studentName"
                    name="studentName" required maxlength="100">
            </div>

            <div class="edu-form-group">
                <label for="studentEmail">Email Address *</label>
                <input class="edu-control" id="studentEmail"
                    name="email" type="email" required maxlength="150">
            </div>

            <div class="edu-form-group">
                <label for="studentPhone">Mobile Number *</label>
                <input class="edu-control" id="studentPhone"
                    name="phone" type="tel" required maxlength="15"
                    pattern="[0-9+() -]{7,15}">
            </div>

            <div class="edu-form-group">
                <label for="studentCourse">Select Course *</label>
                <select class="edu-control" id="studentCourse"
                    name="course" required>
                    <option value="">Choose your interested course</option>
                </select>
            </div>

            <div class="edu-form-group">
                <label for="studentMessage">Additional Message</label>
                <textarea class="edu-control" id="studentMessage"
                    name="message" rows="4" maxlength="1000"></textarea>
            </div>

            <button class="edu-submit" type="submit">
                PREPARE ADMISSION ENQUIRY
            </button>
            <div id="formMessage" role="status"></div>
        </form>
    </div>
</section>

<section class="edu-section" id="contact">
    <div class="edu-heading">
        <span>GET IN TOUCH</span>
        <h2>Contact Our Institution</h2>
        <p>Connect with us for course and admission enquiries.</p>
    </div>

    <div class="edu-contact-grid">
        <div class="edu-contact-card">
            <strong>📍 Location</strong>
            <p id="location"></p>
        </div>
        <div class="edu-contact-card">
            <strong>📞 Contact Number</strong>
            <p id="contact"></p>
        </div>
        <div class="edu-contact-card">
            <strong>✉️ Email Address</strong>
            <p id="email"></p>
        </div>
    </div>
</section>

<footer class="edu-footer">
    <strong id="footerName"></strong>
    <br>
    <span id="footerLocation"></span>
    <br>
    © <span id="year"></span> <span id="footerCopyright"></span>.
    All rights reserved.
</footer>

<script>
const data = __DATA__;

const byId = id => document.getElementById(id);

function setText(id, value) {
    byId(id).textContent = value || "";
}

const college = data.college || "Your Institution";

setText("collegeName", college);
setText("heading", data.heading || college);
setText("description", data.description);
setText("buttonText", (data.buttonText || "EXPLORE ADMISSIONS") + " →");
setText("admissionText", data.admission || "Admission information will be announced soon.");
setText("location", data.location || "Location details not provided.");
setText("footerName", college);
setText("footerCopyright", college);
setText("footerLocation", data.location);
setText("year", new Date().getFullYear());

if (data.logo) {
    byId("logo").src = data.logo;
    byId("logo").hidden = false;
}

if (data.banner) {
    byId("home").style.backgroundImage =
        "linear-gradient(100deg, " + data.primaryColor + "ed, " +
        data.primaryColor + "99), url(" + JSON.stringify(data.banner) + ")";
}

const phone = data.contact || "";
const email = data.email || "";

if (phone) {
    const link = document.createElement("a");
    link.href = "tel:" + phone.replace(/[^\d+]/g, "");
    link.textContent = phone;
    byId("contact").appendChild(link);
} else {
    setText("contact", "Contact details not provided.");
}

if (email) {
    const link = document.createElement("a");
    link.href = "mailto:" + email;
    link.textContent = email;
    byId("email").appendChild(link);
} else {
    setText("email", "Email details not provided.");
}

const courses = Array.isArray(data.courses) ? data.courses : [];
const departments = Array.isArray(data.departments) ? data.departments : [];

function renderCards(items, search, gridId, countId, icon, type) {
    const term = search.toLowerCase().trim();
    const filtered = items.filter(item => item.toLowerCase().includes(term));

    const grid = byId(gridId);
    grid.replaceChildren();

    setText(countId, "Showing " + filtered.length + " of " + items.length + " " + type);

    if (!filtered.length) {
        const empty = document.createElement("div");
        empty.className = "edu-empty";
        empty.textContent = items.length
            ? "No matching " + type + " found. Try another search."
            : type + " information will be updated soon.";
        grid.appendChild(empty);
        return;
    }

    filtered.forEach(item => {
        const card = document.createElement("article");
        card.className = "edu-card";

        const symbol = document.createElement("div");
        symbol.className = "edu-icon";
        symbol.textContent = icon;

        const title = document.createElement("h3");
        title.textContent = item;

        const description = document.createElement("p");
        description.textContent = type === "courses"
            ? "Academic programme offered by " + college + "."
            : "Explore learning opportunities in this department.";

        card.append(symbol, title, description);
        grid.appendChild(card);
    });
}

function updateCourses() {
    renderCards(
        courses, byId("courseSearch").value,
        "courseGrid", "courseCount", "📘", "courses"
    );
}

function updateDepartments() {
    renderCards(
        departments, byId("departmentSearch").value,
        "departmentGrid", "departmentCount", "🏛️", "departments"
    );
}

byId("courseSearch").addEventListener("input", updateCourses);
byId("departmentSearch").addEventListener("input", updateDepartments);

courses.forEach(course => {
    const option = document.createElement("option");
    option.value = course;
    option.textContent = course;
    byId("studentCourse").appendChild(option);
});

byId("admissionForm").addEventListener("submit", event => {
    event.preventDefault();

    const form = new FormData(event.target);
    const enquiry = {
        institution: college,
        studentName: form.get("studentName"),
        email: form.get("email"),
        phone: form.get("phone"),
        course: form.get("course"),
        message: form.get("message"),
        submittedAt: new Date().toLocaleString()
    };

    const content = [
        "ADMISSION ENQUIRY",
        "Institution: " + enquiry.institution,
        "Student: " + enquiry.studentName,
        "Email: " + enquiry.email,
        "Phone: " + enquiry.phone,
        "Course: " + enquiry.course,
        "Message: " + enquiry.message,
        "Date: " + enquiry.submittedAt
    ].join("\n");

    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "Admission-Enquiry.txt";
    link.click();

    URL.revokeObjectURL(url);

    byId("formMessage").className = "edu-form-message";
    setText("formMessage", "Enquiry file downloaded successfully. Please send it to the institution's email address.");
    event.target.reset();
});

updateCourses();
updateDepartments();
</script>

</body>
</html>
"""

    alignment = data["heroAlignment"]

    hero_margin = (
        "0 auto" if alignment == "center"
        else "0 0 0 auto" if alignment == "right"
        else "0"
    )

    replacements = {
        "__TITLE__": html.escape(str(college), quote=True),
        "__PRIMARY__": data["primaryColor"],
        "__BACKGROUND__": data["backgroundColor"],
        "__RADIUS__": str(data["cardRadius"]),
        "__FONT__": data["fontFamily"],
        "__ALIGN__": alignment,
        "__HERO_MARGIN__": hero_margin,
        "__HEADING_SIZE__": str(data["headingSize"]),
        "__DATA__": safe_json
    }

    for key, value in replacements.items():
        page = page.replace(key, str(value))

    buffer = io.BytesIO()

    with zipfile.ZipFile(buffer, "w", zipfile.ZIP_DEFLATED) as archive:

        archive.writestr("index.html", page)

        for filename, content in image_files.items():
            archive.writestr(filename, content)

        readme = f"""
{college} - Education Website
=============================

FILES
-----

index.html
    Main standalone website.

images/
    Uploaded local images.

HOW TO OPEN
-----------

1. Extract this ZIP file.
2. Open the extracted folder.
3. Double-click index.html.
4. The website opens in your browser.

FEATURES
--------

- Responsive education website.
- Institution branding.
- Custom banner and logo.
- Course search.
- Department search.
- Admission enquiry form.
- Contact information.
- Email and telephone links.

ADMISSION FORM
--------------

This is a standalone static website.

The admission form downloads an Admission-Enquiry.txt
file on the visitor's device.

It does not automatically send the enquiry to a server.
The visitor can email the downloaded file to the institution.

Local uploaded images are included in this ZIP.
External image URLs require an internet connection.

Generated for: {college}
"""

        archive.writestr("README.txt", readme)

    buffer.seek(0)
    return buffer
