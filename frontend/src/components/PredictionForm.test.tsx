
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import PredictionForm from './PredictionForm';

const mockFormData = {
  Age: 50,
  Sex: 1,
  ChestPainType: 0,
  RestingBP: 120,
  Cholesterol: 200,
  FastingBS: 0,
  RestingECG: 0,
  MaxHR: 150,
  ExerciseAngina: 0,
  Oldpeak: 0.0,
  ST_Slope: 1,
};

describe('PredictionForm Tests', () => {

it('should call onChange when an input value changes', () => {
  const mockChange = vi.fn();

  render(
    <PredictionForm
      formData={mockFormData}
      onChange={mockChange}
      onSubmit={vi.fn()}
      loading={false}
    />
  );

  const ageInput = document.querySelector(
    '[name="Age"]'
  ) as HTMLInputElement;

  fireEvent.change(ageInput, {
    target: { value: '55' },
  });

  expect(mockChange).toHaveBeenCalledTimes(1);
});



it('should render all 11 input fields', () => {
  render(
    <PredictionForm
      formData={mockFormData}
      onChange={vi.fn()}
      onSubmit={vi.fn()}
      loading={false}
    />
  );

  const fieldNames = [
    'Age',
    'Sex',
    'ChestPainType',
    'RestingBP',
    'Cholesterol',
    'FastingBS',
    'RestingECG',
    'MaxHR',
    'ExerciseAngina',
    'Oldpeak',
    'ST_Slope',
  ];

  fieldNames.forEach((field) => {
    expect(
      document.querySelector(`[name="${field}"]`)
    ).toBeInTheDocument();
  });

  expect(
    document.querySelectorAll('#predictionForm input, #predictionForm select')
  ).toHaveLength(11);
});



  it('should display the Analyze Risk button', () => {
    render(
      <PredictionForm
        formData={mockFormData}
        onChange={vi.fn()}
        onSubmit={vi.fn()}
        loading={false}
      />
    );

    expect(
      screen.getByRole('button', { name: /Analyze Risk/ })
    ).toBeInTheDocument();
  });

  it('should call onSubmit when the form is submitted', () => {
    const mockSubmit = vi.fn();

    render(
      <PredictionForm
        formData={mockFormData}
        onChange={vi.fn()}
        onSubmit={mockSubmit}
        loading={false}
      />
    );

    fireEvent.submit(screen.getByRole('button', {
      name: /Analyze Risk/
    }).closest('form')!);

    expect(mockSubmit).toHaveBeenCalledTimes(1);
  });

  it('should show Analyzing when loading is true', () => {
    render(
      <PredictionForm
        formData={mockFormData}
        onChange={vi.fn()}
        onSubmit={vi.fn()}
        loading={true}
      />
    );

    expect(screen.getByText('Analyzing...')).toBeInTheDocument();
  });

  it('should disable the button while loading', () => {
    render(
      <PredictionForm
        formData={mockFormData}
        onChange={vi.fn()}
        onSubmit={vi.fn()}
        loading={true}
      />
    );

    expect(screen.getByRole('button')).toBeDisabled();
  });

});
