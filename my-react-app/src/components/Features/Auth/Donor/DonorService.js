import api from '../../../Services/api';

const DonorService = {
  async createDonation(payload) {
    const { data } = await api.post('/donations', payload);
    return data;
  },

  async getMyDonations(params = {}) {
    const { data } = await api.get('/donations/my', { params });
    return data;
  },

  async getDonationById(id) {
    const { data } = await api.get(`/donations/${id}`);
    return data;
  },

  async updateDonation(id, payload) {
    const { data } = await api.put(`/donations/${id}`, payload);
    return data;
  },

  async cancelDonation(id, reason = '') {
    const { data } = await api.patch(`/donations/${id}/cancel`, { reason });
    return data;
  },

  async getIncomingRequests() {
    const { data } = await api.get('/requests/donor');
    return data;
  },

  async decideRequest(requestId, decision, reason = '') {
    const { data } = await api.patch(`/requests/${requestId}/decision`, {
      decision,
      reason,
    });
    return data;
  },
};

export default DonorService;
