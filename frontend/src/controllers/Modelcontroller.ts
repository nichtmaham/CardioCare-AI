import {authHeader} from './Account';

import axios from 'axios';
import { PatientInput } from '../models/PatientInput';
import { PredictionResult } from '../models/PredictionResult';

const API_BASE_URL =
  import.meta.env.VITE_API_URL ||
  (import.meta.env.DEV ? 'http://127.0.0.1:5000' : '');

export class ModelController {

  async predict(data: PatientInput): Promise<PredictionResult> {

    const response = await axios.post(
      `${API_BASE_URL}/api/predict`,
      data.getData(),
      {
        headers: {
          ...authHeader(),
          'Content-Type': 'application/json'
        }
      }
    );

    return new PredictionResult(response.data);
  }
}
