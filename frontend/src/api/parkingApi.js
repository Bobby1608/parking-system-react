import axios from 'axios';

const api = axios.create({
  baseURL: '/parking-backend/api',
  headers: { 'Content-Type': 'application/json' },
});

const handleResponse = (response) => response.data;
const handleError = (error) => {
  console.error('API Error:', error.response?.data || error.message);
  throw error.response?.data || { message: 'Network error' };
};

export const fetchStatus = async () => {
  try {
    const res = await api.get('/status');
    return handleResponse(res);
  } catch (err) { return handleError(err); }
};

export const parkVehicle = async (data) => {
  try {
    const res = await api.post('/park', data);
    return handleResponse(res);
  } catch (err) { return handleError(err); }
};

export const removeVehicle = async (plate) => {
  try {
    const res = await api.post('/remove', { plate });
    return handleResponse(res);
  } catch (err) { return handleError(err); }
};

export const validateVehicle = async (plate) => {
  try {
    const res = await api.post('/validate', { plate });
    return handleResponse(res);
  } catch (err) { return handleError(err); }
};

export const findCar = async (plate) => {
  try {
    const res = await api.get(`/find?plate=${encodeURIComponent(plate)}`);
    return handleResponse(res);
  } catch (err) { return handleError(err); }
};

export const registerUser = async (userData) => {
  try {
    const res = await api.post('/register', userData);
    return handleResponse(res);
  } catch (err) { return handleError(err); }
};

export const fetchAnalytics = async () => {
  try {
    const res = await api.get('/analytics');
    return handleResponse(res);
  } catch (err) { return handleError(err); }
};

export const fetchUsers = async () => {
  try {
    const res = await api.get('/users');
    return handleResponse(res);
  } catch (err) { return handleError(err); }
};

export const fetchSlotDetails = async (slotId) => {
  try {
    const res = await api.get(`/slot?id=${slotId}`);
    return handleResponse(res);
  } catch (err) { return handleError(err); }
};

export const fetchQueue = async () => {
  try {
    const res = await api.get('/queue');
    return handleResponse(res);
  } catch (err) { return handleError(err); }
};