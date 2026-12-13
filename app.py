from flask import Flask, render_template, jsonify
from pathlib import Path
import json
import os
import requests

BASE = Path(__file__).resolve().parent
app = Flask(__name__)

DEFAULT_CREATOR_URL = (
    "https://treadora-creator.vercel.app/api/public/catalog"
    if os.environ.get("VERCEL")
    else "http://127.0.0.1:5000/api/public/catalog"
)


def load_products():
    catalog_url = os.environ.get("CREATOR_CATALOG_URL", DEFAULT_CREATOR_URL).strip()
    if catalog_url:
        try:
            resp = requests.get(catalog_url, timeout=4)
            if resp.status_code == 200:
                data = resp.json()
                if isinstance(data, list) and data:
                    return data
        except Exception:
            pass
    with open(BASE / "products.json", "r", encoding="utf-8") as f:
        return json.load(f)


@app.get("/")
def home():
    return render_template("index.html")


@app.get("/api/products")
def products():
    return jsonify(load_products())


@app.get("/health")
def health():
    return jsonify(status="ok", app="Trendora Customer")


if __name__ == "__main__":
    print("Trendora Customer is running at http://127.0.0.1:5001")
    app.run(debug=True, host="127.0.0.1", port=5001)
