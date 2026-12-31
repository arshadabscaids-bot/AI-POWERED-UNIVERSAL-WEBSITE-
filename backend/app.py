
from flask import Flask, request, jsonify, send_file, send_from_directory
from flask_cors import CORS
from werkzeug.utils import secure_filename
from werkzeug.security import generate_password_hash, check_password_hash
from datetime import datetime
import os
import json
import uuid
import secrets

from zip_export import export_real_estate_zip
from netlify_deploy import create_netlify_site, deploy_netlify_zip
from netlify_site_builder import create_netlify_zip


# ---------------- PATH CONFIGURATION ----------------

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
PROJECT_DIR = os.path.dirname(BASE_DIR)

DATA_DIR = os.path.join(BASE_DIR, "data")
UPLOAD_FOLDER = os.path.join(BASE_DIR, "static", "uploads")

# React production build folder
FRONTEND_DIST = os.path.join(PROJECT_DIR, "frontend", "dist")

WEBSITE_FILE = os.path.join(DATA_DIR, "websites.json")
USER_FILE = os.path.join(DATA_DIR, "users.json")
TOKEN_FILE = os.path.join(DATA_DIR, "tokens.json")
ADMISSION_FILE = os.path.join(DATA_DIR, "admission_enquiries.json")

HOSPITAL_APPOINTMENT_FILE = os.path.join(
    DATA_DIR, "hospital_appointments.json"
)

BUSINESS_ENQUIRY_FILE = os.path.join(
    DATA_DIR, "business_enquiries.json"
)


# ---------------- FLASK APP ----------------

app = Flask(__name__)

CORS(
    app,
    origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    supports_credentials=True
)

app.config["MAX_CONTENT_LENGTH"] = 5 * 1024 * 1024

ALLOWED_EXTENSIONS = {"png", "jpg", "jpeg", "webp", "gif"}

os.makedirs(DATA_DIR, exist_ok=True)
os.makedirs(UPLOAD_FOLDER, exist_ok=True)


# ---------------- JSON HELPERS ----------------

def read_json(path, default):
    if not os.path.exists(path):
        return default

    try:
        with open(path, "r", encoding="utf-8") as file:
            return json.load(file)
    except (json.JSONDecodeError, OSError):
        return default


def write_json(path, data):
    with open(path, "w", encoding="utf-8") as file:
        json.dump(data, file, indent=4, ensure_ascii=False)


def read_websites():
    return read_json(WEBSITE_FILE, [])


def write_websites(data):
    write_json(WEBSITE_FILE, data)


def read_users():
    return read_json(USER_FILE, [])


def write_users(data):
    write_json(USER_FILE, data)


def read_tokens():
    return read_json(TOKEN_FILE, {})


def write_tokens(data):
    write_json(TOKEN_FILE, data)


def public_user(user):
    return {
        "id": user["id"],
        "name": user["name"],
        "email": user["email"],
        "created_at": user["created_at"]
    }


# ---------------- AUTHENTICATION ----------------

def get_current_user():
    auth_header = request.headers.get("Authorization", "")

    if not auth_header.startswith("Bearer "):
        return None

    token = auth_header.split(" ", 1)[1].strip()

    if not token:
        return None

    tokens = read_tokens()
    user_id = tokens.get(token)

    if not user_id:
        return None

    users = read_users()

    for user in users:
        if user["id"] == user_id:
            return user

    return None


def require_login():
    user = get_current_user()

    if not user:
        return None, (
            jsonify({"error": "Please login to continue."}),
            401
        )

    return user, None


# ---------------- REGISTER ----------------

