"""Automated tests for MarketMate AI backend, validation, DB, and strict AI error handling."""

from __future__ import annotations

import io
import os
import sys
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

PROJECT_ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(PROJECT_ROOT))

from app import create_app  # noqa: E402


class MarketMateTestCase(unittest.TestCase):
    def setUp(self):
        self.tmpdir = tempfile.TemporaryDirectory()
        self.db_path = os.path.join(self.tmpdir.name, "test_marketmate.db")
        self.upload_dir = os.path.join(self.tmpdir.name, "uploads")
        self.app = create_app(
            {
                "TESTING": True,
                "DATABASE_PATH": self.db_path,
                "UPLOAD_FOLDER": self.upload_dir,
                "GEMINI_API_KEY": "",
            }
        )
        self.client = self.app.test_client()

    def tearDown(self):
        self.tmpdir.cleanup()

    def _register_sample_business(self):
        res = self.client.post(
            "/api/businesses",
            json={
                "business_name": "Sunrise Bakery",
                "owner_name": "Priya",
                "category": "Bakery & Cafe",
                "location": "Austin, TX",
                "phone": "+1 555 0100",
                "email": "hello@sunrise.test",
                "description": "Fresh sourdough and pastries",
            },
        )
        self.assertEqual(res.status_code, 201)
        return res.get_json()["business"]

    def test_health_and_home_pages(self):
        r_health = self.client.get("/health")
        self.assertEqual(r_health.status_code, 200)
        self.assertEqual(r_health.get_json()["status"], "ok")

        r_home = self.client.get("/")
        self.assertEqual(r_home.status_code, 200)
        self.assertIn(b"MarketMate AI", r_home.data)

    def test_business_validation_and_logo_upload(self):
        bad = self.client.post("/api/businesses", json={"business_name": ""})
        self.assertEqual(bad.status_code, 400)

        bad_email = self.client.post(
            "/api/businesses",
            json={
                "business_name": "Cafe One",
                "owner_name": "Alex",
                "category": "Cafe",
                "location": "NYC",
                "email": "not-an-email",
            },
        )
        self.assertEqual(bad_email.status_code, 400)

        # Multipart registration with PNG logo
        png_bytes = b"\x89PNG\r\n\x1a\n\x00\x00\x00\rIHDR\x00\x00\x00\x01\x00\x00\x00\x01\x08\x02\x00\x00\x00\x90wS\xde"
        res = self.client.post(
            "/api/businesses",
            data={
                "business_name": "Pixel Roasters",
                "owner_name": "Sam",
                "category": "Coffee",
                "location": "Seattle",
                "logo": (io.BytesIO(png_bytes), "logo.png"),
            },
            content_type="multipart/form-data",
        )
        self.assertEqual(res.status_code, 201)
        biz = res.get_json()["business"]
        self.assertTrue(biz["logo_url"].startswith("/static/uploads/logo_"))

    def test_strict_no_fake_ai_when_unconfigured(self):
        biz = self._register_sample_business()
        with patch.dict(os.environ, {"GEMINI_API_KEY": ""}, clear=False):
            r1 = self.client.post(
                "/api/ai/content",
                json={
                    "business_id": biz["id"],
                    "content_type": "instagram_caption",
                    "product_name": "Croissant Box",
                },
            )
            self.assertEqual(r1.status_code, 503)
            self.assertEqual(r1.get_json()["code"], "GEMINI_NOT_CONFIGURED")

            r2 = self.client.post(
                "/api/ai/chat",
                json={"business_id": biz["id"], "message": "How do I boost sales?"},
            )
            self.assertEqual(r2.status_code, 503)

    def test_ai_endpoints_with_mocked_gemini_sdk_boundary(self):
        biz = self._register_sample_business()
        with patch("routes.api_ai.generate_marketing_content", return_value="Fresh warm croissants today!"):
            res = self.client.post(
                "/api/ai/content",
                json={
                    "business_id": biz["id"],
                    "content_type": "instagram_caption",
                    "product_name": "Croissant Box",
                },
            )
            self.assertEqual(res.status_code, 201)
            item = res.get_json()["item"]
            self.assertEqual(item["output_text"], "Fresh warm croissants today!")

        with patch(
            "routes.api_ai.generate_campaign_plan",
            return_value={
                "summary": "Weekend pastry push",
                "target_audience": "Local families",
                "core_message": "Morning Bliss",
                "channels": ["Instagram", "WhatsApp"],
                "timeline": [],
                "estimated_reach": 1500,
                "estimated_engagement_rate": 5.5,
                "estimated_sales_boost_pct": 15,
            },
        ):
            res_camp = self.client.post(
                "/api/ai/campaign",
                json={
                    "business_id": biz["id"],
                    "campaign_type": "weekend",
                    "title": "Sunday Brunch Special",
                    "occasion": "Weekend Pastry Box",
                },
            )
            self.assertEqual(res_camp.status_code, 201)
            camp_id = res_camp.get_json()["item"]["id"]

            patch_res = self.client.patch(f"/api/campaigns/{camp_id}/status", json={"status": "active"})
            self.assertEqual(patch_res.status_code, 200)
            self.assertEqual(patch_res.get_json()["item"]["status"], "active")

    def test_analytics_and_qr_share_flow(self):
        biz = self._register_sample_business()

        sample_res = self.client.post(f"/api/analytics/{biz['id']}/sample")
        self.assertEqual(sample_res.status_code, 201)

        dash = self.client.get(f"/api/dashboard/{biz['id']}")
        self.assertEqual(dash.status_code, 200)
        kpis = dash.get_json()["kpis"]
        self.assertGreater(kpis["revenue"], 0)
        self.assertGreater(len(dash.get_json()["charts"]["sales_trends"]), 0)

        qr_res = self.client.post(
            "/api/qr",
            json={
                "business_id": biz["id"],
                "qr_type": "promo_offer",
                "label": "20% Off Croissants",
                "promo_code": "BAKE20",
                "price": "$12.00",
                "details": "Valid this weekend only.",
            },
        )
        self.assertEqual(qr_res.status_code, 201)
        qr_item = qr_res.get_json()["item"]
        self.assertIn(f"/share/{biz['slug']}", qr_item["target_url"])

        # Visit the share page
        share_res = self.client.get(f"/share/{biz['slug']}?qr_id={qr_item['id']}&type=promo_offer")
        self.assertEqual(share_res.status_code, 200)
        self.assertIn(b"BAKE20", share_res.data)
        self.assertIn(b"Sunrise Bakery", share_res.data)

        # Server-side PNG QR endpoint
        png_res = self.client.get("/api/qr/image?data=https://example.com")
        self.assertEqual(png_res.status_code, 200)
        self.assertEqual(png_res.mimetype, "image/png")

    def test_customer_discount_chat_and_settings_endpoints(self):
        biz = self._register_sample_business()

        with patch(
            "routes.api_ai.generate_customer_analysis",
            return_value={
                "overview": "Strong neighborhood coffee & pastry demand.",
                "customer_groups": [{"group_name": "Remote Workers", "share_pct": 55}],
                "age_categories": [{"label": "25-34", "fit_score": 88, "notes": "High"}],
                "top_interests": ["Artisan coffee"],
                "product_preferences": ["Sourdough"],
                "location_targeting_tips": ["Partner with local coworking spaces"],
            },
        ):
            r_cust = self.client.post(
                "/api/ai/customer-analysis",
                json={"business_id": biz["id"], "product_focus": "Sourdough"},
            )
            self.assertEqual(r_cust.status_code, 201)
            self.assertEqual(r_cust.get_json()["item"]["analysis"]["customer_groups"][0]["share_pct"], 55)

        with patch(
            "routes.api_ai.generate_discount_recommendation",
            return_value={
                "offer_title": "Morning Combo 15% Off",
                "recommended_mechanics": "15% off coffee + croissant before 10am",
                "promo_code": "MORNING15",
                "validity_window": "Weekdays 7am-10am",
                "profitability_tip": "Bundle high-margin coffee",
                "whatsapp_announcement": "Start your morning right!",
                "social_caption": "Morning bliss awaits.",
                "expected_uplift": "20% higher morning footfall",
            },
        ):
            r_disc = self.client.post(
                "/api/ai/discount",
                json={"business_id": biz["id"], "discount_type": "combo", "product_or_service": "Coffee + Croissant"},
            )
            self.assertEqual(r_disc.status_code, 201)
            self.assertEqual(r_disc.get_json()["item"]["promo_code"], "MORNING15")

        with patch("routes.api_ai.generate_chat_reply", return_value="Offer a weekend tasting box to attract families."):
            r_chat = self.client.post(
                "/api/ai/chat",
                json={"business_id": biz["id"], "message": "How do I attract weekend families?"},
            )
            self.assertEqual(r_chat.status_code, 201)
            self.assertIn("tasting box", r_chat.get_json()["assistant_message"]["message"])

        r_hist = self.client.get(f"/api/history/{biz['id']}")
        self.assertEqual(r_hist.status_code, 200)
        self.assertGreaterEqual(len(r_hist.get_json()["items"]), 4)

        r_ai_cfg = self.client.post("/api/settings/ai", json={"model": "gemini-2.5-flash"})
        self.assertEqual(r_ai_cfg.status_code, 200)
        self.assertEqual(r_ai_cfg.get_json()["ai"]["model"], "gemini-2.5-flash")


if __name__ == "__main__":
    unittest.main()
