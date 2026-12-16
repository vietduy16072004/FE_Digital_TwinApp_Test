import { useState } from 'react';
import { compare, csv, download, snapshot } from './exportData.js';

export default function Exports({ elements, projectId }) {
  const [status, setStatus] = useState('');
  const exportModel = async () => {
    setStatus('Đang xuất…');
    try {
      const { exportGlb } = await import('./exportGlb.js');
      const bytes = await exportGlb(elements);
      download('model-' + projectId + '.glb', new Blob([bytes], { type: 'model/gltf-binary' }));
      setStatus('');
    } catch { setStatus('Không thể xuất mô hình.'); }
  };
  return <details style={{ padding: 5, background: '#172554', color: 'white' }}>
    <summary>Xuất dữ liệu</summary>
    <button disabled={!elements.length} onClick={() => download('components-' + projectId + '.csv',
      new Blob([csv(elements)], { type: 'text/csv;charset=utf-8' }))}>CSV</button>
    <button disabled={!elements.length || status === 'Đang xuất…'} onClick={exportModel}>GLB</button>
    <button disabled={!projectId || !elements.length} onClick={() => download('scene-' + projectId + '.json',
      new Blob([JSON.stringify(snapshot(projectId, elements), null, 2)], { type: 'application/json' }))}>JSON</button>
    <label>So sánh JSON <input type="file" accept=".json" onChange={async e => {
      const file = e.target.files[0];
      if (!file) return;
      e.target.value = '';
      try {
        if (file.size > 10000000) throw Error();
        const diff = compare(JSON.parse(await file.text()), snapshot(projectId, elements));
        const labels = {
          added: 'Thêm', removed: 'Thiếu', moved: 'Di chuyển', rotated: 'Xoay',
          renamed: 'Đổi tên', retyped: 'Đổi loại',
        };
        setStatus(Object.entries(labels).map(([key, label]) =>
          label + ': ' + (diff[key].join(', ') || '—')).join(' · '));
      } catch { setStatus('Tệp không hợp lệ, quá 10 MB hoặc khác dự án.'); }
    }} /></label>
    <span style={{ display: 'block', maxWidth: 280, maxHeight: 130, overflow: 'auto' }} role="status">{status}</span>
  </details>;
}
