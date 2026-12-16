import { displayDate } from '../../store/projectDate.js';

const action = { background: '#1e3a5f', color: '#dbeafe', borderRadius: 6, padding: 8, border: 0 };
export default function ProjectTable({ items, pins, togglePin, open, members }) {
  return (
    <div style={{ overflowX: 'auto' }}>
      <table style={{ width: '100%', textAlign: 'left', background: '#1e293b', borderSpacing: 10 }}>
        <thead><tr><th>Ghim</th><th>Dự án</th><th>Ngày tạo</th><th>Nhóm</th></tr></thead>
        <tbody>{items.map(item => (
          <tr key={item.id}>
            <td><button style={action} aria-label={'Ghim ' + item.name} aria-pressed={pins.includes(item.id)}
              onClick={() => togglePin(item.id)}>{pins.includes(item.id) ? '★' : '☆'}</button></td>
            <th scope="row"><button style={{ ...action, overflowWrap: 'anywhere', textAlign: 'left' }}
              onClick={() => open(item)}>{item.name || item.id}</button></th>
            <td>{displayDate(item.createdAt)}</td>
            <td><button style={action} onClick={() => members(item)}>Thành viên</button></td>
          </tr>
        ))}</tbody>
      </table>
    </div>
  );
}
