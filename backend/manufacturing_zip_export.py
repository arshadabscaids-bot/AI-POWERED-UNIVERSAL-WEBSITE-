
import io
import json
import html
import zipfile


def export_manufacturing_zip(website):

    details = website.get("details") or {}
    design = website.get("design") or {}

    def get_value(*keys, default=""):
        for key in keys:
            value = details.get(key)
            if value:
                return value
        return default

    def safe(value):
        return html.escape(str(value or ""))

    company = get_value(
        "organizationName",
        "companyName",
        "businessName",
        "manufacturerName",
        "factoryName",
        default="Industrial Manufacturing"
    )

    tagline = get_value(
        "tagline",
        "description",
        "companyDescription",
        default="Engineering excellence. Manufacturing the future."
    )

    email = get_value("email", "contactEmail")
    phone = get_value("phone", "contactNumber", "mobile")
    address = get_value("address", "location")
    website_url = get_value("website", "websiteUrl")

    products = (
        details.get("products")
        or details.get("manufacturedProducts")
        or []
    )

    machinery = (
        details.get("machinery")
        or details.get("equipment")
        or details.get("machines")
        or []
    )

    industries = (
        details.get("industries")
        or details.get("industrySegments")
        or []
    )

    certifications = (
        details.get("certifications")
        or details.get("qualityCertifications")
        or []
    )

    processes = (
        details.get("processes")
        or details.get("manufacturingProcesses")
        or []
    )

    projects = details.get("projects") or []
    team = details.get("team") or []
    clients = details.get("clients") or []
    faqs = details.get("faqs") or []

    capacity = get_value(
        "productionCapacity",
        "capacity",
        default="Advanced Production"
    )

    experience = get_value(
        "experience",
        "yearsOfExperience",
        default="Quality Driven"
    )

    employees = get_value(
        "employees",
        "employeeCount",
        default="Expert Team"
    )

    primary_color = safe(
        design.get("primaryColor")
        or design.get("primary_color")
        or "#d6a84f"
    )

    def render_cards(items, empty_message, kind="normal"):

        if not isinstance(items, list) or not items:
            return (
                '<div class="empty-card">'
                + safe(empty_message)
                + '</div>'
            )

        output = []

        for item in items:

            if isinstance(item, dict):
                title = (
                    item.get("name")
                    or item.get("title")
                    or item.get("productName")
                    or item.get("machineName")
                    or "Our Expertise"
                )

                description = (
                    item.get("description")
                    or item.get("details")
                    or item.get("category")
                    or "Built with precision and quality."
                )

                image = item.get("image") or item.get("imageUrl") or ""

            else:
                title = str(item)
                description = "Committed to quality and performance."
                image = ""

            image_html = ""

            if image and (
                image.startswith("https://")
                or image.startswith("http://")
                or image.startswith("data:image/")
            ):
                image_html = (
                    f'<img src="{safe(image)}" '
                    f'alt="{safe(title)}" class="card-image">'
                )

            output.append(
                f"""
                <article class="info-card">
                    {image_html}
                    <div class="card-content">
                        <span class="card-number">INDUSTRY / 01</span>
                        <h3>{safe(title)}</h3>
                        <p>{safe(description)}</p>
                    </div>
                </article>
                """
            )

        return "".join(output)

    product_html = render_cards(
        products,
        "Add your manufactured products in the website setup."
    )

    machinery_html = render_cards(
        machinery,
        "Add your machinery and equipment details."
    )

    industry_html = render_cards(
        industries,
        "Add the industries you serve."
    )

    certification_html = render_cards(
        certifications,
        "Add your quality certifications."
    )

    process_html = render_cards(
        processes,
        "Add your manufacturing processes."
    )

    project_html = render_cards(
        projects,
        "Add your completed manufacturing projects."
    )

    team_html = render_cards(
        team,
        "Add your manufacturing team details."
    )

    client_html = render_cards(
        clients,
        "Add your clients and business partners."
    )

    faq_html = ""

    if isinstance(faqs, list) and faqs:

        for faq in faqs:

            if isinstance(faq, dict):
                question = faq.get("question", "Question")
                answer = faq.get("answer", "Contact us for details.")
            else:
                question = str(faq)
                answer = "Contact us for more information."

            faq_html += f"""
            <details class="faq-item">
                <summary>{safe(question)}</summary>
                <p>{safe(answer)}</p>
            </details>
            """

    else:
        faq_html = """
        <details class="faq-item">
            <summary>How can we request a quotation?</summary>
            <p>Use the enquiry form to contact our team.</p>
        </details>
        <details class="faq-item">
            <summary>Do you accept bulk manufacturing orders?</summary>
            <p>Contact our team to discuss your requirements.</p>
        </details>
        """

    html_content = f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<meta name="description" content="{safe(tagline)}">
