import { defineStore } from 'pinia';
import { getProfileApi, loginApi, registerApi } from '@/api/auth';

export const useUserStore = defineStore('user', {
  state: () => ({
    token: localStorage.getItem('token') || '',
    userInfo: null,
    profileLoading: false,
  }),
  getters: {
    isLoggedIn: (state) => Boolean(state.token && state.userInfo),
  },
  actions: {
    setToken(token) {
      this.token = token || '';

      if (this.token) {
        localStorage.setItem('token', this.token);
      } else {
        localStorage.removeItem('token');
      }
    },
    async login(payload) {
      const data = await loginApi(payload);
      const token = data?.token;

      this.setToken(token);
      this.userInfo = data?.user || null;

      return data;
    },
    async register(payload) {
      return registerApi(payload);
    },
    async fetchProfile() {
      if (!this.token) {
        this.userInfo = null;
        return null;
      }

      this.profileLoading = true;

      try {
        const data = await getProfileApi();
        this.userInfo = data;
        return data;
      } catch (error) {
        this.logout();
        throw error;
      } finally {
        this.profileLoading = false;
      }
    },
    logout() {
      this.setToken('');
      this.userInfo = null;
    },
  },
});
