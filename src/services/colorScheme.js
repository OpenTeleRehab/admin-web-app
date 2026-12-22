import axios from 'utils/axios';

// A request that gets no response (timeout, server down, CORS) has no `e.response`
const toFailure = (e) => e.response?.data ?? { success: false, message: e.message };

const createColorScheme = (payload) => {
  return axios.post('/color-scheme', payload)
    .then(res => res.data)
    .catch(toFailure);
};

const getColorScheme = () => {
  return axios.get('/color-scheme')
    .then(res => res.data)
    .catch(toFailure);
};

export const colorScheme = {
  getColorScheme,
  createColorScheme
};
