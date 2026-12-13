import type { PredictionResult } from '../models/PredictionResult';
import { initialFormData } from './config';

/** A persisted heart-risk assessment shown throughout the dashboard. */
export type Assessment = {
  id: string;
  date: string;
  input: typeof initialFormData;
  result: PredictionResult;
};
