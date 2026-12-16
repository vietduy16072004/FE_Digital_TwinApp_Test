import { useState } from 'react';
import { readViews, restore } from './bookmarks.js';

export default function Bookmarks({ storageKey, orbit }) {
  const [views, setViews] = useState(() => readViews(storageKey));
  const [name, setName] = useState('');
  const [error, setError] = useState(false);
  const persist = next => {
    setViews(next);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
      setError(false);
    } catch { setError(true); }
  };
  const save = () => {
    if (!name.trim() || !orbit.current) return;
    const view = { name: name.trim(), eye: orbit.current.object.position.toArray(), target: orbit.current.target.toArray() };
    persist([...views.filter(v => v.name !== view.name), view]);
    setName('');
  };
  return (
    <details style={{ background: '#172554', color: 'white', padding: 6, maxHeight: 190, overflow: 'auto' }}>
      <summary>Góc đã lưu</summary>
      <input aria-label="Tên góc nhìn" value={name} maxLength={50} onChange={e => setName(e.target.value)} />
      <button disabled={!name.trim()} onClick={save}>Lưu góc</button>
      {error && <p role="alert">Không lưu được trên thiết bị.</p>}
      {views.map(view => <div key={view.name}>
        <button onClick={() => restore(orbit.current, view)}>{view.name}</button>
        <button aria-label={'Xóa ' + view.name} onClick={() => persist(views.filter(v => v !== view))}>×</button>
      </div>)}
    </details>
  );
}
