
import io
import json
import zipfile
import html


def export_restaurant_zip(website):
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

    restaurant = get_value(
        "organizationName",
        "restaurantName",
        "businessName",
        "companyName",
        default="Your Restaurant"
    )

    tagline = get_value(
        "tagline",
        "slogan",
        "subtitle",
        default="A memorable dining experience"
    )

    about = get_value(
        "about",
        "description",
        "aboutUs",
        default="Experience delicious food, quality ingredients and warm hospitality at our restaurant."
    )

    chef = get_value("chefName", "headChef", default="Our Expert Chefs")
    cuisine = get_value("cuisine", "cuisineType", default="Multi-Cuisine")
    phone = get_value("phone", "mobile", "contactNumber")
    email = get_value("email", "contactEmail")
    address = get_value("address", "location", "restaurantAddress")
    hours = get_value("openingHours", "businessHours", "workingHours")

    menu = as_list(
        get_value("menu", "menuItems", "foodItems", "products", default=[])
    )

    categories = as_list(
        get_value("categories", "menuCategories", "foodCategories", default=[])
    )

    offers = as_list(
        get_value("offers", "specialOffers", "deals", default=[])
    )

    gallery = as_list(
        get_value("gallery", "foodGallery", "images", default=[])
    )

    testimonials = as_list(
        get_value("testimonials", "reviews", default=[])
    )

    faqs = as_list(
        get_value("faqs", "FAQ", default=[])
    )

    primary = design.get("primaryColor", "#d69b55")
    secondary = design.get("secondaryColor", "#24170f")
    background = design.get("backgroundColor", "#100d0a")
    text_color = design.get("textColor", "#fff8ef")

    hero_image = get_value("banner", "bannerImage", "heroImage")
    logo = get_value("logo", "logoUrl", "logoURL")

    def render_menu_item(item, index):
        if isinstance(item, str):
            name = item
            description = "Prepared with care using quality ingredients."
            price = ""
            category = "Special"
            image = ""
            popular = False
        else:
            item = item or {}
            name = (
                item.get("name")
                or item.get("itemName")
                or item.get("foodName")
                or f"Menu Item {index + 1}"
            )
            description = item.get("description") or "Prepared fresh with quality ingredients."
            price = item.get("price") or item.get("sellingPrice") or ""
            category = item.get("category") or "Special"
            image = item.get("image") or item.get("imageUrl") or ""
            popular = item.get("popular", False)

        image_html = (
            f'<img src="{safe(image)}" alt="{safe(name)}" loading="lazy">'
            if image else
            '<div class="food-placeholder">✦</div>'
        )

        popular_html = '<span class="popular-tag">POPULAR</span>' if popular else ""

        price_html = (
            f'<strong>{safe(price)}</strong>'
            if price else
            '<strong>Contact for price</strong>'
        )

        return f"""
        <article class="menu-card" data-category="{safe(category).lower()}">
            <div class="food-image">
                {image_html}
                {popular_html}
            </div>
            <div class="menu-info">
                <span class="food-category">{safe(category)}</span>
                <h3>{safe(name)}</h3>
                <p>{safe(description)}</p>
                <div class="menu-bottom">
                    {price_html}
                    <button onclick="selectFood('{safe(name)}')">Order / Enquire ↗</button>
                </div>
            </div>
        </article>
        """

    menu_html = "".join(
        render_menu_item(item, index)
        for index, item in enumerate(menu)
    )

    if not menu_html:
        menu_html = """
        <div class="empty-state">
            <h3>Our menu is being prepared</h3>
            <p>Contact us to discover today's special dishes.</p>
        </div>
        """

    category_html = (
        '<button class="filter active" onclick="filterMenu(\'all\',this)">All</button>'
    )

    for category in categories:
        category_html += (
            f'<button class="filter" onclick="filterMenu(\'{safe(category).lower()}\',this)">'
            f'{safe(category)}</button>'
        )

    offer_html = ""
    for offer in offers:
        if isinstance(offer, str):
            title = offer
            description = "Ask our team for more details."
        else:
            offer = offer or {}
            title = offer.get("title") or offer.get("name") or "Special Offer"
            description = offer.get("description") or ""

        offer_html += f"""
        <article class="offer-card">
            <span>✦ EXCLUSIVE OFFER</span>
            <h3>{safe(title)}</h3>
            <p>{safe(description)}</p>
        </article>
        """

    gallery_html = ""
    for image in gallery:
        if isinstance(image, str):
            image_url = image
            image_alt = "Restaurant food gallery"
        else:
            image = image or {}
            image_url = image.get("image") or image.get("imageUrl") or ""
            image_alt = image.get("title") or "Restaurant gallery"

        if image_url:
            gallery_html += f"""
            <div class="gallery-item">
                <img src="{safe(image_url)}" alt="{safe(image_alt)}" loading="lazy">
            </div>
            """

    testimonial_html = ""
    for review in testimonials:
        if isinstance(review, str):
            message = review
            person = "Customer"
        else:
            review = review or {}
            message = review.get("review") or review.get("message") or review.get("text") or ""
            person = review.get("name") or review.get("customerName") or "Customer"

        testimonial_html += f"""
        <article class="review-card">
            <div class="stars">★★★★★</div>
            <p>"{safe(message)}"</p>
            <strong>{safe(person)}</strong>
        </article>
        """

    faq_html = ""
    for faq in faqs:
        if isinstance(faq, str):
            question = faq
            answer = "Please contact our restaurant for more information."
        else:
            faq = faq or {}
            question = faq.get("question") or faq.get("title") or ""
            answer = faq.get("answer") or faq.get("description") or ""

        faq_html += f"""
        <details class="faq-item">
            <summary>{safe(question)}</summary>
            <p>{safe(answer)}</p>
        </details>
        """

    logo_html = (
        f'<img src="{safe(logo)}" alt="{safe(restaurant)}">'
        if logo else
        '<span class="logo-icon">✦</span>'
    )

    hero_style = (
        f'background-image:linear-gradient(90deg,rgba(10,7,4,.92),rgba(10,7,4,.48)),url("{safe(hero_image)}");'
        if hero_image else ""
    )

    page = f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>{safe(restaurant)} | Restaurant</title>
