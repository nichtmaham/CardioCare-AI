
export class HealthReport {
  filePath: string;
  summary: string;

  constructor(filePath: string, summary: string) {
    this.filePath = filePath;
    this.summary = summary;
  }

  generateReport(): void {
    console.log("Health report generated:", this.filePath);
  }
}