@app.route("/api/auth/register", methods=["POST"])
def register():
    data = request.get_json(silent=True) or {}

    name = str(data.get("name", "")).strip()
    email = str(data.get("email", "")).strip().lower()
    password = str(data.get("password", ""))

    if not name or not email or not password:
        return jsonify({
            "error": "Name, email and password are required."
        }), 400

    if len(password) < 8:
        return jsonify({
            "error": "Password must contain at least 8 characters."
        }), 400

    users = read_users()

    if any(user["email"] == email for user in users):
        return jsonify({
            "error": "This email is already registered."
        }), 409

    user = {
        "id": str(uuid.uuid4()),
        "name": name,
        "email": email,
        "password_hash": generate_password_hash(password),
        "created_at": datetime.now().isoformat()
    }

    users.append(user)
    write_users(users)

    return jsonify({
        "message": "Account created successfully.",
        "user": public_user(user)
    }), 201


# ---------------- LOGIN ----------------

@app.route("/api/auth/login", methods=["POST"])
def login():
    data = request.get_json(silent=True) or {}

    email = str(data.get("email", "")).strip().lower()
    password = str(data.get("password", ""))

    users = read_users()

    for user in users:
        if (
            user["email"] == email
            and check_password_hash(user["password_hash"], password)
        ):
            token = secrets.token_urlsafe(32)

            tokens = read_tokens()
            tokens[token] = user["id"]
            write_tokens(tokens)

            return jsonify({
                "message": "Login successful.",
                "token": token,
                "user": public_user(user)
            }), 200

    return jsonify({
        "error": "Invalid email or password."
    }), 401


# ---------------- CURRENT USER ----------------

@app.route("/api/auth/me", methods=["GET"])
def current_user():
    user, error = require_login()

    if error:
        return error

    return jsonify({"user": public_user(user)}), 200


# ---------------- LOGOUT ----------------

@app.route("/api/auth/logout", methods=["POST"])
def logout():
    auth_header = request.headers.get("Authorization", "")
    token = auth_header.replace("Bearer ", "", 1).strip()

    tokens = read_tokens()

    if token in tokens:
        del tokens[token]
        write_tokens(tokens)

    return jsonify({
        "message": "Logged out successfully."
    }), 200


# ---------------- UPDATE PROFILE ----------------

@app.route("/api/auth/profile", methods=["PUT"])
def update_profile():
    user, error = require_login()

    if error:
        return error

    data = request.get_json(silent=True) or {}

    name = str(data.get("name", "")).strip()
    email = str(data.get("email", "")).strip().lower()

    if not name or not email:
        return jsonify({
            "error": "Name and email are required."
        }), 400

    users = read_users()

    if any(
        other["email"] == email and other["id"] != user["id"]
        for other in users
    ):
        return jsonify({
            "error": "This email is already used by another account."
        }), 409

    for item in users:
        if item["id"] == user["id"]:
            item["name"] = name
            item["email"] = email
            write_users(users)

            return jsonify({
                "message": "Profile updated successfully.",
                "user": public_user(item)
            }), 200

    return jsonify({"error": "User not found."}), 404


# ---------------- CHANGE PASSWORD ----------------

@app.route("/api/auth/password", methods=["PUT"])
def change_password():
    user, error = require_login()

    if error:
        return error

    data = request.get_json(silent=True) or {}

    current_password = str(data.get("currentPassword", ""))
    new_password = str(data.get("newPassword", ""))

    if not check_password_hash(user["password_hash"], current_password):
        return jsonify({
            "error": "Current password is incorrect."
        }), 400

    if len(new_password) < 8:
        return jsonify({
            "error": "New password must contain at least 8 characters."
        }), 400

    users = read_users()

    for item in users:
        if item["id"] == user["id"]:
            item["password_hash"] = generate_password_hash(new_password)
            write_users(users)

            return jsonify({
                "message": "Password changed successfully."
            }), 200

    return jsonify({"error": "User not found."}), 404


# ---------------- CREATE WEBSITE ----------------

