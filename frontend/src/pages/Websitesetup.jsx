
import React, { useMemo, useState } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";

const API = "http://127.0.0.1:5000";

const categoryFields = {
  Education: [
    ["organizationName", "College / School Name"],
    ["location", "Location"],
    ["courses", "Courses Offered"],
    ["departments", "Departments"],
    ["admission", "Admission Information"],
    ["contact", "Contact Number"],
    ["email", "Email Address"]
  ],

  Healthcare: [
    ["organizationName", "Hospital / Clinic Name"],
    ["hospitalType", "Hospital Type"],
    ["location", "Hospital Address / Location"],
    ["about", "About the Hospital"],
    ["doctors", "Doctors Details & Specializations"],
    ["departments", "Medical Departments"],
    ["treatments", "Treatments & Medical Services"],
    ["facilities", "Hospital Facilities"],
    ["appointment", "Appointment Booking Information"],
    ["timings", "OPD / Visiting Hours"],
    ["emergency", "Emergency Contact Number"],
    ["bedAvailability", "Bed Availability Information"],
    ["insurance", "Insurance & Payment Information"],
    ["contact", "Contact Number"],
    ["email", "Official Email Address"]
  ],

  Business: [
    ["organizationName", "Company / Brand Name"],
    ["businessType", "Business Industry / Type"],
    ["tagline", "Brand Tagline / Slogan"],
    ["location", "Head Office / Business Location"],
    ["about", "Company Overview & Brand Story"],
    ["services", "Premium Services & Solutions"],
    ["products", "Products & Product Details"],
    ["industries", "Industries We Serve"],
    ["whyChooseUs", "Why Choose Our Company"],
    ["process", "Our Business Process / Workflow"],
    ["achievements", "Achievements & Milestones"],
    ["certifications", "Certifications & Awards"],
    ["team", "Leadership Team & Professionals"],
    ["clients", "Major Clients & Partners"],
    ["testimonials", "Customer Testimonials & Reviews"],
    ["pricing", "Pricing & Business Packages"],
    ["businessHours", "Business Hours & Working Days"],
    ["faq", "Frequently Asked Questions"],
    ["socialLinks", "Social Media & Online Links"],
    ["contact", "Business Contact Number"],
    ["email", "Official Business Email"]
  ],

  "Wholesale & Retail": [
    ["organizationName", "Shop / Store / Brand Name"],
    ["storeType", "Store Type / Retail or Wholesale Business"],
    ["tagline", "Store Tagline / Brand Slogan"],
    ["location", "Store Address / Service Location"],
    ["about", "About the Store & Business Story"],
    ["products", "Product Catalogue & Available Products"],
    ["categories", "Product Categories & Subcategories"],
    ["productDetails", "Product Specifications / Sizes / Variants"],
    ["productImages", "Upload Product Images"],
    ["brands", "Brands Available / Authorized Brands"],
    ["retailPrice", "Retail Price / MRP Details"],
    ["wholesalePrice", "Wholesale / Bulk Pricing Details"],
    ["minOrderQuantity", "Minimum Order Quantity (MOQ)"],
    ["stockAvailability", "Stock Availability / Inventory Information"],
    ["offers", "Discounts, Offers & Seasonal Deals"],
    ["delivery", "Delivery, Shipping & Pickup Information"],
    ["paymentMethods", "Accepted Payment Methods"],
    ["returnPolicy", "Returns, Refunds & Exchange Policy"],
    ["businessHours", "Store Opening Hours & Working Days"],
    ["customerSupport", "Customer Support & Enquiry Information"],
    ["socialLinks", "Social Media & Online Store Links"],
    ["contact", "Business Contact Number"],
    ["email", "Official Business Email"]
  ],

  Restaurant: [
  ["organizationName", "Restaurant / Hotel / Cafe Name"],
  ["restaurantType", "Restaurant Type / Food Business Type"],
  ["tagline", "Restaurant Tagline / Brand Slogan"],
  ["location", "Restaurant Address / Location"],
  ["about", "Restaurant Story & About Us"],
  ["cuisine", "Cuisine Types & Food Specialization"],
  ["menu", "Complete Food Menu with Prices"],
  ["menuCategories", "Menu Categories & Food Sections"],
  ["specialities", "Signature Dishes & Chef Specials"],
  ["chefDetails", "Head Chef & Culinary Team Details"],
  ["foodGallery", "Food Photography & Gallery Details"],
  ["ambience", "Restaurant Ambience & Interior Details"],
  ["facilities", "Restaurant Facilities & Amenities"],
  ["tableCapacity", "Seating Capacity & Table Arrangements"],
  ["booking", "Table Reservation & Booking Information"],
  ["ordering", "Online Food Ordering Information"],
  ["delivery", "Home Delivery & Takeaway Services"],
  ["offers", "Special Offers, Combos & Discounts"],
  ["reviews", "Customer Reviews & Testimonials"],
  ["events", "Events, Parties & Catering Services"],
  ["hygiene", "Food Safety, Hygiene & Quality Standards"],
  ["paymentMethods", "Accepted Payment Methods"],
  ["businessHours", "Opening Hours & Working Days"],
  ["socialLinks", "Social Media & Online Links"],
  ["contact", "Restaurant Contact Number"],
  ["email", "Official Restaurant Email Address"]
],

  
  Manufacturing: [
    ["organizationName", "Manufacturing Company / Factory Name"],
    ["manufacturerType", "Manufacturing Industry / Company Type"],
    ["tagline", "Company Tagline / Brand Statement"],
    ["location", "Factory Address / Manufacturing Location"],
    ["about", "Company Profile & Manufacturing Experience"],
    ["products", "Manufactured Products & Product Details"],
    ["productCategories", "Product Categories & Product Range"],
    ["capabilities", "Manufacturing Capabilities & Specializations"],
    ["machinery", "Machinery, Equipment & Technology"],
    ["productionCapacity", "Production Capacity & Output Details"],
    ["process", "Manufacturing Process & Production Workflow"],
    ["qualityControl", "Quality Control & Testing Procedures"],
    ["certifications", "Quality Certifications, Licences & Standards"],
    ["industries", "Industries Served & Applications"],
    ["materials", "Raw Materials & Components Used"],
    ["customization", "Custom Manufacturing / OEM / ODM Services"],
    ["sustainability", "Sustainability & Environmental Practices"],
    ["clients", "Major Clients & Business Partners"],
    ["exportMarkets", "Export Markets & Supply Locations"],
    ["delivery", "Dispatch, Logistics & Delivery Information"],
    ["achievements", "Company Achievements & Milestones"],
    ["businessHours", "Factory Working Hours"],
    ["contact", "Business Contact Number"],
    ["email", "Official Company Email"]
  ],


  "Real Estate": [
    ["organizationName", "Real Estate Agency Name"],
    ["location", "Operating Location"],
    ["services", "Real Estate Services"],
    ["contact", "Contact Number"],
    ["email", "Email Address"]
  ],

  Portfolio: [
  ["organizationName", "Full Name / Personal Brand Name"],
  ["profession", "Profession / Job Role"],
  ["tagline", "Professional Tagline"],
  ["location", "Location / City"],
  ["profileImage", "Profile Image URL"],
  ["bannerImage", "Portfolio Banner Image URL"],
  ["about", "About Me / Professional Biography"],
  ["focus", "Professional Focus & Specialization"],
  ["skills", "Skills & Technical Expertise"],
  ["projects", "Featured Projects & Project Titles"],
  ["projectDescription", "Project Descriptions"],
  ["experience", "Work Experience & Career History"],
  ["experienceDescription", "Experience Details & Responsibilities"],
  ["education", "Education & Qualifications"],
  ["educationDescription", "Academic Details"],
  ["certifications", "Certifications & Professional Courses"],
  ["achievements", "Achievements, Awards & Recognition"],
  ["testimonials", "Client Testimonials & Feedback"],
  ["projectsCompleted", "Total Projects Completed"],
  ["experienceYears", "Years of Experience"],
  ["clients", "Clients / Organizations Worked With"],
  ["resumeUrl", "Resume / CV Download URL"],
  ["linkedin", "LinkedIn Profile URL"],
  ["github", "GitHub Profile URL"],
  ["instagram", "Instagram Profile URL"],
  ["website", "Personal Website URL"],
  ["contact", "Contact Number"],
  ["email", "Professional Email Address"]
],

  Other: [
    ["organizationName", "Organization Name"],
    ["location", "Location"],
    ["about", "About Your Organization"],
    ["services", "Services or Activities"],
    ["contact", "Contact Number"],
    ["email", "Email Address"]
  ]
};

