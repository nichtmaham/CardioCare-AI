
import { describe, it, expect } from 'vitest';
import { PredictionController } from './Predictioncontroller';
import { PatientInput } from '../models/PatientInput';

describe('PredictionController Tests', () => {

  const controller = new PredictionController();

  const validData = {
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
  };

  it('should accept valid patient data', () => {
    const patient = new PatientInput(validData);

    expect(controller.validate(patient)).toBe(true);
  });

  it('should reject age outside the valid range', () => {
    const patient = new PatientInput({
      ...validData,
      Age: 150
    });

    expect(controller.validate(patient)).toBe(false);
  });

  it('should reject invalid sex value', () => {
    const patient = new PatientInput({
      ...validData,
      Sex: 3
    });

    expect(controller.validate(patient)).toBe(false);
  });

  it('should reject invalid chest pain type', () => {
    const patient = new PatientInput({
      ...validData,
      ChestPainType: 5
    });

    expect(controller.validate(patient)).toBe(false);
  });

  it('should reject blood pressure outside the valid range', () => {
    const patient = new PatientInput({
      ...validData,
      RestingBP: 250
    });

    expect(controller.validate(patient)).toBe(false);
  });

  it('should reject invalid cholesterol value', () => {
    const patient = new PatientInput({
      ...validData,
      Cholesterol: 50
    });

    expect(controller.validate(patient)).toBe(false);
  });

  it('should reject non-finite input values', () => {
    const patient = new PatientInput({
      ...validData,
      Age: Infinity
    });

    expect(controller.validate(patient)).toBe(false);
  });

  it('should reject invalid maximum heart rate', () => {
    const patient = new PatientInput({
      ...validData,
      MaxHR: 250
    });

    expect(controller.validate(patient)).toBe(false);
  });

  it('should reject invalid Oldpeak value', () => {
    const patient = new PatientInput({
      ...validData,
      Oldpeak: 10
    });

    expect(controller.validate(patient)).toBe(false);
  });

  it('should reject invalid ST slope value', () => {
    const patient = new PatientInput({
      ...validData,
      ST_Slope: 5
    });

    expect(controller.validate(patient)).toBe(false);
  });

  it('should reject prediction when patient data is invalid', async () => {
    const patient = new PatientInput({
      ...validData,
      Age: 150
    });

    await expect(controller.predict(patient))
      .rejects.toThrow('Please enter valid patient information.');
  });

});