<meta name="description" content="{safe(tagline)}">

<style>
:root {{
    --primary:{safe(primary)};
    --secondary:{safe(secondary)};
    --background:{safe(background)};
    --text:{safe(text_color)};
    --muted:#b9ada1;
    --card:#201810;
    --border:rgba(255,255,255,.10);
}}

* {{ box-sizing:border-box; margin:0; padding:0; }}

html {{ scroll-behavior:smooth; }}

body {{
    background:var(--background);
    color:var(--text);
    font-family:Georgia,serif;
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
    padding:16px 7%;
    background:rgba(16,13,10,.96);
    border-bottom:1px solid var(--border);
    backdrop-filter:blur(14px);
}}

.brand {{
    display:flex;
    align-items:center;
    gap:12px;
    font-size:21px;
    font-weight:bold;
}}

.brand img {{ width:42px; height:42px; object-fit:contain; }}

.logo-icon {{ color:var(--primary); font-size:29px; }}

.nav-links {{
    display:flex;
    gap:26px;
    font-family:Arial,sans-serif;
    font-size:13px;
    color:var(--muted);
}}

.nav-links a:hover {{ color:var(--primary); }}

.nav-button,.primary-button {{
    background:var(--primary);
    color:#201308;
    border:0;
    padding:12px 20px;
    font-family:Arial,sans-serif;
    font-weight:bold;
    border-radius:4px;
}}

