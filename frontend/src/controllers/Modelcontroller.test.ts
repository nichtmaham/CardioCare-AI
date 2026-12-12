
import { describe, it, expect, vi, beforeEach } from 'vitest';
import axios from 'axios';
import { ModelController } from './Modelcontroller';
import { PatientInput } from '../models/PatientInput';

vi.mock('axios');

describe('ModelController Tests', () => {
  const controller = new ModelController();

  const patient = new PatientInput({
    Age: 50,
    Sex: 1,
    ChestPainType: 0,
    RestingBP: 120,
    Cholesterol: 200,
    FastingBS: 0,
    RestingECG: 0,
    MaxHR: 150,
    ExerciseAngina: 0,
    Oldpeak: 1.0,
    ST_Slope: 1
  });

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should send patient data to the prediction API', async () => {
    vi.mocked(axios.post).mockResolvedValue({
      data: {
        prediction: 'Low Risk',
        confidence: 0.95,
        result_text: 'Low risk result'
      }
    });

    await controller.predict(patient);

    expect(axios.post).toHaveBeenCalledTimes(1);

    expect(axios.post).toHaveBeenCalledWith(
      expect.stringContaining('/api/predict'),
      patient.getData(),
      expect.objectContaining({
        headers: expect.objectContaining({
          'Content-Type': 'application/json',
          Authorization: expect.stringMatching(/^Bearer /)
        })
      })
    );
  });

  it('should convert API response into PredictionResult', async () => {
    vi.mocked(axios.post).mockResolvedValue({
      data: {
        prediction: 'Low Risk',
        confidence: 0.95,
        result_text: 'Low risk result'
      }
    });

    const result = await controller.predict(patient);

    expect(result.prediction).toBe('Low Risk');
    expect(result.confidence).toBe(0.95);
    expect(result.resultText).toBe('Low risk result');
    expect(result).toBeInstanceOf(Object);
  });

  it('should reject when the API request fails', async () => {
    vi.mocked(axios.post).mockRejectedValue(
      new Error('API request failed')
    );

    await expect(
      controller.predict(patient)
    ).rejects.toThrow('API request failed');
  });
});
