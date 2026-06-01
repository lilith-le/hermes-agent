"""Smoke test: LCARS served build through mount_spa."""
import sys
from pathlib import Path
from fastapi import FastAPI
from hermes_cli.web_server import mount_spa
from starlette.testclient import TestClient

lcars_dist = Path(__file__).parent / "hermes_cli" / "web_dist_lcars"
print(f"Dist exists: {lcars_dist.exists()}")
print(f"Index exists: {(lcars_dist / 'index.html').exists()}")

test_app = FastAPI()
mount_spa(test_app, web_dist=lcars_dist, app_label="lcars")
client = TestClient(test_app)

resp = client.get("/")
print(f"Status: {resp.status_code}")
print(f"Body preview: {resp.text[:300]}")

if resp.status_code == 200:
    html = resp.text
    checks = [
        ("LCARS in html", "LCARS" in html),
        ("Session token injected", "__HERMES_SESSION_TOKEN__" in html),
        ("Base path injected", "__HERMES_BASE_PATH__" in html),
        ("App label is lcars", getattr(test_app.state, "dashboard_app_label", None) == "lcars"),
    ]
    for name, ok in checks:
        print(f"  {name}: {'PASS' if ok else 'FAIL'}")

    resp2 = client.get("/assets/index-BdOBKJHK.js")
    print(f"  JS asset: {resp2.status_code}")

    resp3 = client.get("/some/nested/route")
    print(f"  SPA fallback: {resp3.status_code}")

    if all(ok for _, ok in checks):
        print("\nALL CHECKS PASSED")
    else:
        print("\nSOME CHECKS FAILED")
        sys.exit(1)
else:
    print(f"UNEXPECTED STATUS: {resp.status_code}")
    sys.exit(1)
