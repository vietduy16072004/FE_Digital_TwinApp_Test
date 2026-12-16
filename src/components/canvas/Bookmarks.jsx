import { useState, useEffect, useRef } from 'react';
import { reorder, readViews, restore } from './bookmarks.js';

export default function Bookmarks({ storageKey, orbit }) {
  const [views, setViews] = useState(() => readViews(storageKey));
  const [name, setName] = useState('');
  const [error, setError] = useState(false);
  const start = useRef(null);
  const [slide, setSlide] = useState(null);
  useEffect(() => {
    if (slide === null) return;
    restore(orbit.current, views[slide]);
    const key = e => {
      if (!['ArrowLeft', 'ArrowRight', 'Escape'].includes(e.key) || e.target.closest?.('input, textarea, select')) return;
      e.stopPropagation();
      e.preventDefault();
      if (e.key === 'Escape') {
        restore(orbit.current, start.current);
        setSlide(null);
      } else {
        setSlide(i => (i + (e.key === 'ArrowRight' ? 1 : -1) + views.length) % views.length);
      }
    };
    window.addEventListener('keydown', key, true);
    return () => window.removeEventListener('keydown', key, true);
  }, [slide, views, orbit]);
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
  if (slide !== null) return <div style={{ background: '#172554', color: 'white', padding: 6 }}>
    {slide + 1}/{views.length} · {views[slide].name}
    <button onClick={() => setSlide((slide + views.length - 1) % views.length)}>←</button>
    <button onClick={() => setSlide((slide + 1) % views.length)}>→</button>
    <button onClick={() => { restore(orbit.current, start.current); setSlide(null); }}>Thoát (Esc)</button>
  </div>;
  return (
    <details style={{ background: '#172554', color: 'white', padding: 6, maxHeight: 190, overflow: 'auto' }}>
      <summary>Góc đã lưu</summary>
      <input aria-label="Tên góc nhìn" value={name} maxLength={50} onChange={e => setName(e.target.value)} />
      <button disabled={!name.trim()} onClick={save}>Lưu góc</button>
      {error && <p role="alert">Không lưu được trên thiết bị.</p>}
      <button disabled={!views.length} onClick={() => {
        if (!orbit.current) return;
        start.current = { eye: orbit.current.object.position.toArray(), target: orbit.current.target.toArray() };
        setSlide(0);
      }}>Trình chiếu</button>
      {views.map((view, i) => <div key={view.name}>
        <button aria-label={'Lên ' + view.name} disabled={!i} onClick={() => persist(reorder(views, i, -1))}>↑</button>
        <button aria-label={'Xuống ' + view.name} disabled={i === views.length - 1}
          onClick={() => persist(reorder(views, i, 1))}>↓</button>
        <button onClick={() => restore(orbit.current, view)}>{view.name}</button>
        <button aria-label={'Xóa ' + view.name} onClick={() => persist(views.filter(v => v !== view))}>×</button>
      </div>)}
    </details>
  );
}
