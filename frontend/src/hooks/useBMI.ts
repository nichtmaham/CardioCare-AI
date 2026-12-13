import { useEffect, useMemo, useState } from 'react';
import { BMIController } from '../controllers/BMIcontroller';
import type { BMIResult } from '../models/BMIResult';

/** Owns BMI inputs, derived values and reset action. */
export function useBMI() {
  const bmiController = useMemo(() => new BMIController(), []);
  const [height, setHeight] = useState('');
  const [weight, setWeight] = useState('');
  const [bmiResult, setBmiResult] = useState<BMIResult | null>(null);

  useEffect(() => {
    const h = Number(height);
    const w = Number(weight);
    if (Number.isFinite(h) && Number.isFinite(w) && h > 0 && w > 0) {
      try {
        setBmiResult(bmiController.calculateBMI(h, w));
      } catch {
        setBmiResult(null);
      }
    } else {
      setBmiResult(null);
    }
  }, [height, weight, bmiController]);

  const bmiNumber = bmiResult ? Number(bmiResult.bmi) : null;
  const validBMI = bmiNumber !== null && Number.isFinite(bmiNumber) && bmiNumber > 0;
  const bmiCategory = !validBMI || bmiNumber === null
    ? -1 : bmiNumber < 18.5 ? 0 : bmiNumber < 25 ? 1 : bmiNumber < 30 ? 2 : 3;
  const bmiColors = ['#4598BE', '#2E9D78', '#E5A83B', '#D9534F'];
  const bmiColor = bmiCategory >= 0 ? bmiColors[bmiCategory] : '#94A3B8';

  const resetBMI = () => {
    setHeight('');
    setWeight('');
    setBmiResult(null);
  };

  return {
    height, setHeight, weight, setWeight, bmiResult, setBmiResult,
    bmiNumber, validBMI, bmiCategory, bmiColors, bmiColor, resetBMI
  };
}
