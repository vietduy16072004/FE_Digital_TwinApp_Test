import { useState } from 'react';
import useConstructionStore from '../../store/useConstructionStore.js';
import { visibleElements } from '../../store/elementSearch.js';

export default function SceneBrowser() {
  const { elements, sceneId, selectedElementId, selectElement } = useConstructionStore();
  return <BrowserList key={sceneId} items={elements} selected={selectedElementId} select={selectElement} />;
}

function BrowserList({ items, selected, select }) {
  const { hidden, showAll, hideSelected, isolateSelected } = useConstructionStore();
  const { selection, toggleSelection } = useConstructionStore();
  const [query, setQuery] = useState('');
  const matches = visibleElements(items, query);
  return (
    <details open style={{ padding: '12px 20px', color: '#cbd5e1', fontSize: 13 }}>
      <summary style={{ cursor: 'pointer' }}>Vật thể ({matches.length}/{items.length})</summary>
      <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', marginTop: 6 }}>
        <button disabled={selected == null} onClick={hideSelected}>Ẩn</button>
        <button disabled={selected == null} onClick={isolateSelected}>Cô lập</button>
        <button disabled={!hidden.length} onClick={showAll}>Hiện tất cả</button>
      </div>
      <div role="status">Đã chọn {selection.length} · Ctrl / ⌘</div>
      <input type="search" aria-label="Tìm vật thể" placeholder="Tên, mã hoặc loại" value={query}
        style={{ margin: '8px 0', padding: 8, boxSizing: 'border-box', width: '100%', borderRadius: 6 }}
        onChange={event => setQuery(event.target.value)} />
      <div style={{ maxHeight: 135, overflowY: 'auto' }}>
        {matches.map(item => <button key={item.id} type="button" aria-pressed={selection.includes(item.id)}
          onClick={e => e.ctrlKey || e.metaKey ? toggleSelection(item.id) : select(item.id)}
          style={{ width: '100%', textAlign: 'left', border: 0, padding: 8, marginBottom: 3,
            background: selection.includes(item.id) ? '#1d4ed8' : '#1e293b', color: 'white', overflowWrap: 'anywhere' }}>
          {hidden.includes(item.id) && '(Ẩn) '}{item.name || item.type} · {item.id}
        </button>)}
        {!matches.length && <span role="status">{items.length ? 'Không tìm thấy vật thể.' : 'Chưa có vật thể.'}</span>}
      </div>
    </details>
  );
}
