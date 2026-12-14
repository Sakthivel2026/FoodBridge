import api from '../../Services/api';

const authService = {
  async login(credentials) {
    const { data } = await api.post('/auth/login', credentials);
    return data;
  },

  async register(payload) {
    const { data } = await api.post('/auth/register', payload);
    return data;
  },

  async getMe() {
    const { data } = await api.get('/auth/me');
    return data;
  },

  async switchRole(payload) {
    const { data } = await api.post('/auth/switch-role', payload);
    return data;
  },

  async updateProfile(payload) {
    const { data } = await api.put('/auth/profile', payload);
    return data;
  },

  async changePassword(payload) {
    const { data } = await api.patch('/auth/change-password', payload);
    return data;
  },
};

export default authService;
