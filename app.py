"""Flask application entrypoint for MarketMate AI – Smart Marketing Assistant."""

from __future__ import annotations

import os
from pathlib import Path

from flask import Flask, jsonify
from flask_cors import CORS

import db
from config import Config
from routes.api_ai import api_ai_bp
from routes.api_analytics import api_analytics_bp
from routes.api_business import api_business_bp
from routes.pages import pages_bp


def create_app(test_config: dict | None = None) -> Flask:
    """Application factory creating and configuring the Flask app."""
    app = Flask(__name__, template_folder="templates", static_folder="static")
    app.config.from_object(Config)
    if test_config:
        app.config.update(test_config)

    Path(app.config["UPLOAD_FOLDER"]).mkdir(parents=True, exist_ok=True)
    db.init_db(app.config["DATABASE_PATH"])
    CORS(app, resources={r"/api/*": {"origins": "*"}})

    app.register_blueprint(pages_bp)
    app.register_blueprint(api_business_bp)
    app.register_blueprint(api_ai_bp)
    app.register_blueprint(api_analytics_bp)

    @app.route("/health")
    def health():
        return jsonify({"status": "ok", "app": "MarketMate AI"})

    @app.errorhandler(413)
    def file_too_large(_err):
        return jsonify({"error": "Uploaded file exceeds the 4 MB size limit."}), 413

    return app


app = create_app()

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=Config.PORT, debug=Config.DEBUG)