const categoryIcons = {
  Education: "🎓",
  Healthcare: "🏥",
  Business: "🏢",
  "Wholesale & Retail": "🛍️",
  Restaurant: "🍽️",
  Manufacturing: "🏭",
  "Real Estate": "🏡",
  Portfolio: "💼",
  Other: "🌐"
};

const emptyProperty = {
  projectName: "",
  location: "",
  price: "",
  bhk: "",
  propertyType: "Apartment",
  area: "",
  description: "",
  imageUrl: "",
  imageUrls: ""
};

function WebsiteSetup() {
  const { category } = useParams();
  const navigate = useNavigate();

  const categoryName = decodeURIComponent(category || "Other");
  const fields = categoryFields[categoryName] || categoryFields.Other;

  const isRealEstate = categoryName === "Real Estate";
  const isBusiness = categoryName === "Business";
  const isWholesale = categoryName === "Wholesale & Retail";

  const [details, setDetails] = useState({});
  const [propertyForm, setPropertyForm] = useState({ ...emptyProperty });
  const [propertyListings, setPropertyListings] = useState([]);
  const [editingProperty, setEditingProperty] = useState(-1);

  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  const [productImageUploading, setProductImageUploading] = useState(false);
  const [productImageMessage, setProductImageMessage] = useState("");

  const completedFields = useMemo(() => {
    return fields.filter(([name]) => {
      if (name === "productImages") {
        return (details.productImages || []).length > 0;
      }

      return String(details[name] || "").trim().length > 0;
    }).length;
  }, [details, fields]);

  const progress = Math.round(
    (completedFields / fields.length) * 100
  );

  const handleChange = (event) => {
    setDetails((previous) => ({
      ...previous,
      [event.target.name]: event.target.value
    }));
  };

  // PRODUCT IMAGE UPLOAD
  const handleProductImageUpload = async (event) => {
    const files = Array.from(event.target.files || []);

    if (!files.length) return;

    const token = localStorage.getItem("webforge_token");

    if (!token) {
      setProductImageMessage("Please login before uploading images.");
      navigate("/login");
      return;
    }

    setProductImageUploading(true);
    setProductImageMessage("");

    try {
      const existingImages = Array.isArray(details.productImages)
        ? [...details.productImages]
        : [];

      for (const file of files) {
        if (!file.type.startsWith("image/")) {
          throw new Error(`${file.name} is not a valid image.`);
        }

        if (file.size > 5 * 1024 * 1024) {
          throw new Error(`${file.name} exceeds the 5MB limit.`);
        }

        const formData = new FormData();

        formData.append("file", file);
        formData.append("type", "product");

        const response = await fetch(`${API}/api/upload`, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`
          },
          body: formData
        });

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.error || "Image upload failed.");
        }

        existingImages.push({
          name: file.name,
          imageUrl: result.imageUrl
        });

        setDetails((previous) => ({
          ...previous,
          productImages: [...existingImages]
        }));
      }

      setProductImageMessage("Product images uploaded successfully!");
    } catch (error) {
      setProductImageMessage(error.message);
    } finally {
      setProductImageUploading(false);
      event.target.value = "";
    }
  };

  const removeProductImage = (index) => {
    setDetails((previous) => ({
      ...previous,
      productImages: (previous.productImages || []).filter(
        (_, imageIndex) => imageIndex !== index
      )
    }));

    setProductImageMessage("Image removed.");
  };

  const getProductImageUrl = (image) => {
    const imageUrl = typeof image === "string"
      ? image
      : image?.imageUrl || "";

    if (!imageUrl) return "";

    return imageUrl.startsWith("http")
      ? imageUrl
      : `${API}${imageUrl}`;
  };

  // REAL ESTATE FUNCTIONS
  const handlePropertyChange = (event) => {
    const { name, value } = event.target;

    setPropertyForm((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  const handleAddProperty = (event) => {
    event.preventDefault();

    if (!propertyForm.projectName.trim()) {
      setMessage("Please enter the property or project name.");
      return;
    }

    if (!propertyForm.location.trim()) {
      setMessage("Please enter the property location.");
      return;
    }

    const imageUrls = propertyForm.imageUrls
      .split(/[\n,]+/)
      .map((url) => url.trim())
      .filter((url) => /^https?:\/\/.+/i.test(url));

    const updatedProperty = {
      ...propertyForm,
      imageUrls,
      imageUrl: imageUrls[0] || propertyForm.imageUrl || ""
    };

    if (editingProperty >= 0) {
      setPropertyListings((previous) =>
        previous.map((property, index) =>
          index === editingProperty
            ? {
                ...updatedProperty,
                id: property.id
              }
            : property
        )
      );

      setEditingProperty(-1);
    } else {
      setPropertyListings((previous) => [
        ...previous,
        {
          ...updatedProperty,
          id: `${Date.now()}-${previous.length}`
        }
      ]);
    }

    setPropertyForm({ ...emptyProperty });
    setMessage("");
  };

  const handleEditProperty = (index) => {
    const property = propertyListings[index];

    setPropertyForm({
      ...emptyProperty,
      ...property,
      imageUrls: Array.isArray(property.imageUrls)
        ? property.imageUrls.join("\n")
        : property.imageUrl || ""
    });

    setEditingProperty(index);
    setMessage("");

    document.getElementById("property-builder")?.scrollIntoView({
      behavior: "smooth",
      block: "center"
    });
  };

  const handleRemoveProperty = (index) => {
    setPropertyListings((previous) =>
      previous.filter((_, propertyIndex) => propertyIndex !== index)
    );

    if (editingProperty === index) {
      setEditingProperty(-1);
      setPropertyForm({ ...emptyProperty });
    } else if (editingProperty > index) {
      setEditingProperty((previous) => previous - 1);
    }
  };

  // CREATE WEBSITE
  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage("");

    if (!details.organizationName?.trim()) {
      setMessage("Please enter your organization name.");
      return;
    }

    if (isRealEstate && propertyListings.length === 0) {
      setMessage("Please add at least one property before continuing.");

      document.getElementById("property-builder")?.scrollIntoView({
        behavior: "smooth",
        block: "center"
      });

      return;
    }

    if (
      isWholesale &&
      (details.products || "").trim() &&
      (!details.productImages || details.productImages.length === 0)
    ) {
      setMessage(
        "You have entered products but have not uploaded any product images. You can still continue if you want."
      );
    }

    const token = localStorage.getItem("webforge_token");

    if (!token) {
      setMessage("Please login before creating a website.");
      navigate("/login");
      return;
    }

    const finalDetails = isRealEstate
      ? { ...details, properties: propertyListings }
      : details;

    setSaving(true);

    try {
      const response = await fetch(`${API}/api/websites`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          category: categoryName,
          details: finalDetails
        })
      });

      const result = await response.json();

      if (!response.ok) {
        if (response.status === 401) {
          localStorage.removeItem("webforge_token");
          localStorage.removeItem("webforge_user");
          navigate("/login");
          return;
        }

        throw new Error(result.error || "Could not save details.");
      }

      navigate(`/preview/${result.website.id}`);
    } catch (error) {
      setMessage(
        "Unable to create website: " +
        error.message +
        ". Please check whether Flask is running."
      );
    } finally {
      setSaving(false);
    }
  };

  const getFieldHint = (name) => {
    const hints = {
      organizationName: "Enter your official organization name.",
      hospitalType: "Example: Multi-Speciality Hospital, General Hospital, Dental Clinic, Eye Hospital.",
      location: "Enter your city, area or complete address.",
      about: "Describe your organization, experience, mission and services.",
      services: "Describe the services you provide.",
      products: "List the products you offer. You can enter one product per line.",
      courses: "Mention your available courses and programmes.",
      departments: "Example: Cardiology, Neurology, Orthopaedics, Pediatrics.",
      doctors: "Enter doctor names, qualifications, specializations and experience.",
      treatments: "List medical treatments and healthcare services offered.",
      facilities: "Example: ICU, Emergency Ward, Laboratory, Pharmacy, Ambulance.",
      appointment: "Explain how patients can book appointments.",
      timings: "Enter OPD timings and doctor visiting hours.",
      emergency: "Enter your hospital emergency contact number.",
      bedAvailability: "Provide your bed availability information.",
      insurance: "Mention accepted insurance providers and payment options.",
      email: "Enter your official email address.",
      contact: "Enter your business contact number.",

      businessType: "Example: IT Company, Software Agency, Consulting, Finance, Corporate Group.",
      tagline: "Create a memorable brand slogan that represents your company.",
      whyChooseUs: "Explain your competitive advantages, quality, experience and unique value.",
      industries: "List the industries your company serves.",
      process: "Explain your business workflow step by step.",
      achievements: "Add company milestones, awards, completed projects and achievements.",
      certifications: "List your professional certifications, licences and awards.",
      team: "Add leadership names, designations, qualifications and experience.",
      clients: "List your major clients, partners and business collaborations.",
      testimonials: "Add customer names, feedback and ratings.",
      pricing: "Enter service packages, pricing and what each package includes.",
      businessHours: "Enter your business opening hours and working days.",
      faq: "Add common customer questions and answers.",
      socialLinks: "Add LinkedIn, Instagram, Facebook, YouTube and other links.",

      restaurantType: "Example: Fine Dining, Multi-Cuisine Restaurant, Cafe, Bakery, Fast Food, Family Restaurant.",
tagline: "Example: Taste the Tradition, Experience the Luxury.",
cuisine: "Example: South Indian, North Indian, Chinese, Italian, Continental, Arabic.",
menu: "Enter food item names, descriptions and prices. Add one item per line.",
menuCategories: "Example: Starters, Main Course, Biriyani, Pizza, Desserts, Beverages.",
specialities: "Mention signature dishes, chef recommendations and best-selling foods.",
chefDetails: "Add chef names, qualifications, culinary experience and specializations.",
foodGallery: "Describe your food photography, signature dish gallery and restaurant images.",
ambience: "Example: Luxury Interior, Rooftop Dining, Family Friendly, Outdoor Seating.",
facilities: "Example: AC Dining, Parking, Wi-Fi, Private Dining, Kids Area.",
tableCapacity: "Mention total seats, family tables, couple seating and private dining capacity.",
booking: "Explain reservation process, available slots, advance booking and cancellation policy.",
ordering: "Explain online ordering, order confirmation and pickup process.",
delivery: "Mention delivery locations, delivery charges, estimated time and takeaway options.",
offers: "Add combo offers, festival specials, happy hours and discount details.",
reviews: "Add customer feedback, testimonials and genuine ratings.",
events: "Mention birthday parties, corporate events, wedding catering and private functions.",
hygiene: "Describe kitchen hygiene, food safety practices and quality standards.",
paymentMethods: "Example: UPI, Cash, Debit/Credit Cards and Online Payments.",
socialLinks: "Add Instagram, Facebook, YouTube and other restaurant links.",
      categories: "Example: Electronics, Grocery, Fashion, Home Appliances, Personal Care.",
      storeType: "Example: Retail Store, Wholesale Distributor, Supermarket, Online Store, Multi-brand Store.",
      productDetails: "Add product names, descriptions, sizes, colours, models, SKUs or other variants.",
      productImages: "Upload product images from your computer. Select multiple images if needed.",
      brands: "List the brands you stock, distribute or are authorized to sell.",
      retailPrice: "Mention retail price, MRP and any applicable customer pricing details.",
      wholesalePrice: "Mention bulk price slabs, dealer rates or quantity-based discounts.",
      minOrderQuantity: "Specify the minimum quantity required for wholesale or bulk orders.",
      stockAvailability: "Describe current stock, available quantities, low-stock items or how customers can check availability.",
      offers: "Add current discounts, coupon codes, seasonal offers and offer validity.",
      delivery: "Mention delivery areas, shipping charges, estimated delivery time, store pickup and dispatch details.",
      paymentMethods: "Example: UPI, cards, net banking, cash, bank transfer or cash on delivery (if available).",
      returnPolicy: "Explain return eligibility, exchange period, refund process and any non-returnable items.",
      customerSupport: "Add support hours, enquiry process, order support and after-sales service details.",

profession: "Example: Full Stack Developer, UI/UX Designer, Data Analyst, Freelancer, Photographer.",
tagline: "Write a memorable professional statement that describes your expertise.",
profileImage: "Paste a publicly accessible profile image URL.",
bannerImage: "Paste a publicly accessible portfolio banner image URL.",
focus: "Explain your professional specialization and areas of expertise.",
projectDescription: "Describe your projects, technologies used and the problems solved.",
experience: "Add company name, designation and work duration.",
experienceDescription: "Describe your responsibilities, contributions and experience.",
education: "Add degree, institution name and graduation year.",
educationDescription: "Mention your academic qualifications and specializations.",
certifications: "List certificates, issuing organizations and completion years.",
achievements: "Add awards, competitions, recognitions and professional milestones.",
testimonials: "Add genuine client feedback and testimonials.",
projectsCompleted: "Example: 15+",
experienceYears: "Example: 3+",
clients: "Mention clients, organizations or companies you have worked with.",
resumeUrl: "Paste a publicly accessible PDF resume URL.",
linkedin: "Paste your LinkedIn profile URL.",
github: "Paste your GitHub profile URL.",
instagram: "Paste your Instagram profile URL.",
website: "Paste your personal website URL.",

      skills: "List your professional skills.",
      projects: "Describe your completed projects.",
      admission: "Enter admission procedures and eligibility details."
    };

    return hints[name] || `Provide details about ${name}.`;
  };

  const isLongField = (name) =>
  [
    // General fields
    "about",
    "services",
    "products",
    "courses",
    "departments",
    "skills",
    "projects",
    "admission",

    // Healthcare
    "doctors",
    "treatments",
    "facilities",
    "appointment",
    "timings",
    "emergency",
    "bedAvailability",
    "insurance",
    "hospitalType",

    // Restaurant
    "restaurantType",
    "tagline",
    "cuisine",
    "menu",
    "menuCategories",
    "specialities",
    "chefDetails",
    "foodGallery",
    "ambience",
    "facilities",
    "tableCapacity",
    "booking",
    "ordering",
    "delivery",
    "offers",
    "reviews",
    "events",
    "hygiene",
    "paymentMethods",
    "socialLinks",

    // Wholesale & Retail
    "categories",
    "prices",
    "storeType",
    "productDetails",
    "brands",
    "retailPrice",
    "wholesalePrice",
    "minOrderQuantity",
    "stockAvailability",
    "returnPolicy",
    "customerSupport",

    // Business
    "businessType",
    "whyChooseUs",
    "achievements",
    "certifications",
    "team",
    "clients",
    "testimonials",
    "pricing",
    "businessHours",
    "faq",

"profession",
"tagline",
"about",
"focus",
"skills",
"projects",
"projectDescription",
"experience",
"experienceDescription",
"education",
"educationDescription",
"certifications",
"achievements",
"testimonials",
"clients",

    // Other
    "process",
    "industries"
  ].includes(name);
  return (
    <div className="premium-setup">
      <style>{`
        .premium-setup {
          min-height: 100vh;
          background: #F5F0E9;
          color: #38251F;
          font-family: 'Segoe UI', Arial, sans-serif;
          padding-bottom: 55px;
        }

        .premium-setup * { box-sizing: border-box; }

        .setup-topbar {
          min-height: 78px;
          padding: 15px 7%;
          background: #38251F;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 15px;
          flex-wrap: wrap;
          box-shadow: 0 5px 25px #38251F20;
        }

        .setup-brand {
          color: #FFF9F0;
          text-decoration: none;
          font-size: 20px;
          font-weight: 750;
        }

        .setup-brand span { color: #D4AB70; }

        .setup-back {
          color: #E8D6C0;
          text-decoration: none;
          font-size: 14px;
          font-weight: 600;
          border: 1px solid #BD9870;
          padding: 10px 17px;
          border-radius: 7px;
          transition: .3s;
        }

        .setup-back:hover {
          background: #BD9870;
          color: white;
        }

        .setup-heading {
          text-align: center;
          padding: 55px 20px 35px;
        }

        .setup-eyebrow {
          display: inline-block;
          color: #9A7045;
          background: #EDE1D0;
          border: 1px solid #D9C4A7;
          border-radius: 30px;
          padding: 8px 17px;
          font-size: 11px;
          font-weight: 800;
          letter-spacing: 2px;
        }

        .setup-heading h1 {
          color: #38251F;
          font-size: clamp(28px, 4vw, 43px);
          margin: 19px 0 12px;
        }

        .setup-heading p {
          color: #85766C;
          font-size: 15px;
          line-height: 1.8;
        }

        .setup-layout {
          width: min(1160px, 91%);
          margin: 0 auto;
          display: grid;
          grid-template-columns: 320px 1fr;
          gap: 26px;
          align-items: start;
        }

        .setup-sidebar {
          background: #38251F;
          color: #F8EEE1;
          padding: 30px 25px;
          border-radius: 15px;
          position: sticky;
          top: 22px;
          box-shadow: 0 15px 40px #38251F20;
        }

        .setup-category-icon {
          width: 76px;
          height: 76px;
          border-radius: 18px;
          background: linear-gradient(135deg, #D9B98F, #A8794C);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 39px;
          margin-bottom: 22px;
        }

        .setup-sidebar h2 {
          color: #F7E8D6;
          font-size: 24px;
          margin: 0 0 10px;
        }

        .setup-sidebar > p {
          color: #CBB8A6;
          font-size: 13px;
          line-height: 1.8;
          margin-bottom: 30px;
        }

        .setup-progress-label {
          display: flex;
          justify-content: space-between;
          font-size: 12px;
          color: #E6D5C1;
          margin-bottom: 11px;
        }

        .setup-progress-track {
          height: 7px;
          background: #594139;
          border-radius: 20px;
          overflow: hidden;
        }

        .setup-progress-fill {
          height: 100%;
          background: linear-gradient(90deg, #B58A5D, #E7C58F);
          border-radius: 20px;
          transition: width .35s ease;
        }

        .setup-steps {
          margin-top: 32px;
          display: flex;
          flex-direction: column;
          gap: 22px;
        }

        .setup-step {
          display: flex;
          align-items: center;
          gap: 13px;
        }

        .setup-step-number {
          width: 34px;
          height: 34px;
          flex-shrink: 0;
          border-radius: 50%;
          display: grid;
          place-items: center;
          background: #594139;
          color: #E7C58F;
          font-size: 13px;
          font-weight: 800;
          border: 1px solid #806047;
        }

        .setup-step.active .setup-step-number {
          background: #D0A878;
          color: #38251F;
        }

        .setup-step strong {
          display: block;
          font-size: 13px;
          color: #F8EBDC;
          margin-bottom: 4px;
        }

        .setup-step small {
          color: #BBA694;
          font-size: 11px;
        }

        .setup-tip {
          margin-top: 35px;
          padding: 16px;
          border: 1px solid #76583F;
          border-radius: 10px;
          color: #DCC6AC;
          font-size: 12px;
          line-height: 1.8;
          background: #493128;
        }

        .setup-form-card {
          background: #FFFDFA;
          border: 1px solid #E8DED1;
          border-radius: 15px;
          padding: 35px;
          box-shadow: 0 15px 45px #38251F0D;
          min-width: 0;
        }

        .setup-form-header {
          padding-bottom: 24px;
          margin-bottom: 25px;
          border-bottom: 1px solid #EEE5DA;
        }

        .setup-form-header span {
          color: #A77B4E;
          font-size: 11px;
          font-weight: 800;
          letter-spacing: 1.8px;
        }

        .setup-form-header h2 {
          font-size: 25px;
          color: #38251F;
          margin: 9px 0 7px;
        }

        .setup-form-header p {
          font-size: 13px;
          color: #95877D;
          line-height: 1.7;
        }

        .setup-field { margin-bottom: 23px; }

        .setup-field label {
          display: block;
          color: #49352C;
          font-size: 13px;
          font-weight: 700;
          margin-bottom: 9px;
        }

        .setup-required {
          color: #B65E4E;
          margin-left: 4px;
        }

        .setup-field textarea,
        .property-input,
        .property-select {
          display: block;
          width: 100%;
          min-height: 52px;
          padding: 14px 15px;
          border: 1px solid #E5D9CB;
          background: #FCFAF7;
          color: #38251F;
          border-radius: 8px;
          font-family: inherit;
          font-size: 14px;
          outline: none;
          transition: .25s;
        }

        .setup-field textarea {
          line-height: 1.7;
          resize: vertical;
        }

        .setup-field textarea:focus,
        .property-input:focus,
        .property-select:focus,
        .property-control textarea:focus {
          border-color: #B58A5D;
          background: white;
          box-shadow: 0 0 0 4px #B58A5D20;
        }

        .setup-field textarea.long-field { min-height: 110px; }

        .setup-hint {
          display: block;
          color: #A09388;
          font-size: 11px;
          margin-top: 7px;
          line-height: 1.5;
        }

        .product-upload-box {
          padding: 20px;
          background: #F8F3EC;
          border: 1px dashed #B58A5D;
          border-radius: 12px;
        }

        .product-file-input {
          display: block;
          width: 100%;
          padding: 13px;
          background: white;
          border: 1px solid #E5D9CB;
          border-radius: 8px;
          color: #49352C;
        }

        .product-upload-status {
          margin-top: 12px;
          font-size: 12px;
          color: #795B3D;
          font-weight: 700;
        }

        .product-image-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(130px, 1fr));
          gap: 13px;
          margin-top: 18px;
        }

        .product-image-item {
          min-width: 0;
          background: white;
          border: 1px solid #E8DCCB;
          border-radius: 10px;
          padding: 9px;
          overflow: hidden;
        }

        .product-image-item img {
          width: 100%;
          height: 115px;
          object-fit: cover;
          border-radius: 7px;
          display: block;
        }

        .product-image-item p {
          margin: 8px 0;
          font-size: 11px;
          color: #49352C;
          overflow-wrap: anywhere;
        }

        .product-remove-button {
          width: 100%;
          padding: 8px;
          border: 1px solid #E8C8C1;
          background: #FFF4F1;
          color: #A7443A;
          border-radius: 6px;
          cursor: pointer;
          font-size: 11px;
          font-weight: 700;
        }

        .property-builder {
          margin: 30px 0;
          padding: 24px;
          background: #F8F3EC;
          border: 1px solid #E8DCCB;
          border-radius: 13px;
        }

        .property-builder-heading { margin-bottom: 22px; }

        .property-builder-heading span {
          color: #A77B4E;
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 1.7px;
        }

        .property-builder-heading h3 {
          font-size: 21px;
          margin: 8px 0;
          color: #38251F;
        }

        .property-builder-heading p {
          color: #8B7B70;
          font-size: 12px;
          line-height: 1.7;
          margin: 0;
        }

        .property-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 15px;
        }

        .property-control label {
          display: block;
          color: #49352C;
          font-size: 12px;
          font-weight: 700;
          margin-bottom: 8px;
        }

        .property-control.full { grid-column: 1 / -1; }

        .property-control textarea {
          width: 100%;
          min-height: 110px;
          padding: 13px;
          border: 1px solid #E5D9CB;
          border-radius: 8px;
          background: #FCFAF7;
          color: #38251F;
          font: inherit;
          font-size: 13px;
          resize: vertical;
          outline: none;
        }

        .property-add-button {
          width: 100%;
          margin-top: 18px;
          padding: 14px;
          border: 1px solid #8D6746;
          border-radius: 8px;
          background: #E9D8C2;
          color: #49352C;
          font-weight: 800;
          cursor: pointer;
          transition: .25s;
        }

        .property-add-button:hover {
          background: #D5B58F;
          transform: translateY(-2px);
        }

        .property-list {
          margin-top: 25px;
          display: grid;
          gap: 12px;
        }

        .property-list-title {
          color: #49352C;
          font-size: 13px;
          font-weight: 800;
        }

        .property-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 12px;
          padding: 15px;
          background: white;
          border: 1px solid #E8DCCB;
          border-radius: 9px;
        }

        .property-item strong {
          display: block;
          font-size: 13px;
          color: #38251F;
          margin-bottom: 5px;
        }

        .property-item small {
          color: #8B7B70;
          font-size: 11px;
        }

        .property-actions {
          display: flex;
          gap: 7px;
          flex-shrink: 0;
        }

        .property-actions button {
          padding: 8px 10px;
          border-radius: 6px;
          border: 1px solid #DDCDBA;
          background: #F8F3EC;
          color: #49352C;
          font-size: 11px;
          font-weight: 700;
          cursor: pointer;
        }

        .property-actions button.remove {
          color: #A7443A;
          border-color: #E8C8C1;
          background: #FFF4F1;
        }

        .property-count {
          display: inline-block;
          padding: 5px 10px;
          background: #E9D8C2;
          color: #62432F;
          border-radius: 20px;
          font-size: 11px;
          font-weight: 800;
          margin-top: 10px;
        }

        .setup-submit {
          position: relative;
          overflow: hidden;
          isolation: isolate;
          width: 100%;
          border: none;
          background: linear-gradient(120deg, #38251F, #62432F);
          color: white;
          padding: 17px 22px;
          border-radius: 8px;
          font-size: 14px;
          font-weight: 750;
          cursor: pointer;
          transition: .3s;
          margin-top: 10px;
        }

        .setup-submit:hover:not(:disabled) {
          transform: translateY(-3px);
          box-shadow: 0 12px 25px #38251F30;
        }

        .setup-submit:disabled {
          opacity: .65;
          cursor: not-allowed;
        }

        .setup-message {
          margin-top: 17px;
          padding: 13px 15px;
          border-radius: 8px;
          color: #9B342D;
          background: #FFF0EC;
          border: 1px solid #F0C6BB;
          font-size: 13px;
          line-height: 1.6;
        }

        .setup-secure-note {
          text-align: center;
          color: #A09388;
          font-size: 11px;
          margin-top: 18px;
        }

        @media(max-width: 850px) {
          .setup-layout { grid-template-columns: 1fr; }
          .setup-sidebar { position: relative; top: auto; }
          .setup-steps {
            display: grid;
            grid-template-columns: repeat(3, 1fr);
            gap: 12px;
          }
          .setup-tip { margin-top: 22px; }
        }

        @media(max-width: 550px) {
          .setup-topbar { padding: 15px 5%; }
          .setup-brand { font-size: 16px; }
          .setup-heading { padding: 40px 18px 28px; }
          .setup-layout { width: 93%; }
          .setup-form-card { padding: 23px 18px; }
          .setup-steps { grid-template-columns: 1fr; }
          .setup-sidebar { padding: 24px 20px; }
          .property-builder { padding: 17px; }
          .property-grid { grid-template-columns: 1fr; }
          .property-control.full { grid-column: auto; }
          .property-item { align-items: flex-start; flex-direction: column; }
        }

        @media(prefers-reduced-motion: reduce) {
          .premium-setup * {
            scroll-behavior: auto !important;
            transition-duration: .01ms !important;
          }
        }
      `}</style>

      <nav className="setup-topbar">
        <Link to="/" className="setup-brand">
          AI-Powered Universal Website<span> ✦</span>
        </Link>

        <Link to="/categories" className="setup-back">
          ← Change Category
        </Link>
      </nav>

      <header className="setup-heading">
        <span className="setup-eyebrow">
          ✦ STEP 02 · WEBSITE CREATION STUDIO
        </span>

        <h1>Let's Build Something Exceptional.</h1>

        <p>
          Share your organization details and prepare your professional website.
        </p>
      </header>

      <main className="setup-layout">
        <aside className="setup-sidebar">
          <div className="setup-category-icon">
            {categoryIcons[categoryName] || "🌐"}
          </div>

          <h2>{categoryName}</h2>

          <p>
            Your selected industry. We'll use these details to create
            your website content and layout.
          </p>

          <div className="setup-progress-label">
            <strong>Form completion</strong>
            <strong>{progress}%</strong>
          </div>

          <div className="setup-progress-track">
            <div
              className="setup-progress-fill"
              style={{ width: `${progress}%` }}
            />
          </div>

          <div className="setup-steps">
            <div className="setup-step active">
              <div className="setup-step-number">01</div>
              <div>
                <strong>Organization Details</strong>
                <small>Tell us about your organization</small>
              </div>
            </div>

            <div className="setup-step">
              <div className="setup-step-number">02</div>
              <div>
                <strong>Website Design</strong>
                <small>Customize your appearance</small>
              </div>
            </div>

            <div className="setup-step">
              <div className="setup-step-number">03</div>
              <div>
                <strong>Live Preview</strong>
                <small>Review your website</small>
              </div>
            </div>
          </div>

          <div className="setup-tip">
            ✦ <strong>Professional Tip</strong>
            <br />
            Add clear and detailed information to make your website
            more useful and professional.
          </div>
        </aside>

        <section className="setup-form-card">
          <div className="setup-form-header">
            <span>
              {isBusiness
                ? "✦ PREMIUM BUSINESS STUDIO"
                : "YOUR INFORMATION"}
            </span>

            <h2>
              {isRealEstate
                ? "Agency & Property Details"
                : categoryName === "Healthcare"
                ? "Hospital & Healthcare Details"
                : isBusiness
                ? "Premium Business & Brand Details"
                : "Organization Details"}
            </h2>

            <p>
              {isBusiness
                ? "Build your professional brand profile. Add company information, services, team, achievements and customer details."
                : "Complete the fields below. Only the organization name is required to continue."}
            </p>
          </div>

          <form onSubmit={handleSubmit}>
            {fields.map(([name, label]) => (
              <div className="setup-field" key={name}>
                <label htmlFor={name}>
                  {label}
                  {name === "organizationName" && (
                    <span className="setup-required">*</span>
                  )}
                </label>

                {isWholesale && name === "productImages" ? (
                  <div className="product-upload-box">
                    <input
                      id="productImages"
                      type="file"
                      accept="image/png,image/jpeg,image/jpg,image/webp,image/gif"
                      multiple
                      className="product-file-input"
                      onChange={handleProductImageUpload}
                      disabled={productImageUploading}
                    />

                    <span className="setup-hint">
                      Select multiple product images from your computer.
                      Upload images in the same order as your product list.
                      Maximum size: 5MB per image.
                    </span>

                    {productImageUploading && (
                      <p className="product-upload-status">
                        Uploading product images...
                      </p>
                    )}

                    {productImageMessage && (
                      <p className="product-upload-status">
                        {productImageMessage}
                      </p>
                    )}

                    <div className="product-image-grid">
                      {(details.productImages || []).map((image, index) => (
                        <div className="product-image-item" key={`${image.imageUrl}-${index}`}>
                          <img
                            src={getProductImageUrl(image)}
                            alt={image.name || `Product ${index + 1}`}
                          />

                          <p>
                            {image.name || `Product ${index + 1}`}
                          </p>

                          <button
                            type="button"
                            className="product-remove-button"
                            onClick={() => removeProductImage(index)}
                          >
                            Remove Image
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <>
                    <textarea
                      id={name}
                      name={name}
                      value={details[name] || ""}
                      onChange={handleChange}
                      placeholder={`Enter ${label.toLowerCase()}...`}
                      rows={isLongField(name) ? 4 : 2}
                      className={isLongField(name) ? "long-field" : ""}
                      required={name === "organizationName"}
                      maxLength={name === "about" ? 3000 : 1500}
                    />

                    <span className="setup-hint">
                      {getFieldHint(name)}
                    </span>
                  </>
                )}
              </div>
            ))}

            {isRealEstate && (
              <section className="property-builder" id="property-builder">
                <div className="property-builder-heading">
                  <span>✦ PROPERTY MANAGEMENT STUDIO</span>
                  <h3>Add Your Properties</h3>
                  <p>
                    Add each property separately. You can provide multiple
                    images for every property to create a photo gallery.
                  </p>

                  <span className="property-count">
                    {propertyListings.length} Properties Added
                  </span>
                </div>

                <div className="property-grid">
                  <div className="property-control full">
                    <label>Property / Project Name *</label>
                    <input
                      className="property-input"
                      name="projectName"
                      value={propertyForm.projectName}
                      onChange={handlePropertyChange}
                      placeholder="Example: Royal Palm Residences"
                    />
                  </div>

                  <div className="property-control full">
                    <label>Property Location *</label>
                    <input
                      className="property-input"
                      name="location"
                      value={propertyForm.location}
                      onChange={handlePropertyChange}
                      placeholder="Example: Coimbatore, Tamil Nadu"
                    />
                  </div>

                  <div className="property-control">
                    <label>Price</label>
                    <input
                      className="property-input"
                      name="price"
                      value={propertyForm.price}
                      onChange={handlePropertyChange}
                      placeholder="Example: ₹85 Lakhs"
                    />
                  </div>

                  <div className="property-control">
                    <label>BHK</label>
                    <select
                      className="property-select"
                      name="bhk"
                      value={propertyForm.bhk}
                      onChange={handlePropertyChange}
                    >
                      <option value="">Select BHK</option>
                      <option value="1 BHK">1 BHK</option>
                      <option value="2 BHK">2 BHK</option>
                      <option value="3 BHK">3 BHK</option>
                      <option value="4 BHK">4 BHK</option>
                      <option value="5 BHK">5 BHK</option>
                      <option value="Villa">Villa</option>
                      <option value="Not Applicable">Not Applicable</option>
                    </select>
                  </div>

                  <div className="property-control">
                    <label>Property Type</label>
                    <select
                      className="property-select"
                      name="propertyType"
                      value={propertyForm.propertyType}
                      onChange={handlePropertyChange}
                    >
                      <option value="Apartment">Apartment</option>
                      <option value="Villa">Villa</option>
                      <option value="Independent House">Independent House</option>
                      <option value="Commercial">Commercial Property</option>
                      <option value="Farm House">Farm House</option>
                      <option value="Penthouse">Penthouse</option>
                    </select>
                  </div>

                  <div className="property-control">
                    <label>Area (sq.ft)</label>
                    <input
                      className="property-input"
                      name="area"
                      value={propertyForm.area}
                      onChange={handlePropertyChange}
                      placeholder="Example: 1850"
                    />
                  </div>

                  <div className="property-control full">
                    <label>Property Image Gallery (Multiple Images)</label>

                    <textarea
                      name="imageUrls"
                      value={propertyForm.imageUrls}
                      onChange={handlePropertyChange}
                      placeholder={`Paste image URLs here, one URL per line:

https://example.com/property1.jpg
https://example.com/property2.jpg
https://example.com/property3.jpg`}
                      rows={5}
                    />

                    <span className="setup-hint">
                      Add multiple publicly accessible image URLs.
                      Enter one URL per line or separate them with commas.
                      The first valid image will be the main property image.
                    </span>
                  </div>

                  <div className="property-control full">
                    <label>Property Description</label>
                    <textarea
                      name="description"
                      value={propertyForm.description}
                      onChange={handlePropertyChange}
                      placeholder="Describe the property, facilities, amenities and special features..."
                    />
                  </div>
                </div>

                <button
                  type="button"
                  className="property-add-button"
                  onClick={handleAddProperty}
                >
                  {editingProperty >= 0
                    ? "✓ Update Property"
                    : "+ Add This Property"}
                </button>

                {propertyListings.length > 0 && (
                  <div className="property-list">
                    <div className="property-list-title">
                      Your Property Listings
                    </div>

                    {propertyListings.map((property, index) => (
                      <div
                        className="property-item"
                        key={property.id || index}
                      >
                        <div>
                          <strong>{property.projectName}</strong>
                          <small>
                            {property.location}
                            {property.price ? ` · ${property.price}` : ""}
                            {property.bhk ? ` · ${property.bhk}` : ""}
                            {" · "}
                            {(property.imageUrls || []).length} images
                          </small>
                        </div>

                        <div className="property-actions">
                          <button
                            type="button"
                            onClick={() => handleEditProperty(index)}
                          >
                            Edit
                          </button>

                          <button
                            type="button"
                            className="remove"
                            onClick={() => handleRemoveProperty(index)}
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            )}

            <button
              type="submit"
              className="setup-submit"
              disabled={saving || productImageUploading}
            >
              {saving
                ? "Creating Your Website..."
                : "✦ Generate My Website →"}
            </button>

            {message && (
              <div className="setup-message" role="alert">
                {message}
              </div>
            )}

            <p className="setup-secure-note">
              ✦ Your information is saved to your account.
            </p>
          </form>
        </section>
      </main>
    </div>
  );
}

export default WebsiteSetup;
