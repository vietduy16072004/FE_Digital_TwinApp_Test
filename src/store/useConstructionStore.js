import { meshTransform } from '../components/elements/meshTransform.js';
import { create } from 'zustand';
import apiClient from '../api/clients.js';

/**
 * useConstructionStore - Quản lý Element & Element Detail
 * Đồng bộ trực tiếp với Element Service và Element Detail Service
 */
const useConstructionStore = create((set, get) => ({
  sceneId: 0,
  past: [], future: [], replaying: false, historyError: false,
  replay: async (undo) => {
    const { sceneId, past, future, updateTransform, elements, replaying } = get();
    const stack = undo ? past : future;
    const entry = stack.at(-1);
    if (!entry || replaying || elements.some(e => e.savingTransform || e.transformError)) return;
    const state = undo ? entry.before : entry.after;
    set({ replaying: true });
    const ok = await updateTransform(entry.id, state.position, state.rotation, true);
    if (get().sceneId !== sceneId) return;
    set({ replaying: false, historyError: !ok });
    if (!ok) return;
    set(undo ? { past: past.slice(0, -1), future: [...future, entry] }
      : { past: [...past, entry], future: future.slice(0, -1) });
  },
  toggleLock: id => set(state => ({
    elements: state.elements.map(item => item.id === id && !item.savingTransform
      ? { ...item, locked: !item.locked } : item),
  })),
  selection: [],
  toggleSelection: id => {
    const { selection, elements, selectElement } = get();
    if (!elements.some(item => item.id === id)) return;
    const next = selection.includes(id) ? selection.filter(key => key !== id) : [...selection, id];
    selectElement(next.at(-1) ?? null);
    set({ selection: next });
  },
  hidden: [],
  showAll: () => set({ hidden: [] }),
  hideSelected: () => {
    const { selectedElementId, hidden, selectElement } = get();
    if (selectedElementId == null) return;
    set({ hidden: [...hidden, ...get().selection] });
    selectElement(null);
  },
  isolateSelected: () => {
    const { elements, selectedElementId } = get();
    if (selectedElementId != null) set({ hidden: elements.map(el => el.id).filter(id => !get().selection.includes(id) && id !== selectedElementId) });
  },
  detailRequest: 0,
  sceneError: null,
  elements: [],
  selectedElementId: null,
  currentDetails: [], 
  translationSnap: null,
  rotationSnap: null,
  setSnap: (mode, step) => {
    const value = Number(step);
    const positive = Number.isFinite(value) && value > 0;
    if (mode === 'translate') set({ translationSnap: positive ? value : null });
    if (mode === 'rotate') set({ rotationSnap: positive ? value * Math.PI / 180 : null });
  },
  transformMode: 'translate',
  loading: false,

  // --- ELEMENT SERVICE ---
  fetchElements: async (projectId) => {
    if (!projectId) return;
    const sceneId = get().sceneId + 1;
    set({
      sceneId, selection: [], past: [], future: [], replaying: false, historyError: false, hidden: [], loading: true, sceneError: null, elements: [],
      selectedElementId: null, currentDetails: [], detailRequest: get().detailRequest + 1,
    });
    try {
      const response = await apiClient.get(`/projects/${projectId}/elements`);
      if (get().sceneId !== sceneId) return;
      const elements = response.data?.data ?? response.data;
      if (!Array.isArray(elements)) throw new Error('Invalid elements');
      set({ elements, loading: false });
    } catch {
      if (get().sceneId !== sceneId) return;
      set({ loading: false, sceneError: 'Không thể tải vật thể của dự án.' });
    }
  },

  addElement: async (projectId, type) => {
    const { sceneId, loading, sceneError } = get();
    if (loading || sceneError || !projectId) return;
    try {
      const response = await apiClient.post(`/projects/${projectId}/elements`, {
        name: `New ${type}`,
        type: type,
        posX: 0, posY: 0.5, posZ: 0,
        rotX: 0, rotY: 0, rotZ: 0
      });
      if (get().sceneId !== sceneId) return;
      const newEl = response.data.data;
      set(state => ({ elements: [...state.elements, newEl] }));
      return newEl;
    } catch (err) {
      console.error("Lỗi tạo element:", err);
    }
  },

  updateTransform: async (elementId, pos, rot, replay = false) => {
    if (get().replaying && !replay) return false;
    const { sceneId, elements } = get();
    const target = elements.find(el => el.id === elementId);
    if (!target || target.locked || target.savingTransform || pos.length !== 3 || rot.length !== 3 ||
        ![...pos, ...rot].every(Number.isFinite)) return false;

    const before = target.lastSaved ?? meshTransform(target);
    const after = { position: [...pos], rotation: [...rot] };
    const patch = changes => {
      if (get().sceneId !== sceneId) return;
      set(state => ({
        elements: state.elements.map(el => el.id === elementId ? { ...el, ...changes } : el),
      }));
    };
    patch({
      savingTransform: true, transformError: false,
      transform: {
        position: { x: pos[0], y: pos[1], z: pos[2] },
        rotation: { x: rot[0], y: rot[1], z: rot[2] },
      },
    });
    try {
      await apiClient.put(`/elements/${elementId}`, {
        posX: pos[0], posY: pos[1], posZ: pos[2],
        rotX: rot[0], rotY: rot[1], rotZ: rot[2]
      });
      if (get().sceneId !== sceneId) return false;
      patch({ savingTransform: false, lastSaved: after });
      if (!replay && JSON.stringify(before) !== JSON.stringify(after)) {
        set(state => ({
          past: [...state.past.slice(-49), { id: elementId, before, after }],
          future: [], historyError: false,
        }));
      }
      return true;
    } catch {
      patch(replay ? { savingTransform: false, transform: target.transform }
        : { savingTransform: false, transformError: true, lastSaved: before });
      return false;
    }
  },

  // --- ELEMENT DETAIL SERVICE ---
  fetchElementDetails: async (elementId) => {
    if (get().selectedElementId !== elementId) return;
    const detailRequest = get().detailRequest + 1;
    set({ detailRequest });
    try {
      const response = await apiClient.get(`/elements/${elementId}/details`);
      if (get().detailRequest !== detailRequest || get().selectedElementId !== elementId) return;
      const details = response.data?.data ?? response.data;
      set({ currentDetails: Array.isArray(details) ? details : [] });
    } catch (err) {
      console.error("Lỗi fetch details:", err);
    }
  },

  // Tương ứng @Post('elements/:elementId/details')
  createElementDetail: async (elementId, data) => {
    const sceneId = get().sceneId;
    try {
      await apiClient.post(`/elements/${elementId}/details`, {
        faceName: data.faceName,
        materialId: data.materialId,
        localPosX: 0, localPosY: 0, localPosZ: 0,
        scale: data.scale || 1,
        args: {}
      });
      if (get().sceneId === sceneId) await get().fetchElementDetails(elementId);
      return true;
    } catch (err) {
      console.error("Lỗi thêm chi tiết mặt:", err);
      return false;
    }
  },

  setTransformMode: (mode) => set({ transformMode: mode }),
  selectElement: (id) => {
    set({ selection: id == null ? [] : [id], hidden: get().hidden.filter(key => key !== id), selectedElementId: id, currentDetails: [] });
    if (id) get().fetchElementDetails(id);

  },
}));

export default useConstructionStore;