@app.route("/api/websites", methods=["POST"])
def create_website():
    user, error = require_login()

    if error:
        return error

    data = request.get_json(silent=True) or {}

    website = {
        "id": str(uuid.uuid4()),
        "user_id": user["id"],
        "category": data.get("category", "Other"),
        "details": data.get("details", {}),
        "design": data.get("design", {}),
        "status": "created",
        "created_at": datetime.now().isoformat(),
        "updated_at": datetime.now().isoformat()
    }

    websites = read_websites()
    websites.append(website)
    write_websites(websites)

    return jsonify({
        "message": "Website created successfully.",
        "website": website
    }), 201


# ---------------- MY WEBSITES ----------------

@app.route("/api/websites", methods=["GET"])
def get_websites():
    user, error = require_login()

    if error:
        return error

    websites = read_websites()

    my_websites = [
        website for website in websites
        if website.get("user_id") == user["id"]
    ]

    return jsonify(my_websites), 200


# ---------------- GET SINGLE WEBSITE ----------------

@app.route("/api/websites/<website_id>", methods=["GET"])
def get_website(website_id):
    user, error = require_login()

    if error:
        return error

    websites = read_websites()

    for website in websites:
        if (
            website["id"] == website_id
            and website.get("user_id") == user["id"]
        ):
            return jsonify(website), 200

    return jsonify({"error": "Website not found."}), 404



# ---------------- PUBLIC WEBSITE DATA ----------------

@app.route("/api/public/websites/<website_id>", methods=["GET"])
def get_public_website(website_id):

    websites = read_websites()

    website = next(
        (
            item for item in websites
            if item.get("id") == website_id
        ),
        None
    )

    if not website:
        return jsonify({
            "error": "Website not found."
        }), 404

    # Return only public website information.
    public_website = {
        "id": website.get("id"),
        "category": website.get("category"),
        "details": website.get("details", {}),
        "design": website.get("design", {}),
        "status": website.get("status"),
        "created_at": website.get("created_at")
    }

    return jsonify({
        "website": public_website
    }), 200



# ---------------- UPDATE WEBSITE ----------------

@app.route("/api/websites/<website_id>", methods=["PUT"])
def update_website(website_id):
    user, error = require_login()

    if error:
        return error

    data = request.get_json(silent=True) or {}
    websites = read_websites()

    for website in websites:
        if (
            website["id"] == website_id
            and website.get("user_id") == user["id"]
        ):
            if "details" in data:
                website["details"] = data["details"]

            if "design" in data:
                website["design"] = data["design"]

            website["status"] = "edited"
            website["updated_at"] = datetime.now().isoformat()

            write_websites(websites)

            return jsonify({
                "message": "Website updated successfully.",
                "website": website
            }), 200

    return jsonify({"error": "Website not found."}), 404


# ---------------- DELETE WEBSITE ----------------

@app.route("/api/websites/<website_id>", methods=["DELETE"])
def delete_website(website_id):
    user, error = require_login()

    if error:
        return error

    websites = read_websites()

    updated_websites = [
        website for website in websites
        if not (
            website["id"] == website_id
            and website.get("user_id") == user["id"]
        )
    ]

    if len(updated_websites) == len(websites):
        return jsonify({"error": "Website not found."}), 404

    write_websites(updated_websites)

    return jsonify({
        "message": "Website deleted successfully."
    }), 200



# ---------------- DEPLOY WEBSITE TO NETLIFY ----------------

