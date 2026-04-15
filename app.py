from flask import Flask
from config import Config
from models import db
from routes.page_routes import page_bp
from routes.api_routes import api_bp
from routes.api_report_routes import report_bp

def create_app():
    app = Flask(__name__)
    app.config.from_object(Config)

    db.init_app(app)

    with app.app_context():
        db.create_all()

    app.register_blueprint(page_bp)
    app.register_blueprint(api_bp, url_prefix="/api")
    app.register_blueprint(report_bp, url_prefix="/api/reports")

    return app

app = create_app()

if __name__ == "__main__":
    app.run(debug=True)