"""Generate the heart-health assessment PDF in memory."""
import io
from datetime import datetime
from reportlab.lib import colors
from reportlab.lib.pagesizes import letter
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import inch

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
