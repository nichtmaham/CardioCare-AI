
import { PatientInput } from '../models/PatientInput';
import { PredictionResult } from '../models/PredictionResult';
import { ModelController } from './Modelcontroller';

export class PredictionController {
  private model: ModelController;

  constructor() {
    this.model = new ModelController();
  }

  validate(data: PatientInput): boolean {
    const values = Object.values(data.getData());

    const allNumbersValid = values.every(value =>
      typeof value === 'number' && Number.isFinite(value)
    );

    const validAge = data.age >= 1 && data.age <= 120;
    const validSex = [0, 1].includes(data.sex);
    const validChestPain = [0, 1, 2, 3].includes(data.chestPainType);
    const validBP = data.restingBP >= 60 && data.restingBP <= 200;
    const validCholesterol =
      data.cholesterol >= 100 && data.cholesterol <= 600;
    const validFastingBS = [0, 1].includes(data.fastingBS);
    const validECG = [0, 1, 2].includes(data.restingECG);
    const validMaxHR = data.maxHR >= 60 && data.maxHR <= 202;
    const validAngina = [0, 1].includes(data.exerciseAngina);
    const validOldpeak = data.oldpeak >= -2.6 && data.oldpeak <= 6.2;
    const validSlope = [0, 1, 2].includes(data.stSlope);

    return (
      allNumbersValid &&
      validAge &&
      validSex &&
      validChestPain &&
      validBP &&
      validCholesterol &&
      validFastingBS &&
      validECG &&
      validMaxHR &&
      validAngina &&
      validOldpeak &&
      validSlope
    );
  }

  async predict(data: PatientInput): Promise<PredictionResult> {
    if (!this.validate(data)) {
      throw new Error('Please enter valid patient information.');
    }

    return await this.model.predict(data);
  }
}
