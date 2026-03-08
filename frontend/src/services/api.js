import axios from 'axios';

// Rides
export const bookRide = (data) => axios.post('/api/rides/book', data);
export const getFareEstimate = (data) => axios.post('/api/rides/fare-estimate', data);
export const getMyRides = () => axios.get('/api/rides/my');
export const updateRideStatus = (id, status) =>
    axios.patch(`/api/rides/${id}/status`, { status });

// Driver
export const getDriverProfile = () => axios.get('/api/driver/profile');
export const toggleAvailability = (available) =>
    axios.patch('/api/driver/availability', { available });
export const updateDriverLocation = (lat, lng) =>
    axios.patch('/api/driver/location', { lat, lng });
export const getDriverRequests = () => axios.get('/api/driver/requests');
export const acceptRide = (rideId) => axios.post(`/api/driver/accept/${rideId}`);
export const getDriverHistory = () => axios.get('/api/driver/history');

// Payments
export const processPayment = (rideId, method) =>
    axios.post('/api/payments/process', { rideId, method });
export const getPaymentByRide = (rideId) =>
    axios.get(`/api/payments/ride/${rideId}`);

// Admin
export const getAdminStats = () => axios.get('/api/admin/stats');
export const getAllUsers = () => axios.get('/api/admin/users');
export const getAllDrivers = () => axios.get('/api/admin/drivers');
export const getAllRides = () => axios.get('/api/admin/rides');
export const suspendUser = (id) => axios.patch(`/api/admin/users/${id}/suspend`);
export const verifyDriver = (id) => axios.patch(`/api/admin/drivers/${id}/verify`);
