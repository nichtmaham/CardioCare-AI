
export class PredictionResult {
  prediction: string;
  score?: number;
  band?: string;
  id?: string;
  date?: string;
  confidence?: number;
  resultText: string;

  constructor(data: any) {
    this.score = data.score;
    this.band = data.band;
    this.id = data.id;
    this.date = data.date;

    this.prediction = String(data.prediction);

    this.confidence =
      typeof data.confidence === 'number'
        ? data.confidence
        : undefined;

    this.resultText = data.result_text;
  }

  getResult(): string {
    return this.resultText;
  }
}
