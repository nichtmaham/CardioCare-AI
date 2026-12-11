
import { BMIResult } from '../models/BMIResult';

export class BMIController {

  calculateBMI(height: number, weight: number): BMIResult {
    if (height <= 0 || weight <= 0 ||
        !Number.isFinite(height) || !Number.isFinite(weight)) {
      throw new Error('Please enter valid height and weight.');
    }

    const heightInMeters = height / 100;
    const calculatedBMI = weight / (heightInMeters * heightInMeters);
    const bmi = Number(calculatedBMI.toFixed(1));

    let category: string;

    if (calculatedBMI < 18.5) {
      category = 'Underweight';
    } else if (calculatedBMI < 25) {
      category = 'Normal weight';
    } else if (calculatedBMI < 30) {
      category = 'Overweight';
    } else {
      category = 'Obese';
    }

    return new BMIResult(bmi, category);
  }
}
