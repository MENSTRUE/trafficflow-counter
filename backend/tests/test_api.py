import io
import json
import sys
from pathlib import Path

from fastapi.testclient import TestClient
from PIL import Image

BACKEND_DIR = Path(__file__).resolve().parents[1]
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from app.main import app  # noqa: E402


def _make_traffic_jpg(w: int = 640, h: int = 480) -> bytes:
    img = Image.new("RGB", (w, h), color=(70, 75, 82))
    buf = io.BytesIO()
    img.save(buf, format="JPEG")
    return buf.getvalue()


def _make_roi_mask_png(w: int = 640, h: int = 480) -> bytes:
    mask = Image.new("L", (w, h), color=0)
    for y in range(h // 3, h):
        for x in range(w // 4, 3 * w // 4):
            mask.putpixel((x, y), 255)
    buf = io.BytesIO()
    mask.save(buf, format="PNG")
    return buf.getvalue()


def test_health_endpoint() -> None:
    with TestClient(app) as client:
        resp = client.get("/health")
        assert resp.status_code == 200
        body = resp.json()
        assert body["onnx_loaded"] is True
        assert body["architecture"] == "csrnet"
        assert body["input_height"] == 480
        assert body["input_width"] == 640


def test_model_info_endpoint() -> None:
    with TestClient(app) as client:
        resp = client.get("/api/v1/model-info")
        assert resp.status_code == 200
        body = resp.json()
        assert body["onnx_loaded"] is True
        assert body["default_scale"] > 0.5


def test_count_full_frame_and_polygon_roi() -> None:
    with TestClient(app) as client:
        # 1. Full frame
        r1 = client.post(
            "/api/v1/count",
            files={"file": ("highway.jpg", _make_traffic_jpg(), "image/jpeg")},
        )
        assert r1.status_code == 200
        b1 = r1.json()
        assert b1["roi_mode"] == "full_frame"
        assert b1["roi_coverage_pct"] == 100.0
        assert len(b1["quadrant_breakdown"]) == 4
        assert b1["heatmap_overlay_data_url"].startswith("data:image/png;base64,")

        # 2. Polygon ROI
        poly = json.dumps([[0.2, 0.3], [0.8, 0.3], [0.9, 0.95], [0.1, 0.95]])
        r2 = client.post(
            "/api/v1/count",
            files={"file": ("highway.jpg", _make_traffic_jpg(), "image/jpeg")},
            data={"roi_polygon": poly},
        )
        assert r2.status_code == 200
        b2 = r2.json()
        assert b2["roi_mode"] == "interactive_polygon"
        assert b2["roi_coverage_pct"] < 100.0
        assert b2["calibrated_roi_count"] <= b1["calibrated_roi_count"] + 0.01


def test_count_with_uploaded_mask() -> None:
    with TestClient(app) as client:
        resp = client.post(
            "/api/v1/count",
            files={
                "file": ("road.jpg", _make_traffic_jpg(), "image/jpeg"),
                "roi_mask": ("mask.png", _make_roi_mask_png(), "image/png"),
            },
        )
        assert resp.status_code == 200
        body = resp.json()
        assert body["roi_mode"] == "uploaded_mask"
        assert 30.0 <= body["roi_coverage_pct"] <= 40.0


def test_count_rejects_invalid_inputs() -> None:
    with TestClient(app) as client:
        bad_img = client.post(
            "/api/v1/count",
            files={"file": ("bad.txt", b"not-an-image", "text/plain")},
        )
        assert bad_img.status_code == 422

        bad_scale = client.post(
            "/api/v1/count",
            files={"file": ("road.jpg", _make_traffic_jpg(), "image/jpeg")},
            data={"scale_factor": "9.9"},
        )
        assert bad_scale.status_code == 422


def test_analytics_overview() -> None:
    with TestClient(app) as client:
        resp = client.get("/api/v1/analytics/overview")
        assert resp.status_code == 200
        body = resp.json()
        assert "csv_reports" in body
        assert "json_reports" in body
        assert "plots" in body
        assert "examples" in body