.hero {{
    min-height:620px;
    display:flex;
    align-items:center;
    padding:90px 9%;
    background:radial-gradient(circle at 80% 30%,#4b2e19,transparent 35%),linear-gradient(120deg,#2c1b11,#100d0a);
    background-size:cover;
    background-position:center;
    {hero_style}
}}

.hero-content {{ max-width:720px; }}

.eyebrow {{
    color:var(--primary);
    font-family:Arial,sans-serif;
    letter-spacing:4px;
    font-size:12px;
    margin-bottom:22px;
}}

.hero h1 {{
    font-size:clamp(43px,6vw,78px);
    line-height:1.08;
    margin-bottom:24px;
}}

.hero p {{
    color:#e0d2c2;
    font-size:18px;
    max-width:570px;
    margin-bottom:33px;
}}

.section {{ padding:85px 8%; }}

.heading {{
    text-align:center;
    margin-bottom:42px;
}}

.heading span {{
    color:var(--primary);
    letter-spacing:4px;
    font-family:Arial,sans-serif;
    font-size:11px;
}}

.heading h2 {{
    font-size:clamp(30px,4vw,45px);
    margin-top:10px;
}}

.heading p {{
    color:var(--muted);
    font-family:Arial,sans-serif;
    font-size:14px;
    margin-top:10px;
}}

.intro-grid {{
    display:grid;
    grid-template-columns:1fr 1fr;
    gap:45px;
    align-items:center;
}}

.intro-panel {{
    padding:42px;
    background:linear-gradient(145deg,#3a281a,#1c140e);
    border:1px solid var(--border);
}}

.intro-panel h3 {{ font-size:30px; margin-bottom:16px; }}

.intro-panel p {{ color:var(--muted); }}

.category-bar {{
    display:flex;
    justify-content:center;
    flex-wrap:wrap;
    gap:12px;
    margin-bottom:35px;
}}

.filter {{
    background:var(--card);
    color:var(--text);
    border:1px solid var(--border);
    border-radius:30px;
    padding:10px 22px;
}}

.filter.active,.filter:hover {{
    background:var(--primary);
    color:#201308;
}}

.menu-grid {{
    display:grid;
    grid-template-columns:repeat(auto-fit,minmax(245px,1fr));
    gap:23px;
}}

.menu-card {{
    background:var(--card);
    border:1px solid var(--border);
    border-radius:9px;
    overflow:hidden;
    transition:.3s;
}}

.menu-card:hover {{
    transform:translateY(-5px);
    border-color:var(--primary);
}}

.food-image {{
    height:210px;
    background:#302014;
    position:relative;
}}

.food-image img {{
    width:100%;
    height:100%;
    object-fit:cover;
}}

.food-placeholder {{
    height:100%;
    display:grid;
    place-items:center;
    font-size:60px;
    color:var(--primary);
}}

.popular-tag {{
    position:absolute;
    top:13px;
    left:13px;
    padding:6px 11px;
    background:var(--primary);
    color:#201308;
    font: bold 10px Arial,sans-serif;
}}

.menu-info {{ padding:21px; }}

.food-category {{
    color:var(--primary);
    font:11px Arial,sans-serif;
    letter-spacing:2px;
    text-transform:uppercase;
}}

.menu-info h3 {{ margin:8px 0; font-size:22px; }}

.menu-info p {{
    color:var(--muted);
    font:13px/1.7 Arial,sans-serif;
    min-height:44px;
}}

.menu-bottom {{
    display:flex;
    justify-content:space-between;
    align-items:center;
    gap:8px;
    margin-top:18px;
}}

.menu-bottom strong {{ color:var(--primary); }}

.menu-bottom button {{
    border:1px solid var(--primary);
    color:var(--primary);
    background:transparent;
    padding:9px 12px;
    border-radius:4px;
    font:12px Arial,sans-serif;
}}

.menu-bottom button:hover {{
    background:var(--primary);
    color:#201308;
}}

.offer-grid,.review-grid {{
    display:grid;
    grid-template-columns:repeat(auto-fit,minmax(230px,1fr));
    gap:20px;
}}

.offer-card {{
    background:linear-gradient(140deg,#48301d,#21170f);
    padding:30px;
    border:1px solid var(--border);
    border-radius:8px;
}}

.offer-card span {{
    color:var(--primary);
    font:11px Arial,sans-serif;
    letter-spacing:2px;
}}

.offer-card h3 {{ margin:14px 0; font-size:23px; }}

.offer-card p {{ color:var(--muted); font:13px Arial,sans-serif; }}

.gallery-grid {{
    display:grid;
    grid-template-columns:repeat(auto-fit,minmax(200px,1fr));
    gap:15px;
}}

.gallery-item {{
    height:220px;
    overflow:hidden;
    border-radius:8px;
}}

.gallery-item img {{
    width:100%;
    height:100%;
    object-fit:cover;
    transition:.4s;
}}

.gallery-item:hover img {{ transform:scale(1.07); }}

.review-card {{
    padding:27px;
    background:var(--card);
    border:1px solid var(--border);
    border-radius:8px;
}}

.stars {{ color:var(--primary); letter-spacing:4px; }}

.review-card p {{
    color:var(--muted);
    margin:15px 0;
    font-size:14px;
}}

.faq-container {{ max-width:800px; margin:auto; }}

.faq-item {{
    padding:18px;
    margin-bottom:12px;
    background:var(--card);
    border:1px solid var(--border);
    border-radius:7px;
}}

.faq-item summary {{ cursor:pointer; font-weight:bold; }}

.faq-item p {{ color:var(--muted); margin-top:12px; }}

.reservation-grid {{
    display:grid;
    grid-template-columns:1fr 1fr;
    gap:35px;
}}

.contact-details p {{
    color:var(--muted);
    margin:15px 0;
    font-family:Arial,sans-serif;
}}

.reservation-form {{
    background:var(--card);
    padding:28px;
    border:1px solid var(--border);
    border-radius:9px;
}}

.reservation-form input,
.reservation-form textarea,
.reservation-form select {{
    width:100%;
    margin:8px 0;
    padding:13px;
    background:#100d0a;
    color:white;
    border:1px solid var(--border);
    border-radius:5px;
}}

.reservation-form textarea {{ min-height:100px; }}

.reservation-form button {{ width:100%; margin-top:12px; }}

.empty-state {{
    grid-column:1/-1;
    text-align:center;
    padding:40px;
    background:var(--card);
    border-radius:8px;
}}

footer {{
    background:#090704;
    padding:38px 8%;
    text-align:center;
    color:var(--muted);
    border-top:1px solid var(--border);
}}

@media(max-width:750px) {{
    .nav-links {{ display:none; }}
    .navbar {{ padding:15px 5%; }}
    .hero {{ min-height:480px; padding:65px 7%; }}
    .section {{ padding:65px 6%; }}
    .intro-grid,.reservation-grid {{ grid-template-columns:1fr; }}
}}
</style>
</head>

<body>

<header class="navbar">
    <a href="#" class="brand">
        {logo_html}
        <span>{safe(restaurant)}</span>
    </a>

    <nav class="nav-links">
        <a href="#home">Home</a>
        <a href="#menu">Menu</a>
        <a href="#offers">Offers</a>
        <a href="#about">About</a>
        <a href="#contact">Contact</a>
    </nav>

    <a href="#contact" class="nav-button">Reserve a Table ↗</a>
</header>

<section class="hero" id="home">
    <div class="hero-content">
        <div class="eyebrow">WELCOME TO {safe(restaurant).upper()}</div>
        <h1>{safe(tagline)}</h1>
        <p>{safe(about)}</p>
        <a href="#menu" class="primary-button">Explore Our Menu ↗</a>
    </div>
</section>

<section class="section" id="about">
    <div class="intro-grid">
        <div>
            <div class="eyebrow">OUR STORY</div>
            <h2 style="font-size:39px;margin-bottom:20px;">Food Made With Passion.</h2>
            <p style="color:var(--muted);">{safe(about)}</p>
            <p style="color:var(--primary);margin-top:18px;">Cuisine: {safe(cuisine)}</p>
            <p style="color:var(--muted);margin-top:8px;">Meet: {safe(chef)}</p>
        </div>

        <div class="intro-panel">
            <h3>{safe(restaurant)}</h3>
            <p>{safe(tagline)}</p>
            <p style="margin-top:20px;">We believe every meal should be an experience worth remembering.</p>
        </div>
    </div>
</section>

<section class="section" id="menu">
    <div class="heading">
        <span>DISCOVER OUR MENU</span>
        <h2>Our Signature Dishes</h2>
        <p>Explore food prepared with care and quality ingredients.</p>
    </div>

    <div class="category-bar">
        {category_html}
    </div>

    <div class="menu-grid" id="menuGrid">
        {menu_html}
    </div>
</section>

<section class="section" id="offers">
    <div class="heading">
        <span>LIMITED-TIME SPECIALS</span>
        <h2>Special Offers</h2>
    </div>

    <div class="offer-grid">
        {offer_html or '<div class="empty-state">Special offers will be announced soon.</div>'}
    </div>
</section>

<section class="section" id="gallery">
    <div class="heading">
        <span>VISUAL EXPERIENCE</span>
        <h2>Food & Restaurant Gallery</h2>
    </div>

    <div class="gallery-grid">
        {gallery_html or '<div class="empty-state">Restaurant gallery coming soon.</div>'}
    </div>
</section>

<section class="section" id="reviews">
    <div class="heading">
        <span>GUEST EXPERIENCES</span>
        <h2>What Our Guests Say</h2>
    </div>

    <div class="review-grid">
        {testimonial_html or '<div class="empty-state">Customer reviews will appear here.</div>'}
    </div>
</section>

<section class="section" id="faq">
    <div class="heading">
        <span>NEED HELP?</span>
        <h2>Frequently Asked Questions</h2>
    </div>

    <div class="faq-container">
        {faq_html or '<div class="empty-state">Contact us for restaurant information.</div>'}
    </div>
</section>

<section class="section" id="contact">
    <div class="heading">
        <span>VISIT US</span>
        <h2>Reserve Your Experience</h2>
        <p>Send a reservation enquiry to our restaurant.</p>
    </div>

    <div class="reservation-grid">
        <div class="contact-details">
            <h3>We Welcome You</h3>
            <p>🍽 Restaurant: {safe(restaurant)}</p>
            <p>📍 Address: {safe(address or "Contact us for location")}</p>
            <p>📞 Phone: {safe(phone or "Not provided")}</p>
            <p>✉ Email: {safe(email or "Not provided")}</p>
            <p>🕒 Hours: {safe(hours or "Contact us for opening hours")}</p>
        </div>

        <form class="reservation-form" id="reservationForm">
            <h3>Reservation Enquiry</h3>
            <input id="guestName" placeholder="Your Name" required>
            <input id="guestPhone" placeholder="Phone Number" required>
            <input id="guestEmail" type="email" placeholder="Email Address">
            <input id="reservationDate" type="date" required>
            <input id="reservationTime" type="time" required>
            <select id="guestCount">
                <option value="1">1 Guest</option>
                <option value="2" selected>2 Guests</option>
                <option value="3">3 Guests</option>
                <option value="4">4 Guests</option>
                <option value="5">5 Guests</option>
                <option value="6">6 Guests</option>
                <option value="7+">7+ Guests</option>
            </select>
            <textarea id="reservationNote" placeholder="Special requests or message"></textarea>
            <button class="primary-button" type="submit">Send Reservation Enquiry ↗</button>
        </form>
    </div>
</section>

<footer>
    <h3>{safe(restaurant)}</h3>
    <p>{safe(tagline)}</p>
    <p style="margin-top:14px;">© <span id="year"></span> {safe(restaurant)}. All rights reserved.</p>
    <p style="font:11px Arial,sans-serif;margin-top:8px;">Created with AI UNIVERSE Website Generator</p>
</footer>

<script>
document.getElementById("year").textContent = new Date().getFullYear();

function filterMenu(category, button) {{
    document.querySelectorAll(".menu-card").forEach(card => {{
        const itemCategory = (card.dataset.category || "").toLowerCase();
        card.style.display =
            category === "all" || itemCategory === category
            ? ""
            : "none";
    }});

    document.querySelectorAll(".filter").forEach(item => {{
        item.classList.remove("active");
    }});

    if (button) button.classList.add("active");
}}

function selectFood(name) {{
    document.getElementById("reservationNote").value =
        "Interested in: " + name;

    document.getElementById("contact").scrollIntoView({{
        behavior:"smooth"
    }});
}}

document.getElementById("reservationForm").addEventListener("submit", function(event) {{
    event.preventDefault();

    const data = {{
        restaurant: {json.dumps(str(restaurant))},
        guestName: document.getElementById("guestName").value,
        phone: document.getElementById("guestPhone").value,
        email: document.getElementById("guestEmail").value,
        date: document.getElementById("reservationDate").value,
        time: document.getElementById("reservationTime").value,
        guests: document.getElementById("guestCount").value,
        note: document.getElementById("reservationNote").value,
        submittedAt: new Date().toLocaleString()
    }};

    const content =
        "RESTAURANT RESERVATION ENQUIRY\\n" +
        "-----------------------------\\n" +
        Object.entries(data)
            .map(([key,value]) => key + ": " + value)
            .join("\\n");

    const blob = new Blob([content], {{type:"text/plain"}});
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "restaurant-reservation.txt";
    link.click();

    URL.revokeObjectURL(url);

    alert("Reservation enquiry file downloaded. Please contact the restaurant to confirm your booking.");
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
{restaurant} - Restaurant Website

HOW TO OPEN:
1. Extract this ZIP file.
2. Open index.html in a web browser.

This is a standalone HTML website.
No React installation is required.

IMPORTANT:
The reservation form downloads a text file locally.
It does not automatically send a booking to the restaurant.
A downloaded enquiry is not a confirmed reservation.

Generated by AI UNIVERSE Website Generator.
"""
        archive.writestr("README.txt", readme)

    zip_buffer.seek(0)
    return zip_buffer
