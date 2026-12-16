import React from 'react';
import { parseTransform, transformInputs } from '../elements/meshTransform.js';
import useConstructionStore from '../../store/useConstructionStore.js';

export default function TransformForm({ element }) {
  const updateTransform = useConstructionStore(state => state.updateTransform);
  const values = transformInputs(element);
  const submit = event => {
    event.preventDefault();
    const fields = new FormData(event.currentTarget).getAll('coordinate');
    const next = parseTransform(fields, element);
    if (next) updateTransform(element.id, next.position, next.rotation);
  };

  return (
    <form key={JSON.stringify([element.id, ...values])} onSubmit={submit}
      style={{ color: '#cbd5e1', fontSize: 13, marginBottom: 22 }}>
      {['Vị trí', 'Góc xoay (°)'].map((label, group) => (
        <fieldset key={label} disabled={element.savingTransform || element.locked}
          style={{ border: 0, padding: 0, margin: '0 0 12px', minWidth: 0 }}>
          <legend style={{ marginBottom: 6 }}>{label}</legend>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 6 }}>
            {['X', 'Y', 'Z'].map((axis, index) => (
              <label key={axis}>{axis}
                <input type="number" name="coordinate" step="any" required
                  defaultValue={values[group * 3 + index]}
                  style={{ display: 'block', width: '100%', boxSizing: 'border-box', padding: '8px 4px',
                    background: '#1e293b', color: 'white', border: '1px solid #475569', borderRadius: 6 }} />
              </label>
            ))}
          </div>
        </fieldset>
      ))}
      {element.transformError && <p role="alert" style={{ color: '#fda4af' }}>
        Thay đổi chỉ hiển thị trên máy này. Hãy lưu lại trước khi rời dự án.
      </p>}
      <div style={{ display: 'flex', gap: 8 }}>
        <button type="submit" disabled={element.savingTransform || element.locked}
          style={{ background: '#2563eb', border: 0, color: 'white', borderRadius: 8, padding: 10, flex: 1 }}>
          {element.savingTransform ? 'Đang lưu…' : element.transformError ? 'Lưu lại' : 'Áp dụng và lưu'}
        </button>
        <button type="reset" disabled={element.savingTransform || element.locked}
          style={{ background: '#334155', border: 0, color: 'white', borderRadius: 8, padding: 10 }}>
          Đặt lại
        </button>
      </div>
    </form>
  );
}
