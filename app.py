"""CardioCare AI Flask entry point. Render: gunicorn app:app."""
import os
from flask import Flask, jsonify, send_file
from flask_cors import CORS
from backend.routes.accounts import bp as accounts_bp
from backend.routes.predictions import prediction_bp
from backend.routes.reports import report_bp

REACT_BUILD_DIR = os.path.join(os.path.dirname(__file__), 'frontend', 'dist')
app = Flask(__name__, static_folder=REACT_BUILD_DIR, static_url_path='')
CORS(app)
app.register_blueprint(accounts_bp)
app.register_blueprint(prediction_bp)
app.register_blueprint(report_bp)

@app.route('/')
def home():
    index_path = os.path.join(REACT_BUILD_DIR, 'index.html')
    if os.path.exists(index_path):
        return send_file(index_path)
    return jsonify({'error': 'React build not found. Run build.sh first.'}), 500

@app.route('/<path:path>')
def catch_all(path):
    file_path = os.path.join(REACT_BUILD_DIR, path)
    if os.path.exists(file_path):
        return send_file(file_path)
    index_path = os.path.join(REACT_BUILD_DIR, 'index.html')
    if os.path.exists(index_path):
        return send_file(index_path)
    return jsonify({'error': 'React build not found. Run build.sh first.'}), 500

if __name__ == '__main__':
    app.run(debug=False, use_reloader=False)
