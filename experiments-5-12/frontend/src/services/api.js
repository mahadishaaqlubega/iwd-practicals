import axios from 'axios';

// The API address comes from the .env file, so nothing is hard-coded for production.
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  timeout: 10000,
});

// Turn any failure into one readable message for the UI.
export function errorMessage(err) {
  if (err.response?.data?.error) return err.response.data.error;
  if (err.code === 'ECONNABORTED') return 'The server took too long to answer.';
  if (!err.response) return 'Cannot reach the Flask API. Is it running on port 5000?';
  return `Request failed (${err.response.status}).`;
}

export default api;
