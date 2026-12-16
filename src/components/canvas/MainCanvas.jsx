import ViewportBoundary from './ViewportBoundary.jsx';
import { readLight, saveLight, graphics } from './graphics.js';
import { frameObjects, orient } from './view.js';
import { viewportCommand } from './shortcuts.js';
import { readGrid, saveGrid } from './grid.js';
import React, { useState, Suspense, useRef, useEffect, useCallback } from 'react';
import { Canvas } from '@react-three/fiber';
import { capture } from './capture.js';
import Exports from './Exports.jsx';
import Bookmarks from './Bookmarks.jsx';
import useAuthStore from '../../store/useAuthStore.js';
import useProjectStore from '../../store/useProjectStore.js';
import { sectionPlane } from '../elements/section.js';
import { worldBounds, overlaps } from '../elements/bounds.js';
import { measurement, useMeasure } from '../../store/measurement.js';
import { Line, OrbitControls, Grid, ContactShadows, Environment } from '@react-three/drei';
import useConstructionStore from '../../store/useConstructionStore.js';
import GenericElement from '../elements/GenericElement.jsx';

/**
 * MainCanvas - Viewport 3D chính
 */
const MainCanvas = () => {
  const [surface, setSurface] = useState('solid');
  const { elements, selectedElementId, selectElement } = useConstructionStore();
  const hidden = new Set(useConstructionStore(state => state.hidden));
  const [light, setLight] = useState(readLight);
  const [grid, setGrid] = useState(readGrid);
  const changeGrid = patch => {
    const next = { ...grid, ...patch };
    saveGrid(next);
    setGrid(next);
  };
  const { mode, points, start } = useMeasure();
  const scene = useConstructionStore(state => state.sceneId);
  useEffect(() => { start(''); }, [scene, start]);
  const result = measurement(points, mode);
  const selected = elements.find(item => item.id === selectedElementId);
  const [checking, setChecking] = useState(false);
  const clashes = checking ? overlaps(elements.filter(el => !hidden.has(el.id))) : [];
  const [axis, setAxis] = useState('');
  const [cut, setCut] = useState(0);
  const plane = sectionPlane(axis, cut);
  const userId = useAuthStore(state => state.user?.id);
  const projectId = useProjectStore(state => state.currentProject?.id);
  const viewport = useRef(null);
  const [clean, setClean] = useState(true);
  const [captureError, setCaptureError] = useState(false);
  const snapshot = () => {
    try {
      const link = document.createElement('a');
      link.href = capture(viewport.current, clean);
      link.download = 'viewport.png';
      link.click();
      setCaptureError(false);
    } catch {
      setCaptureError(true);
    }
  };
  const orbit = useRef(null);
  const group = useRef(null);
  const focus = useCallback(id => {
    if (!orbit.current || !group.current) return;
    const meshes = group.current.children.filter(child =>
      child.isMesh && child.visible && (id == null || (Array.isArray(id) ? id.includes(child.userData.elementId) : child.userData.elementId === id)));
    frameObjects(orbit.current, meshes);
  }, []);
  useEffect(() => {
    const onKey = event => {
      const command = viewportCommand(event);
      if (!command || selectedElementId == null || document.querySelector('dialog[open], [aria-modal="true"]')) return;
      event.preventDefault();
      if (command === 'clear') selectElement(null);
      else if (command === 'focus') focus(selectedElementId);
      else useConstructionStore.getState().setTransformMode(command);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [focus, selectedElementId, selectElement]);
  return (
    <div style={{ width: '100%', height: '100%', position: 'relative', background: '#020617' }}>
      <ViewportBoundary onFailure={() => { viewport.current = null; }}>
      <Canvas onCreated={state => { viewport.current = state; }} gl={{ localClippingEnabled: true }} {...graphics(light)} camera={{ position: [10, 10, 10], fov: 45 }} onPointerMissed={() => selectElement(null)}>
        <Suspense fallback={null}>
          <ambientLight intensity={0.4} />
          <pointLight position={[15, 15, 15]} intensity={1} castShadow={!light} />
          <Environment preset="city" />
          
          <OrbitControls ref={orbit} makeDefault />

          {/* Grid và Mặt phẳng cơ sở */}
          {grid.visible && <Grid userData={{ guide: true }} infiniteGrid fadeDistance={50} cellColor="#1e293b" sectionColor="#334155" sectionSize={grid.section * grid.cell} cellSize={grid.cell} />}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]} receiveShadow>
            <planeGeometry args={[100, 100]} />
            <meshStandardMaterial color="#0f172a" transparent opacity={0.4} />
          </mesh>

          <group ref={group}>
            {elements.filter(el => !hidden.has(el.id)).map(el => (
              <GenericElement surface={surface} plane={plane} key={el.id} element={el} isSelected={selectedElementId === el.id} />
            ))}
          </group>

          {points.map((point, i) => <mesh key={i} position={point}>
            <sphereGeometry args={[0.045, 12, 12]} />
            <meshBasicMaterial color="#facc15" depthTest={false} />
          </mesh>)}
          {points.length > 1 && <Line points={points} color="#facc15" lineWidth={3} depthTest={false} />}
          {selected && !mode && <box3Helper userData={{ guide: true }} args={[worldBounds(selected), 0x7dd3fc]} />}
          {!light && <ContactShadows opacity={0.6} scale={40} blur={2} far={10} />}
        </Suspense>
      </Canvas>
      </ViewportBoundary>
      <div style={{ position: 'absolute', left: 12, top: 12, display: 'flex', gap: 6, flexWrap: 'wrap' }}>
        <button disabled={selectedElementId == null} onClick={() => focus(selectedElementId)}>Lấy nét</button>
        <button disabled={!elements.length} onClick={() => focus(null)}>Toàn cảnh</button>
        <select aria-label="Góc nhìn" value="" onChange={e => orient(orbit.current, e.target.value)}>
          <option value="" disabled>Góc nhìn</option>
          <option value="front">Mặt trước</option>
          <option value="side">Mặt bên</option>
          <option value="top">Từ trên</option>
          <option value="iso">Phối cảnh</option>
        </select>
        <details style={{ color: 'white', background: '#1e293b', padding: 5 }}>
          <summary>Lưới</summary>
          <label><input type="checkbox" checked={grid.visible} onChange={e => changeGrid({ visible: e.target.checked })} /> Hiện lưới</label>
          <label> Cỡ ô <select value={grid.cell} onChange={e => changeGrid({ cell: Number(e.target.value) })}>
            {[0.1, 0.5, 1, 2].map(n => <option key={n}>{n}</option>)}
          </select></label>
          <label> Ô mỗi vạch lớn <select value={grid.section} onChange={e => changeGrid({ section: Number(e.target.value) })}>
            {[5, 10, 20].map(n => <option key={n}>{n}</option>)}
          </select></label>
        </details>
        <button aria-pressed={mode === 'distance'} onClick={() => start(mode === 'distance' ? '' : 'distance')}>
          {mode === 'distance' ? 'Dừng đo' : 'Đo khoảng cách'}
        </button>
        <button aria-pressed={mode === 'angle'} onClick={() => start(mode === 'angle' ? '' : 'angle')}>
          {mode === 'angle' ? 'Dừng đo góc' : 'Đo góc'}
        </button>
        <details onToggle={event => setChecking(event.currentTarget.open)}
          style={{ padding: 6, background: '#172554', color: 'white', maxHeight: 170, overflow: 'auto' }}>
          <summary>Kiểm tra chồng lấn</summary>
          <div>Ước tính theo hộp bao · {clashes.length} cặp</div>
          {clashes.map(pair => <button style={{ display: 'block' }} key={JSON.stringify(pair)}
            onClick={() => focus(pair)}>{pair.join(' ↔ ')}</button>)}
        </details>
        <details style={{ color: 'white', background: '#172554', padding: 5 }}>
          <summary>Mặt cắt {axis}</summary>
          <select aria-label="Trục cắt" value={axis} onChange={e => setAxis(e.target.value)}>
            <option value="">Tắt</option>
            {['X','Y','Z'].map(a => <option key={a}>{a}</option>)}
          </select>
          {axis && <>
            <input type="range" min={Math.min(-20, cut)} max={Math.max(20, cut)} step="0.1"
              value={cut} aria-label="Dịch mặt cắt" onChange={e => setCut(Number(e.target.value))} />
            <input type="number" style={{ width: 70 }} value={cut} step="any" aria-label="Vị trí mặt cắt"
              onChange={e => setCut(Number(e.target.value))} />
          </>}
        </details>
        {projectId && <Bookmarks key={projectId} storageKey={JSON.stringify(['views', userId, projectId])} orbit={orbit} />}
        <details style={{ background: '#172554', color: 'white', padding: 6 }}>
          <summary>PNG</summary>
          <label><input type="checkbox" checked={clean} onChange={e => setClean(e.target.checked)} /> Ẩn lưới và tay nắm</label>
          <button onClick={snapshot}>Tải ảnh PNG</button>
          {captureError && <p role="alert">Không chụp được ảnh.</p>}
        </details>
        <select aria-label="Bề mặt" value={surface} onChange={e => setSurface(e.target.value)}>
          <option value="solid">Bề mặt đặc</option>
          <option value="wire">Khung dây</option>
          <option value="type">Màu theo loại</option>
        </select>
        <label style={{ color: 'white', background: '#172554', padding: 5 }}>
          <input type="checkbox" checked={light} onChange={e => {
            setLight(e.target.checked);
            saveLight(e.target.checked);
          }} /> Đồ họa nhẹ
        </label>
        <Exports elements={elements} projectId={projectId} />
        {mode && <div style={{ background: '#172554', color: 'white', padding: 5 }}>
          <output>{mode === 'angle'
            ? result != null ? result.toFixed(2) + '°' : points.length === 3 ? 'Điểm trùng, hãy đo lại' : 'Chọn ba điểm, đỉnh ở giữa'
            : result == null ? 'Chọn hai điểm trên vật thể' : result.toFixed(3) + ' đơn vị mô hình'}</output>
          <button onClick={() => start(mode)}>Đo lại</button>
        </div>}
      </div>
    </div>
  );
};

export default MainCanvas;