@app.route(
    "/api/websites/<website_id>/deploy",
    methods=["POST"]
)
def deploy_website(website_id):

    user, error = require_login()

    if error:
        return error

    websites = read_websites()

    website = next(
        (
            item for item in websites
            if item.get("id") == website_id
            and item.get("user_id") == user["id"]
        ),
        None
    )

    if not website:
        return jsonify({
            "error": "Website not found."
        }), 404

    zip_path = None

    try:
        # Reuse the existing Netlify site when redeploying.
        netlify_data = website.get("netlify", {})

        site_id = netlify_data.get("site_id")
        site_name = netlify_data.get("site_name")

        # Create a unique Netlify site for this website.
        if not site_id:

            site_name = f"ai-universe-{website_id[:12]}"

            site_info = create_netlify_site(site_name)

            site_id = site_info.get("id")

            if not site_id:
                raise RuntimeError(
                    "Netlify did not return a site ID."
                )

            website["netlify"] = {
                "site_id": site_id,
                "site_name": site_name,
                "url": (
                    site_info.get("ssl_url")
                    or site_info.get("url")
                )
            }

            # Save the site ID immediately.
            write_websites(websites)

        # Create the deployment ZIP.
        zip_path = create_netlify_zip(website_id)

        # Upload the website to Netlify.
        deployment = deploy_netlify_zip(
            site_id,
            zip_path
        )

        # Save deployment information.
        site_url = (
            website.get("netlify", {}).get("url")
            or f"https://{site_name}.netlify.app"
        )

        website["netlify"] = {
            **website.get("netlify", {}),
            "site_id": site_id,
            "site_name": site_name,
            "url": site_url,
            "deploy_id": deployment.get("id"),
            "deployed_at": datetime.now().isoformat()
        }

        website["updated_at"] = datetime.now().isoformat()

        write_websites(websites)

        return jsonify({
            "success": True,
            "message": "Website deployed successfully.",
            "deployment": {
                "url": site_url,
                "site_id": site_id,
                "deploy_id": deployment.get("id")
            }
        }), 200

    except Exception:
        app.logger.exception("Netlify deployment failed")

        return jsonify({
            "success": False,
            "error": "Website deployment failed. Please try again."
        }), 500

    finally:
        if zip_path and os.path.exists(zip_path):
            os.remove(zip_path)


# ---------------- DOWNLOAD WEBSITE ZIP ----------------

@app.route("/api/websites/<website_id>/download", methods=["GET"])
def download_website_zip(website_id):
    user, error = require_login()

    if error:
        return error

    websites = read_websites()

    website = next(
        (
            item for item in websites
            if item.get("id") == website_id
            and item.get("user_id") == user["id"]
        ),
        None
    )

    if not website:
        return jsonify({
            "error": "Website not found."
        }), 404

    if website.get("category") != "Real Estate":
        return jsonify({
            "error": "ZIP export is currently available for Real Estate websites only."
        }), 400

    try:
        zip_buffer = export_real_estate_zip(website)

        company_name = (
            website.get("details", {}).get("organizationName")
            or "Real-Estate"
        )

        filename = secure_filename(company_name) or "Real-Estate"

        return send_file(
            zip_buffer,
            mimetype="application/zip",
            as_attachment=True,
            download_name=f"{filename}-Website.zip"
        )

    except Exception:
        app.logger.exception("Website ZIP export failed")

        return jsonify({
            "error": "Unable to generate website ZIP."
        }), 500


# ---------------- IMAGE UPLOAD ----------------

@app.route("/api/upload", methods=["POST"])
def upload_image():
    user, error = require_login()

    if error:
        return error

    if "file" not in request.files:
        return jsonify({
            "error": "No image file selected."
        }), 400

    file = request.files["file"]

    if file.filename == "":
        return jsonify({
            "error": "Please select an image."
        }), 400

    if not (
        "." in file.filename
        and file.filename.rsplit(".", 1)[1].lower() in ALLOWED_EXTENSIONS
    ):
        return jsonify({
            "error": "Only PNG, JPG, JPEG, WEBP and GIF files are allowed."
        }), 400

    image_type = request.form.get("type", "image").lower()

    if image_type not in ["logo", "banner", "product"]:
        return jsonify({
            "error": "Image type must be logo, banner or product."
        }), 400

    original_name = secure_filename(file.filename)
    extension = original_name.rsplit(".", 1)[1].lower()

    unique_name = f"{image_type}_{uuid.uuid4().hex}.{extension}"

    file.save(os.path.join(UPLOAD_FOLDER, unique_name))

    return jsonify({
        "message": "Image uploaded successfully.",
        "imageUrl": f"/static/uploads/{unique_name}",
        "imageType": image_type
    }), 201


