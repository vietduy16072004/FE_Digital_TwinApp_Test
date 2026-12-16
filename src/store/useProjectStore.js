import { create } from 'zustand';
import apiClient from '../api/clients.js';

/**
 * useProjectStore - Quản lý logic Dự án
 * Tối ưu hóa trạng thái loading để hiển thị hiệu ứng trên UI
 */
let session = 0;
let latestList = 0;

const useProjectStore = create((set, get) => ({
  projects: [],
  currentProject: null,
  loading: false,
  error: null,

  resetProjects: () => {
    session++;
    latestList++;
    set({ projects: [], currentProject: null, loading: false, error: null });
  },

  fetchProjects: async () => {
    const request = ++latestList;
    set({ loading: true, error: null });
    try {
      const response = await apiClient.get('/projects', { 
        params: { page: 1, limit: 50, search: '' } 
      });
      if (request !== latestList) return;
      const projectList = response.data.data;
      if (!Array.isArray(projectList)) throw new TypeError('Invalid project list');
      set({ projects: projectList, loading: false });
    } catch {
      if (request !== latestList) return;
      set({ error: 'Không thể tải danh sách dự án', loading: false });
    }
  },

  createProject: async (name, description) => {
    if (get().loading) return { success: false };
    const owner = session;
    set({ loading: true, error: null });
    try {
      const response = await apiClient.post('/projects', { 
        name, 
        description, 
        environment: {} 
      });
      if (owner !== session) return { success: false };
      const newProject = response.data.data;
      if (newProject?.id == null) throw new TypeError('Invalid project');
      latestList++;
      set((state) => ({ 
        projects: [newProject, ...state.projects.filter(item => item.id !== newProject.id)],
        loading: false 
      }));
      return { success: true };
    } catch (err) {
      if (owner !== session) return { success: false };
      set({ loading: false });
      return { success: false, error: err.response?.data?.message };
    }
  },

  selectProject: (project) => {
    set({ currentProject: project });
  }
}));

export default useProjectStore;