<title>{safe(company)} | Manufacturing</title>

<style>
:root {{
    --gold: {primary_color};
    --dark: #101820;
    --dark2: #18232d;
    --light: #f4f5f6;
    --text: #25313b;
}}

* {{
    margin: 0;
    padding: 0;
    box-sizing: border-box;
}}

html {{
    scroll-behavior: smooth;
}}

body {{
    font-family: Arial, Helvetica, sans-serif;
    background: var(--light);
    color: var(--text);
    line-height: 1.6;
}}

a {{
    text-decoration: none;
    color: inherit;
}}

header {{
    background: rgba(16,24,32,.97);
    color: white;
    padding: 18px 7%;
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 15px;
    position: sticky;
    top: 0;
    z-index: 100;
}}

.logo {{
    font-size: 21px;
    font-weight: 900;
    letter-spacing: 1px;
}}

.logo span {{
    color: var(--gold);
}}

nav {{
    display: flex;
    gap: 22px;
    flex-wrap: wrap;
}}

nav a {{
    font-size: 13px;
    color: #e2e5e8;
}}

nav a:hover {{
    color: var(--gold);
}}

.hero {{
    min-height: 570px;
    background:
        linear-gradient(110deg, rgba(8,15,22,.96), rgba(8,15,22,.70)),
        radial-gradient(circle at 80% 20%, #4b5660, #101820);
    color: white;
    display: flex;
    align-items: center;
    padding: 85px 9%;
}}

.hero-content {{
    max-width: 780px;
}}

.eyebrow {{
    color: var(--gold);
    font-size: 12px;
    letter-spacing: 4px;
    font-weight: bold;
    text-transform: uppercase;
}}

.hero h1 {{
    font-size: clamp(38px, 7vw, 76px);
    line-height: 1.08;
    margin: 22px 0;
    letter-spacing: -2px;
}}

.hero p {{
    color: #c7cdd2;
    max-width: 600px;
    font-size: 17px;
}}

.btn {{
    display: inline-block;
    background: var(--gold);
    color: #101820;
    padding: 14px 25px;
    font-weight: bold;
    margin-top: 28px;
    border-radius: 3px;
    border: none;
    cursor: pointer;
}}

.btn:hover {{
    opacity: .85;
    transform: translateY(-2px);
}}

section {{
    padding: 85px 8%;
}}

.section-heading {{
    margin-bottom: 35px;
}}

.section-heading span {{
    color: #a47b2f;
    letter-spacing: 3px;
    font-size: 11px;
    font-weight: bold;
}}

.section-heading h2 {{
    color: var(--dark);
    font-size: clamp(28px, 4vw, 43px);
    margin-top: 8px;
}}

.section-heading p {{
    max-width: 650px;
    color: #68737c;
    margin-top: 10px;
}}

.stats {{
    background: var(--gold);
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    padding: 38px 8%;
    gap: 25px;
}}

.stat {{
    text-align: center;
    color: #101820;
}}

.stat h3 {{
    font-size: 27px;
}}

.stat p {{
    font-size: 12px;
    font-weight: bold;
    text-transform: uppercase;
    letter-spacing: 1px;
}}

.grid {{
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 22px;
}}

.info-card {{
    background: white;
    border: 1px solid #e4e7e9;
    overflow: hidden;
    transition: .25s;
}}

.info-card:hover {{
    transform: translateY(-6px);
    box-shadow: 0 15px 35px rgba(0,0,0,.09);
}}

.card-image {{
    width: 100%;
    height: 190px;
    object-fit: cover;
}}

.card-content {{
    padding: 25px;
}}

.card-number {{
    color: #a47b2f;
    font-size: 10px;
    letter-spacing: 2px;
}}

.card-content h3 {{
    color: var(--dark);
    margin: 10px 0;
    font-size: 19px;
}}

.card-content p {{
    color: #69747c;
    font-size: 14px;
}}

.empty-card {{
    background: white;
    border: 1px dashed #c7cdd2;
    padding: 28px;
    color: #68737c;
    grid-column: 1 / -1;
}}

.dark-section {{
    background: var(--dark);
    color: white;
}}

.dark-section .section-heading h2 {{
    color: white;
}}

.dark-section .section-heading p {{
    color: #bdc5cb;
}}

.dark-section .info-card {{
    background: var(--dark2);
    border-color: #35424d;
}}

.dark-section .card-content h3 {{
    color: white;
}}

.dark-section .card-content p {{
    color: #c0c8ce;
}}

.about-grid {{
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 45px;
    align-items: center;
}}

.about-panel {{
    background: var(--dark);
    color: white;
    padding: 40px;
    border-left: 5px solid var(--gold);
}}

.about-panel h3 {{
    font-size: 27px;
    margin-bottom: 15px;
}}

.about-panel p {{
    color: #c5cbd0;
}}

.contact-grid {{
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 40px;
}}

.contact-item {{
    background: white;
    padding: 20px;
    margin: 12px 0;
    border-left: 3px solid var(--gold);
}}

form {{
    background: white;
    padding: 30px;
    box-shadow: 0 10px 35px rgba(0,0,0,.05);
}}

input, textarea, select {{
    width: 100%;
    padding: 14px;
    margin: 9px 0 16px;
    border: 1px solid #dce1e4;
    font: inherit;
    background: #fafafa;
}}

textarea {{
    min-height: 120px;
    resize: vertical;
}}

.faq-item {{
    background: white;
    margin: 12px 0;
    padding: 20px;
    border: 1px solid #e5e8ea;
}}

.faq-item summary {{
    cursor: pointer;
    font-weight: bold;
    color: var(--dark);
}}

.faq-item p {{
    margin-top: 12px;
    color: #68737c;
}}

footer {{
    background: #0a1118;
    color: #b9c1c8;
    padding: 40px 8%;
    text-align: center;
}}

footer strong {{
    color: var(--gold);
}}

@media(max-width:850px) {{
    .grid {{
        grid-template-columns: repeat(2, minmax(0, 1fr));
    }}
    .about-grid, .contact-grid {{
        grid-template-columns: 1fr;
    }}
}}

@media(max-width:560px) {{
    header {{
        padding: 16px 5%;
    }}
    nav {{
        gap: 12px;
    }}
    nav a {{
        font-size: 11px;
    }}
    .hero {{
        padding: 65px 7%;
    }}
    section {{
        padding: 60px 6%;
    }}
    .grid, .stats {{
        grid-template-columns: 1fr;
    }}
}}
</style>
</head>

<body>

<header>
    <div class="logo">INDUSTRIAL<span>.</span></div>
    <nav>
        <a href="#home">Home</a>
        <a href="#about">About</a>
        <a href="#products">Products</a>
        <a href="#machinery">Machinery</a>
        <a href="#quality">Quality</a>
        <a href="#contact">Contact</a>
    </nav>
</header>

<main>

<section class="hero" id="home">
    <div class="hero-content">
        <span class="eyebrow">Precision • Performance • Progress</span>
        <h1>{safe(company)}</h1>
        <p>{safe(tagline)}</p>
        <a class="btn" href="#contact">DISCUSS YOUR PROJECT →</a>
    </div>
</section>

<div class="stats">
    <div class="stat">
        <h3>{safe(experience)}</h3>
        <p>Experience</p>
    </div>
    <div class="stat">
        <h3>{safe(capacity)}</h3>
        <p>Production Capacity</p>
    </div>
    <div class="stat">
        <h3>{safe(employees)}</h3>
        <p>Our Workforce</p>
    </div>
</div>

<section id="about">
    <div class="section-heading">
        <span>WHO WE ARE</span>
        <h2>Built on Engineering Excellence</h2>
        <p>Manufacturing solutions designed around precision, reliability and long-term performance.</p>
    </div>

    <div class="about-grid">
        <div>
            <h3>Turning Ideas Into Industrial Solutions</h3>
            <p>{safe(tagline)}</p>
            <p>Our focus is on manufacturing quality products, improving operational efficiency and delivering dependable solutions for industrial requirements.</p>
            <a class="btn" href="#contact">CONNECT WITH US</a>
        </div>
        <div class="about-panel">
            <h3>Our Manufacturing Vision</h3>
            <p>Combining skilled expertise, modern production methods and quality-focused operations to support industries and customers.</p>
        </div>
    </div>
</section>

<section id="products" class="dark-section">
    <div class="section-heading">
        <span>OUR PORTFOLIO</span>
        <h2>Manufactured Products</h2>
        <p>Explore our product range and manufacturing capabilities.</p>
    </div>
    <div class="grid">{product_html}</div>
</section>

<section id="machinery">
    <div class="section-heading">
        <span>OUR INFRASTRUCTURE</span>
        <h2>Machinery & Equipment</h2>
        <p>Production infrastructure supporting precision and operational efficiency.</p>
    </div>
    <div class="grid">{machinery_html}</div>
</section>

<section id="industries" class="dark-section">
    <div class="section-heading">
        <span>MARKETS WE SERVE</span>
        <h2>Industries We Support</h2>
        <p>Manufacturing solutions for different industrial sectors.</p>
    </div>
    <div class="grid">{industry_html}</div>
</section>

<section id="processes">
    <div class="section-heading">
        <span>HOW WE WORK</span>
        <h2>Manufacturing Processes</h2>
        <p>Structured processes that support consistency and dependable output.</p>
    </div>
    <div class="grid">{process_html}</div>
</section>

<section id="quality" class="dark-section">
    <div class="section-heading">
        <span>OUR COMMITMENT</span>
        <h2>Quality & Certifications</h2>
        <p>Our commitment to quality standards, safety and continuous improvement.</p>
    </div>
    <div class="grid">{certification_html}</div>
</section>

<section id="projects">
    <div class="section-heading">
        <span>OUR WORK</span>
        <h2>Featured Projects</h2>
        <p>Discover selected projects and manufacturing work.</p>
    </div>
    <div class="grid">{project_html}</div>
</section>

<section id="team" class="dark-section">
    <div class="section-heading">
        <span>OUR PEOPLE</span>
        <h2>Our Team</h2>
        <p>Experienced professionals supporting our manufacturing operations.</p>
    </div>
    <div class="grid">{team_html}</div>
</section>

<section id="clients">
    <div class="section-heading">
        <span>OUR NETWORK</span>
        <h2>Clients & Partners</h2>
        <p>Building long-term relationships through reliable manufacturing.</p>
    </div>
    <div class="grid">{client_html}</div>
</section>

<section id="faq" class="dark-section">
    <div class="section-heading">
        <span>HELP CENTER</span>
        <h2>Frequently Asked Questions</h2>
    </div>
    {faq_html}
</section>

<section id="contact">
    <div class="section-heading">
        <span>LET'S BUILD TOGETHER</span>
        <h2>Contact Our Team</h2>
        <p>Share your manufacturing requirements and enquiry details.</p>
    </div>

    <div class="contact-grid">
        <div>
            <div class="contact-item">
                <strong>Company</strong>
                <p>{safe(company)}</p>
            </div>
            <div class="contact-item">
                <strong>Email</strong>
                <p>{safe(email or "Add your email address")}</p>
            </div>
            <div class="contact-item">
                <strong>Phone</strong>
                <p>{safe(phone or "Add your contact number")}</p>
            </div>
            <div class="contact-item">
                <strong>Address</strong>
                <p>{safe(address or "Add your business address")}</p>
            </div>
            <div class="contact-item">
                <strong>Website</strong>
                <p>{safe(website_url or "Add your website URL")}</p>
            </div>
        </div>

        <form id="enquiryForm">
            <h3>Manufacturing Enquiry</h3>

            <label for="name">Your Name</label>
            <input id="name" name="name" required placeholder="Enter your name">

            <label for="email">Email Address</label>
            <input id="email" name="email" type="email" required placeholder="Enter your email">

            <label for="phone">Phone Number</label>
            <input id="phone" name="phone" placeholder="Enter your phone number">

            <label for="requirement">Requirement Type</label>
            <select id="requirement" name="requirement">
                <option>Product Enquiry</option>
                <option>Bulk Manufacturing</option>
                <option>Custom Manufacturing</option>
                <option>Partnership</option>
                <option>Other</option>
            </select>

            <label for="message">Project Details</label>
            <textarea id="message" name="message" required placeholder="Describe your requirements"></textarea>

            <button class="btn" type="submit">DOWNLOAD ENQUIRY DETAILS</button>

            <p style="font-size:12px;color:#68737c;margin-top:12px">
                This standalone form downloads an enquiry text file.
                It does not submit a server request or confirm an order.
            </p>
        </form>
    </div>
</section>

</main>

<footer>
    <h3><strong>{safe(company)}</strong></h3>
    <p>Engineering the future through manufacturing excellence.</p>
    <p style="margin-top:15px">© <span id="year"></span> {safe(company)}. All rights reserved.</p>
</footer>

<script>
document.getElementById("year").textContent = new Date().getFullYear();

document.getElementById("enquiryForm").addEventListener("submit", function(event) {{
    event.preventDefault();

    const form = new FormData(this);
    const content = [
        "MANUFACTURING ENQUIRY",
        "Company: {safe(company)}",
        "Name: " + form.get("name"),
        "Email: " + form.get("email"),
        "Phone: " + form.get("phone"),
        "Requirement: " + form.get("requirement"),
        "Project Details: " + form.get("message")
    ].join("\\n");

    const blob = new Blob([content], {{type: "text/plain"}});
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "manufacturing-enquiry.txt";
    link.click();

    URL.revokeObjectURL(url);
    alert("Your enquiry details have been downloaded. Please send the file to the company by email.");
}});
</script>

</body>
</html>
"""

    zip_buffer = io.BytesIO()

    with zipfile.ZipFile(
        zip_buffer,
        "w",
        zipfile.ZIP_DEFLATED
    ) as zip_file:

        zip_file.writestr(
            "index.html",
            html_content
        )

        readme = f"""
{company} - Manufacturing Website

FILES
-----
index.html

HOW TO OPEN
-----------
1. Extract the downloaded ZIP file.
2. Open index.html in a web browser.

FEATURES
--------
- Premium manufacturing website
- Product catalogue
- Machinery and equipment
- Industries served
- Manufacturing processes
- Quality and certifications
- Projects and team
- Clients and partners
- FAQ section
- Manufacturing enquiry form

IMPORTANT
---------
This is a standalone HTML website.
The enquiry form downloads a text file locally.
It does not submit enquiries to a server or confirm orders.
"""

        zip_file.writestr(
            "README.txt",
            readme.strip()
        )

    zip_buffer.seek(0)

    return zip_buffer
