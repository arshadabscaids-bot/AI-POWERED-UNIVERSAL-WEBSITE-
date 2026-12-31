
import os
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


def create_netlify_zip(website_id):

    if not os.path.isdir(FRONTEND_DIST):
        raise FileNotFoundError(
            "Frontend build folder not found. Build the frontend first."
        )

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

            # Add all frontend build files.
            for root, directories, files in os.walk(FRONTEND_DIST):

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

            # Configure backend API, uploaded images,
            # and public website routing.
            redirects = (
                f"/api/* {BACKEND_URL}/api/:splat 200\n"
                f"/static/* {BACKEND_URL}/static/:splat 200\n"
                f"/ /public/{website_id} 302\n"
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
