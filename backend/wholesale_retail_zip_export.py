
import io
import os
import json
import zipfile
import html
from datetime import datetime


def export_wholesale_retail_zip(website):
    details = website.get("details") or {}
    design = website.get("design") or {}

    def get_value(*keys, default=""):
        for key in keys:
            value = details.get(key)
            if value not in (None, ""):
                return value
        return default

    def safe(value):
        return html.escape(str(value or ""))

    def as_list(value):
        if isinstance(value, list):
            return value
        if isinstance(value, str):
            return [
                item.strip()
                for item in value.replace("\n", ",").split(",")
                if item.strip()
            ]
        return []

    def money(value):
        if value in (None, ""):
            return ""
        return safe(value)

    store_name = get_value(
        "organizationName",
        "companyName",
        "businessName",
        "storeName",
        "shopName",
        default="Your Store"
    )

    tagline = get_value(
        "tagline",
        "slogan",
        "subtitle",
        default="Quality products. Better shopping."
    )

    about = get_value(
        "about",
        "description",
        "aboutUs",
        default="Discover quality products, exciting collections and excellent customer service at our store."
    )

    email = get_value("email", "contactEmail")
    phone = get_value("phone", "mobile", "contactNumber")
    address = get_value("address", "location", "storeAddress")
    hours = get_value("openingHours", "businessHours", "workingHours")

    products = as_list(
        get_value("products", "productList", "items", default=[])
    )

    categories = as_list(
        get_value("categories", "productCategories", default=[])
    )

    brands = as_list(
        get_value("brands", "brandList", default=[])
    )

    offers = as_list(
        get_value("offers", "deals", "specialOffers", default=[])
    )

    testimonials = as_list(
        get_value("testimonials", "reviews", default=[])
    )

    faqs = as_list(
        get_value("faqs", "FAQ", default=[])
    )

    primary = design.get("primaryColor", "#c084fc")
    secondary = design.get("secondaryColor", "#171326")
    background = design.get("backgroundColor", "#0c0a14")
    text_color = design.get("textColor", "#f8f5ff")

    logo = get_value("logo", "logoUrl", "logoURL")
    banner = get_value("banner", "bannerImage", "heroImage")

    def render_product(product, index):
        if isinstance(product, str):
            name = product
            description = "Explore this product at our store."
            price = ""
            old_price = ""
            image_url = ""
            category = "Featured"
            stock = ""
        else:
            product = product or {}
            name = product.get("name") or product.get("productName") or f"Product {index + 1}"
            description = product.get("description") or "Explore this product at our store."
            price = product.get("price") or product.get("sellingPrice") or ""
            old_price = product.get("oldPrice") or product.get("originalPrice") or ""
            image_url = product.get("image") or product.get("imageUrl") or ""
            category = product.get("category") or "Featured"
            stock = product.get("stock") or product.get("availability") or ""

        image_html = (
            f'<img src="{safe(image_url)}" alt="{safe(name)}" loading="lazy">'
            if image_url else
            '<div class="product-placeholder">✦</div>'
        )

        price_html = f'<strong>{money(price)}</strong>' if price else ""
        old_html = (
            f'<del>{money(old_price)}</del>'
            if old_price else ""
        )

        stock_html = (
            f'<span class="stock">{safe(stock)}</span>'
            if stock else ""
        )

        return f"""
        <article class="product-card" data-category="{safe(category).lower()}">
            <div class="product-image">
                {image_html}
                <span class="product-tag">{safe(category)}</span>
            </div>
            <div class="product-info">
                <h3>{safe(name)}</h3>
                <p>{safe(description)}</p>
                <div class="price-row">
                    {price_html}
                    {old_html}
                </div>
                {stock_html}
                <button class="product-button"
                    onclick="selectProduct('{safe(name)}')">
                    Enquire Now ↗
                </button>
            </div>
        </article>
        """

    product_html = "".join(
        render_product(product, index)
        for index, product in enumerate(products)
    )

    if not product_html:
        product_html = """
        <div class="empty-state">
            <h3>Our collection is coming soon</h3>
            <p>Contact our store to discover available products.</p>
        </div>
        """

    category_html = "".join(
        f'<button class="filter-button" onclick="filterProducts(\'{safe(category).lower()}\')">{safe(category)}</button>'
        for category in categories
    )

    if categories:
        category_html = (
            '<button class="filter-button active" onclick="filterProducts(\'all\')">All Products</button>'
            + category_html
        )
    else:
        category_html = (
            '<button class="filter-button active" onclick="filterProducts(\'all\')">All Products</button>'
        )

    brand_html = "".join(
        f'<span class="brand-item">{safe(brand)}</span>'
        for brand in brands
    )

    offer_html = "".join(
        f'<div class="offer-card"><span>✦ SPECIAL OFFER</span><h3>{safe(offer if isinstance(offer, str) else offer.get("title", "Special Offer"))}</h3></div>'
        for offer in offers
    )

    testimonial_html = ""
    for item in testimonials:
        if isinstance(item, str):
            review = item
            person = "Customer"
        else:
            item = item or {}
            review = item.get("review") or item.get("message") or item.get("text") or ""
            person = item.get("name") or item.get("customerName") or "Customer"

        testimonial_html += f"""
        <article class="review-card">
            <div class="stars">★★★★★</div>
            <p>"{safe(review)}"</p>
            <strong>{safe(person)}</strong>
        </article>
        """

    faq_html = ""
    for item in faqs:
        if isinstance(item, str):
            question = item
            answer = "Please contact our store for more information."
        else:
            item = item or {}
            question = item.get("question") or item.get("title") or ""
            answer = item.get("answer") or item.get("description") or ""

        faq_html += f"""
        <details class="faq-item">
            <summary>{safe(question)}</summary>
            <p>{safe(answer)}</p>
        </details>
        """

    logo_html = (
        f'<img class="logo-image" src="{safe(logo)}" alt="{safe(store_name)}">'
        if logo else
        f'<span class="logo-symbol">✦</span>'
    )

    hero_style = (
        f'background-image:linear-gradient(90deg,rgba(10,8,18,.95),rgba(10,8,18,.55)),url("{safe(banner)}");'
        if banner else ""
    )

    page = f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>{safe(store_name)} | Official Store</title>
