
import os
import io
import json
import html
import zipfile
import shutil
from urllib.parse import urlparse, unquote


BASE_DIR = os.path.dirname(os.path.abspath(__file__))
UPLOAD_FOLDER = os.path.join(BASE_DIR, "static", "uploads")


def safe_text(value):
    if value is None:
        return ""
    if isinstance(value, (dict, list)):
        return ""
    return html.escape(str(value))


def safe_json(value):
    return json.dumps(value, ensure_ascii=False).replace(
        "</", "<\\/"
    )


def get_list(value):
    if isinstance(value, list):
        return value
    if isinstance(value, str) and value.strip():
        return [x.strip() for x in value.split(",") if x.strip()]
    return []


def item_value(item, *keys):
    if isinstance(item, dict):
        for key in keys:
            value = item.get(key)
            if value:
                return str(value)
        return ""
    return str(item) if item is not None else ""


def render_cards(items, title_keys, description_keys=None):
    description_keys = description_keys or (
        "description", "details", "about", "content"
    )

    output = ""

    for item in get_list(items):
        title = item_value(item, *title_keys)
        description = item_value(item, *description_keys)

        if not title:
            continue

        output += f"""
        <article class="card">
            <h3>{safe_text(title)}</h3>
            <p>{safe_text(description)}</p>
        </article>
        """

    return output


def image_path(value):
    if not value:
        return None

    value = str(value).strip()

    if value.startswith(("http://", "https://", "data:")):
        return None

    parsed = urlparse(value)
    relative = unquote(parsed.path).lstrip("/")

    candidates = [
        os.path.join(BASE_DIR, relative),
        os.path.join(UPLOAD_FOLDER, os.path.basename(relative)),
    ]

    for path in candidates:
        if os.path.isfile(path):
            return path

    return None


