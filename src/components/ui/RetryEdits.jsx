import { useState } from 'react';
import useConstructionStore from '../../store/useConstructionStore.js';
import { unsaved, retryFailed } from '../../store/unsaved.js';

export default function RetryEdits() {
  const elements = useConstructionStore(state => state.elements);
  const pending = unsaved(elements);
  const [busy, setBusy] = useState(false);
  const [results, setResults] = useState([]);
  if (!pending.length && !results.length && !busy) return null;
  return <section aria-live="polite" style={{ maxHeight: 180, overflow: 'auto' }}>
    {pending.map(item => <div key={item.id}>{item.name} #{item.id} · {
      item.savingTransform ? 'Đang lưu' : item.locked ? 'Cần mở khóa' : 'Chưa lưu'}</div>)}
    {!!pending.length && <button disabled={busy || !pending.some(item => item.transformError && !item.locked)}
      onClick={async () => {
        setBusy(true);
        try { setResults(await retryFailed(useConstructionStore.getState)); }
        finally { setBusy(false); }
      }}>Thử lưu lại (tối đa 10)</button>}
    {!!results.length && <details open>
      <summary>Lần thử gần nhất</summary>
      {results.map(item => <div key={item.id}>#{item.id} · {item.saved ? 'Đã lưu' : 'Lỗi'}</div>)}
      <button onClick={() => setResults([])}>Đóng</button>
    </details>}
  </section>;
}
