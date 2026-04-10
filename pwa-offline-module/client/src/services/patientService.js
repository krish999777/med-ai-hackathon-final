import api from './api.js';

/** Get logged-in patient's data */
export const getPatientData = async () => {
  const response = await api.get('/patient/data');
  return response.data.data;
};

/** Update patient health fields */
export const updatePatientData = async (fields) => {
  const response = await api.post('/patient/update', fields);
  return response.data.data;
};

/** Request ML prediction */
export const predictDisease = async ({ age, bmi, symptoms }) => {
  const response = await api.post('/predict', { age, bmi, symptoms });
  return response.data.riskResult;
};