# ---------------- EDUCATION ADMISSION ENQUIRIES ----------------

@app.route("/api/admissions/<website_id>", methods=["POST"])
def submit_admission_enquiry(website_id):
    data = request.get_json(silent=True) or {}

    student_name = str(data.get("studentName", "")).strip()
    email = str(data.get("email", "")).strip().lower()
    phone = str(data.get("phone", "")).strip()
    course = str(data.get("course", "")).strip()
    message = str(data.get("message", "")).strip()

    if not all([student_name, email, phone, course]):
        return jsonify({
            "error": "Name, email, phone and course are required."
        }), 400

    if "@" not in email or "." not in email.split("@")[-1]:
        return jsonify({
            "error": "Please enter a valid email address."
        }), 400

    if len(phone) < 7 or len(phone) > 15:
        return jsonify({
            "error": "Please enter a valid contact number."
        }), 400

    websites = read_websites()

    website = next(
        (
            item for item in websites
            if item.get("id") == website_id
            and item.get("category") == "Education"
        ),
        None
    )

    if not website:
        return jsonify({
            "error": "Education website not found."
        }), 404

    enquiries = read_json(ADMISSION_FILE, [])

    enquiry = {
        "id": str(uuid.uuid4()),
        "website_id": website_id,
        "college_name": website.get("details", {}).get(
            "organizationName", ""
        ),
        "student_name": student_name,
        "email": email,
        "phone": phone,
        "course": course,
        "message": message,
        "status": "New",
        "created_at": datetime.now().isoformat()
    }

    enquiries.append(enquiry)
    write_json(ADMISSION_FILE, enquiries)

    return jsonify({
        "message": "Admission enquiry submitted successfully.",
        "enquiry": {
            "id": enquiry["id"],
            "student_name": student_name,
            "course": course
        }
    }), 201


# ---------------- VIEW ADMISSION ENQUIRIES ----------------

@app.route("/api/admissions/<website_id>", methods=["GET"])
def get_admission_enquiries(website_id):
    user, error = require_login()

    if error:
        return error

    websites = read_websites()

    website = next(
        (
            item for item in websites
            if item.get("id") == website_id
            and item.get("user_id") == user["id"]
            and item.get("category") == "Education"
        ),
        None
    )

    if not website:
        return jsonify({
            "error": "Education website not found."
        }), 404

    enquiries = read_json(ADMISSION_FILE, [])

    my_enquiries = [
        item for item in enquiries
        if item.get("website_id") == website_id
    ]

    return jsonify(my_enquiries), 200


# ---------------- HOSPITAL APPOINTMENT BOOKING ----------------

