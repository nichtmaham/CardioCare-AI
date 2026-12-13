
import axios from 'axios';

import { PatientInput } from '../models/PatientInput';
import { PredictionResult } from '../models/PredictionResult';

import {
  apiUrl,
  jsonHeaders
} from '../services/apiConfig';

/**
 * Handles heart-risk prediction requests.
 */
export class ModelController {
  async predict(
    data: PatientInput
  ): Promise<PredictionResult> {
    const response = await axios.post(
      apiUrl('predict'),
      data.getData(),
      {
        headers: jsonHeaders()
      }
    );

    return new PredictionResult(response.data);
  }
}
