from flask import Flask, request, send_file, jsonify
from flask_cors import CORS
import pickle
import numpy as np
from datetime import datetime
from reportlab.lib import colors
from reportlab.lib.pagesizes import letter
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import inch
import io
import os

# Serve React build from frontend/dist when deployed
REACT_BUILD_DIR = os.path.join(os.path.dirname(__file__), 'frontend', 'dist')

app = Flask(
    __name__,
    static_folder=REACT_BUILD_DIR,
    static_url_path=''
)
CORS(app)
from auth_store import bp, required, save
app.register_blueprint(bp)

# Load model
with open("heart_model.pkl", "rb") as file:
    model = pickle.load(file)

def generate_pdf_report(prediction_result, input_data):
    buffer = io.BytesIO()
    doc = SimpleDocTemplate(buffer, pagesize=letter)
    styles = getSampleStyleSheet()
    story = []

    # Title
    title_style = ParagraphStyle(
        'CustomTitle',
        parent=styles['Heading1'],
        fontSize=24,
        spaceAfter=30,
        textColor=colors.HexColor('#2196F3')
    )
    story.append(Paragraph("Heart Disease Risk Assessment Report", title_style))
    story.append(Spacer(1, 20))

    # Date and Time
    date_style = ParagraphStyle(
        'DateStyle',
        parent=styles['Normal'],
        fontSize=12,
        textColor=colors.gray
    )
    story.append(Paragraph(f"Generated on: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}", date_style))
    story.append(Spacer(1, 30))

    # Prediction Result
    result_style = ParagraphStyle(
        'ResultStyle',
        parent=styles['Heading2'],
        fontSize=18,
        textColor=colors.HexColor('#008080')
    )
    story.append(Paragraph("Prediction Result:", styles['Heading2']))
    story.append(Paragraph(prediction_result, result_style))
    story.append(Spacer(1, 30))

    # Input Data
    story.append(Paragraph("Input Parameters:", styles['Heading2']))
    
    # Convert input data to proper types
    input_data = [float(x) for x in input_data]
    
    # Create data for the table
    data = [
        ["Parameter", "Value"],
        ["Age", str(int(input_data[0]))],
        ["Sex", "Male" if int(input_data[1]) == 1 else "Female"],
        ["Chest Pain Type", ["Typical Angina", "Atypical Angina", "Non-anginal Pain", "Asymptomatic"][int(input_data[2])]],
        ["Resting Blood Pressure", f"{int(input_data[3])} mm Hg"],
        ["Cholesterol", f"{int(input_data[4])} mg/dL"],
        ["Fasting Blood Sugar", "> 120 mg/dL" if int(input_data[5]) == 1 else "≤ 120 mg/dL"],
        ["Resting ECG", ["Normal", "ST-T Wave Abnormality", "Left Ventricular Hypertrophy"][int(input_data[6])]],
        ["Max Heart Rate", str(int(input_data[7]))],
        ["Exercise Angina", "Yes" if int(input_data[8]) == 1 else "No"],
        ["ST Depression", f"{input_data[9]:.1f}"],
        ["ST Slope", ["Upsloping", "Flat", "Downsloping"][int(input_data[10])]]
    ]

    # Create table
    table = Table(data, colWidths=[2.5*inch, 3*inch])
    table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#2196F3')),
        ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
        ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
        ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
        ('FONTSIZE', (0, 0), (-1, 0), 14),
        ('BOTTOMPADDING', (0, 0), (-1, 0), 12),
        ('BACKGROUND', (0, 1), (-1, -1), colors.white),
        ('TEXTCOLOR', (0, 1), (-1, -1), colors.black),
        ('FONTNAME', (0, 1), (-1, -1), 'Helvetica'),
        ('FONTSIZE', (0, 1), (-1, -1), 12),
        ('GRID', (0, 0), (-1, -1), 1, colors.black),
        ('ALIGN', (0, 0), (-1, -1), 'LEFT'),
        ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
    ]))
    story.append(table)
    story.append(Spacer(1, 30))

    # Disclaimer
    disclaimer_style = ParagraphStyle(
        'DisclaimerStyle',
        parent=styles['Normal'],
        fontSize=10,
        textColor=colors.gray,
        italic=True
    )
    story.append(Paragraph("Disclaimer: This score is an uncalibrated model output, not a clinical probability or diagnosis. This report is generated for informational purposes only. It does not replace medical consultation. Always seek advice from a licensed doctor for proper diagnosis and treatment.", disclaimer_style))

    # Build PDF
    doc.build(story)
    buffer.seek(0)
    return buffer

@app.route('/')
def home():
    index_path = os.path.join(REACT_BUILD_DIR, 'index.html')
    if os.path.exists(index_path):
        return send_file(index_path)
    return jsonify({'error': 'React build not found. Run build.sh first.'}), 500