@app.route("/api/hospital-appointments/<website_id>", methods=["POST"])
def submit_hospital_appointment(website_id):
    data = request.get_json(silent=True) or {}

    patient_name = str(data.get("patientName", "")).strip()
    email = str(data.get("email", "")).strip().lower()
    phone = str(data.get("phone", "")).strip()
    department = str(data.get("department", "")).strip()
    doctor = str(data.get("doctor", "")).strip()
    appointment_date = str(data.get("date", "")).strip()
    appointment_time = str(data.get("time", "")).strip()
    message = str(data.get("message", "")).strip()

    if not all([
        patient_name,
        email,
        phone,
        department,
        appointment_date,
        appointment_time
    ]):
        return jsonify({
            "message": "Please fill all required appointment fields."
        }), 400

    if "@" not in email or "." not in email.split("@")[-1]:
        return jsonify({
            "message": "Please enter a valid email address."
        }), 400

    if not phone.isdigit() or len(phone) < 7 or len(phone) > 15:
        return jsonify({
            "message": "Please enter a valid phone number."
        }), 400

    try:
        selected_datetime = datetime.strptime(
            f"{appointment_date} {appointment_time}",
            "%Y-%m-%d %H:%M"
        )

        if selected_datetime <= datetime.now():
            return jsonify({
                "message": "Please select a future appointment date and time."
            }), 400

    except ValueError:
        return jsonify({
            "message": "Invalid appointment date or time."
        }), 400

    websites = read_websites()

    website = next(
        (
            item for item in websites
            if item.get("id") == website_id
            and item.get("category") == "Healthcare"
        ),
        None
    )

    if not website:
        return jsonify({
            "message": "Hospital website not found."
        }), 404

    appointments = read_json(HOSPITAL_APPOINTMENT_FILE, [])

    appointment = {
        "id": str(uuid.uuid4()),
        "website_id": website_id,
        "hospital_name": website.get("details", {}).get(
            "organizationName", ""
        ),
        "patient_name": patient_name,
        "email": email,
        "phone": phone,
        "department": department,
        "doctor": doctor,
        "date": appointment_date,
        "time": appointment_time,
        "message": message,
        "status": "New",
        "created_at": datetime.now().isoformat()
    }

    appointments.append(appointment)
    write_json(HOSPITAL_APPOINTMENT_FILE, appointments)

    return jsonify({
        "success": True,
        "message": "Appointment request submitted successfully. Hospital confirmation is pending.",
        "appointment": {
            "id": appointment["id"],
            "patient_name": patient_name,
            "date": appointment_date,
            "time": appointment_time,
            "status": "New"
        }
    }), 201


# ---------------- VIEW HOSPITAL APPOINTMENTS ----------------

@app.route("/api/hospital-appointments/<website_id>", methods=["GET"])
def get_hospital_appointments(website_id):
    user, error = require_login()

    if error:
        return error

    websites = read_websites()

    website = next(
        (
            item for item in websites
            if item.get("id") == website_id
            and item.get("user_id") == user["id"]
            and item.get("category") == "Healthcare"
        ),
        None
    )

    if not website:
        return jsonify({
            "error": "Hospital website not found."
        }), 404

    appointments = read_json(HOSPITAL_APPOINTMENT_FILE, [])

    my_appointments = [
        item for item in appointments
        if item.get("website_id") == website_id
    ]

    return jsonify(my_appointments), 200


# ---------------- BUSINESS ENQUIRY FORM ----------------

@app.route("/api/business-enquiries/<website_id>", methods=["POST"])
def submit_business_enquiry(website_id):
    data = request.get_json(silent=True) or {}

    customer_name = str(data.get("customerName", "")).strip()
    email = str(data.get("email", "")).strip().lower()
    phone = str(data.get("phone", "")).strip()
    subject = str(data.get("subject", "")).strip()
    message = str(data.get("message", "")).strip()

    if not all([customer_name, email, phone, message]):
        return jsonify({
            "error": "Name, email, phone and message are required."
        }), 400

    if "@" not in email or "." not in email.split("@")[-1]:
        return jsonify({
            "error": "Please enter a valid email address."
        }), 400

    if not phone.isdigit() or len(phone) < 7 or len(phone) > 15:
        return jsonify({
            "error": "Please enter a valid phone number."
        }), 400

    websites = read_websites()

    website = next(
        (
            item for item in websites
            if item.get("id") == website_id
            and item.get("category") == "Business"
        ),
        None
    )

    if not website:
        return jsonify({
            "error": "Business website not found."
        }), 404

    enquiries = read_json(BUSINESS_ENQUIRY_FILE, [])

    enquiry = {
        "id": str(uuid.uuid4()),
        "website_id": website_id,
        "business_name": website.get("details", {}).get(
            "organizationName", ""
        ),
        "customer_name": customer_name,
        "email": email,
        "phone": phone,
        "subject": subject,
        "message": message,
        "status": "New",
        "created_at": datetime.now().isoformat()
    }

    enquiries.append(enquiry)
    write_json(BUSINESS_ENQUIRY_FILE, enquiries)

    return jsonify({
        "success": True,
        "message": "Business enquiry submitted successfully.",
        "enquiry": enquiry
    }), 201


