import pytest
from app import app

@pytest.fixture
def client():
    app.config['TESTING'] = True

    with app.test_client() as client:
        yield client


def test_valid_prediction(client):
    data = {
        "Age": 50,
        "Sex": 1,
        "ChestPainType": 0,
        "RestingBP": 120,
        "Cholesterol": 200,
        "FastingBS": 0,
        "RestingECG": 0,
        "MaxHR": 150,
        "ExerciseAngina": 0,
        "Oldpeak": 0.0,
        "ST_Slope": 1
    }

    response = client.post('/api/predict', json=data)

    assert response.status_code == 200


def test_missing_data(client):
    data = {
        "Age": 50,
        "Sex": 1
    }

    response = client.post('/api/predict', json=data)

    assert response.status_code == 400

def test_invalid_sex(client):
    data = {
        "Age": 50,
        "Sex": 5,
        "ChestPainType": 0,
        "RestingBP": 120,
        "Cholesterol": 200,
        "FastingBS": 0,
        "RestingECG": 0,
        "MaxHR": 150,
        "ExerciseAngina": 0,
        "Oldpeak": 0.0,
        "ST_Slope": 1
    }

    response = client.post('/api/predict', json=data)

    assert response.status_code == 400


def test_non_numeric_age(client):
    data = {
        "Age": "abc",
        "Sex": 1,
        "ChestPainType": 0,
        "RestingBP": 120,
        "Cholesterol": 200,
        "FastingBS": 0,
        "RestingECG": 0,
        "MaxHR": 150,
        "ExerciseAngina": 0,
        "Oldpeak": 0.0,
        "ST_Slope": 1
    }

    response = client.post('/api/predict', json=data)

    assert response.status_code == 400

def test_pdf_report_generation(client):
    data = {
        "prediction_result": "No Heart Disease Detected!",
        "input_data": [
            50, 1, 0, 120, 200, 0,
            0, 150, 0, 0.0, 1
        ]
    }

    response = client.post(
        '/api/download-report',
        json=data
    )

    assert response.status_code == 200
    assert response.mimetype == 'application/pdf'
    assert response.headers.get('Content-Disposition').startswith('attachment')
    assert response.data.startswith(b'%PDF')

