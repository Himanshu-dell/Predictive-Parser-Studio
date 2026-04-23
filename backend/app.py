from pathlib import Path

from flask import Flask

from .routes import api_bp


FRONTEND_DIR = Path(__file__).resolve().parent.parent / "frontend"

app = Flask(__name__, static_folder=str(FRONTEND_DIR), static_url_path="")
app.register_blueprint(api_bp, url_prefix="/api")


@app.get("/")
def index():
    return app.send_static_file("index.html")

