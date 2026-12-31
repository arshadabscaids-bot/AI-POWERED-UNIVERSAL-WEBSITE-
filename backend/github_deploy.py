
import os
import io
import zipfile
import requests
from datetime import datetime, timezone
from urllib.parse import quote


# ---------------- CONFIGURATION ----------------

GITHUB_API = "https://api.github.com"
RENDER_API = "https://api.render.com/v1"

GITHUB_OWNER = os.environ.get(
    "GITHUB_OWNER",
    "arshadabscaids-bot"
)

RENDER_OWNER_ID = os.environ.get(
    "RENDER_OWNER_ID",
    "tea-d8uf38e7r5hc73fdko00"
)

BACKEND_URL = "https://ai-universal-backend.onrender.com"


# ---------------- TOKENS ----------------

def github_headers():

    token = os.environ.get("GITHUB_TOKEN")

    if not token:
        raise RuntimeError(
            "GITHUB_TOKEN is not configured."
        )

    return {
        "Authorization": f"Bearer {token}",
        "Accept": "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28"
    }


def render_headers():

    token = os.environ.get("RENDER_API_KEY")

    if not token:
        raise RuntimeError(
            "RENDER_API_KEY is not configured."
        )

    return {
        "Authorization": f"Bearer {token}",
        "Accept": "application/json",
        "Content-Type": "application/json"
    }


# ---------------- REQUEST HELPER ----------------

def api_request(method, url, headers, **kwargs):

    response = requests.request(
        method,
        url,
        headers=headers,
        timeout=120,
        **kwargs
    )

    if not response.ok:
        raise RuntimeError(
            f"API request failed ({response.status_code}): "
            f"{response.text[:1000]}"
        )

    if response.status_code == 204:
        return {}

    if not response.content:
        return {}

    return response.json()


# ---------------- CREATE GITHUB REPOSITORY ----------------

def create_github_repository(repo_name):

    result = api_request(
        "POST",
        f"{GITHUB_API}/user/repos",
        github_headers(),
        json={
            "name": repo_name,
            "private": True,
            "auto_init": True,
            "description": "AI UNIVERSE generated website"
        }
    )

    return {
        "name": result["name"],
        "url": result["html_url"],
        "clone_url": result["clone_url"]
    }


# ---------------- GET MAIN BRANCH ----------------

def get_latest_commit(repo_name):

    result = api_request(
        "GET",
        f"{GITHUB_API}/repos/{GITHUB_OWNER}/{repo_name}/git/ref/heads/main",
        github_headers()
    )

    commit_sha = result["object"]["sha"]

    commit = api_request(
        "GET",
        f"{GITHUB_API}/repos/{GITHUB_OWNER}/{repo_name}/git/commits/{commit_sha}",
        github_headers()
    )

    return commit_sha, commit["tree"]["sha"]


# ---------------- UPLOAD WEBSITE FILES ----------------

def upload_zip_to_github(repo_name, zip_path):

    if not os.path.isfile(zip_path):
        raise FileNotFoundError(
            "Website deployment ZIP not found."
        )

    headers = github_headers()

    parent_sha, base_tree_sha = get_latest_commit(
        repo_name
    )

    tree_entries = []

    with zipfile.ZipFile(zip_path, "r") as archive:

        for item in archive.infolist():

            if item.is_dir():
                continue

            file_path = item.filename.replace("\\", "/")

            if file_path.startswith("/") or ".." in file_path.split("/"):
                raise ValueError(
                    "Invalid file path in deployment archive."
                )

            file_bytes = archive.read(item.filename)

            import base64

            encoded_content = base64.b64encode(
                file_bytes
            ).decode("ascii")

            blob = api_request(
                "POST",
                f"{GITHUB_API}/repos/{GITHUB_OWNER}/{repo_name}/git/blobs",
                headers,
                json={
                    "content": encoded_content,
                    "encoding": "base64"
                }
            )

            tree_entries.append({
                "path": file_path,
                "mode": "100644",
                "type": "blob",
                "sha": blob["sha"]
            })

    if not tree_entries:
        raise RuntimeError(
            "No website files found in deployment ZIP."
        )

    tree = api_request(
        "POST",
        f"{GITHUB_API}/repos/{GITHUB_OWNER}/{repo_name}/git/trees",
        headers,
        json={
            "base_tree": base_tree_sha,
            "tree": tree_entries
        }
    )

    commit = api_request(
        "POST",
        f"{GITHUB_API}/repos/{GITHUB_OWNER}/{repo_name}/git/commits",
        headers,
        json={
            "message": "Deploy AI UNIVERSE website",
            "tree": tree["sha"],
            "parents": [parent_sha]
        }
    )

    api_request(
        "PATCH",
        f"{GITHUB_API}/repos/{GITHUB_OWNER}/{repo_name}/git/refs/heads/main",
        headers,
        json={
            "sha": commit["sha"],
            "force": False
        }
    )

    return commit["sha"]