# Catch-all route: lets React Router handle all frontend routes
@app.route('/<path:path>')
def catch_all(path):
    file_path = os.path.join(REACT_BUILD_DIR, path)
    if os.path.exists(file_path):
        return send_file(file_path)
    index_path = os.path.join(REACT_BUILD_DIR, 'index.html')
    if os.path.exists(index_path):
        return send_file(index_path)
    return jsonify({'error': 'React build not found. Run build.sh first.'}), 500




@app.route('/api/predict', methods=['POST'])
@required
def predict():
    try:
        data = request.get_json(silent=True)

        if not isinstance(data, dict):
            return jsonify({"error": "Invalid JSON input"}), 400

        required_fields = [
            'Age', 'Sex', 'ChestPainType', 'RestingBP',
            'Cholesterol', 'FastingBS', 'RestingECG',
            'MaxHR', 'ExerciseAngina', 'Oldpeak', 'ST_Slope'
        ]

        # Check for missing fields
        missing_fields = [
            field for field in required_fields
            if field not in data or data[field] is None
        ]

        if missing_fields:
            return jsonify({
                "error": "Missing required fields",
                "missing_fields": missing_fields
            }), 400

        # Convert input values
        features = [
            int(data['Age']),
            int(data['Sex']),
            int(data['ChestPainType']),
            int(data['RestingBP']),
            int(data['Cholesterol']),
            int(data['FastingBS']),
            int(data['RestingECG']),
            int(data['MaxHR']),
            int(data['ExerciseAngina']),
            float(data['Oldpeak']),
            int(data['ST_Slope'])
        ]

        # Validate numeric ranges
        if not (1 <= features[0] <= 120):
            return jsonify({"error": "Invalid Age"}), 400

        if features[1] not in [0, 1]:
            return jsonify({"error": "Invalid Sex"}), 400

        if features[2] not in [0, 1, 2, 3]:
            return jsonify({"error": "Invalid ChestPainType"}), 400

        if features[3] < 0 or features[4] < 0:
            return jsonify({"error": "Invalid blood pressure or cholesterol"}), 400

        if features[5] not in [0, 1]:
            return jsonify({"error": "Invalid FastingBS"}), 400

        if features[6] not in [0, 1, 2]:
            return jsonify({"error": "Invalid RestingECG"}), 400

        if features[7] < 0:
            return jsonify({"error": "Invalid MaxHR"}), 400

        if features[8] not in [0, 1]:
            return jsonify({"error": "Invalid ExerciseAngina"}), 400

        if not (-2.6 <= features[9] <= 6.2):
            return jsonify({"error": "Invalid Oldpeak"}), 400

        if features[10] not in [0, 1, 2]:
            return jsonify({"error": "Invalid ST_Slope"}), 400

        # Generate prediction
        # UI ordering differs from alphabetical LabelEncoder training ordering.
        encoded = features.copy()
        encoded[2] = [3, 1, 2, 0][features[2]]  # TA, ATA, NAP, ASY
        encoded[5] = features[5]
        encoded[6] = [1, 2, 0][features[6]]  # Normal, ST, LVH
        encoded[10] = [2, 1, 0][features[10]]  # Up, Flat, Down
        import pandas as pd
        input_data = pd.DataFrame([encoded], columns=required_fields)
        prediction = model.predict(input_data)
        is_risk = int(prediction[0]) == 1

        score = round(float(model.predict_proba(input_data)[0][list(model.classes_).index(1)]) * 100, 1)
        band = 'Low' if score < 25 else 'Moderate' if score < 50 else 'Elevated' if score < 75 else 'High'
        diet = ['Choose vegetables, fruit, whole grains, beans and unsalted nuts.']
        if features[3] >= 130: diet.append('Discuss your blood pressure with a clinician; choose lower-sodium foods.')
        if features[4] >= 200: diet.append('Replace foods high in saturated fat with unsaturated fats and fiber-rich foods.')
        if features[5]: diet.append('Discuss blood sugar with a clinician; choose water and fiber-rich foods over sugary drinks.')
        exercise = ['Seek clinical guidance before starting or increasing exercise.'] if score >= 50 or features[8] or features[2] != 3 else ['If symptom-free and cleared for activity, gradually build up comfortable walking or other moderate activity.']
        result = dict(prediction=int(prediction[0]), result_text=f'{score:g}% model-estimated score — {band}', score=score, band=band, diet=diet, exercise=exercise, features=features)
        result.update(save(dict(zip(required_fields, features)),result))
        return jsonify(result), 200

    except (ValueError, TypeError, OverflowError):
        return jsonify({
            "error": "All fields must contain valid numeric values"
        }), 400

    except Exception:
        return jsonify({
            "error": "An internal prediction error occurred"
        }), 500


@app.route('/api/download-report', methods=['POST'])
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

if __name__ == '__main__':
    app.run(debug=False, use_reloader=False)
