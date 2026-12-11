
import React from 'react';

interface PredictionFormProps {
  formData: {
    Age: number;
    Sex: number;
    ChestPainType: number;
    RestingBP: number;
    Cholesterol: number;
    FastingBS: number;
    RestingECG: number;
    MaxHR: number;
    ExerciseAngina: number;
    Oldpeak: number;
    ST_Slope: number;
  };
  onChange: (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => void;
  onSubmit: (e: React.FormEvent) => void;
  loading: boolean;
}

function PredictionForm({
  formData,
  onChange,
  onSubmit,
  loading
}: PredictionFormProps) {

  return (
    <form onSubmit={onSubmit} id="predictionForm">
      <div className="form-grid">

        <div className="form-group">
          <label>Age <i className="fas fa-info-circle" title="Enter your age in years"></i></label>
          <input type="number" name="Age" min="1" max="120" value={formData.Age} onChange={onChange} required />
        </div>

        <div className="form-group">
          <label>Sex <i className="fas fa-info-circle" title="Select your biological sex"></i></label>
          <select name="Sex" value={formData.Sex} onChange={onChange} required>
            <option value="0">Female</option>
            <option value="1">Male</option>
          </select>
        </div>

        <div className="form-group">
          <label>Chest Pain Type <i className="fas fa-info-circle" title="Type of chest pain experienced"></i></label>
          <select name="ChestPainType" value={formData.ChestPainType} onChange={onChange} required>
            <option value="0">Typical Angina</option>
            <option value="1">Atypical Angina</option>
            <option value="2">Non-anginal Pain</option>
            <option value="3">Asymptomatic</option>
          </select>
        </div>

        <div className="form-group">
          <label>Resting Blood Pressure <i className="fas fa-info-circle" title="Resting blood pressure in mm Hg"></i></label>
          <input type="number" name="RestingBP" min="60" max="200" value={formData.RestingBP} onChange={onChange} required />
        </div>

        <div className="form-group">
          <label>Cholesterol <i className="fas fa-info-circle" title="Cholesterol level in mg/dL"></i></label>
          <input type="number" name="Cholesterol" min="100" max="600" value={formData.Cholesterol} onChange={onChange} required />
        </div>

        <div className="form-group">
          <label>Fasting Blood Sugar <i className="fas fa-info-circle" title="Is fasting blood sugar > 120 mg/dL?"></i></label>
          <select name="FastingBS" value={formData.FastingBS} onChange={onChange} required>
            <option value="0">No</option>
            <option value="1">Yes</option>
          </select>
        </div>

        <div className="form-group">
          <label>Resting ECG <i className="fas fa-info-circle" title="Results of resting ECG"></i></label>
          <select name="RestingECG" value={formData.RestingECG} onChange={onChange} required>
            <option value="0">Normal</option>
            <option value="1">ST-T Wave Abnormality</option>
            <option value="2">Left Ventricular Hypertrophy</option>
          </select>
        </div>

        <div className="form-group">
          <label>Max Heart Rate <i className="fas fa-info-circle" title="Maximum heart rate achieved"></i></label>
          <input type="number" name="MaxHR" min="60" max="202" value={formData.MaxHR} onChange={onChange} required />
        </div>

        <div className="form-group">
          <label>Exercise Angina <i className="fas fa-info-circle" title="Exercise-induced chest pain"></i></label>
          <select name="ExerciseAngina" value={formData.ExerciseAngina} onChange={onChange} required>
            <option value="0">No</option>
            <option value="1">Yes</option>
          </select>
        </div>

        <div className="form-group">
          <label>ST Depression <i className="fas fa-info-circle" title="ST depression induced by exercise relative to rest"></i></label>
          <input type="number" name="Oldpeak" step="0.1" min="-2.6" max="6.2" value={formData.Oldpeak} onChange={onChange} required />
        </div>

        <div className="form-group">
          <label>ST Slope <i className="fas fa-info-circle" title="Slope of the peak exercise ST segment"></i></label>
          <select name="ST_Slope" value={formData.ST_Slope} onChange={onChange} required>
            <option value="0">Upsloping</option>
            <option value="1">Flat</option>
            <option value="2">Downsloping</option>
          </select>
        </div>

      </div>

      <div className="form-actions">
        <button type="submit" className="submit-btn" disabled={loading}>
          <i className="fas fa-heartbeat"></i>
          {loading ? "Analyzing..." : "Analyze Risk"}
        </button>
      </div>
    </form>
  );
}

export default PredictionForm;
