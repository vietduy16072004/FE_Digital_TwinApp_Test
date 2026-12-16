import { useState } from 'react';
import store from '../../store/useConstructionStore.js';
import { arrange } from '../../store/alignment.js';

export default function Align() {
  const { elements, selection, sceneId } = store();
  const [axis, setAxis] = useState(0);
  const [spread, setSpread] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState([]);
  const items = selection.map(id => elements.find(el => el.id === id)).filter(el => el && !el.locked);
  const moves = arrange(items, axis, spread);
  const apply = async () => {
    setBusy(true);
    const errors = [];
    for (const move of moves) {
      if (store.getState().sceneId !== sceneId) break;
      if (!await store.getState().updateTransform(move.id, move.position, move.rotation)) errors.push(move.id);
    }
    setFailed(errors);
    setBusy(false);
  };
  if (selection.length < 2 && !busy && !failed.length) return null;
  return <details open style={{ color: '#cbd5e1', padding: 12, fontSize: 13 }}>
    <summary>Căn chỉnh nhóm</summary>
    <select aria-label="Trục" disabled={busy} value={axis} onChange={e => setAxis(Number(e.target.value))}>
      {['X','Y','Z'].map((name,i) => <option value={i} key={name}>{name}</option>)}
    </select>
    <label><input type="checkbox" disabled={busy} checked={spread} onChange={e => setSpread(e.target.checked)} /> Chia đều (từ 3 vật thể)</label>
    <p>{items.length} vật thể không khóa · Căn theo vật thể cuối chưa khóa</p>
    {moves.map(move => <div key={move.id}>{move.id} → {move.position[axis].toFixed(3)}</div>)}
    <button disabled={busy || !moves.length || items.some(el => el.savingTransform)} onClick={apply}>
      {busy ? 'Đang lưu…' : 'Áp dụng và lưu nhóm'}
    </button>
    {!!failed.length && <p role="alert">Chưa lưu: {failed.join(', ')} <button onClick={() => setFailed([])}>Đóng</button></p>}
  </details>;
}
