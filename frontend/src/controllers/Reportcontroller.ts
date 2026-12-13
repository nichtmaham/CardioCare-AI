
import axios from 'axios';

import { HealthReport } from '../models/HealthReport';
import { PatientInput } from '../models/PatientInput';
import { PredictionResult } from '../models/PredictionResult';

import {
  apiUrl,
  jsonHeaders
} from '../services/apiConfig';

/**
 * Handles PDF report requests and browser downloads.
 */
export class ReportController {
  async createReport(
    input: PatientInput,
    result: PredictionResult
  ): Promise<HealthReport> {
    const fileName = 'Heart_Disease_Report.pdf';

    const response = await axios.post(
      apiUrl('download-report'),
      {
        prediction_result: result.resultText,
        input_data: Object.values(input.getData())
      },
      {
        responseType: 'blob',
        headers: jsonHeaders()
      }
    );

    const pdfBlob = new Blob([response.data], {
      type: 'application/pdf'
    });

    const url = window.URL.createObjectURL(pdfBlob);

    try {
      const link = document.createElement('a');

      link.href = url;
      link.download = fileName;

      document.body.appendChild(link);

      try {
        link.click();
      } finally {
        link.remove();
      }
    } finally {
      window.URL.revokeObjectURL(url);
    }

    return new HealthReport(
      fileName,
      result.resultText
    );
  }
}
