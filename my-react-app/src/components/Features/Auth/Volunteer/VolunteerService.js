import api from '../../../Services/api';

const VolunteerService = {
  async getOpportunities() {
    const { data } = await api.get('/volunteer/opportunities');
    return data;
  },

  async getMyTasks(params = {}) {
    const { data } = await api.get('/volunteer/tasks', { params });
    return data;
  },

  async getTaskById(id) {
    const { data } = await api.get(`/volunteer/tasks/${id}`);
    return data;
  },

  async acceptOpportunity(id) {
    const { data } = await api.post(`/volunteer/tasks/${id}/accept`);
    return data;
  },

  async updateTaskStatus(id, payload) {
    const { data } = await api.patch(`/volunteer/tasks/${id}/status`, payload);
    return data;
  },

  async getEarnings() {
    const { data } = await api.get('/volunteer/earnings');
    return data;
  },
};

export default VolunteerService;
