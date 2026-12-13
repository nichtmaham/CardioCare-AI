"""Authenticated PDF download HTTP endpoint."""
from datetime import datetime
from flask import Blueprint, request, send_file
from backend.services.authentication import required
from backend.services.reporting import generate_pdf_report

report_bp = Blueprint('reports', __name__)

@report_bp.route('/api/download-report', methods=['POST'])
@required
def download_report():
    data = request.json
    prediction_result = data.get('prediction_result')
    input_data = data.get('input_data', [])
    
    pdf_buffer = generate_pdf_report(prediction_result, input_data)
    
    return send_file(
        pdf_buffer,
        as_attachment=True,
        download_name=f"Heart_Disease_Report_{datetime.now().strftime('%Y%m%d_%H%M%S')}.pdf",
        mimetype='application/pdf'
    )
