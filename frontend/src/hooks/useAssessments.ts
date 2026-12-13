import { useEffect, useMemo, useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import { api } from '../controllers/Account';
import { PredictionController } from '../controllers/Predictioncontroller';
import { ReportController } from '../controllers/Reportcontroller';
import { PatientInput } from '../models/PatientInput';
import { PredictionResult } from '../models/PredictionResult';
import { initialFormData } from '../dashboard/config';
import type { Assessment } from '../dashboard/assessment';

/** Handles assessments, saved history, prediction and PDF requests. */
export function useAssessments(setNotice: (message: string) => void) {
  const predictionController = useMemo(() => new PredictionController(), []);
  const reportController = useMemo(() => new ReportController(), []);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({ ...initialFormData });
  const [history, setHistory] = useState<Assessment[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    api('history')
      .then((rows: any[]) => {
        if (active) {
          setHistory(rows.map(row => ({
            ...row,
            result: new PredictionResult(row.result)
          })));
        }
      })
      .catch((err: Error) => {
        if (active) setError(err.message);
      });
    return () => { active = false; };
  }, []);

  const latest = history[0];
  const selected = history.find(item => item.id === selectedId) ?? latest;

  const handleChange = (event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = event.target;
    setFormData(previous => ({
      ...previous,
      [name]: value === '' ? NaN : Number(value)
    }));
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (loading) return;
    setError('');

    if (!Object.values(formData).every(Number.isFinite)) {
      setError('Please complete all clinical inputs.');
      return;
    }
    setLoading(true);
    const input = { ...formData };
    try {
      const result = await predictionController.predict(new PatientInput(input));
      const record: Assessment = {
        id: result.id ?? String(Date.now()),
        date: result.date ?? new Date().toISOString(),
        input,
        result
      };
      setHistory(previous => [record, ...previous]);
      setSelectedId(record.id);
      setNotice('Assessment completed successfully.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Prediction failed. Check your Flask server.');
    } finally {
      setLoading(false);
    }
  };

  const downloadReport = async (record: Assessment | undefined = selected) => {
    if (!record) return;
    try {
      await reportController.createReport(new PatientInput(record.input), record.result);
      setNotice('Report request completed.');
    } catch {
      setNotice('Unable to download the PDF report.');
    }
  };

  return {
    loading, error, setError, formData, setFormData,
    history, setHistory, selectedId, setSelectedId,
    latest, selected, handleChange, handleSubmit, downloadReport
  };
}