def export_business_zip(website):

    details = website.get("details") or {}
    design = website.get("design") or {}

    company = (
        details.get("organizationName")
        or details.get("companyName")
        or "Our Business"
    )

    tagline = details.get("tagline") or ""
    business_type = details.get("businessType") or "Business"
    about = details.get("about") or ""
    why_choose = details.get("whyChooseUs") or ""

    primary = design.get("primaryColor") or "#b88645"
    background = design.get("backgroundColor") or "#101114"
    heading = design.get("heading") or company
    description = design.get("description") or tagline
    button_text = design.get("buttonText") or "Contact Us"

    heading_size = design.get("headingSize") or "48px"
    card_radius = design.get("cardRadius") or "16px"
    font_family = design.get("fontFamily") or "Arial, sans-serif"

    contact = details.get("contact") or ""
    email = details.get("email") or ""
    location = details.get("location") or ""
    business_hours = details.get("businessHours") or ""

    services = render_cards(
        details.get("services"),
        ("name", "title", "serviceName"),
        ("description", "details")
    )

    products = render_cards(
        details.get("products"),
        ("name", "title", "productName"),
        ("description", "details")
    )

    industries = render_cards(
        details.get("industries"),
        ("name", "title", "industry"),
        ("description", "details")
    )

    process = render_cards(
        details.get("process"),
        ("name", "title", "step"),
        ("description", "details")
    )

    achievements = render_cards(
        details.get("achievements"),
        ("name", "title", "achievement"),
        ("description", "details")
    )

    certifications = render_cards(
        details.get("certifications"),
        ("name", "title", "certification"),
        ("description", "details")
    )

    team = render_cards(
        details.get("team"),
        ("name", "title", "memberName"),
        ("role", "position", "designation")
    )

    clients = render_cards(
        details.get("clients"),
        ("name", "title", "companyName"),
        ("description", "details")
    )

    testimonials = render_cards(
        details.get("testimonials"),
        ("name", "customerName", "author"),
        ("message", "review", "feedback")
    )

    pricing = render_cards(
        details.get("pricing"),
        ("name", "title", "plan"),
        ("price", "description", "details")
    )

    faq = render_cards(
        details.get("faq"),
        ("question", "title", "name"),
        ("answer", "description", "details")
    )

    why_cards = render_cards(
        get_list(why_choose),
        ("name", "title"),
        ("description", "details")
    )

    if not why_cards and why_choose:
        why_cards = f'<p>{safe_text(why_choose)}</p>'

    def section(title, content, section_id):
        if not content:
            return ""
        return f"""
        <section id="{section_id}" class="section">
            <div class="section-heading">
                <span>DISCOVER MORE</span>
                <h2>{title}</h2>
            </div>
            <div class="grid">{content}</div>
        </section>
        """

    sections = ""

    sections += section("Our Services", services, "services")
    sections += section("Our Products", products, "products")
    sections += section("Industries We Serve", industries, "industries")
    sections += section("Our Process", process, "process")
    sections += section("Our Achievements", achievements, "achievements")
    sections += section("Certifications", certifications, "certifications")
    sections += section("Meet Our Team", team, "team")
    sections += section("Our Clients", clients, "clients")
    sections += section("Client Testimonials", testimonials, "testimonials")
    sections += section("Pricing & Plans", pricing, "pricing")
    sections += section("Frequently Asked Questions", faq, "faq")

    if why_cards:
        sections += section("Why Choose Us", why_cards, "why-us")

    logo = design.get("logoUrl") or ""
    banner = (
        design.get("bannerUrl")
        or website.get("banner")
        or ""
    )

    image_files = {}

    def prepare_image(value, filename):
        path = image_path(value)

        if path:
            extension = os.path.splitext(path)[1] or ".jpg"
            target = f"images/{filename}{extension}"
            image_files[target] = path
            return target

        if value and str(value).startswith(("http://", "https://")):
            return safe_text(value)

        return ""

    logo_url = prepare_image(logo, "logo")
    banner_url = prepare_image(banner, "banner")

    logo_html = (
        f'<img class="logo" src="{logo_url}" alt="Company Logo">'
        if logo_url else f'<span class="logo-text">{safe_text(company)}</span>'
    )

    hero_background = (
        f'background-image:linear-gradient(90deg,rgba(0,0,0,.85),rgba(0,0,0,.45)),url("{banner_url}");'
        if banner_url else ""
    )

    social_links = details.get("socialLinks") or {}

    social_html = ""

    if isinstance(social_links, dict):
        for name, url in social_links.items():
            if url:
                social_html += (
                    f'<a href="{safe_text(url)}" target="_blank" '
                    f'rel="noopener noreferrer">{safe_text(name)}</a>'
                )
    elif isinstance(social_links, list):
        for item in social_links:
            name = item_value(item, "name", "platform", "title")
            url = item_value(item, "url", "link")
            if name and url:
                social_html += (
                    f'<a href="{safe_text(url)}" target="_blank" '
                    f'rel="noopener noreferrer">{safe_text(name)}</a>'
                )

    details_json = safe_json({
        "company": company,
        "contact": contact,
        "email": email,
        "location": location,
    })

    html_content = """<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<meta name="description" content="__DESCRIPTION__">
<title>__COMPANY__</title>

<style>
:root {
    --primary: __PRIMARY__;
    --background: __BACKGROUND__;
    --radius: __RADIUS__;
}

* {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
    scroll-behavior: smooth;
}

body {
    font-family: __FONT__;
    background: var(--background);
    color: #f5f5f5;
    line-height: 1.7;
}

a {
    color: inherit;
    text-decoration: none;
}

nav {
    min-height: 76px;
    padding: 15px 7%;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 20px;
    flex-wrap: wrap;
    background: #111;
    border-bottom: 1px solid #333;
}

.logo {
    width: 55px;
    height: 55px;
    object-fit: contain;
}

.logo-text {
    font-size: 21px;
    font-weight: bold;
    color: var(--primary);
}

.nav-links {
    display: flex;
    gap: 22px;
    flex-wrap: wrap;
    font-size: 14px;
}

.nav-links a:hover {
    color: var(--primary);
}

.hero {
    min-height: 550px;
    padding: 100px 8%;
    display: flex;
    align-items: center;
    background-color: #191919;
    background-size: cover;
    background-position: center;
}

.hero-content {
    max-width: 750px;
}

.eyebrow {
    color: var(--primary);
    font-weight: bold;
    letter-spacing: 4px;
    font-size: 12px;
}

.hero h1 {
    font-size: __HEADING_SIZE__;
    line-height: 1.15;
    margin: 22px 0;
}

.hero p {
    font-size: 18px;
    color: #ddd;
    max-width: 650px;
}

.btn {
    display: inline-block;
    margin-top: 30px;
    padding: 14px 28px;
    border-radius: 5px;
    background: var(--primary);
    color: #111;
    font-weight: bold;
}

.section {
    padding: 85px 8%;
}

.section-heading {
    text-align: center;
    margin-bottom: 40px;
}

.section-heading span {
    color: var(--primary);
    font-size: 12px;
    letter-spacing: 3px;
}

.section-heading h2 {
    font-size: 34px;
    margin-top: 10px;
}

.about {
    max-width: 900px;
    margin: auto;
    text-align: center;
    color: #ccc;
    font-size: 17px;
}

.grid {
    display: grid;
    grid-template-columns: repeat(auto-fit,minmax(220px,1fr));
    gap: 22px;
}

.card {
    background: #1d1f22;
    padding: 28px;
    border: 1px solid #333;
    border-radius: var(--radius);
    transition: .3s;
}

.card:hover {
    transform: translateY(-5px);
    border-color: var(--primary);
}

.card h3 {
    color: var(--primary);
    margin-bottom: 12px;
}

.card p {
    color: #bbb;
    white-space: pre-line;
}

.contact {
    background: #17191c;
}

.contact-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit,minmax(220px,1fr));
    gap: 20px;
}

.contact-box {
    padding: 25px;
    border: 1px solid #333;
    border-radius: var(--radius);
}

.contact-box h3 {
    color: var(--primary);
    margin-bottom: 10px;
}

.contact-form {
    max-width: 700px;
    margin: 40px auto 0;
}

.contact-form input,
.contact-form textarea {
    display: block;
    width: 100%;
    padding: 14px;
    margin: 12px 0;
    background: #242629;
    color: white;
    border: 1px solid #444;
    border-radius: 6px;
    font: inherit;
}

.contact-form button {
    border: 0;
    cursor: pointer;
    padding: 14px 28px;
    background: var(--primary);
    color: #111;
    font-weight: bold;
    border-radius: 5px;
}

footer {
    padding: 30px 8%;
    text-align: center;
    color: #999;
    background: #0b0b0b;
}

.socials {
    display: flex;
    justify-content: center;
    gap: 20px;
    flex-wrap: wrap;
    margin-top: 25px;
}

.socials a {
    color: var(--primary);
}

@media(max-width:700px) {
    .hero {
        min-height: 430px;
        padding: 70px 7%;
    }

    .hero h1 {
        font-size: 38px;
    }

    .section {
        padding: 60px 6%;
    }

    .section-heading h2 {
        font-size: 27px;
    }

    .nav-links {
        gap: 12px;
    }
}
</style>
</head>

<body>

<nav>
    <div>__LOGO__</div>
    <div class="nav-links">
        <a href="#home">Home</a>
        <a href="#about">About</a>
        <a href="#services">Services</a>
        <a href="#products">Products</a>
        <a href="#contact">Contact</a>
    </div>
</nav>

<header class="hero" id="home" style="__HERO_BACKGROUND__">
    <div class="hero-content">
        <span class="eyebrow">__BUSINESS_TYPE__</span>
        <h1>__HEADING__</h1>
        <p>__TAGLINE__</p>
        <a class="btn" href="#contact">__BUTTON_TEXT__</a>
    </div>
</header>

<section class="section" id="about">
    <div class="section-heading">
        <span>WHO WE ARE</span>
        <h2>About Our Company</h2>
    </div>
    <div class="about">
        <p>__ABOUT__</p>
    </div>
</section>

__SECTIONS__

<section class="section contact" id="contact">
    <div class="section-heading">
        <span>GET IN TOUCH</span>
        <h2>Contact Our Business</h2>
    </div>

    <div class="contact-grid">
        <div class="contact-box">
            <h3>Phone</h3>
            <p>__CONTACT__</p>
        </div>
        <div class="contact-box">
            <h3>Email</h3>
            <p>__EMAIL__</p>
        </div>
        <div class="contact-box">
            <h3>Location</h3>
            <p>__LOCATION__</p>
        </div>
        <div class="contact-box">
            <h3>Business Hours</h3>
            <p>__BUSINESS_HOURS__</p>
        </div>
    </div>

    <form class="contact-form" id="enquiryForm">
        <h2>Send an Enquiry</h2>
        <input name="customerName" placeholder="Your Name" required>
        <input name="email" type="email" placeholder="Your Email" required>
        <input name="phone" type="tel" placeholder="Phone Number" required>
        <input name="subject" placeholder="Subject">
        <textarea name="message" rows="5" placeholder="Your Message" required></textarea>
        <button type="submit">Send Enquiry</button>
        <p id="formStatus" aria-live="polite"></p>
    </form>

    <div class="socials">__SOCIAL_LINKS__</div>
</section>

<footer>
    <p>© <span id="year"></span> __COMPANY__. All Rights Reserved.</p>
    <p>Designed with AI UNIVERSE</p>
</footer>

<script>
const businessInfo = __DETAILS_JSON__;

document.getElementById("year").textContent =
    new Date().getFullYear();

document.getElementById("enquiryForm").addEventListener("submit", function(event) {
    event.preventDefault();

    const form = event.target;
    const data = new FormData(form);

    const enquiry = {
        customerName: data.get("customerName"),
        email: data.get("email"),
        phone: data.get("phone"),
        subject: data.get("subject"),
        message: data.get("message"),
        business: businessInfo.company,
        contact: businessInfo.contact,
        businessEmail: businessInfo.email
    };

    const content =
        "BUSINESS ENQUIRY\\n" +
        "================\\n\\n" +
        "Business: " + enquiry.business + "\\n" +
        "Name: " + enquiry.customerName + "\\n" +
        "Email: " + enquiry.email + "\\n" +
        "Phone: " + enquiry.phone + "\\n" +
        "Subject: " + enquiry.subject + "\\n" +
        "Message: " + enquiry.message + "\\n";

    const blob = new Blob([content], {type: "text/plain"});
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "Business-Enquiry.txt";
    link.click();

    URL.revokeObjectURL(url);

    document.getElementById("formStatus").textContent =
        "Enquiry saved successfully. Please share the downloaded file with the business.";

    form.reset();
});
</script>

</body>
</html>
"""

    replacements = {
        "__DESCRIPTION__": safe_text(description),
        "__COMPANY__": safe_text(company),
        "__PRIMARY__": safe_text(primary),
        "__BACKGROUND__": safe_text(background),
        "__RADIUS__": safe_text(card_radius),
        "__FONT__": safe_text(font_family),
        "__HEADING_SIZE__": safe_text(heading_size),
        "__LOGO__": logo_html,
        "__HERO_BACKGROUND__": hero_background,
        "__BUSINESS_TYPE__": safe_text(business_type),
        "__HEADING__": safe_text(heading),
        "__TAGLINE__": safe_text(tagline or description),
        "__BUTTON_TEXT__": safe_text(button_text),
        "__ABOUT__": safe_text(about),
        "__SECTIONS__": sections,
        "__CONTACT__": safe_text(contact),
        "__EMAIL__": safe_text(email),
        "__LOCATION__": safe_text(location),
        "__BUSINESS_HOURS__": safe_text(business_hours),
        "__SOCIAL_LINKS__": social_html,
        "__DETAILS_JSON__": details_json,
    }

    for key, value in replacements.items():
        html_content = html_content.replace(key, value)

    zip_buffer = io.BytesIO()

    with zipfile.ZipFile(zip_buffer, "w", zipfile.ZIP_DEFLATED) as zip_file:

        zip_file.writestr("index.html", html_content)

        for archive_path, source_path in image_files.items():
            zip_file.write(source_path, archive_path)

        readme = f"""
{company} - Business Website

Created using AI UNIVERSE.

Instructions:
1. Extract this ZIP file.
2. Open index.html in a web browser.
3. Your website works as a standalone website.

Note:
The enquiry form downloads a text file locally.
It does not automatically submit enquiries to the original Flask server.
"""
        zip_file.writestr("README.txt", readme)

    zip_buffer.seek(0)
    return zip_buffer
