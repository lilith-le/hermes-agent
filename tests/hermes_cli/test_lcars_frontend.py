"""Tests for LCARS frontend Phase 1 verification.

Covers:
- FRONTEND_REGISTRY has an "lcars" entry with correct paths
- LCARS dist is separately served by mount_spa (not the default dashboard)
- cmd_dashboard --frontend lcars wires start_server correctly
- /api/status remains accessible when LCARS frontend is the active SPA
"""

from __future__ import annotations

import argparse
from pathlib import Path
from unittest.mock import patch, MagicMock

import pytest


class TestFrontendRegistryLcars:
    """FRONTEND_REGISTRY must expose an lcars entry with valid source/dist dirs."""

    def test_lcars_entry_exists(self):
        from hermes_cli.main import FRONTEND_REGISTRY

        assert "lcars" in FRONTEND_REGISTRY

    def test_lcars_source_dir_points_to_web_lcars(self):
        from hermes_cli.main import FRONTEND_REGISTRY, PROJECT_ROOT

        entry = FRONTEND_REGISTRY["lcars"]
        assert entry["source_dir"] == PROJECT_ROOT / "web_lcars"

    def test_lcars_dist_dir_points_to_web_dist_lcars(self):
        from hermes_cli.main import FRONTEND_REGISTRY, PROJECT_ROOT

        entry = FRONTEND_REGISTRY["lcars"]
        assert entry["dist_dir"] == PROJECT_ROOT / "hermes_cli" / "web_dist_lcars"

    def test_default_entry_also_exists(self):
        from hermes_cli.main import FRONTEND_REGISTRY

        assert "default" in FRONTEND_REGISTRY


class TestMountSpaLcars:
    """mount_spa with LCARS dist serves LCARS content, not the default dashboard."""

    def _make_lcars_dist(self, tmp_path: Path) -> Path:
        dist = tmp_path / "web_dist_lcars"
        dist.mkdir()
        (dist / "index.html").write_text(
            "<html><head></head><body>LCARS_PLACEHOLDER</body></html>"
        )
        (dist / "assets").mkdir()
        return dist

    def test_lcars_dist_serves_lcars_content(self, tmp_path):
        from fastapi import FastAPI
        from starlette.testclient import TestClient
        from hermes_cli.web_server import mount_spa

        dist = self._make_lcars_dist(tmp_path)
        test_app = FastAPI(title="test-lcars")
        mount_spa(test_app, web_dist=dist, app_label="lcars")

        client = TestClient(test_app)
        resp = client.get("/")
        assert resp.status_code == 200
        assert "LCARS_PLACEHOLDER" in resp.text

    def test_lcars_app_label_on_state(self, tmp_path):
        from fastapi import FastAPI
        from hermes_cli.web_server import mount_spa

        dist = self._make_lcars_dist(tmp_path)
        test_app = FastAPI(title="test-lcars-label")
        mount_spa(test_app, web_dist=dist, app_label="lcars")

        assert getattr(test_app.state, "dashboard_app_label", None) == "lcars"

    def test_lcars_dist_is_separate_from_default(self, tmp_path):
        """LCARS and default dists must serve distinct content."""
        from fastapi import FastAPI
        from starlette.testclient import TestClient
        from hermes_cli.web_server import mount_spa

        default_dist = tmp_path / "web_dist"
        default_dist.mkdir()
        (default_dist / "index.html").write_text(
            "<html><head></head><body>DEFAULT_DASHBOARD</body></html>"
        )
        (default_dist / "assets").mkdir()

        lcars_dist = self._make_lcars_dist(tmp_path)

        app_default = FastAPI(title="app-default")
        mount_spa(app_default, web_dist=default_dist, app_label="default")

        app_lcars = FastAPI(title="app-lcars")
        mount_spa(app_lcars, web_dist=lcars_dist, app_label="lcars")

        client_default = TestClient(app_default)
        client_lcars = TestClient(app_lcars)

        resp_default = client_default.get("/")
        resp_lcars = client_lcars.get("/")

        assert "DEFAULT_DASHBOARD" in resp_default.text
        assert "LCARS_PLACEHOLDER" in resp_lcars.text
        assert "DEFAULT_DASHBOARD" not in resp_lcars.text
        assert "LCARS_PLACEHOLDER" not in resp_default.text


