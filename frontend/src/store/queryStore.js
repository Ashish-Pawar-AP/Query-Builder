import { create } from 'zustand';
import api from '../utils/api';

const useQueryStore = create((set, get) => ({
  queries: [],
  total: 0,
  loading: false,
  currentQuery: null,
  favorites: [],
  recentQueries: [],

  fetchQueries: async (params = {}) => {
    set({ loading: true });
    try {
      const { data } = await api.get('/queries', { params });
      set({ queries: data.queries, total: data.total, loading: false });
    } catch (err) {
      set({ loading: false });
      throw err;
    }
  },

  fetchQuery: async (id) => {
    const { data } = await api.get(`/queries/${id}`);
    set({ currentQuery: data.query });
    return data.query;
  },

  createQuery: async (queryData) => {
    const { data } = await api.post('/queries', queryData);
    set(s => ({ queries: [data.query, ...s.queries] }));
    return data.query;
  },

  updateQuery: async (id, queryData) => {
    const { data } = await api.put(`/queries/${id}`, queryData);
    set(s => ({ queries: s.queries.map(q => q._id === id ? data.query : q), currentQuery: data.query }));
    return data.query;
  },

  deleteQuery: async (id) => {
    await api.delete(`/queries/${id}`);
    set(s => ({ queries: s.queries.filter(q => q._id !== id) }));
  },

  trackUsage: async (id, params) => {
    await api.post(`/queries/${id}/use`, params);
  },

  toggleFavorite: async (id) => {
    const { data } = await api.post(`/queries/${id}/favorite`);
    set(s => ({
      favorites: data.isFavorite
        ? [...s.favorites, id]
        : s.favorites.filter(fid => fid !== id)
    }));
    return data.isFavorite;
  },

  fetchUserActivity: async () => {
    const { data } = await api.get('/activity/mine');
    set({ favorites: data.favorites?.map(f => f._id) || [], recentQueries: data.recentQueries || [] });
  },

  isFavorite: (id) => get().favorites.includes(id),

  rollback: async (queryId, versionIndex) => {
    const { data } = await api.post(`/queries/${queryId}/rollback/${versionIndex}`);
    set(s => ({ queries: s.queries.map(q => q._id === queryId ? data.query : q), currentQuery: data.query }));
    return data.query;
  }
}));

export default useQueryStore;