<meta name="description" content="{safe(tagline)}">

<style>
:root {{
    --primary:{safe(primary)};
    --secondary:{safe(secondary)};
    --background:{safe(background)};
    --text:{safe(text_color)};
    --muted:#aaa5b8;
    --card:#171421;
    --border:rgba(255,255,255,.09);
}}

* {{ box-sizing:border-box; margin:0; padding:0; }}

html {{ scroll-behavior:smooth; }}

body {{
    background:var(--background);
    color:var(--text);
    font-family:Arial,Helvetica,sans-serif;
    line-height:1.6;
}}

a {{ color:inherit; text-decoration:none; }}

button {{ font:inherit; cursor:pointer; }}

.navbar {{
    position:sticky;
    top:0;
    z-index:100;
    display:flex;
    align-items:center;
    justify-content:space-between;
    padding:17px 7%;
    background:rgba(12,10,20,.94);
    backdrop-filter:blur(15px);
    border-bottom:1px solid var(--border);
}}

.logo {{
    display:flex;
    align-items:center;
    gap:12px;
    font-size:21px;
    font-weight:800;
}}

.logo-symbol {{ color:var(--primary); font-size:28px; }}

.logo-image {{ width:42px; height:42px; object-fit:contain; }}

.nav-links {{
    display:flex;
    gap:27px;
    color:var(--muted);
    font-size:14px;
}}

.nav-links a:hover {{ color:var(--primary); }}

.nav-cta,.primary-button {{
    background:var(--primary);
    color:#140d20;
    border:0;
    padding:12px 21px;
    border-radius:8px;
    font-weight:800;
}}