class TestCmdDashboardFrontendLcars:
    """cmd_dashboard --frontend lcars must wire start_server correctly."""

    def _ns(self, **kw):
        defaults = dict(
            port=9121, host="127.0.0.1", no_open=True, insecure=False,
            tui=False, stop=False, status=False, skip_build=True,
            frontend="lcars",
        )
        defaults.update(kw)
        return argparse.Namespace(**defaults)

    def test_lcars_frontend_passes_correct_web_dist(self):
        """cmd_dashboard with --frontend lcars calls start_server with
        the LCARS dist directory, not the default web_dist."""
        from hermes_cli.main import cmd_dashboard, FRONTEND_REGISTRY

        called_with = {}

        def fake_start_server(**kwargs):
            called_with.update(kwargs)

        fake_ws = MagicMock()
        fake_ws.start_server = fake_start_server

        lcars_dist = FRONTEND_REGISTRY["lcars"]["dist_dir"]

        with patch.dict("sys.modules", {"hermes_cli.web_server": fake_ws}), \
             patch("hermes_cli.plugins.discover_plugins"), \
             patch.object(Path, "exists", return_value=True):
            cmd_dashboard(self._ns(frontend="lcars"))

        assert called_with.get("web_dist") == lcars_dist
        assert called_with.get("app_label") == "lcars"

    def test_lcars_frontend_passes_port(self):
        """Port must be forwarded correctly."""
        from hermes_cli.main import cmd_dashboard

        called_with = {}

        def fake_start_server(**kwargs):
            called_with.update(kwargs)

        fake_ws = MagicMock()
        fake_ws.start_server = fake_start_server

        with patch.dict("sys.modules", {"hermes_cli.web_server": fake_ws}), \
             patch("hermes_cli.plugins.discover_plugins"), \
             patch.object(Path, "exists", return_value=True):
            cmd_dashboard(self._ns(frontend="lcars", port=9121))

        assert called_with.get("port") == 9121

    def test_unknown_frontend_exits_with_error(self):
        """Requesting a nonexistent frontend must exit non-zero."""
        from hermes_cli.main import cmd_dashboard

        with pytest.raises(SystemExit) as exc:
            cmd_dashboard(self._ns(frontend="nonexistent"))
        assert exc.value.code == 1


class TestApiStatusCoexistence:
    """/api/status must remain accessible when LCARS frontend is mounted."""

    def test_status_endpoint_accessible_with_lcars_dist(self, tmp_path):
        from fastapi import FastAPI
        from starlette.testclient import TestClient
        from hermes_cli.web_server import mount_spa, app as real_app

        # Use the real app which has /api/status registered, but re-mount
        # the SPA with a fake LCARS dist.  We need to avoid modifying the
        # module-level app, so create a fresh one and include the status route.
        dist = tmp_path / "web_dist_lcars"
        dist.mkdir()
        (dist / "index.html").write_text(
            "<html><head></head><body>LCARS</body></html>"
        )
        (dist / "assets").mkdir()

        test_app = FastAPI(title="lcars-coexist")
        # Re-register the /api/status endpoint
        @test_app.get("/api/status")
        async def status():
            return {
                "version": "test",
                "gateway_running": False,
                "active_sessions": 0,
                "config_path": "/tmp/config.yaml",
            }

        mount_spa(test_app, web_dist=dist, app_label="lcars")

        client = TestClient(test_app)
        resp = client.get("/api/status")
        assert resp.status_code == 200
        data = resp.json()
        assert data["version"] == "test"
        assert "gateway_running" in data
        assert "active_sessions" in data

    def test_lcars_spa_does_not_swallow_api_routes(self, tmp_path):
        """The SPA catch-all must not intercept /api/* routes."""
        from fastapi import FastAPI
        from starlette.testclient import TestClient
        from hermes_cli.web_server import mount_spa

        dist = tmp_path / "web_dist_lcars"
        dist.mkdir()
        (dist / "index.html").write_text(
            "<html><head></head><body>LCARS</body></html>"
        )
        (dist / "assets").mkdir()

        test_app = FastAPI(title="api-coexist")

        @test_app.get("/api/custom")
        async def custom():
            return {"custom": True}

        mount_spa(test_app, web_dist=dist, app_label="lcars")

        client = TestClient(test_app)
        resp = client.get("/api/custom")
        assert resp.status_code == 200
        assert resp.json() == {"custom": True}
