import api from '../../../Services/api';

const ngoService = {
  async getPublicStats() {
    const { data } = await api.get('/donations/stats');
    return data;
  },

  async getPublicAvailableFood(params = {}) {
    const { data } = await api.get('/donations/public', { params });
    return data;
  },

  async getAvailableFood(params = {}) {
    const { data } = await api.get('/donations/available', { params });
    return data;
  },

  async getDonationById(id) {
    const { data } = await api.get(`/donations/${id}`);
    return data;
  },

  async submitRequest(payload) {
    const { data } = await api.post('/requests', payload);
    return data;
  },

  async getMyRequests(params = {}) {
    const { data } = await api.get('/requests/my', { params });
    return data;
  },

  async getRequestById(id) {
    const { data } = await api.get(`/requests/${id}`);
    return data;
  },

  async cancelRequest(id) {
    const { data } = await api.patch(`/requests/${id}/cancel`);
    return data;
  },
};

export default ngoService;
