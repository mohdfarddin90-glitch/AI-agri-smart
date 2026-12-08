"""SQLite database initialization and data access helpers for MarketMate AI."""

from __future__ import annotations

import json
import os
import re
import sqlite3
from contextlib import contextmanager
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Iterator

from flask import current_app


def _utc_now() -> str:
    return datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M:%S")


def get_db_path() -> str:
    return current_app.config["DATABASE_PATH"]


@contextmanager
def get_connection(db_path: str | None = None) -> Iterator[sqlite3.Connection]:
    """Yield an isolated SQLite connection with row factory and foreign keys enabled."""
    path = db_path or get_db_path()
    Path(path).parent.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(path, detect_types=sqlite3.PARSE_DECLTYPES)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON")
    try:
        yield conn
        conn.commit()
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()


def init_db(db_path: str) -> None:
    """Create all tables if they do not exist."""
    Path(db_path).parent.mkdir(parents=True, exist_ok=True)
    with get_connection(db_path) as conn:
        conn.executescript(
            """
            CREATE TABLE IF NOT EXISTS businesses (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                slug TEXT NOT NULL UNIQUE,
                business_name TEXT NOT NULL,
                owner_name TEXT NOT NULL,
                category TEXT NOT NULL,
                location TEXT NOT NULL,
                phone TEXT DEFAULT '',
                email TEXT DEFAULT '',
                website TEXT DEFAULT '',
                description TEXT DEFAULT '',
                logo_url TEXT DEFAULT '',
                created_at TEXT NOT NULL,
                updated_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS generated_content (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                business_id INTEGER NOT NULL,
                content_type TEXT NOT NULL,
                product_name TEXT NOT NULL,
                tone TEXT NOT NULL,
                target_audience TEXT DEFAULT '',
                key_details TEXT DEFAULT '',
                output_text TEXT NOT NULL,
                is_favorite INTEGER NOT NULL DEFAULT 0,
                created_at TEXT NOT NULL,
                FOREIGN KEY (business_id) REFERENCES businesses(id) ON DELETE CASCADE
            );

            CREATE TABLE IF NOT EXISTS campaigns (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                business_id INTEGER NOT NULL,
                campaign_type TEXT NOT NULL,
                title TEXT NOT NULL,
                occasion TEXT DEFAULT '',
                budget_tier TEXT DEFAULT 'moderate',
                duration TEXT DEFAULT '7 days',
                strategy_json TEXT NOT NULL,
                status TEXT NOT NULL DEFAULT 'planned',
                target_reach INTEGER NOT NULL DEFAULT 0,
                engagement_score REAL NOT NULL DEFAULT 0.0,
                estimated_sales REAL NOT NULL DEFAULT 0.0,
                created_at TEXT NOT NULL,
                FOREIGN KEY (business_id) REFERENCES businesses(id) ON DELETE CASCADE
            );

            CREATE TABLE IF NOT EXISTS customer_analyses (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                business_id INTEGER NOT NULL,
                product_focus TEXT NOT NULL,
                region_focus TEXT NOT NULL,
                age_range TEXT DEFAULT 'All ages',
                income_level TEXT DEFAULT 'Mid-range',
                interests_input TEXT DEFAULT '',
                analysis_json TEXT NOT NULL,
                created_at TEXT NOT NULL,
                FOREIGN KEY (business_id) REFERENCES businesses(id) ON DELETE CASCADE
            );

            CREATE TABLE IF NOT EXISTS discounts (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                business_id INTEGER NOT NULL,
                discount_type TEXT NOT NULL,
                product_or_service TEXT NOT NULL,
                occasion TEXT DEFAULT '',
                margin_note TEXT DEFAULT '',
                offer_title TEXT NOT NULL,
                promo_code TEXT DEFAULT '',
                recommendation_json TEXT NOT NULL,
                created_at TEXT NOT NULL,
                FOREIGN KEY (business_id) REFERENCES businesses(id) ON DELETE CASCADE
            );

            CREATE TABLE IF NOT EXISTS chat_messages (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                business_id INTEGER NOT NULL,
                role TEXT NOT NULL CHECK (role IN ('user', 'assistant')),
                message TEXT NOT NULL,
                created_at TEXT NOT NULL,
                FOREIGN KEY (business_id) REFERENCES businesses(id) ON DELETE CASCADE
            );

            CREATE TABLE IF NOT EXISTS qr_codes (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                business_id INTEGER NOT NULL,
                qr_type TEXT NOT NULL,
                label TEXT NOT NULL,
                target_url TEXT NOT NULL,
                payload_json TEXT NOT NULL,
                created_at TEXT NOT NULL,
                FOREIGN KEY (business_id) REFERENCES businesses(id) ON DELETE CASCADE
            );

            CREATE TABLE IF NOT EXISTS analytics_records (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                business_id INTEGER NOT NULL,
                metric_date TEXT NOT NULL,
                product_name TEXT NOT NULL,
                channel TEXT NOT NULL,
                impressions INTEGER NOT NULL DEFAULT 0,
                engagements INTEGER NOT NULL DEFAULT 0,
                conversions INTEGER NOT NULL DEFAULT 0,
                revenue REAL NOT NULL DEFAULT 0.0,
                created_at TEXT NOT NULL,
                FOREIGN KEY (business_id) REFERENCES businesses(id) ON DELETE CASCADE
            );

            CREATE TABLE IF NOT EXISTS marketing_history (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                business_id INTEGER NOT NULL,
                module TEXT NOT NULL,
                action_summary TEXT NOT NULL,
                ref_type TEXT DEFAULT '',
                ref_id INTEGER DEFAULT NULL,
                created_at TEXT NOT NULL,
                FOREIGN KEY (business_id) REFERENCES businesses(id) ON DELETE CASCADE
            );

            CREATE TABLE IF NOT EXISTS app_settings (
                key TEXT PRIMARY KEY,
                value TEXT NOT NULL,
                updated_at TEXT NOT NULL
            );
            """
        )


