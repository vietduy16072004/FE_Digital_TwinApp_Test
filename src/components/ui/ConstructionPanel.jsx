import RetryEdits from './RetryEdits.jsx';
import { dimensions, grounded } from '../elements/bounds.js';
import Align from './Align.jsx';
import SceneBrowser from './SceneBrowser.jsx';
import TransformForm from './TransformForm.jsx';
import React from 'react';
import { Layers, Settings, Maximize2, RotateCcw, Box, Zap } from 'lucide-react';
import useConstructionStore from '../../store/useConstructionStore';
import useProjectStore from '../../store/useProjectStore';
// SỬA ĐƯỜNG DẪN: Theo ảnh image_efa89e.png, thư mục là "elements Detail"
import ElementDetailPage from '../elements Detail/ElementDetailPage';

/**
 * ConstructionPanel - Sidebar chính quản lý Element (Thực thể) & Detail (Chi tiết mặt).
 * Đã sửa lỗi đường dẫn import và tích hợp hiển thị ElementDetailPage.
 */
const ConstructionPanel = () => {
  const { currentProject } = useProjectStore();
  const { loading, sceneError, fetchElements, elements, selectedElementId, transformMode, setTransformMode, addElement } = useConstructionStore();

  const { translationSnap, rotationSnap, setSnap } = useConstructionStore();
  const { replay, past, future, replaying, historyError } = useConstructionStore();
  const busy = replaying || elements.some(el => el.savingTransform || el.transformError);
  const selectedElement = elements.find(el => el.id === selectedElementId);

  return (
    <aside style={{ overflowY: 'auto', width: '320px', height: '100%', background: '#0f172a', borderLeft: '1px solid rgba(255,255,255,0.05)', display: 'flex', flexDirection: 'column', flexShrink: 0 }}>
      {/* 1. KHU VỰC THƯ VIỆN VẬT THỂ (Element Service) */}
      <div style={{ padding: '24px', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
        <h3 style={{ color: '#64748b', fontSize: '11px', fontWeight: '800', textTransform: 'uppercase', marginBottom: '20px' }}>Thư viện vật thể</h3>
        {sceneError && (
          <div role="alert">
            {sceneError} <button onClick={() => fetchElements(currentProject.id)}>Thử lại</button>
          </div>
        )}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
          {['BOX', 'CYLINDER', 'CONE'].map(type => (
            <button 
              key={type}
              disabled={loading || !!sceneError || !currentProject?.id}
              onClick={() => addElement(currentProject?.id, type)}
              style={{ background: '#1e293b', border: '1px solid #334155', color: '#fff', padding: '12px', borderRadius: '12px', cursor: 'pointer', fontSize: '11px', fontWeight: 'bold' }}
            >
              + {type}
            </button>
          ))}
        </div>
      </div>

      <div style={{ padding: '8px 20px', color: '#fda4af' }}>
        <button disabled={busy || !past.length} onClick={() => replay(true)}>Hoàn tác</button>
        <button disabled={busy || !future.length} onClick={() => replay(false)}>Làm lại</button>
        <RetryEdits key={useConstructionStore.getState().sceneId} />
        {historyError && <p role="alert">Không thể áp dụng. Kiểm tra khóa và kết nối.</p>}
      </div>
      <SceneBrowser />
      <Align key={useConstructionStore(state => state.sceneId)} />
      {/* 2. KHU VỰC THUỘC TÍNH CHI TIẾT */}
      <div style={{ flex: 1, padding: '24px' }}>
        <h3 style={{ color: '#64748b', fontSize: '11px', fontWeight: '800', textTransform: 'uppercase', marginBottom: '20px' }}>Thuộc tính chi tiết</h3>
        
        {selectedElement ? (
          <div>
            {/* Thông tin định danh */}
            <div style={{ background: 'rgba(59, 130, 246, 0.1)', padding: '16px', borderRadius: '16px', marginBottom: '24px', border: '1px solid rgba(59,130,246,0.2)' }}>
              <span style={{ fontSize: '10px', color: '#60a5fa', fontWeight: 'bold' }}>ELEMENT ID</span>
              <div style={{ fontWeight: 'bold', marginTop: '4px', fontSize: '13px', overflow: 'hidden', textOverflow: 'ellipsis', color: '#fff' }}>{selectedElement.id}</div>
              <div style={{ fontSize: '15px', fontWeight: '900', color: '#fff', marginTop: '4px' }}>{selectedElement.name}</div>
            </div>

            {/* Điều khiển Transform (Element Service) */}
            <label style={{ fontSize: '11px', color: '#94a3b8', fontWeight: 'bold', display: 'block', marginBottom: '10px' }}>CHẾ ĐỘ THAO TÁC</label>
            <div style={{ display: 'flex', gap: '8px', marginBottom: '30px' }}>
              <button title="Di chuyển" aria-label="Di chuyển" aria-pressed={transformMode === 'translate'} onClick={() => setTransformMode('translate')} style={{ flex: 1, padding: '12px', borderRadius: '10px', background: transformMode === 'translate' ? '#3b82f6' : '#1e293b', color: '#fff', border: 'none', cursor: 'pointer' }}><Maximize2 size={18} /></button>
              <button title="Xoay" aria-label="Xoay" aria-pressed={transformMode === 'rotate'} onClick={() => setTransformMode('rotate')} style={{ flex: 1, padding: '12px', borderRadius: '10px', background: transformMode === 'rotate' ? '#3b82f6' : '#1e293b', color: '#fff', border: 'none', cursor: 'pointer' }}><RotateCcw size={18} /></button>
            </div>

            <button type="button" style={{ marginBottom: 12 }} aria-pressed={!!selectedElement.locked}
              disabled={selectedElement.savingTransform}
              onClick={() => useConstructionStore.getState().toggleLock(selectedElement.id)}>
              {selectedElement.locked ? 'Mở khóa vị trí' : 'Khóa vị trí'}
            </button>
            <div style={{ color: '#cbd5e1', marginBottom: 12, fontSize: 13 }}>
              <label>Bước kéo
                <select value={translationSnap ?? 0} onChange={e => setSnap('translate', e.target.value)}>
                  <option value="0">Tự do</option>
                  {[0.1, 0.5, 1, 5].map(n => <option key={n} value={n}>{n}</option>)}
                </select>
              </label>
              <label> Bước xoay
                <select value={Math.round(rotationSnap * 180 / Math.PI)} onChange={e => setSnap('rotate', e.target.value)}>
                  <option value="0">Tự do</option>
                  {[5, 15, 30, 45, 90].map(n => <option key={n} value={n}>{n}°</option>)}
                </select>
              </label>
            </div>
            <button disabled={selectedElement.locked || selectedElement.savingTransform}
              onClick={() => {
                const next = grounded(selectedElement);
                useConstructionStore.getState().updateTransform(selectedElement.id, next.position, next.rotation);
              }}>Đặt lên sàn</button>
            <p style={{ fontSize: 13, color: '#7dd3fc' }}>
              Kích thước bao (X, Y, Z) · {dimensions(selectedElement).map(n => n.toFixed(3)).join(' × ')}
            </p>
            <TransformForm element={selectedElement} />

            {/* QUẢN LÝ ELEMENT DETAIL (Microservice Element Detail) */}
            <div style={{ borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '20px' }}>
               <ElementDetailPage key={selectedElement.id} elementId={selectedElement.id} />
            </div>
          </div>
        ) : (
          <div style={{ textAlign: 'center', color: '#475569', marginTop: '60px' }}>
             <Zap size={40} style={{ opacity: 0.1, margin: '0 auto 16px' }} />
             <p style={{ fontSize: '13px' }}>Chọn một khối 3D trên màn hình để cấu hình.</p>
          </div>
        )}
      </div>
    </aside>
  );
};

export default ConstructionPanel;
