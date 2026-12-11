export class BMIResult {
  bmi: number;
  category: string;

  constructor(bmi: number, category: string) {
    this.bmi = bmi;
    this.category = category;
  }

  getCategory(): string {
    return this.category;
  }
}