def slugify(text: str) -> str:
    slug = re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")
    return slug or "business"


def _unique_slug(conn: sqlite3.Connection, base_name: str, exclude_id: int | None = None) -> str:
    base = slugify(base_name)
    candidate = base
    counter = 2
    while True:
        if exclude_id is None:
            row = conn.execute("SELECT id FROM businesses WHERE slug = ?", (candidate,)).fetchone()
        else:
            row = conn.execute(
                "SELECT id FROM businesses WHERE slug = ? AND id != ?", (candidate, exclude_id)
            ).fetchone()
        if row is None:
            return candidate
        candidate = f"{base}-{counter}"
        counter += 1


def row_to_dict(row: sqlite3.Row | None) -> dict[str, Any] | None:
    if row is None:
        return None
    return dict(row)


def record_history(
    conn: sqlite3.Connection,
    business_id: int,
    module: str,
    action_summary: str,
    ref_type: str = "",
    ref_id: int | None = None,
) -> None:
    conn.execute(
        """
        INSERT INTO marketing_history (business_id, module, action_summary, ref_type, ref_id, created_at)
        VALUES (?, ?, ?, ?, ?, ?)
        """,
        (business_id, module, action_summary, ref_type, ref_id, _utc_now()),
    )


def get_setting(key: str, default: str = "") -> str:
    with get_connection() as conn:
        row = conn.execute("SELECT value FROM app_settings WHERE key = ?", (key,)).fetchone()
        return row["value"] if row else default


def set_setting(key: str, value: str) -> None:
    now = _utc_now()
    with get_connection() as conn:
        conn.execute(
            """
            INSERT INTO app_settings (key, value, updated_at)
            VALUES (?, ?, ?)
            ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at
            """,
            (key, value, now),
        )


def delete_setting(key: str) -> None:
    with get_connection() as conn:
        conn.execute("DELETE FROM app_settings WHERE key = ?", (key,))