.hero {{
    min-height:560px;
    display:flex;
    align-items:center;
    padding:90px 9%;
    background:radial-gradient(circle at 80% 30%,#38224d,transparent 35%),linear-gradient(120deg,#171024,#0c0a14);
    background-size:cover;
    background-position:center;
    {hero_style}
}}

.hero-content {{ max-width:720px; }}

.eyebrow {{
    color:var(--primary);
    font-size:12px;
    letter-spacing:4px;
    font-weight:bold;
    margin-bottom:20px;
}}

.hero h1 {{
    font-size:clamp(40px,6vw,76px);
    line-height:1.08;
    margin-bottom:24px;
}}

.hero p {{
    color:#c4bdce;
    font-size:18px;
    max-width:560px;
    margin-bottom:32px;
}}

.section {{ padding:85px 8%; }}

.section-heading {{ text-align:center; margin-bottom:42px; }}

.section-heading span {{
    color:var(--primary);
    letter-spacing:3px;
    font-size:12px;
    font-weight:bold;
}}

.section-heading h2 {{
    font-size:clamp(28px,4vw,42px);
    margin-top:10px;
}}

.section-heading p {{ color:var(--muted); margin-top:10px; }}

.category-bar {{
    display:flex;
    justify-content:center;
    flex-wrap:wrap;
    gap:12px;
    margin-bottom:35px;
}}

.filter-button {{
    background:var(--card);
    color:var(--text);
    border:1px solid var(--border);
    border-radius:30px;
    padding:10px 20px;
}}

.filter-button.active,.filter-button:hover {{
    background:var(--primary);
    color:#140d20;
}}

.product-grid {{
    display:grid;
    grid-template-columns:repeat(auto-fit,minmax(230px,1fr));
    gap:22px;
}}

.product-card {{
    background:var(--card);
    border:1px solid var(--border);
    border-radius:16px;
    overflow:hidden;
    transition:.3s;
}}

.product-card:hover {{
    transform:translateY(-6px);
    border-color:var(--primary);
}}

.product-image {{
    height:220px;
    background:#211a2e;
    position:relative;
    overflow:hidden;
}}

.product-image img {{
    width:100%;
    height:100%;
    object-fit:cover;
}}

.product-placeholder {{
    display:grid;
    place-items:center;
    height:100%;
    font-size:65px;
    color:var(--primary);
}}

.product-tag {{
    position:absolute;
    top:13px;
    left:13px;
    background:var(--primary);
    color:#160e20;
    padding:5px 11px;
    border-radius:20px;
    font-size:11px;
    font-weight:bold;
}}

.product-info {{ padding:20px; }}

.product-info h3 {{ font-size:19px; margin-bottom:8px; }}

.product-info p {{ color:var(--muted); font-size:13px; min-height:40px; }}

.price-row {{
    display:flex;
    gap:12px;
    align-items:center;
    margin:16px 0;
}}

.price-row strong {{ color:var(--primary); font-size:19px; }}

.price-row del {{ color:#817a8c; font-size:13px; }}

.stock {{ display:block; color:#91d6a2; font-size:12px; margin-bottom:12px; }}

.product-button {{
    width:100%;
    background:transparent;
    color:var(--primary);
    border:1px solid var(--primary);
    padding:11px;
    border-radius:7px;
}}

.product-button:hover {{ background:var(--primary); color:#160e20; }}

.empty-state {{
    grid-column:1/-1;
    text-align:center;
    padding:50px;
    background:var(--card);
    border-radius:15px;
}}

.offer-grid {{
    display:grid;
    grid-template-columns:repeat(auto-fit,minmax(220px,1fr));
    gap:18px;
}}

.offer-card {{
    background:linear-gradient(135deg,#342044,#191325);
    border:1px solid var(--border);
    border-radius:15px;
    padding:30px;
}}

.offer-card span {{ color:var(--primary); font-size:11px; letter-spacing:2px; }}

.offer-card h3 {{ margin-top:14px; font-size:22px; }}

.brand-list {{
    display:flex;
    flex-wrap:wrap;
    justify-content:center;
    gap:15px;
}}

.brand-item {{
    padding:16px 28px;
    background:var(--card);
    border:1px solid var(--border);
    border-radius:10px;
    font-weight:bold;
}}

.about-grid {{
    display:grid;
    grid-template-columns:1fr 1fr;
    gap:45px;
    align-items:center;
}}

.about-panel {{
    background:linear-gradient(145deg,#30203e,#171321);
    border:1px solid var(--border);
    border-radius:18px;
    padding:40px;
}}

.about-panel h3 {{ font-size:28px; margin-bottom:15px; }}

.about-panel p {{ color:var(--muted); }}

.review-grid {{
    display:grid;
    grid-template-columns:repeat(auto-fit,minmax(240px,1fr));
    gap:20px;
}}

.review-card {{
    background:var(--card);
    border:1px solid var(--border);
    border-radius:14px;
    padding:25px;
}}

.stars {{ color:var(--primary); letter-spacing:4px; }}

.review-card p {{ margin:15px 0; color:var(--muted); }}

.faq-container {{ max-width:800px; margin:auto; }}

.faq-item {{
    padding:19px;
    margin-bottom:12px;
    background:var(--card);
    border:1px solid var(--border);
    border-radius:10px;
}}

.faq-item summary {{ cursor:pointer; font-weight:bold; }}

.faq-item p {{ color:var(--muted); margin-top:12px; }}

.contact-grid {{
    display:grid;
    grid-template-columns:1fr 1fr;
    gap:35px;
}}

.contact-info p {{ color:var(--muted); margin:15px 0; }}

.contact-form {{
    background:var(--card);
    padding:28px;
    border:1px solid var(--border);
    border-radius:15px;
}}

.contact-form input,.contact-form textarea {{
    width:100%;
    margin:9px 0;
    padding:14px;
    background:#0e0c16;
    color:white;
    border:1px solid var(--border);
    border-radius:8px;
}}

.contact-form textarea {{ min-height:120px; resize:vertical; }}

.contact-form button {{
    width:100%;
    margin-top:10px;
}}

footer {{
    padding:35px 8%;
    background:#08070d;
    border-top:1px solid var(--border);
    color:var(--muted);
    text-align:center;
}}

@media(max-width:750px) {{
    .nav-links {{ display:none; }}
    .navbar {{ padding:15px 5%; }}
    .hero {{ min-height:480px; padding:70px 7%; }}
    .section {{ padding:65px 6%; }}
    .about-grid,.contact-grid {{ grid-template-columns:1fr; }}
}}
</style>
</head>

<body>

<header class="navbar">
    <a href="#" class="logo">
        {logo_html}
        <span>{safe(store_name)}</span>
    </a>

    <nav class="nav-links">
        <a href="#home">Home</a>
        <a href="#products">Products</a>
        <a href="#offers">Offers</a>
        <a href="#about">About</a>
        <a href="#contact">Contact</a>
    </nav>

    <a href="#contact" class="nav-cta">Contact Us ↗</a>
</header>

<section class="hero" id="home">
    <div class="hero-content">
        <div class="eyebrow">DISCOVER OUR COLLECTION</div>
        <h1>{safe(tagline)}</h1>
        <p>{safe(about)}</p>
        <a href="#products" class="primary-button">Explore Products ↗</a>
    </div>
</section>

<section class="section" id="products">
    <div class="section-heading">
        <span>OUR COLLECTION</span>
        <h2>Explore Our Products</h2>
        <p>Discover products selected for quality and value.</p>
    </div>

    <div class="category-bar">
        {category_html}
    </div>

    <div class="product-grid" id="productGrid">
        {product_html}
    </div>
</section>

<section class="section" id="offers">
    <div class="section-heading">
        <span>EXCLUSIVE DEALS</span>
        <h2>Special Offers</h2>
        <p>Explore our latest offers and shopping opportunities.</p>
    </div>

    <div class="offer-grid">
        {offer_html or '<div class="empty-state"><h3>Exciting offers coming soon</h3></div>'}
    </div>
</section>

<section class="section" id="brands">
    <div class="section-heading">
        <span>OUR PARTNERS</span>
        <h2>Brands We Work With</h2>
    </div>

    <div class="brand-list">
        {brand_html or '<span class="brand-item">Quality Products</span>'}
    </div>
</section>

<section class="section" id="about">
    <div class="about-grid">
        <div>
            <div class="eyebrow">ABOUT OUR STORE</div>
            <h2 style="font-size:38px;margin-bottom:20px;">Shopping Made Better.</h2>
            <p style="color:var(--muted);">{safe(about)}</p>
            <br>
            <a href="#contact" class="primary-button">Connect With Us ↗</a>
        </div>

        <div class="about-panel">
            <h3>{safe(store_name)}</h3>
            <p>{safe(tagline)}</p>
            <p style="margin-top:20px;">A customer-focused shopping experience built around quality, trust and value.</p>
        </div>
    </div>
</section>

<section class="section" id="reviews">
    <div class="section-heading">
        <span>CUSTOMER STORIES</span>
        <h2>What Customers Say</h2>
    </div>

    <div class="review-grid">
        {testimonial_html or '<div class="empty-state">Your customer reviews will appear here.</div>'}
    </div>
</section>

<section class="section" id="faq">
    <div class="section-heading">
        <span>HELP CENTER</span>
        <h2>Frequently Asked Questions</h2>
    </div>

    <div class="faq-container">
        {faq_html or '<div class="empty-state">Contact our store for assistance and product information.</div>'}
    </div>
</section>

<section class="section" id="contact">
    <div class="section-heading">
        <span>GET IN TOUCH</span>
        <h2>Contact Our Store</h2>
        <p>Have a question? Send us an enquiry.</p>
    </div>

    <div class="contact-grid">
        <div class="contact-info">
            <h3>Let's Connect</h3>
            <p>🏬 Store: {safe(store_name)}</p>
            <p>📍 Address: {safe(address or "Contact us for store location")}</p>
            <p>📞 Phone: {safe(phone or "Contact number not provided")}</p>
            <p>✉ Email: {safe(email or "Email not provided")}</p>
            <p>🕒 Business Hours: {safe(hours or "Please contact us for opening hours")}</p>
        </div>

        <form class="contact-form" id="enquiryForm">
            <h3>Send an Enquiry</h3>
            <input id="customerName" placeholder="Your Name" required>
            <input id="customerEmail" type="email" placeholder="Your Email" required>
            <input id="customerPhone" placeholder="Phone Number">
            <input id="selectedProduct" placeholder="Product / Subject">
            <textarea id="customerMessage" placeholder="Your Message" required></textarea>
            <button type="submit" class="primary-button">Submit Enquiry ↗</button>
        </form>
    </div>
</section>

<footer>
    <h3>{safe(store_name)}</h3>
    <p>{safe(tagline)}</p>
    <p style="margin-top:12px;">© <span id="year"></span> {safe(store_name)}. All rights reserved.</p>
    <p style="font-size:11px;margin-top:8px;">Created with AI UNIVERSE Website Generator</p>
</footer>

<script>
document.getElementById("year").textContent = new Date().getFullYear();

function filterProducts(category) {{
    const cards = document.querySelectorAll(".product-card");

    cards.forEach(card => {{
        const itemCategory = (card.dataset.category || "").toLowerCase();
        card.style.display =
            category === "all" || itemCategory === category
            ? ""
            : "none";
    }});

    document.querySelectorAll(".filter-button").forEach(button => {{
        button.classList.remove("active");
    }});

    if (event && event.target) {{
        event.target.classList.add("active");
    }}
}}

function selectProduct(name) {{
    document.getElementById("selectedProduct").value = name;
    document.getElementById("contact").scrollIntoView({{
        behavior:"smooth"
    }});
}}

document.getElementById("enquiryForm").addEventListener("submit", function(event) {{
    event.preventDefault();

    const data = {{
        store: {json.dumps(str(store_name))},
        name: document.getElementById("customerName").value,
        email: document.getElementById("customerEmail").value,
        phone: document.getElementById("customerPhone").value,
        product: document.getElementById("selectedProduct").value,
        message: document.getElementById("customerMessage").value,
        submittedAt: new Date().toLocaleString()
    }};

    const content =
        "STORE ENQUIRY\\n" +
        "--------------------\\n" +
        Object.entries(data)
            .map(([key, value]) => key + ": " + value)
            .join("\\n");

    const blob = new Blob([content], {{type:"text/plain"}});
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "store-enquiry.txt";
    link.click();

    URL.revokeObjectURL(url);

    alert("Enquiry file downloaded successfully. Please send it to the store.");
    this.reset();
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
    ) as archive:

        archive.writestr("index.html", page)

        readme = f"""
{store_name} - Wholesale & Retail Website

HOW TO OPEN:
1. Extract this ZIP file.
2. Open index.html in your browser.

This is a standalone HTML website.
No React installation or backend server is required.

Note:
The enquiry form downloads an enquiry text file locally.
It does not automatically send enquiries to a server.
"""

        archive.writestr("README.txt", readme)

    zip_buffer.seek(0)
    return zip_buffer
