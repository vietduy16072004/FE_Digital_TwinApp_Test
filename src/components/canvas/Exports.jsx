import { csv, download } from './exportData.js';

export default function Exports({ elements, projectId }) {
  return <details style={{ padding: 5, background: '#172554', color: 'white' }}>
    <summary>Xuất dữ liệu</summary>
    <button disabled={!elements.length} onClick={() => download('components-' + projectId + '.csv',
      new Blob([csv(elements)], { type: 'text/csv;charset=utf-8' }))}>CSV</button>
  </details>;
}