# ---------------- CREATE RENDER STATIC SITE ----------------

def create_render_static_site(repo_url, site_name):

    result = api_request(
        "POST",
        f"{RENDER_API}/services",
        render_headers(),
        json={
            "type": "static_site",
            "name": site_name,
            "ownerId": RENDER_OWNER_ID,
            "repo": repo_url,
            "branch": "main",
            "autoDeployTrigger": "commit",
            "serviceDetails": {
                "buildCommand": "",
                "publishPath": "."
            }
        }
    )

    service = result.get("service", result)

    service_id = service.get("id")

    if not service_id:
        raise RuntimeError(
            "Render did not return a service ID."
        )

    service_details = service.get(
        "serviceDetails",
        {}
    )

    site_url = service_details.get("url")

    if not site_url:
        site_url = (
            f"https://{site_name}.onrender.com"
        )

    return {
        "service_id": service_id,
        "url": site_url,
        "dashboard_url": service.get(
            "dashboardUrl",
            ""
        )
    }


# ---------------- CONFIGURE RENDER ROUTES ----------------

def configure_render_routes(service_id):

    rules = [
        {
            "type": "rewrite",
            "source": "/api/*",
            "destination": f"{BACKEND_URL}/api/*",
            "priority": 0
        },
        {
            "type": "rewrite",
            "source": "/static/*",
            "destination": f"{BACKEND_URL}/static/*",
            "priority": 1
        },
        {
            "type": "rewrite",
            "source": "/*",
            "destination": "/index.html",
            "priority": 2
        }
    ]

    headers = render_headers()

    for rule in rules:

        api_request(
            "POST",
            f"{RENDER_API}/services/{service_id}/routes",
            headers,
            json=rule
        )


# ---------------- COMPLETE DEPLOYMENT ----------------

def deploy_website_to_render(
    website_id,
    zip_path,
    existing_render=None
):

    existing_render = existing_render or {}

    repo_name = existing_render.get(
        "repo_name"
    )

    service_id = existing_render.get(
        "service_id"
    )

    site_name = existing_render.get(
        "site_name"
    )

    repo_url = existing_render.get(
        "repo_url"
    )

    # Create repository only once.
    if not repo_name:

        repo_name = (
            f"ai-universe-site-{website_id[:12]}"
        )

        repository = create_github_repository(
            repo_name
        )

        repo_url = repository["url"]

    # Upload new website version.
    commit_sha = upload_zip_to_github(
        repo_name,
        zip_path
    )

    # Create Render site only once.
    if not service_id:

        site_name = (
            f"ai-universe-{website_id[:12]}"
        )

        render_site = create_render_static_site(
            repo_url,
            site_name
        )

        service_id = render_site["service_id"]

        site_url = render_site["url"]

        configure_render_routes(
            service_id
        )

        dashboard_url = render_site[
            "dashboard_url"
        ]

    else:

        site_url = existing_render.get(
            "url",
            f"https://{site_name}.onrender.com"
        )

        dashboard_url = existing_render.get(
            "dashboard_url",
            ""
        )

    return {
        "repo_name": repo_name,
        "repo_url": repo_url,
        "site_name": site_name,
        "service_id": service_id,
        "url": site_url,
        "dashboard_url": dashboard_url,
        "commit_sha": commit_sha,
        "deployed_at": datetime.now(
            timezone.utc
        ).isoformat()
    }
