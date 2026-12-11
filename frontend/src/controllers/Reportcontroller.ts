import {authHeader} from './Account';

import axios from 'axios';
import { HealthReport } from '../models/HealthReport';
import { PatientInput } from '../models/PatientInput';
import { PredictionResult } from '../models/PredictionResult';

const API_BASE_URL =
  import.meta.env.VITE_API_URL ||
  (import.meta.env.DEV ? 'http://127.0.0.1:5000' : '');

export class ReportController {

  async createReport(
    input: PatientInput,
    result: PredictionResult
  ): Promise<HealthReport> {

    const response = await axios.post(
      `${API_BASE_URL}/api/download-report`,
      {
        prediction_result: result.resultText,
        input_data: Object.values(input.getData())
      },
      {
        responseType: 'blob',
        headers: {
          ...authHeader(),
          'Content-Type': 'application/json'
        }
      }
    );

    const pdfBlob = new Blob([response.data], {
      type: 'application/pdf'
    });

    const url = window.URL.createObjectURL(pdfBlob);
    const link = document.createElement('a');

    link.href = url;
    link.download = 'Heart_Disease_Report.pdf';

    document.body.appendChild(link);
    link.click();
    link.remove();

    window.URL.revokeObjectURL(url);

    return new HealthReport(
      'Heart_Disease_Report.pdf',
      result.resultText
    );
  }
}
