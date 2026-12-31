
import os
import io
import json
import html
import zipfile
from urllib.parse import urlparse, unquote


BASE_DIR = os.path.dirname(os.path.abspath(__file__))
UPLOAD_FOLDER = os.path.join(BASE_DIR, "static", "uploads")


def export_real_estate_zip(website):

    details = website.get("details") or {}
    design = website.get("design") or {}

    company = (
        details.get("organizationName")
        or details.get("companyName")
        or details.get("businessName")
        or "Real Estate"
    )

    description = (
        details.get("description")
        or "Discover exceptional properties and premium real estate opportunities."
    )

    phone = (
        details.get("phone")
        or details.get("contactNumber")
        or ""
    )

    email = details.get("email") or ""
    address = details.get("address") or ""
    properties = details.get("properties") or []

    image_files = {}

    # ---------------- IMAGE PROCESSING ----------------

    def process_image(url):

        if not url or not isinstance(url, str):
            return ""

        url = url.strip()

        if not url:
            return ""

        local_path = url

        if url.startswith("/static/uploads/"):
            local_path = url.replace("/static/uploads/", "", 1)

        elif url.startswith("static/uploads/"):
            local_path = url.replace("static/uploads/", "", 1)

        elif url.startswith("uploads/"):
            local_path = url.replace("uploads/", "", 1)

        else:
            parsed = urlparse(url)

            if parsed.scheme in ("http", "https"):
                return url

            return url

        filename = os.path.basename(unquote(local_path))
        source = os.path.join(UPLOAD_FOLDER, filename)

        if not os.path.isfile(source):
            return ""

        destination = f"images/{filename}"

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
        details.get("bannerUrl")
        or details.get("banner")
        or design.get("bannerUrl")
        or ""
    )

    # ---------------- PROPERTY DATA ----------------

    website_properties = []

    for index, item in enumerate(properties):

        if not isinstance(item, dict):
            continue

        images = (
            item.get("imageUrls")
            or item.get("images")
            or []
        )

        if isinstance(images, str):
            images = [images]

        if not images and item.get("imageUrl"):
            images = [item.get("imageUrl")]

        if not images and item.get("image"):
            images = [item.get("image")]

        processed_images = []

        for image_url in images:
            processed = process_image(image_url)

            if processed and processed not in processed_images:
                processed_images.append(processed)

        name = (
            item.get("name")
            or item.get("title")
            or item.get("propertyName")
            or f"Property {index + 1}"
        )

        website_properties.append({
            "id": index + 1,
            "name": name,
            "location": item.get("location") or item.get("address") or "",
            "price": item.get("price") or "",
            "type": item.get("type") or item.get("propertyType") or "Property",
            "description": item.get("description") or "",
            "bedrooms": item.get("bedrooms") or "",
            "bathrooms": item.get("bathrooms") or "",
            "area": item.get("area") or item.get("size") or "",
            "images": processed_images
        })

    # ---------------- WEBSITE DATA ----------------

    website_data = {
        "company": company,
        "description": description,
        "phone": phone,
        "email": email,
        "address": address,
        "logo": logo,
        "banner": banner,
        "properties": website_properties
    }

    safe_json = json.dumps(
        website_data,
        ensure_ascii=False
    ).replace("</", "<\\/")

    # ---------------- WEBSITE HTML ----------------

    page = r"""<!DOCTYPE html>
<html lang="en">

<head>

<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">

<title>__TITLE__</title>

<meta name="description" content="Premium real estate website">

<style>

:root {
    --gold: #d6b36a;
    --gold-light: #f1d99c;
    --background: #090909;
    --surface: #141414;
    --surface-light: #1c1c1c;
    --text: #ffffff;
    --muted: #b4b4b4;
}

* {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
}

html {
    scroll-behavior: smooth;
}

body {
    font-family: Arial, Helvetica, sans-serif;
    background: var(--background);
    color: var(--text);
    line-height: 1.6;
}

button,
input,
select {
    font: inherit;
}

button {
    cursor: pointer;
}

a {
    text-decoration: none;
}

/* NAVIGATION */

.navbar {
    min-height: 85px;
    padding: 15px 7%;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 20px;
    background: rgba(12, 12, 12, 0.97);
    border-bottom: 1px solid rgba(214, 179, 106, 0.35);
    position: sticky;
    top: 0;
    z-index: 50;
}

.brand {
    display: flex;
    align-items: center;
    gap: 13px;
    min-width: 0;
}

.brand img {
    width: 52px;
    height: 52px;
    object-fit: contain;
}

.brand h2 {
    color: var(--gold);
    font-size: 21px;
    overflow-wrap: anywhere;
}

.nav-links {
    display: flex;
    align-items: center;
    gap: 27px;
}

.nav-links a {
    color: #eee;
    font-size: 14px;
    transition: 0.3s;
}

.nav-links a:hover {
    color: var(--gold);
}

.nav-contact {
    background: var(--gold);
    color: #111 !important;
    padding: 11px 18px;
    border-radius: 4px;
    font-weight: bold;
}

/* HERO */

.hero {
    min-height: 540px;
    padding: 100px 8%;
    display: flex;
    flex-direction: column;
    justify-content: center;
    position: relative;
    background:
        linear-gradient(90deg, rgba(0,0,0,.92), rgba(0,0,0,.40)),
        linear-gradient(0deg, rgba(0,0,0,.45), transparent);
    background-position: center;
    background-size: cover;
}

.hero-content {
    max-width: 760px;
}

.eyebrow {
    color: var(--gold);
    letter-spacing: 4px;
    font-size: 12px;
    font-weight: bold;
    text-transform: uppercase;
    margin-bottom: 22px;
}

.hero h1 {
    color: var(--gold-light);
    font-size: clamp(38px, 6vw, 76px);
    line-height: 1.1;
    margin-bottom: 22px;
}

.hero p {
    max-width: 600px;
    color: #e0e0e0;
    font-size: 17px;
    line-height: 1.9;
    margin-bottom: 32px;
}

.primary-button {
    display: inline-block;
    background: var(--gold);
    color: #111;
    padding: 15px 27px;
    border: none;
    border-radius: 4px;
    font-weight: bold;
    transition: 0.3s;
}

.primary-button:hover {
    background: var(--gold-light);
    transform: translateY(-2px);
}

/* SECTION HEADINGS */

.section-heading {
    text-align: center;
    margin-bottom: 40px;
}

.section-heading span {
    color: var(--gold);
    text-transform: uppercase;
    letter-spacing: 3px;
    font-size: 12px;
}

.section-heading h2 {
    color: var(--gold-light);
    font-size: clamp(28px, 4vw, 42px);
    margin-top: 10px;
}

.section-heading p {
    color: var(--muted);
    margin-top: 10px;
}

/* SEARCH */

.search-section {
    padding: 45px 7%;
    background: #101010;
    border-bottom: 1px solid #282828;
}

.search-container {
    max-width: 1100px;
    margin: auto;
    display: grid;
    grid-template-columns: 2fr 1fr auto;
    gap: 12px;
}

.search-container input,
.search-container select {
    width: 100%;
    padding: 15px;
    background: #1b1b1b;
    color: white;
    border: 1px solid #444;
    border-radius: 4px;
    outline: none;
}

.search-container input:focus,
.search-container select:focus {
    border-color: var(--gold);
}

.search-container button {
    padding: 14px 25px;
    border: none;
    background: var(--gold);
    color: #111;
    font-weight: bold;
    border-radius: 4px;
}

/* PROPERTY SECTION */

.properties-section {
    padding: 85px 7%;
}

.property-count {
    color: var(--muted);
    text-align: center;
    margin-bottom: 30px;
}

.property-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(270px, 1fr));
    gap: 28px;
}

.property-card {
    background: var(--surface);
    border: 1px solid #302b22;
    border-radius: 9px;
    overflow: hidden;
    transition: 0.3s;
}

.property-card:hover {
    transform: translateY(-7px);
    border-color: var(--gold);
    box-shadow: 0 15px 35px rgba(0,0,0,.35);
}

.property-image {
    height: 230px;
    position: relative;
    background: #242424;
    overflow: hidden;
}

.property-image img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    transition: 0.5s;
}

.property-card:hover .property-image img {
    transform: scale(1.06);
}

.property-type {
    position: absolute;
    top: 15px;
    left: 15px;
    background: var(--gold);
    color: #111;
    padding: 6px 12px;
    border-radius: 3px;
    font-size: 11px;
    font-weight: bold;
    text-transform: uppercase;
}

.property-content {
    padding: 22px;
}

.property-content h3 {
    color: var(--gold-light);
    font-size: 20px;
    margin-bottom: 10px;
}

.property-location {
    color: #bbb;
    font-size: 13px;
    margin-bottom: 13px;
}

.property-price {
    color: var(--gold);
    font-size: 20px;
    font-weight: bold;
    margin-bottom: 12px;
}

.property-description {
    color: #aaa;
    font-size: 14px;
    margin-bottom: 17px;
}

.property-meta {
    display: flex;
    flex-wrap: wrap;
    gap: 15px;
    color: #ccc;
    font-size: 12px;
    margin-bottom: 20px;
}

.details-button {
    width: 100%;
    background: transparent;
    border: 1px solid var(--gold);
    color: var(--gold);
    padding: 12px;
    border-radius: 4px;
    transition: 0.3s;
}

.details-button:hover {
    background: var(--gold);
    color: #111;
}

.empty-state {
    grid-column: 1 / -1;
    text-align: center;
    padding: 55px 15px;
    color: var(--muted);
    background: var(--surface);
    border-radius: 8px;
}

/* ABOUT */

.about-section {
    padding: 85px 8%;
    background: #111;
    text-align: center;
}

.about-content {
    max-width: 850px;
    margin: auto;
}

.about-content h2 {
    color: var(--gold-light);
    font-size: 36px;
    margin-bottom: 22px;
}

.about-content p {
    color: #bbb;
    line-height: 2;
}

/* CONTACT */

.contact-section {
    padding: 85px 7%;
    text-align: center;
}

.contact-content {
    max-width: 750px;
    margin: auto;
}

.contact-content h2 {
    color: var(--gold-light);
    font-size: 38px;
    margin-bottom: 18px;
}

.contact-content p {
    color: #bbb;
    margin: 12px 0;
    overflow-wrap: anywhere;
}

.contact-actions {
    margin-top: 28px;
    display: flex;
    justify-content: center;
    flex-wrap: wrap;
    gap: 15px;
}

.contact-actions a {
    padding: 13px 22px;
    border-radius: 4px;
    font-weight: bold;
}

.whatsapp-button {
    background: #25d366;
    color: #071c0e;
}

.email-button {
    background: var(--gold);
    color: #111;
}

/* FOOTER */

footer {
    padding: 28px 7%;
    text-align: center;
    background: #050505;
    border-top: 1px solid #282828;
    color: #888;
    font-size: 13px;
}

/* MODAL */

.modal {
    display: none;
    position: fixed;
    inset: 0;
    z-index: 100;
    background: rgba(0,0,0,.92);
    padding: 25px;
    overflow-y: auto;
}

.modal.active {
    display: flex;
    align-items: center;
    justify-content: center;
}

.modal-content {
    width: 100%;
    max-width: 850px;
    background: #171717;
    border: 1px solid var(--gold);
    border-radius: 9px;
    padding: 25px;
    position: relative;
}

.modal-close {
    position: absolute;
    top: 12px;
    right: 15px;
    background: transparent;
    color: white;
    border: none;
    font-size: 30px;
}

.modal-content h2 {
    color: var(--gold-light);
    margin: 15px 35px 15px 0;
}

.modal-image {
    width: 100%;
    max-height: 400px;
    object-fit: cover;
    border-radius: 5px;
    background: #222;
}

.gallery-controls {
    display: flex;
    justify-content: center;
    gap: 12px;
    margin: 12px 0;
}

.gallery-controls button {
    background: var(--gold);
    border: none;
    padding: 9px 18px;
    border-radius: 4px;
}

.modal-description {
    color: #bbb;
    margin: 15px 0;
    line-height: 1.8;
}

.modal-price {
    color: var(--gold);
    font-size: 23px;
    font-weight: bold;
    margin: 12px 0;
}

/* RESPONSIVE */

@media(max-width: 800px) {

    .navbar {
        flex-direction: column;
        padding: 18px 5%;
    }

    .nav-links {
        flex-wrap: wrap;
        justify-content: center;
        gap: 15px;
    }

    .hero {
        min-height: 440px;
        padding: 75px 7%;
    }

    .search-container {
        grid-template-columns: 1fr;
    }

    .properties-section {
        padding: 60px 5%;
    }
}

@media(max-width: 480px) {

    .brand h2 {
        font-size: 18px;
    }

    .nav-links a {
        font-size: 12px;
    }

    .hero h1 {
        font-size: 39px;
    }

    .property-grid {
        grid-template-columns: 1fr;
    }

    .contact-actions {
        flex-direction: column;
    }

    .modal {
        padding: 10px;
    }

    .modal-content {
        padding: 18px;
    }
}

</style>

</head>

<body>

<!-- NAVIGATION -->

<nav class="navbar">

    <div class="brand">
        <img id="logo" alt="Company Logo" hidden>
        <h2 id="company"></h2>
    </div>

    <div class="nav-links">
        <a href="#properties">Properties</a>
        <a href="#about">About</a>
        <a href="#contact">Contact</a>
        <a href="#contact" class="nav-contact">Get In Touch</a>
    </div>

</nav>

<!-- HERO -->

<section class="hero" id="hero">

    <div class="hero-content">

        <div class="eyebrow">Luxury Real Estate Experience</div>

        <h1 id="heroTitle"></h1>

        <p id="heroDescription"></p>

        <a href="#properties" class="primary-button">
            Explore Properties
        </a>

    </div>

</section>

<!-- SEARCH -->

<section class="search-section">

    <div class="search-container">

        <input
            type="search"
            id="searchInput"
            placeholder="Search by property name or location..."
        >

        <select id="typeFilter">
            <option value="">All Property Types</option>
        </select>

        <button type="button" id="searchButton">
            Search
        </button>

    </div>

</section>

<!-- PROPERTIES -->

<section class="properties-section" id="properties">

    <div class="section-heading">
        <span>Discover Your Next Property</span>
        <h2>Exclusive Properties</h2>
        <p>Explore our selected real estate opportunities.</p>
    </div>

    <div class="property-count" id="propertyCount"></div>

    <div class="property-grid" id="propertyGrid"></div>

</section>

<!-- ABOUT -->

<section class="about-section" id="about">

    <div class="about-content">

        <div class="eyebrow">Who We Are</div>

        <h2>About Us</h2>

        <p id="aboutText"></p>

    </div>

</section>

<!-- CONTACT -->

<section class="contact-section" id="contact">

    <div class="contact-content">

        <div class="eyebrow">Let's Connect</div>

        <h2>Find Your Dream Property</h2>

        <p id="contactDescription"></p>

        <p id="phone"></p>

        <p id="email"></p>

        <p id="address"></p>

        <div class="contact-actions">

            <a id="whatsapp" class="whatsapp-button" target="_blank" rel="noopener">
                WhatsApp Enquiry
            </a>

            <a id="emailLink" class="email-button">
                Send Email
            </a>

        </div>

    </div>

</section>

<!-- FOOTER -->

<footer>

    © <span id="year"></span>
    <span id="footerName"></span>.
    All Rights Reserved.

</footer>

<!-- PROPERTY DETAILS MODAL -->

<div class="modal" id="propertyModal">

    <div class="modal-content">

        <button class="modal-close" id="closeModal" aria-label="Close">
            &times;
        </button>

        <h2 id="modalTitle"></h2>

        <img
            class="modal-image"
            id="modalImage"
            alt="Property image"
        >

        <div class="gallery-controls" id="galleryControls">
            <button type="button" id="previousImage">Previous</button>
            <button type="button" id="nextImage">Next</button>
        </div>

        <div class="modal-price" id="modalPrice"></div>

        <p id="modalLocation"></p>

        <p class="modal-description" id="modalDescription"></p>

        <p id="modalMeta"></p>

        <br>

        <a id="modalWhatsApp" class="primary-button" target="_blank" rel="noopener">
            Enquire About This Property
        </a>

    </div>

</div>

<script>

const data = __DATA__;

const company = data.company || "Real Estate";

const phone = data.phone || "";

const email = data.email || "";

const properties = Array.isArray(data.properties)
    ? data.properties
    : [];

const element = (id) => document.getElementById(id);

// ---------------- BASIC WEBSITE CONTENT ----------------

element("company").textContent = company;

element("heroTitle").textContent = company;

element("heroDescription").textContent = data.description || "";

element("aboutText").textContent = data.description || "";

element("contactDescription").textContent =
    "Contact us today to discover the right property for your needs.";

element("phone").textContent =
    phone ? "Phone: " + phone : "";

element("email").textContent =
    email ? "Email: " + email : "";

element("address").textContent =
    data.address ? "Address: " + data.address : "";

element("footerName").textContent = company;

element("year").textContent = new Date().getFullYear();

// ---------------- LOGO ----------------

if (data.logo) {
    element("logo").src = data.logo;
    element("logo").hidden = false;
}

// ---------------- HERO BANNER ----------------

if (data.banner) {
    element("hero").style.backgroundImage =
        "linear-gradient(90deg, rgba(0,0,0,.92), rgba(0,0,0,.40)), url(" +
        JSON.stringify(data.banner) + ")";
}

// ---------------- CONTACT LINKS ----------------

const cleanPhone = phone.replace(/\D/g, "");

if (cleanPhone) {
    element("whatsapp").href =
        "https://wa.me/" + cleanPhone;
} else {
    element("whatsapp").hidden = true;
}

if (email) {
    element("emailLink").href =
        "mailto:" + email;
} else {
    element("emailLink").hidden = true;
}

// ---------------- PROPERTY FILTER ----------------

const grid = element("propertyGrid");

const typeFilter = element("typeFilter");

const searchInput = element("searchInput");

const propertyCount = element("propertyCount");

const propertyTypes = [
    ...new Set(
        properties
            .map(property => property.type)
            .filter(Boolean)
    )
];

propertyTypes.forEach(type => {

    const option = document.createElement("option");

    option.value = type;

    option.textContent = type;

    typeFilter.appendChild(option);

});

// ---------------- PROPERTY CARD ----------------

function createPropertyCard(property) {

    const card = document.createElement("article");

    card.className = "property-card";

    const imageBox = document.createElement("div");

    imageBox.className = "property-image";

    const images = Array.isArray(property.images)
        ? property.images
        : [];

    if (images.length > 0) {

        const image = document.createElement("img");

        image.src = images[0];

        image.alt = property.name || "Property";

        image.loading = "lazy";

        imageBox.appendChild(image);

    }

    const type = document.createElement("span");

    type.className = "property-type";

    type.textContent = property.type || "Property";

    imageBox.appendChild(type);

    const content = document.createElement("div");

    content.className = "property-content";

    const title = document.createElement("h3");

    title.textContent = property.name || "Property";

    const location = document.createElement("p");

    location.className = "property-location";

    location.textContent = property.location
        ? "Location: " + property.location
        : "";

    const price = document.createElement("div");

    price.className = "property-price";

    price.textContent = property.price
        ? property.price
        : "Price on Request";

    const description = document.createElement("p");

    description.className = "property-description";

    description.textContent =
        property.description || "Contact us for more details.";

    const meta = document.createElement("div");

    meta.className = "property-meta";

    if (property.bedrooms) {
        meta.append("Bedrooms: " + property.bedrooms);
    }

    if (property.bathrooms) {
        meta.append("Bathrooms: " + property.bathrooms);
    }

    if (property.area) {
        meta.append("Area: " + property.area);
    }

    const detailsButton = document.createElement("button");

    detailsButton.className = "details-button";

    detailsButton.textContent = "View Property Details";

    detailsButton.addEventListener("click", () => {
        openPropertyDetails(property);
    });

    content.append(
        title,
        location,
        price,
        description,
        meta,
        detailsButton
    );

    card.append(imageBox, content);

    return card;
}

// ---------------- RENDER PROPERTIES ----------------

function renderProperties() {

    const search = searchInput.value.trim().toLowerCase();

    const selectedType = typeFilter.value.toLowerCase();

    grid.replaceChildren();

    const filtered = properties.filter(property => {

        const searchableText = [
            property.name,
            property.location,
            property.description,
            property.type,
            property.price
        ].join(" ").toLowerCase();

        const matchesSearch = searchableText.includes(search);

        const matchesType = !selectedType ||
            String(property.type || "").toLowerCase() === selectedType;

        return matchesSearch && matchesType;

    });

    propertyCount.textContent =
        "Showing " + filtered.length + " of " +
        properties.length + " properties";

    if (filtered.length === 0) {

        const empty = document.createElement("div");

        empty.className = "empty-state";

        empty.textContent =
            "No matching properties found. Try another search.";

        grid.appendChild(empty);

        return;
    }

    filtered.forEach(property => {
        grid.appendChild(createPropertyCard(property));
    });

}

// ---------------- PROPERTY GALLERY AND DETAILS ----------------

let currentImages = [];

let currentImageIndex = 0;

let currentProperty = null;

function updateGallery() {

    const image = element("modalImage");

    const controls = element("galleryControls");

    if (currentImages.length === 0) {

        image.hidden = true;

        controls.hidden = true;

        return;
    }

    image.hidden = false;

    image.src = currentImages[currentImageIndex];

    controls.hidden = currentImages.length < 2;

}

function openPropertyDetails(property) {

    currentProperty = property;

    currentImages = Array.isArray(property.images)
        ? property.images
        : [];

    currentImageIndex = 0;

    element("modalTitle").textContent =
        property.name || "Property Details";

    element("modalPrice").textContent =
        property.price || "Price on Request";

    element("modalLocation").textContent =
        property.location ? "Location: " + property.location : "";

    element("modalDescription").textContent =
        property.description || "Contact us for more details.";

    const meta = [];

    if (property.type) meta.push("Type: " + property.type);

    if (property.bedrooms) meta.push("Bedrooms: " + property.bedrooms);

    if (property.bathrooms) meta.push("Bathrooms: " + property.bathrooms);

    if (property.area) meta.push("Area: " + property.area);

    element("modalMeta").textContent = meta.join(" | ");

    const message = encodeURIComponent(
        "Hello, I am interested in " +
        (property.name || "your property") +
        ". Please share more details."
    );

    if (cleanPhone) {

        element("modalWhatsApp").href =
            "https://wa.me/" + cleanPhone + "?text=" + message;

        element("modalWhatsApp").hidden = false;

    } else {

        element("modalWhatsApp").hidden = true;

    }

    updateGallery();

    element("propertyModal").classList.add("active");

    document.body.style.overflow = "hidden";

}

function closePropertyDetails() {

    element("propertyModal").classList.remove("active");

    document.body.style.overflow = "";

    currentProperty = null;

}

element("closeModal").addEventListener(
    "click",
    closePropertyDetails
);

element("previousImage").addEventListener("click", () => {

    if (currentImages.length === 0) return;

    currentImageIndex =
        (currentImageIndex - 1 + currentImages.length) %
        currentImages.length;

    updateGallery();

});

element("nextImage").addEventListener("click", () => {

    if (currentImages.length === 0) return;

    currentImageIndex =
        (currentImageIndex + 1) % currentImages.length;

    updateGallery();

});

element("propertyModal").addEventListener("click", event => {

    if (event.target === element("propertyModal")) {
        closePropertyDetails();
    }

});

document.addEventListener("keydown", event => {

    if (event.key === "Escape") {
        closePropertyDetails();
    }

    if (element("propertyModal").classList.contains("active")) {

        if (event.key === "ArrowRight") {
            element("nextImage").click();
        }

        if (event.key === "ArrowLeft") {
            element("previousImage").click();
        }

    }

});

// ---------------- SEARCH EVENTS ----------------

searchInput.addEventListener("input", renderProperties);

typeFilter.addEventListener("change", renderProperties);

element("searchButton").addEventListener("click", renderProperties);

// ---------------- INITIAL LOAD ----------------

renderProperties();

</script>

</body>

</html>
"""

    # ---------------- FINAL HTML ----------------

    page = page.replace(
        "__TITLE__",
        html.escape(str(company), quote=True)
    )

    page = page.replace(
        "__DATA__",
        safe_json
    )

    # ---------------- CREATE ZIP ----------------

    buffer = io.BytesIO()

    with zipfile.ZipFile(
        buffer,
        "w",
        zipfile.ZIP_DEFLATED
    ) as archive:

        archive.writestr("index.html", page)

        for filename, content in image_files.items():
            archive.writestr(filename, content)

        readme = f"""
{company} - Premium Real Estate Website
=======================================

YOUR WEBSITE FILES
------------------

index.html
    Main website page.

images/
    Images included in your exported website.

HOW TO OPEN
-----------

1. Extract the ZIP file.
2. Open the extracted folder.
3. Double-click index.html.
4. Your website will open in your browser.

HOW TO DEPLOY
-------------

You can publish this website using a static website hosting platform.

General deployment steps:

1. Extract this ZIP file.
2. Open your hosting platform.
3. Upload the extracted website folder or connect it to a Git repository.
4. Make sure index.html is in the published root folder.
5. Deploy your website.

FEATURES
--------

- Responsive website layout.
- Premium real estate design.
- Property listings.
- Property search.
- Property type filtering.
- Property details popup.
- Property image gallery.
- WhatsApp enquiry.
- Email contact.
- Company information.

IMPORTANT
---------

This export is a standalone static website.

Local uploaded images are included inside the images folder.

External image URLs require an internet connection.

Features that require a database, login, server-side processing,
or a live backend are not included in this static export.

Generated for: {company}
"""

        archive.writestr("README.txt", readme)

    buffer.seek(0)

    return buffer
