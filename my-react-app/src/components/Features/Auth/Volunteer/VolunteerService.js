import api from '../../../Services/api';

const VolunteerService = {
  async getMyTasks(params = {}) {
    const { data } = await api.get('/volunteer/tasks', { params });
    return data;
  },

  async getTaskById(id) {
    const { data } = await api.get(`/volunteer/tasks/${id}`);
    return data;
  },

  async updateTaskStatus(id, payload) {
    const { data } = await api.patch(`/volunteer/tasks/${id}/status`, payload);
    return data;
  },
};

export default VolunteerService;
