import { useState } from 'react';
import { csv, download, snapshot } from './exportData.js';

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
    <span role="status">{status}</span>
  </details>;
}
