import axios from 'axios';

// Use direct URL to backend
const API_URL = 'http://localhost:3001/api';

export const predictChurn = async (customerData) => {
  const response = await axios.post(`${API_URL}/predict`, customerData);
  return response.data;
};
