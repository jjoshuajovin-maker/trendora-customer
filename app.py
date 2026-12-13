from flask import Flask, render_template, jsonify
from pathlib import Path
import json

BASE = Path(__file__).resolve().parent
app = Flask(__name__)

def load_products():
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
