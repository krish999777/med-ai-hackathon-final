import React, { useState, useEffect } from 'react';
import { Save, Activity, Thermometer, User, Ruler, Weight, CheckCircle2 } from 'lucide-react';
import { saveRecordLocally, getLatestRecordLocally } from '../services/db';
import { syncDataToServer } from '../services/sync';

const SYMPTOMS = [
  'Fatigue', 'Headache', 'Dizziness', 'Chest Pain', 'Shortness of Breath',
  'Frequent Urination', 'Slow Healing', 'Blurred Vision', 'Nosebleed'
];

const HealthDataForm = () => {
  const [formData, setFormData] = useState({
    userId: 'user_001', // Mock UserId for demonstration
    age: '',
    height: '',
    weight: '',
    symptoms: [],
    consentGiven: true,
  });
  const [saving, setSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState(null);

  // Load existing data from IndexedDB on mount
  useEffect(() => {
    const loadData = async () => {
      const localData = await getLatestRecordLocally(formData.userId);
      if (localData) {
        setFormData(prev => ({ ...prev, ...localData }));
        setLastSaved(localData.lastUpdated);
      }
    };
    loadData();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const toggleSymptom = (symptom) => {
    setFormData(prev => ({
      ...prev,
      symptoms: prev.symptoms.includes(symptom)
        ? prev.symptoms.filter(s => s !== symptom)
        : [...prev.symptoms, symptom]
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);

    const updatedData = {
      ...formData,
      lastUpdated: new Date().toISOString()
    };

    try {
      // 1. Always save to IndexedDB first (Offline-First)
      await saveRecordLocally(updatedData);
      setLastSaved(updatedData.lastUpdated);

      // 2. Attempt to sync if online
      if (navigator.onLine) {
        await syncDataToServer();
      }
    } catch (err) {
      console.error('Save failed:', err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ maxWidth: '800px', margin: '4rem auto', padding: '0 1.5rem' }}>
      <header style={{ marginBottom: '2.5rem' }}>
        <h1 style={{ fontSize: '2.25rem', fontWeight: '800', color: '#e6edf3', marginBottom: '0.5rem' }}>
          Health <span style={{ color: '#00d4a8' }}>Profile</span>
        </h1>
        <p style={{ color: '#8b949e', fontSize: '1rem' }}>
          Update your health vitals. Data is stored locally and will synchronize automatically.
        </p>
      </header>

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
        {/* Vitals Section */}
        <section className="card" style={{
          backgroundColor: '#161b22',
          border: '1px solid rgba(255, 255, 255, 0.08)',
          borderRadius: '1.25rem',
          padding: '2rem',
          boxShadow: '0 8px 32px rgba(0,0,0,0.2)'
        }}>
          <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', fontSize: '1.125rem', fontWeight: '600', marginBottom: '1.5rem', color: '#00d4a8' }}>
            <Activity size={20} /> Vitals
          </h2>
          
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem' }}>
            <div className="input-group">
              <label style={labelStyle}><User size={14} /> Age (Years)</label>
              <input type="number" name="age" value={formData.age} onChange={handleChange} style={inputStyle} placeholder="e.g. 25" />
            </div>
            <div className="input-group">
              <label style={labelStyle}><Ruler size={14} /> Height (cm)</label>
              <input type="number" name="height" value={formData.height} onChange={handleChange} style={inputStyle} placeholder="e.g. 175" />
            </div>
            <div className="input-group">
              <label style={labelStyle}><Weight size={14} /> Weight (kg)</label>
              <input type="number" name="weight" value={formData.weight} onChange={handleChange} style={inputStyle} placeholder="e.g. 70" />
            </div>
          </div>
        </section>

        {/* Symptoms Section */}
        <section className="card" style={{
          backgroundColor: '#161b22',
          border: '1px solid rgba(255, 255, 255, 0.08)',
          borderRadius: '1.25rem',
          padding: '2rem',
          boxShadow: '0 8px 32px rgba(0,0,0,0.2)'
        }}>
          <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', fontSize: '1.125rem', fontWeight: '600', marginBottom: '1.5rem', color: '#00d4a8' }}>
            <Thermometer size={20} /> Symptoms
          </h2>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
            {SYMPTOMS.map(s => {
              const active = formData.symptoms.includes(s);
              return (
                <button
                  key={s}
                  type="button"
                  onClick={() => toggleSymptom(s)}
                  style={{
                    backgroundColor: active ? 'rgba(0, 212, 168, 0.15)' : 'rgba(255, 255, 255, 0.05)',
                    color: active ? '#00d4a8' : '#8b949e',
                    border: `1px solid ${active ? 'rgba(0, 212, 168, 0.4)' : 'transparent'}`,
                    padding: '0.5rem 1rem',
                    borderRadius: '2rem',
                    cursor: 'pointer',
                    fontSize: '0.875rem',
                    transition: 'all 0.2s ease',
                    fontWeight: active ? '600' : '400'
                  }}
                >
                  {s}
                </button>
              );
            })}
          </div>
        </section>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '1rem' }}>
          <div>
            {lastSaved && (
              <p style={{ fontSize: '0.75rem', color: '#8b949e', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <CheckCircle2 size={12} color="#00d4a8" /> 
                Last saved: {new Date(lastSaved).toLocaleString()}
              </p>
            )}
          </div>
          <button
            type="submit"
            disabled={saving}
            style={{
              backgroundColor: '#00d4a8',
              color: '#0d1117',
              border: 'none',
              padding: '1rem 2.5rem',
              borderRadius: '0.75rem',
              fontWeight: '700',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.75rem',
              transition: 'all 0.2s ease',
              opacity: saving ? 0.7 : 1,
              transform: saving ? 'scale(0.98)' : 'scale(1)',
              boxShadow: '0 4px 14px rgba(0, 212, 168, 0.3)'
            }}>
            {saving ? 'Saving...' : <><Save size={18} /> Save Health Data</>}
          </button>
        </div>
      </form>
    </div>
  );
};

const labelStyle = {
  display: 'flex',
  alignItems: 'center',
  gap: '0.5rem',
  fontSize: '0.8125rem',
  fontWeight: '600',
  color: '#8b949e',
  marginBottom: '0.75rem',
  textTransform: 'uppercase',
  letterSpacing: '0.05em'
};

const inputStyle = {
  width: '100%',
  backgroundColor: '#0d1117',
  border: '1px solid rgba(255, 255, 255, 0.1)',
  borderRadius: '0.75rem',
  padding: '0.875rem 1rem',
  color: '#e6edf3',
  fontSize: '1rem',
  outline: 'none',
  transition: 'border-color 0.2s ease',
  boxShadow: 'inset 0 1px 2px rgba(0,0,0,0.1)'
};

export default HealthDataForm;
