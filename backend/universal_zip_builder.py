
import os
import json
import re
import io
import zipfile
import shutil
from pathlib import Path
from urllib.parse import unquote


BASE_DIR = Path(__file__).resolve().parent
FRONTEND_DIST = BASE_DIR.parent / "frontend" / "dist"
UPLOADS_DIR = BASE_DIR / "static" / "uploads"


def _find_upload_paths(value):
    """Find uploaded image paths inside website data."""
    paths = set()

    if isinstance(value, dict):
        for item in value.values():
            paths.update(_find_upload_paths(item))

    elif isinstance(value, list):
        for item in value:
            paths.update(_find_upload_paths(item))

    elif isinstance(value, str):
        matches = re.findall(
            r"/static/uploads/[^\"'\s]+",
            value
        )
        paths.update(matches)

    return paths


def _rewrite_upload_paths(value, copied_files):
    """Rewrite backend upload paths to ZIP-local paths."""
    if isinstance(value, dict):
        return {
            key: _rewrite_upload_paths(item, copied_files)
            for key, item in value.items()
        }

    if isinstance(value, list):
        return [
            _rewrite_upload_paths(item, copied_files)
            for item in value
        ]

    if isinstance(value, str):
        for original, replacement in copied_files.items():
            value = value.replace(original, replacement)

        return value

    return value


def create_universal_zip(website):
    """Create a portable ZIP containing the website and its assets."""

    if not isinstance(website, dict):
        raise ValueError("Invalid website data.")

    if not FRONTEND_DIST.exists():
        raise FileNotFoundError(
            "Frontend build not found. Run npm.cmd run build first."
        )

    public_html = FRONTEND_DIST / "public.html"

    if not public_html.exists():
        raise FileNotFoundError(
            "public.html not found in frontend/dist."
        )

    memory_file = io.BytesIO()
    copied_files = {}

    website_copy = json.loads(json.dumps(website))

    upload_paths = _find_upload_paths(website_copy)

    with zipfile.ZipFile(
        memory_file,
        "w",
        zipfile.ZIP_DEFLATED
    ) as zip_file:

        # Copy frontend build files.
        for root, _, files in os.walk(FRONTEND_DIST):
            for filename in files:
                source = Path(root) / filename
                relative = source.relative_to(FRONTEND_DIST)

                if relative.as_posix() in ("public.html", "index.html"):
                         continue

                zip_file.write(
    source,
    relative.as_posix()
)
        # Copy uploaded images.
        for upload_path in upload_paths:
            filename = unquote(
                upload_path.split("/static/uploads/", 1)[-1]
            )

            source = (UPLOADS_DIR / filename).resolve()

            try:
                source.relative_to(UPLOADS_DIR.resolve())
            except ValueError:
                continue

            if source.exists() and source.is_file():
                destination = f"assets/uploads/{source.name}"

                zip_file.write(source, destination)

                copied_files[upload_path] = (
                    f"./assets/uploads/{source.name}"
                )

        # Save standalone website data.
        website_copy = _rewrite_upload_paths(
            website_copy,
            copied_files
        )

        zip_file.writestr(
            "website.json",
            json.dumps(
                {"website": website_copy},
                ensure_ascii=False,
                indent=2
            )
        )

        # Make the public entry point use local assets.
        html = public_html.read_text(encoding="utf-8")

        html = html.replace(
            "__WEBSITE_ID__",
            str(website.get("id", ""))
        )

        html = html.replace(
            'src="/assets/',
            'src="./assets/'
        )

        html = html.replace(
            'href="/assets/',
            'href="./assets/'
        )

        zip_file.writestr("index.html", html)

        # Add basic instructions.
        readme = """
AI UNIVERSE - WEBSITE ZIP

1. Extract this ZIP file.
2. Keep index.html, website.json and assets folder together.
3. Upload all extracted files to your web hosting.
4. Open your hosted website.

This ZIP does not automatically deploy your website.
"""

        zip_file.writestr("README.txt", readme)

    memory_file.seek(0)
    return memory_file