def create_business(data: dict[str, Any]) -> dict[str, Any]:
    now = _utc_now()
    with get_connection() as conn:
        slug = _unique_slug(conn, data["business_name"])
        cur = conn.execute(
            """
            INSERT INTO businesses (
                slug, business_name, owner_name, category, location,
                phone, email, website, description, logo_url, created_at, updated_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                slug,
                data["business_name"],
                data["owner_name"],
                data["category"],
                data["location"],
                data.get("phone", ""),
                data.get("email", ""),
                data.get("website", ""),
                data.get("description", ""),
                data.get("logo_url", ""),
                now,
                now,
            ),
        )
        biz_id = cur.lastrowid
        record_history(
            conn,
            biz_id,
            "business",
            f"Registered business profile '{data['business_name']}'",
            "business",
            biz_id,
        )
        row = conn.execute("SELECT * FROM businesses WHERE id = ?", (biz_id,)).fetchone()
        return dict(row)


def update_business(business_id: int, data: dict[str, Any]) -> dict[str, Any] | None:
    now = _utc_now()
    with get_connection() as conn:
        existing = conn.execute("SELECT * FROM businesses WHERE id = ?", (business_id,)).fetchone()
        if existing is None:
            return None
        new_name = data.get("business_name", existing["business_name"])
        slug = existing["slug"]
        if new_name != existing["business_name"]:
            slug = _unique_slug(conn, new_name, exclude_id=business_id)
        conn.execute(
            """
            UPDATE businesses
            SET slug = ?, business_name = ?, owner_name = ?, category = ?, location = ?,
                phone = ?, email = ?, website = ?, description = ?, logo_url = ?, updated_at = ?
            WHERE id = ?
            """,
            (
                slug,
                new_name,
                data.get("owner_name", existing["owner_name"]),
                data.get("category", existing["category"]),
                data.get("location", existing["location"]),
                data.get("phone", existing["phone"]),
                data.get("email", existing["email"]),
                data.get("website", existing["website"]),
                data.get("description", existing["description"]),
                data.get("logo_url", existing["logo_url"]),
                now,
                business_id,
            ),
        )
        record_history(
            conn,
            business_id,
            "business",
            f"Updated business profile '{new_name}'",
            "business",
            business_id,
        )
        row = conn.execute("SELECT * FROM businesses WHERE id = ?", (business_id,)).fetchone()
        return dict(row)


def list_businesses() -> list[dict[str, Any]]:
    with get_connection() as conn:
        rows = conn.execute("SELECT * FROM businesses ORDER BY id DESC").fetchall()
        return [dict(r) for r in rows]


def get_business(business_id: int) -> dict[str, Any] | None:
    with get_connection() as conn:
        row = conn.execute("SELECT * FROM businesses WHERE id = ?", (business_id,)).fetchone()
        return dict(row) if row else None


def get_business_by_slug(slug: str) -> dict[str, Any] | None:
    with get_connection() as conn:
        row = conn.execute("SELECT * FROM businesses WHERE slug = ?", (slug,)).fetchone()
        return dict(row) if row else None


def delete_business(business_id: int) -> bool:
    with get_connection() as conn:
        cur = conn.execute("DELETE FROM businesses WHERE id = ?", (business_id,))
        return cur.rowcount > 0


def save_generated_content(
    business_id: int,
    content_type: str,
    product_name: str,
    tone: str,
    target_audience: str,
    key_details: str,
    output_text: str,
) -> dict[str, Any]:
    now = _utc_now()
    with get_connection() as conn:
        cur = conn.execute(
            """
            INSERT INTO generated_content (
                business_id, content_type, product_name, tone,
                target_audience, key_details, output_text, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (business_id, content_type, product_name, tone, target_audience, key_details, output_text, now),
        )
        rec_id = cur.lastrowid
        record_history(
            conn,
            business_id,
            "content",
            f"Generated {content_type.replace('_', ' ')} for '{product_name}'",
            "generated_content",
            rec_id,
        )
        row = conn.execute("SELECT * FROM generated_content WHERE id = ?", (rec_id,)).fetchone()
        return dict(row)


def list_generated_content(business_id: int) -> list[dict[str, Any]]:
    with get_connection() as conn:
        rows = conn.execute(
            "SELECT * FROM generated_content WHERE business_id = ? ORDER BY id DESC",
            (business_id,),
        ).fetchall()
        return [dict(r) for r in rows]


def toggle_content_favorite(content_id: int) -> dict[str, Any] | None:
    with get_connection() as conn:
        row = conn.execute("SELECT * FROM generated_content WHERE id = ?", (content_id,)).fetchone()
        if row is None:
            return None
        new_val = 0 if row["is_favorite"] else 1
        conn.execute("UPDATE generated_content SET is_favorite = ? WHERE id = ?", (new_val, content_id))
        updated = conn.execute("SELECT * FROM generated_content WHERE id = ?", (content_id,)).fetchone()
        return dict(updated)


def delete_generated_content(content_id: int) -> bool:
    with get_connection() as conn:
        cur = conn.execute("DELETE FROM generated_content WHERE id = ?", (content_id,))
        return cur.rowcount > 0


def save_campaign(
    business_id: int,
    campaign_type: str,
    title: str,
    occasion: str,
    budget_tier: str,
    duration: str,
    strategy: dict[str, Any],
    target_reach: int = 0,
    engagement_score: float = 0.0,
    estimated_sales: float = 0.0,
) -> dict[str, Any]:
    now = _utc_now()
    with get_connection() as conn:
        cur = conn.execute(
            """
            INSERT INTO campaigns (
                business_id, campaign_type, title, occasion, budget_tier, duration,
                strategy_json, status, target_reach, engagement_score, estimated_sales, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, 'planned', ?, ?, ?, ?)
            """,
            (
                business_id,
                campaign_type,
                title,
                occasion,
                budget_tier,
                duration,
                json.dumps(strategy),
                target_reach,
                engagement_score,
                estimated_sales,
                now,
            ),
        )
        rec_id = cur.lastrowid
        record_history(
            conn,
            business_id,
            "campaign",
            f"Created {campaign_type} campaign '{title}'",
            "campaigns",
            rec_id,
        )
        row = conn.execute("SELECT * FROM campaigns WHERE id = ?", (rec_id,)).fetchone()
        return _hydrate_json_field(dict(row), "strategy_json", "strategy")


def list_campaigns(business_id: int) -> list[dict[str, Any]]:
    with get_connection() as conn:
        rows = conn.execute(
            "SELECT * FROM campaigns WHERE business_id = ? ORDER BY id DESC",
            (business_id,),
        ).fetchall()
        return [_hydrate_json_field(dict(r), "strategy_json", "strategy") for r in rows]


def update_campaign_status(campaign_id: int, status: str) -> dict[str, Any] | None:
    with get_connection() as conn:
        row = conn.execute("SELECT * FROM campaigns WHERE id = ?", (campaign_id,)).fetchone()
        if row is None:
            return None
        conn.execute("UPDATE campaigns SET status = ? WHERE id = ?", (status, campaign_id))
        record_history(
            conn,
            row["business_id"],
            "campaign",
            f"Updated campaign '{row['title']}' status to '{status}'",
            "campaigns",
            campaign_id,
        )
        updated = conn.execute("SELECT * FROM campaigns WHERE id = ?", (campaign_id,)).fetchone()
        return _hydrate_json_field(dict(updated), "strategy_json", "strategy")


def delete_campaign(campaign_id: int) -> bool:
    with get_connection() as conn:
        cur = conn.execute("DELETE FROM campaigns WHERE id = ?", (campaign_id,))
        return cur.rowcount > 0


def save_customer_analysis(
    business_id: int,
    product_focus: str,
    region_focus: str,
    age_range: str,
    income_level: str,
    interests_input: str,
    analysis: dict[str, Any],
) -> dict[str, Any]:
    now = _utc_now()
    with get_connection() as conn:
        cur = conn.execute(
            """
            INSERT INTO customer_analyses (
                business_id, product_focus, region_focus, age_range,
                income_level, interests_input, analysis_json, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                business_id,
                product_focus,
                region_focus,
                age_range,
                income_level,
                interests_input,
                json.dumps(analysis),
                now,
            ),
        )
        rec_id = cur.lastrowid
        record_history(
            conn,
            business_id,
            "customer_analysis",
            f"Analyzed target customers for '{product_focus}' in {region_focus}",
            "customer_analyses",
            rec_id,
        )
        row = conn.execute("SELECT * FROM customer_analyses WHERE id = ?", (rec_id,)).fetchone()
        return _hydrate_json_field(dict(row), "analysis_json", "analysis")


def list_customer_analyses(business_id: int) -> list[dict[str, Any]]:
    with get_connection() as conn:
        rows = conn.execute(
            "SELECT * FROM customer_analyses WHERE business_id = ? ORDER BY id DESC",
            (business_id,),
        ).fetchall()
        return [_hydrate_json_field(dict(r), "analysis_json", "analysis") for r in rows]


def delete_customer_analysis(analysis_id: int) -> bool:
    with get_connection() as conn:
        cur = conn.execute("DELETE FROM customer_analyses WHERE id = ?", (analysis_id,))
        return cur.rowcount > 0


def save_discount(
    business_id: int,
    discount_type: str,
    product_or_service: str,
    occasion: str,
    margin_note: str,
    offer_title: str,
    promo_code: str,
    recommendation: dict[str, Any],
) -> dict[str, Any]:
    now = _utc_now()
    with get_connection() as conn:
        cur = conn.execute(
            """
            INSERT INTO discounts (
                business_id, discount_type, product_or_service, occasion,
                margin_note, offer_title, promo_code, recommendation_json, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                business_id,
                discount_type,
                product_or_service,
                occasion,
                margin_note,
                offer_title,
                promo_code,
                json.dumps(recommendation),
                now,
            ),
        )
        rec_id = cur.lastrowid
        record_history(
            conn,
            business_id,
            "discount",
            f"Created {discount_type} offer '{offer_title}'",
            "discounts",
            rec_id,
        )
        row = conn.execute("SELECT * FROM discounts WHERE id = ?", (rec_id,)).fetchone()
        return _hydrate_json_field(dict(row), "recommendation_json", "recommendation")


def list_discounts(business_id: int) -> list[dict[str, Any]]:
    with get_connection() as conn:
        rows = conn.execute(
            "SELECT * FROM discounts WHERE business_id = ? ORDER BY id DESC",
            (business_id,),
        ).fetchall()
        return [_hydrate_json_field(dict(r), "recommendation_json", "recommendation") for r in rows]


def delete_discount(discount_id: int) -> bool:
    with get_connection() as conn:
        cur = conn.execute("DELETE FROM discounts WHERE id = ?", (discount_id,))
        return cur.rowcount > 0


def save_chat_message(business_id: int, role: str, message: str) -> dict[str, Any]:
    now = _utc_now()
    with get_connection() as conn:
        cur = conn.execute(
            "INSERT INTO chat_messages (business_id, role, message, created_at) VALUES (?, ?, ?, ?)",
            (business_id, role, message, now),
        )
        rec_id = cur.lastrowid
        if role == "user":
            snippet = message[:60] + ("..." if len(message) > 60 else "")
            record_history(conn, business_id, "chatbot", f"Asked AI Assistant: {snippet}", "chat_messages", rec_id)
        row = conn.execute("SELECT * FROM chat_messages WHERE id = ?", (rec_id,)).fetchone()
        return dict(row)


def list_chat_messages(business_id: int, limit: int = 40) -> list[dict[str, Any]]:
    with get_connection() as conn:
        rows = conn.execute(
            """
            SELECT * FROM (
                SELECT * FROM chat_messages WHERE business_id = ? ORDER BY id DESC LIMIT ?
            ) sub ORDER BY id ASC
            """,
            (business_id, limit),
        ).fetchall()
        return [dict(r) for r in rows]


def clear_chat_messages(business_id: int) -> None:
    with get_connection() as conn:
        conn.execute("DELETE FROM chat_messages WHERE business_id = ?", (business_id,))


def save_qr_code(
    business_id: int,
    qr_type: str,
    label: str,
    target_url: str,
    payload: dict[str, Any],
) -> dict[str, Any]:
    now = _utc_now()
    with get_connection() as conn:
        cur = conn.execute(
            """
            INSERT INTO qr_codes (business_id, qr_type, label, target_url, payload_json, created_at)
            VALUES (?, ?, ?, ?, ?, ?)
            """,
            (business_id, qr_type, label, target_url, json.dumps(payload), now),
        )
        rec_id = cur.lastrowid
        record_history(
            conn,
            business_id,
            "qr_code",
            f"Generated {qr_type.replace('_', ' ')} QR code '{label}'",
            "qr_codes",
            rec_id,
        )
        row = conn.execute("SELECT * FROM qr_codes WHERE id = ?", (rec_id,)).fetchone()
        return _hydrate_json_field(dict(row), "payload_json", "payload")


def list_qr_codes(business_id: int) -> list[dict[str, Any]]:
    with get_connection() as conn:
        rows = conn.execute(
            "SELECT * FROM qr_codes WHERE business_id = ? ORDER BY id DESC",
            (business_id,),
        ).fetchall()
        return [_hydrate_json_field(dict(r), "payload_json", "payload") for r in rows]


def get_qr_code(qr_id: int) -> dict[str, Any] | None:
    with get_connection() as conn:
        row = conn.execute("SELECT * FROM qr_codes WHERE id = ?", (qr_id,)).fetchone()
        return _hydrate_json_field(dict(row), "payload_json", "payload") if row else None


def delete_qr_code(qr_id: int) -> bool:
    with get_connection() as conn:
        cur = conn.execute("DELETE FROM qr_codes WHERE id = ?", (qr_id,))
        return cur.rowcount > 0


def save_analytics_record(
    business_id: int,
    metric_date: str,
    product_name: str,
    channel: str,
    impressions: int,
    engagements: int,
    conversions: int,
    revenue: float,
) -> dict[str, Any]:
    now = _utc_now()
    with get_connection() as conn:
        cur = conn.execute(
            """
            INSERT INTO analytics_records (
                business_id, metric_date, product_name, channel,
                impressions, engagements, conversions, revenue, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                business_id,
                metric_date,
                product_name,
                channel,
                impressions,
                engagements,
                conversions,
                revenue,
                now,
            ),
        )
        rec_id = cur.lastrowid
        record_history(
            conn,
            business_id,
            "analytics",
            f"Logged analytics for '{product_name}' on {channel} ({metric_date})",
            "analytics_records",
            rec_id,
        )
        row = conn.execute("SELECT * FROM analytics_records WHERE id = ?", (rec_id,)).fetchone()
        return dict(row)


def list_analytics_records(business_id: int) -> list[dict[str, Any]]:
    with get_connection() as conn:
        rows = conn.execute(
            "SELECT * FROM analytics_records WHERE business_id = ? ORDER BY metric_date ASC, id ASC",
            (business_id,),
        ).fetchall()
        return [dict(r) for r in rows]


def delete_analytics_record(record_id: int) -> bool:
    with get_connection() as conn:
        cur = conn.execute("DELETE FROM analytics_records WHERE id = ?", (record_id,))
        return cur.rowcount > 0


def get_dashboard_summary(business_id: int) -> dict[str, Any]:
    """Aggregate counts, charts series, and recent marketing history for a business."""
    with get_connection() as conn:
        total_campaigns = conn.execute(
            "SELECT COUNT(*) AS c FROM campaigns WHERE business_id = ?", (business_id,)
        ).fetchone()["c"]
        active_campaigns = conn.execute(
            "SELECT COUNT(*) AS c FROM campaigns WHERE business_id = ? AND status = 'active'",
            (business_id,),
        ).fetchone()["c"]
        total_content = conn.execute(
            "SELECT COUNT(*) AS c FROM generated_content WHERE business_id = ?", (business_id,)
        ).fetchone()["c"]
        total_analyses = conn.execute(
            "SELECT COUNT(*) AS c FROM customer_analyses WHERE business_id = ?", (business_id,)
        ).fetchone()["c"]
        total_discounts = conn.execute(
            "SELECT COUNT(*) AS c FROM discounts WHERE business_id = ?", (business_id,)
        ).fetchone()["c"]
        total_qr = conn.execute(
            "SELECT COUNT(*) AS c FROM qr_codes WHERE business_id = ?", (business_id,)
        ).fetchone()["c"]

        agg = conn.execute(
            """
            SELECT
                COALESCE(SUM(impressions), 0) AS impressions,
                COALESCE(SUM(engagements), 0) AS engagements,
                COALESCE(SUM(conversions), 0) AS conversions,
                COALESCE(SUM(revenue), 0.0) AS revenue
            FROM analytics_records
            WHERE business_id = ?
            """,
            (business_id,),
        ).fetchone()

        trends = conn.execute(
            """
            SELECT metric_date,
                   SUM(impressions) AS impressions,
                   SUM(engagements) AS engagements,
                   SUM(conversions) AS conversions,
                   SUM(revenue) AS revenue
            FROM analytics_records
            WHERE business_id = ?
            GROUP BY metric_date
            ORDER BY metric_date ASC
            LIMIT 14
            """,
            (business_id,),
        ).fetchall()

        products = conn.execute(
            """
            SELECT product_name,
                   SUM(engagements) AS engagements,
                   SUM(conversions) AS conversions,
                   SUM(revenue) AS revenue
            FROM analytics_records
            WHERE business_id = ?
            GROUP BY product_name
            ORDER BY revenue DESC, engagements DESC
            LIMIT 8
            """,
            (business_id,),
        ).fetchall()

        channels = conn.execute(
            """
            SELECT channel,
                   SUM(engagements) AS engagements,
                   SUM(conversions) AS conversions,
                   SUM(revenue) AS revenue
            FROM analytics_records
            WHERE business_id = ?
            GROUP BY channel
            ORDER BY engagements DESC
            """,
            (business_id,),
        ).fetchall()

        campaign_breakdown = conn.execute(
            """
            SELECT campaign_type, COUNT(*) AS count
            FROM campaigns
            WHERE business_id = ?
            GROUP BY campaign_type
            """,
            (business_id,),
        ).fetchall()

        history = conn.execute(
            """
            SELECT * FROM marketing_history
            WHERE business_id = ?
            ORDER BY id DESC
            LIMIT 25
            """,
            (business_id,),
        ).fetchall()

        impressions = int(agg["impressions"])
        engagements = int(agg["engagements"])
        engagement_rate = round((engagements / impressions) * 100, 2) if impressions > 0 else 0.0

        return {
            "kpis": {
                "total_campaigns": total_campaigns,
                "active_campaigns": active_campaigns,
                "total_content": total_content,
                "total_analyses": total_analyses,
                "total_discounts": total_discounts,
                "total_qr_codes": total_qr,
                "impressions": impressions,
                "engagements": engagements,
                "conversions": int(agg["conversions"]),
                "revenue": round(float(agg["revenue"]), 2),
                "engagement_rate": engagement_rate,
            },
            "charts": {
                "sales_trends": [dict(r) for r in trends],
                "product_performance": [dict(r) for r in products],
                "channel_engagement": [dict(r) for r in channels],
                "campaign_types": [dict(r) for r in campaign_breakdown],
            },
            "history": [dict(r) for r in history],
        }


def list_marketing_history(business_id: int, limit: int = 50) -> list[dict[str, Any]]:
    with get_connection() as conn:
        rows = conn.execute(
            "SELECT * FROM marketing_history WHERE business_id = ? ORDER BY id DESC LIMIT ?",
            (business_id, limit),
        ).fetchall()
        return [dict(r) for r in rows]


def _hydrate_json_field(row: dict[str, Any], raw_key: str, out_key: str) -> dict[str, Any]:
    raw_val = row.pop(raw_key, "{}")
    try:
        row[out_key] = json.loads(raw_val) if raw_val else {}
    except json.JSONDecodeError:
        row[out_key] = {"raw": raw_val}
    return row
