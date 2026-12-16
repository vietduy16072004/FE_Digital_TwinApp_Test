# Digital Twin · Trình biên tập 3D

[![Frontend checks](https://github.com/vietduy16072004/FE_Digital_TwinApp_Test/actions/workflows/frontend.yml/badge.svg)](https://github.com/vietduy16072004/FE_Digital_TwinApp_Test/actions/workflows/frontend.yml)

Ứng dụng React cho phép quản lý dự án, phân quyền thành viên và bố trí các cấu kiện trong không gian 3D. Người dùng có thể kéo vật thể trực tiếp hoặc nhập vị trí và góc xoay theo từng trục.

![Giao diện Digital Twin](Images/demo1.png)

## Chạy frontend

Dùng Node.js 24, npm và trình duyệt hỗ trợ WebGL. Repo này chỉ chứa frontend. Đăng nhập, tải dự án và lưu vật thể cần API Gateway chạy riêng.

```sh
npm ci
npm run dev
```

Mở địa chỉ Vite in ra trong terminal, thường là [localhost:5173](http://localhost:5173). Phần đồ họa 3D chỉ được tải khi vào trình biên tập.

### Kết nối API Gateway

Mặc định ứng dụng gọi `http://localhost:3000/api`. Để thay đổi, sao chép [.env.example](.env.example) thành `.env.local` và đặt địa chỉ bao gồm tiền tố API.

```dotenv
VITE_API_BASE_URL=http://localhost:3000/api
```

Có thể dùng `/api` khi máy chủ web đã chuyển tiếp đường dẫn này tới gateway. Khởi động lại Vite sau khi thay đổi. Với bản phát hành, đặt biến trước khi chạy `npm run build`. Giá trị `VITE_*` xuất hiện trong mã trình duyệt nên không đặt khóa bí mật vào đây.

| Chức năng | Đường dẫn tương đối với API Gateway |
| --- | --- |
| Đăng ký và đăng nhập | `POST /auth/register`, `POST /auth/login` |
| Danh sách và tạo dự án | `GET /projects`, `POST /projects` |
| Thành viên | `/projects/{projectId}/members` |
| Tải và thêm vật thể | `GET /projects/{projectId}/elements`, `POST /projects/{projectId}/elements` |
| Lưu vị trí và góc xoay | `PUT /elements/{elementId}` |
| Chi tiết từng mặt | `/elements/{elementId}/details` |

Nếu trang mở được nhưng danh sách dự án không tải, kiểm tra địa chỉ gateway, trạng thái backend và cấu hình CORS cho địa chỉ Vite. [Axios client](src/api/clients.js) đọc phiên đăng nhập từ trình duyệt.

## Thử chỉnh sửa một vật thể

1. Đăng nhập, tạo hoặc mở dự án và chọn `BOX`, `CYLINDER` hoặc `CONE`.
2. Chọn vật thể trên khung 3D. Dùng nút di chuyển hoặc xoay để thao tác trực tiếp.
3. Để nhập chính xác, đặt vị trí X, Y, Z và góc xoay theo độ. Ví dụ, nhập `90` cho góc Y để xoay một phần tư vòng quanh trục Y. Frontend chuyển góc sang radian khi lưu.
4. Chọn **Áp dụng và lưu**. **Đặt lại** bỏ phần đang nhập và trở về giá trị đang hiển thị trên vật thể.
5. Nếu lưu thất bại, chọn **Lưu lại** trước khi tải lại trang hoặc rời dự án. Thay đổi chưa lưu có thể mất khi đóng trình biên tập.

## Kiểm thử và đóng gói

| Lệnh | Kết quả |
| --- | --- |
| `npm run lint` | Kiểm tra mã bằng ESLint. |
| `npm test` | Chạy kiểm thử Node.js với phản hồi API mô phỏng. |
| `npm run build` | Tạo bản phát hành trong `dist/`. |
| `npm run preview` | Phục vụ bản build để kiểm tra cục bộ. |

Giao diện dùng React 19 và Vite. [Các store Zustand](src/store) quản lý phiên làm việc và dữ liệu dự án. [MainCanvas](src/components/canvas/MainCanvas.jsx) hiển thị cảnh với Three.js, React Three Fiber và Drei.

<details>
<summary>Ảnh minh họa khác</summary>

![Digital Twin 2](Images/demo2.png)
![Digital Twin 3](Images/demo3.png)
![Digital Twin 4](Images/demo4.png)
![Digital Twin 5](Images/demo5.png)

</details>
