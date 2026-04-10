import { useState } from 'react';
import { Link } from 'react-router-dom';
import Sidebar from '../components/Sidebar.jsx';
import Navbar from '../components/Navbar.jsx';
import RiskGauge from '../components/RiskGauge.jsx';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import usePatientStore from '../store/patientStore.js';
import { predictDisease, updatePatientData } from '../services/patientService.js';
import '../styles/dashboard.css';

const Predictions = () => {
  const { patientData, setPrediction, updatePatientData: updateStore } = usePatientStore();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const canPredict = patientData?.age && patientData?.bmi && patientData?.symptoms?.length > 0;

  const handlePredict = async () => {
    setError('');
    setLoading(true);
    try {
      const result = await predictDisease({
        age:      patientData.age,
        bmi:      patientData.bmi,
        symptoms: patientData.symptoms,
      });
      // Save prediction back to patient profile
      const updated = await updatePatientData({
        riskScore:        result.riskScore,
        predictedDisease: result.predictedDisease,
        confidence:       result.confidence,
      });
      setPrediction(result);
      updateStore(updated);
    } catch (err) {
      setError(err.response?.data?.message || 'Prediction service unavailable. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  const hasPrediction = patientData?.riskScore != null;

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <div className="dashboard-main">
        <Navbar title="Disease Predictions" />
        <main className="dashboard-content" id="main-content">
          <div className="page-header animate-fadeIn">
            <h2 className="page-title">AI Disease Risk Assessment</h2>
            <p className="page-subtitle">
              ML-powered analysis based on your age, BMI, and current symptoms.
            </p>
          </div>

          {/* Prediction trigger */}
          {!canPredict && (
            <div className="card card-glow animate-fadeIn" style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
              <div style={{ fontSize: '2rem' }}>⚠️</div>
              <div style={{ flex: 1 }}>
                <p style={{ fontWeight: 600, marginBottom: '0.25rem' }}>Health data required</p>
                <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)' }}>
                  Please fill in your age, height/weight, and at least one symptom to run a prediction.
                </p>
              </div>
              <Link to="/health-form" className="btn btn-primary btn-sm">Update Health Data →</Link>
            </div>
          )}

          <div className="grid grid-2 gap-6" style={{ alignItems: 'start' }}>
            {/* Gauge */}
            <div className="section-card animate-fadeIn delay-1">
              <div className="section-card-header">
                <span className="section-card-title">Risk Gauge</span>
              </div>
              {loading ? (
                <LoadingSpinner text="Running AI analysis…" />
              ) : hasPrediction ? (
                <>
                  <RiskGauge
                    score={patientData.riskScore}
                    disease={patientData.predictedDisease}
                    confidence={patientData.confidence}
                  />
                  <div style={{ marginTop: '2rem', textAlign: 'center' }}>
                    <button 
                      className="btn btn-ghost" 
                      onClick={handlePredict} 
                      disabled={!canPredict || loading}
                      style={{
                        padding: '0.6rem 1.5rem',
                        fontSize: 'var(--text-xs)',
                        opacity: 0.8,
                        letterSpacing: '0.05em',
                        textTransform: 'uppercase',
                        fontWeight: 600,
                        border: '1px solid rgba(255, 255, 255, 0.1)',
                        borderRadius: 'var(--radius-lg)'
                      }}
                    >
                      ↻ Re-run Analysis
                    </button>
                  </div>
                </>
              ) : (
                <div style={{ textAlign: 'center', padding: '2.5rem 1rem' }}>
                  <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🔬</div>
                  <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)', marginBottom: '1.25rem' }}>
                    No prediction has been run yet.
                  </p>
                  <button
                    id="run-prediction-btn"
                    className="btn btn-primary"
                    onClick={handlePredict}
                    disabled={!canPredict || loading}
                  >
                    Run AI Prediction →
                  </button>
                </div>
              )}
            </div>

            {/* Details panel */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {/* Input summary */}
              <div className="section-card animate-fadeIn delay-2">
                <div className="section-card-header">
                  <span className="section-card-title">📋 Input Summary</span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.625rem' }}>
                  {[
                    { label: 'Age',      value: patientData?.age ? `${patientData.age} years` : '—' },
                    { label: 'BMI',      value: patientData?.bmi ? patientData.bmi.toFixed(1) : '—' },
                    { label: 'Height',   value: patientData?.height ? `${patientData.height} cm` : '—' },
                    { label: 'Weight',   value: patientData?.weight ? `${patientData.weight} kg` : '—' },
                  ].map((row) => (
                    <div key={row.label} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 'var(--text-sm)' }}>
                      <span style={{ color: 'var(--text-secondary)' }}>{row.label}</span>
                      <span style={{ fontWeight: 600 }}>{row.value}</span>
                    </div>
                  ))}
                </div>
                {patientData?.symptoms?.length > 0 && (
                  <div style={{ marginTop: '0.875rem' }}>
                    <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', marginBottom: '0.5rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Symptoms</p>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.375rem' }}>
                      {patientData.symptoms.map((s) => (
                        <span key={s} className="badge badge-primary">{s}</span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Run button */}
              {canPredict && !hasPrediction && (
                <button
                  className="btn btn-primary full-width"
                  onClick={handlePredict}
                  disabled={loading}
                >
                  {loading ? 'Analysing…' : '🤖 Run AI Prediction'}
                </button>
              )}

              {/* Disclaimer */}
              <div style={{
                padding: '0.875rem 1rem',
                background: 'rgba(247,183,49,0.06)',
                border: '1px solid rgba(247,183,49,0.2)',
                borderRadius: 'var(--radius-md)',
                fontSize: 'var(--text-xs)',
                color: 'var(--text-secondary)',
                lineHeight: 1.7,
              }}>
                ⚠️ <strong style={{ color: 'var(--color-warning)' }}>Disclaimer:</strong>{' '}
                These predictions are AI-generated risk indicators and are <strong>not a medical diagnosis</strong>.
                Always consult a qualified healthcare professional.
              </div>

              {error && (
                <div className="auth-error-alert" role="alert">⚠ {error}</div>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default Predictions;
