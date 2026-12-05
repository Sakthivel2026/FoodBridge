import api from '../../../Services/api';

const AdminService = {
  async getDashboard() {
    const { data } = await api.get('/admin/dashboard');
    return data;
  },

  async getUsers(params = {}) {
    const { data } = await api.get('/admin/users', { params });
    return data;
  },

  async getUserById(id) {
    const { data } = await api.get(`/admin/users/${id}`);
    return data;
  },

  async toggleUserStatus(id, isActive) {
    const { data } = await api.patch(`/admin/users/${id}/status`, { isActive });
    return data;
  },

  async updateUserRole(id, role) {
    const { data } = await api.patch(`/admin/users/${id}/role`, { role });
    return data;
  },

  async createAdmin(payload) {
    const { data } = await api.post('/admin/users/create-admin', payload);
    return data;
  },

  async getDonations(params = {}) {
    const { data } = await api.get('/admin/donations', { params });
    return data;
  },

  async deleteDonation(id) {
    const { data } = await api.delete(`/admin/donations/${id}`);
    return data;
  },

  async getRequests(params = {}) {
    const { data } = await api.get('/admin/requests', { params });
    return data;
  },

  async decideRequest(id, decision, reason = '') {
    const { data } = await api.patch(`/requests/${id}/decision`, {
      decision,
      reason,
    });
    return data;
  },

  async getVolunteers() {
    const { data } = await api.get('/admin/volunteers');
    return data;
  },

  async assignVolunteer(requestId, volunteerId) {
    const { data } = await api.patch(
      `/admin/requests/${requestId}/assign-volunteer`,
      { volunteerId }
    );
    return data;
  },
};

export default AdminService;
