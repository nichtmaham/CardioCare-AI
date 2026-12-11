export class PatientInput {
  age: number;
  sex: number;
  chestPainType: number;
  restingBP: number;
  cholesterol: number;
  fastingBS: number;
  restingECG: number;
  maxHR: number;
  exerciseAngina: number;
  oldpeak: number;
  stSlope: number;

  constructor(data: any) {
    this.age = data.Age;
    this.sex = data.Sex;
    this.chestPainType = data.ChestPainType;
    this.restingBP = data.RestingBP;
    this.cholesterol = data.Cholesterol;
    this.fastingBS = data.FastingBS;
    this.restingECG = data.RestingECG;
    this.maxHR = data.MaxHR;
    this.exerciseAngina = data.ExerciseAngina;
    this.oldpeak = data.Oldpeak;
    this.stSlope = data.ST_Slope;
  }

  getData(): object {
    return {
      Age: this.age,
      Sex: this.sex,
      ChestPainType: this.chestPainType,
      RestingBP: this.restingBP,
      Cholesterol: this.cholesterol,
      FastingBS: this.fastingBS,
      RestingECG: this.restingECG,
      MaxHR: this.maxHR,
      ExerciseAngina: this.exerciseAngina,
      Oldpeak: this.oldpeak,
      ST_Slope: this.stSlope
    };
  }
}
