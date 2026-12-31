
import os
import json
import zipfile
import tempfile


BASE_DIR = os.path.dirname(os.path.abspath(__file__))
PROJECT_DIR = os.path.dirname(BASE_DIR)

FRONTEND_DIST = os.path.join(
    PROJECT_DIR,
    "frontend",
    "dist"
)

BACKEND_URL = "https://ai-universal-website.onrender.com"


def create_netlify_zip(website_id, website):

    public_html = os.path.join(
        FRONTEND_DIST,
        "public.html"
    )

    assets_dir = os.path.join(
        FRONTEND_DIST,
        "assets"
    )

    if not os.path.isfile(public_html):
        raise FileNotFoundError(
            "Public website build not found. Run npm run build first."
        )

    if not os.path.isdir(assets_dir):
        raise FileNotFoundError(
            "Frontend assets folder not found."
        )

    if not isinstance(website, dict):
        raise ValueError("Invalid website information.")

    # Include only public website information.
    public_website = {
        "id": website_id,
        "category": website.get("category"),
        "details": website.get("details", {}),
        "design": website.get("design", {}),
        "status": website.get("status"),
        "created_at": website.get("created_at")
    }

    file_descriptor, zip_path = tempfile.mkstemp(
        suffix=".zip"
    )
    os.close(file_descriptor)

    try:
        with zipfile.ZipFile(
            zip_path,
            "w",
            zipfile.ZIP_DEFLATED
        ) as zip_file:

            # Read the separate public website HTML.
            with open(
                public_html,
                "r",
                encoding="utf-8"
            ) as html_file:

                html_content = html_file.read()

            # Insert this user's unique website ID.
            html_content = html_content.replace(
                "__WEBSITE_ID__",
                str(website_id)
            )

            zip_file.writestr(
                "index.html",
                html_content
            )

            # Add this user's website data.
            zip_file.writestr(
                "website.json",
                json.dumps(
                    {"website": public_website},
                    ensure_ascii=False,
                    indent=2
                )
            )

            # Add frontend assets.
            for root, directories, files in os.walk(assets_dir):

                for filename in files:

                    full_path = os.path.join(
                        root,
                        filename
                    )

                    relative_path = os.path.relpath(
                        full_path,
                        FRONTEND_DIST
                    ).replace(os.sep, "/")

                    zip_file.write(
                        full_path,
                        relative_path
                    )

            # Proxy API requests and uploaded images.
            redirects = (
                f"/api/* {BACKEND_URL}/api/:splat 200\n"
                f"/static/* {BACKEND_URL}/static/:splat 200\n"
                "/* /index.html 200\n"
            )

            zip_file.writestr(
                "_redirects",
                redirects
            )

        return zip_path

    except Exception:
        if os.path.exists(zip_path):
            os.remove(zip_path)

        raise
