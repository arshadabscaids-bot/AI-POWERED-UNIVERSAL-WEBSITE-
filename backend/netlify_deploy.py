
import os
import requests


NETLIFY_API = "https://api.netlify.com/api/v1"


def get_netlify_headers():
    token = os.environ.get("NETLIFY_AUTH_TOKEN")

    if not token:
        raise RuntimeError("Netlify access token is not configured.")

    return {
        "Authorization": f"Bearer {token}"
    }


def create_netlify_site(site_name):
    response = requests.post(
        f"{NETLIFY_API}/sites",
        headers=get_netlify_headers(),
        json={"name": site_name},
        timeout=30
    )

    response.raise_for_status()
    return response.json()


def deploy_netlify_zip(site_id, zip_path):
    if not os.path.isfile(zip_path):
        raise FileNotFoundError("Website ZIP file not found.")

    headers = get_netlify_headers()
    headers["Content-Type"] = "application/zip"

    with open(zip_path, "rb") as zip_file:
        response = requests.post(
            f"{NETLIFY_API}/sites/{site_id}/deploys",
            headers=headers,
            data=zip_file,
            timeout=120
        )

    response.raise_for_status()
    return response.json()
