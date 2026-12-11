
import { describe, it, expect } from 'vitest';
import { BMIController } from './BMIcontroller';

describe('BMIController Tests', () => {

  const controller = new BMIController();

  it('should calculate BMI correctly', () => {
    const result = controller.calculateBMI(170, 65);

    expect(result.bmi).toBe(22.5);
    expect(result.category).toBe('Normal weight');
  });

  it('should identify Underweight category', () => {
    const result = controller.calculateBMI(170, 50);

    expect(result.category).toBe('Underweight');
  });

  it('should identify Normal weight category', () => {
    const result = controller.calculateBMI(170, 65);

    expect(result.category).toBe('Normal weight');
  });

  it('should identify Overweight category', () => {
    const result = controller.calculateBMI(170, 80);

    expect(result.category).toBe('Overweight');
  });

  it('should identify Obese category', () => {
    const result = controller.calculateBMI(170, 90);

    expect(result.category).toBe('Obese');
  });

  it('should throw an error for zero height', () => {
    expect(() => controller.calculateBMI(0, 65))
      .toThrow('Please enter valid height and weight.');
  });

  it('should throw an error for negative weight', () => {
    expect(() => controller.calculateBMI(170, -65))
      .toThrow('Please enter valid height and weight.');
  });

  it('should reject infinite values', () => {
    expect(() => controller.calculateBMI(Infinity, 65))
      .toThrow('Please enter valid height and weight.');
  });

});