# ---------------- BUSINESS OWNER VIEWS ENQUIRIES ----------------

@app.route("/api/business-enquiries/<website_id>", methods=["GET"])
def get_business_enquiries(website_id):
    user, error = require_login()

    if error:
        return error

    websites = read_websites()

    website = next(
        (
            item for item in websites
            if item.get("id") == website_id
            and item.get("user_id") == user["id"]
            and item.get("category") == "Business"
        ),
        None
    )

    if not website:
        return jsonify({
            "error": "Business website not found."
        }), 404

    enquiries = read_json(BUSINESS_ENQUIRY_FILE, [])

    my_enquiries = [
        item for item in enquiries
        if item.get("website_id") == website_id
    ]

    return jsonify({
        "enquiries": my_enquiries,
        "total": len(my_enquiries),
        "new": sum(
            1 for item in my_enquiries
            if item.get("status") == "New"
        ),
        "contacted": sum(
            1 for item in my_enquiries
            if item.get("status") == "Contacted"
        ),
        "completed": sum(
            1 for item in my_enquiries
            if item.get("status") == "Completed"
        )
    }), 200


# ---------------- BUSINESS OWNER UPDATES ENQUIRY STATUS ----------------

@app.route(
    "/api/business-enquiries/<website_id>/<enquiry_id>",
    methods=["PATCH"]
)
def update_business_enquiry_status(website_id, enquiry_id):
    user, error = require_login()

    if error:
        return error

    data = request.get_json(silent=True) or {}
    new_status = str(data.get("status", "")).strip()

    allowed_statuses = ["New", "Contacted", "Completed"]

    if new_status not in allowed_statuses:
        return jsonify({
            "error": "Invalid status."
        }), 400

    websites = read_websites()

    website = next(
        (
            item for item in websites
            if item.get("id") == website_id
            and item.get("user_id") == user["id"]
            and item.get("category") == "Business"
        ),
        None
    )

    if not website:
        return jsonify({
            "error": "Business website not found."
        }), 404

    enquiries = read_json(BUSINESS_ENQUIRY_FILE, [])

    for item in enquiries:
        if (
            item.get("id") == enquiry_id
            and item.get("website_id") == website_id
        ):
            item["status"] = new_status
            item["updated_at"] = datetime.now().isoformat()

            write_json(BUSINESS_ENQUIRY_FILE, enquiries)

            return jsonify({
                "success": True,
                "message": "Enquiry status updated successfully.",
                "enquiry": item
            }), 200

    return jsonify({
        "error": "Enquiry not found."
    }), 404


# ---------------- ERROR HANDLING ----------------

@app.errorhandler(413)
def file_too_large(error):
    return jsonify({
        "error": "Image size must be less than 5 MB."
    }), 413


# ---------------- REACT FRONTEND SERVING ----------------

@app.route("/", defaults={"path": ""})
@app.route("/<path:path>")
def serve_react_app(path):
    # Do not send React HTML for unknown API endpoints
    if path == "api" or path.startswith("api/"):
        return jsonify({
            "error": "API endpoint not found."
        }), 404

    # Check whether the requested frontend file exists
    requested_file = os.path.join(FRONTEND_DIST, path)

    if path and os.path.isfile(requested_file):
        return send_from_directory(FRONTEND_DIST, path)

    # React SPA fallback
    index_file = os.path.join(FRONTEND_DIST, "index.html")

    if os.path.isfile(index_file):
        return send_from_directory(FRONTEND_DIST, "index.html")

    return jsonify({
        "error": "Frontend build not found. Please build the React frontend first.",
        "expected_folder": FRONTEND_DIST
    }), 503


# ---------------- RUN SINGLE SERVER ----------------

if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))

    app.run(
        host="0.0.0.0",
        port=port,
        debug=False
    )
