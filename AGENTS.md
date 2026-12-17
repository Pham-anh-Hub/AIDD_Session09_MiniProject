# Quy ước dự án: Ứng dụng quản lý chi tiêu cá nhân

## 1. Kiến trúc và quy trình chạy dự án

- **Frontend:** React 19 + Vite (`src/`), chạy `npm run dev` (cổng `5190`, proxy `/api` -> `http://localhost:5191`).
- **Backend:** Node HTTP thuần + `node:sqlite` (`server/index.js`, `server/db.js`), chạy `npm run server` (cổng `5191`).
- **Phân tách trách nhiệm:**
  - `src/`: giao diện, trạng thái hiển thị, gọi API qua đường dẫn tương đối `/api/...` (không hardcode `http://localhost:5191` trong component).
  - `server/index.js`: định tuyến HTTP, kiểm tra đầu vào, xác thực phiên, trả JSON chuẩn hóa.
  - `server/db.js`: khởi tạo kết nối `server/data.db`, tạo bảng idempotent (`CREATE TABLE IF NOT EXISTS`), cung cấp các hàm truy vấn có tham số hóa.
- Không tự ý cài thêm thư viện ngoài (ORM, framework CSS, router nặng) khi Node HTTP, `node:sqlite`, React 19 và CSS thuần đã đáp ứng được.

## 2. Giao diện và trải nghiệm người dùng

- **Ngôn ngữ & định dạng:** Tiếng Việt (`lang="vi"`), múi giờ `Asia/Ho_Chi_Minh`. Ngày lưu chuẩn ISO (`YYYY-MM-DD` hoặc `YYYY-MM-DDTHH:mm:ss`), hiển thị dạng `DD/MM/YYYY`; tiền tệ định dạng VND (`150.000 ₫`).
- **Bảng màu & token CSS:** Khai báo tại `:root` và dùng lại biến CSS thay vì ghi mã màu rời rạc:

```css
:root {
  --deep-twilight: #03045eff;
  --french-blue: #023e8aff;
  --bright-teal-blue: #0077b6ff;
  --blue-green: #0096c7ff;
  --turquoise-surf: #00b4d8ff;
  --sky-aqua: #48cae4ff;
  --frosted-blue: #90e0efff;
  --frosted-blue-2: #ade8f4ff;
  --light-cyan: #caf0f8ff;
  --streak-amber: #f59e0b;
  --streak-orange: #f97316;
  --streak-gold: #fde047;
}
```

- **Hình khối & nút bấm:** Tất cả nút (`button`) bo góc `border-radius: 12px`, có trạng thái `hover`, `active`, `focus-visible` và `disabled` rõ ràng.
- **Bố cục chính:**
  - **Khu vực trên** (2 cột trên màn hình rộng, xếp dọc trên màn hình nhỏ):
    - Bên trái là lịch tháng: mỗi ngày có ít nhất 1 khoản chi được đánh dấu bằng 1 dấu chấm ngay dưới/trong ô ngày (ví dụ tháng 12 có chi tiêu vào các ngày 4, 5, 6, 12 thì đúng 4 ô đó hiện dấu chấm).
    - Bên cạnh là báo cáo chi tiêu chi tiết của ngày đang chọn: liệt kê từng khoản chi, tổng chi trong ngày và có icon nhỏ chỉnh sửa trên từng dòng (hoặc mục ngày) để sửa loại chi tiêu, số tiền, ghi chú (chi việc gì), phương thức thanh toán.
  - **Khu vực dưới** (trải ngang bên dưới cụm lịch + báo cáo ngày):
    - Component chuỗi tuần (weekly streak) hiển thị 7 ngày trong tuần (Thứ 2 -> Chủ nhật) kèm biểu tượng ngọn lửa. Ngày nào có phát sinh chi tiêu thì ngọn lửa sáng tông cam – vàng – ánh vàng cam (`--streak-orange`, `--streak-amber`, `--streak-gold`); ngày chưa có chi tiêu để trạng thái tắt/mờ.

## 3. Lược đồ dữ liệu (`server/db.js`, file `server/data.db`)

- Bật khóa ngoại ngay khi mở kết nối: `PRAGMA foreign_keys = ON;`.
- Mọi dữ liệu nghiệp vụ đều gắn với `user_id` để đảm bảo tách biệt theo từng người dùng.

| Bảng | Cột chính | Quy ước bắt buộc |
| --- | --- | --- |
| `users` | `user_id` (PK), `email` (`UNIQUE`, `NOT NULL`), `password` (`NOT NULL`), `created_at` | `password` luôn lưu dạng hash (dùng `node:crypto` `scryptSync` + salt ngẫu nhiên), tuyệt đối không lưu plaintext và không trả ra API. |
| `profile` | `profile_id` (PK), `user_id` (`UNIQUE`, FK -> `users.user_id`), `username`, `phone`, `default_income` | `default_income` lưu số nguyên VND (`>= 0`). Tự tạo bản ghi `profile` mặc định khi đăng ký `users`. |
| `transactions` | `transaction_id` (PK), `user_id` (FK -> `users.user_id`), `tx_datetime` (datetime/date giao dịch), `tx_date` (`YYYY-MM-DD`), `category`, `amount`, `note`, `method`, `created_at`, `updated_at` | `amount` là số nguyên dương VND (`> 0`). Lưu kèm `tx_date` theo giờ địa phương để truy vấn dấu chấm lịch và chuỗi tuần nhanh, tránh lệch ngày do UTC. |
| `histories` | `history_id` (PK), `transaction_id` (FK -> `transactions.transaction_id`), `user_id` (FK -> `users.user_id`), `target_date` (`YYYY-MM-DD`), `old_data` (JSON), `new_data` (JSON), `edited_at` | Mỗi lần chỉnh sửa chi tiêu của một ngày phải ghi bản chụp trước/sau vào `histories` trong cùng một transaction SQLite với lệnh `UPDATE`. |

## 4. Hợp đồng API (`server/index.js`)

- **Tiền tố chung:** `/api`, dữ liệu trao đổi dạng `application/json; charset=utf-8`.
- **Xác thực & hồ sơ:**
  - `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`.
  - `GET /api/profile`, `PUT /api/profile` (cập nhật `username`, `phone`, `default_income`).
- **Giao dịch, lịch & chuỗi tuần:**
  - `GET /api/transactions/calendar?month=YYYY-MM`: trả danh sách ngày có chi tiêu (để chấm trên lịch) và tổng chi theo ngày.
  - `GET /api/transactions?date=YYYY-MM-DD`: trả chi tiết các khoản chi của ngày được chọn.
  - `GET /api/streaks/weekly?date=YYYY-MM-DD`: trả trạng thái 7 ngày (Thứ 2 -> Chủ nhật) chứa `date`, gồm `date`, `hasExpense`, `totalAmount` và độ dài chuỗi hiện tại.
  - `POST /api/transactions`: thêm khoản chi mới.
  - `PATCH /api/transactions/:id`: chỉnh sửa `category`, `amount`, `note`, `method`, `tx_datetime` và tự động ghi 1 dòng vào `histories`.
  - `GET /api/histories?date=YYYY-MM-DD`: trả lịch sử chỉnh sửa chi tiêu của ngày đó theo thứ tự mới nhất trước.
- **Định dạng lỗi thống nhất:** Trả đúng mã HTTP (`400`, `401`, `403`, `404`, `409`, `500`) kèm body `{ "error": "Thông báo tiếng Việt ngắn gọn" }`.

## 5. Bảo mật và toàn vẹn dữ liệu

- **Chống SQL Injection:** Luôn dùng prepared statement (`db.prepare(...).get/all/run(...)`) với dấu `?`; cấm nối chuỗi trực tiếp từ `req.url` hoặc `req.body`.
- **Phân quyền sở hữu:** Mọi truy vấn đọc/sửa/xem lịch sử trên `profile`, `transactions`, `histories` phải lọc theo `user_id` lấy từ phiên đăng nhập phía server, không tin `user_id` client gửi lên.
- **Kiểm tra đầu vào ở backend:** Validate `amount` là số nguyên dương hữu hạn, `tx_date` đúng mẫu `YYYY-MM-DD`, `category` và `method` không rỗng, `note` được trim và giới hạn độ dài hợp lý.
- **Không commit file dữ liệu runtime:** Giữ `server/data.db`, `server/data.db-wal`, `server/data.db-shm` trong `.gitignore`.

## 6. Quy tắc làm việc cho AI Agents

- **Đọc trước khi sửa:** Kiểm tra cấu trúc thực tế của `package.json`, `vite.config.*`, `server/index.js`, `server/db.js` và `src/` trước khi thêm file hoặc đổi tên cột/endpoint.
- **Giữ thay đổi gọn và đúng phạm vi:** Không refactor phần không liên quan, không đổi tên bảng/cột đã quy ước (`users`, `profile`, `transactions`, `histories`) nếu người dùng không yêu cầu.
- **Đồng bộ cả 3 lớp khi đổi dữ liệu:** Nếu thêm hoặc sửa trường chi tiêu, cập nhật đủ schema trong `server/db.js`, validation + snapshot `histories` trong `server/index.js`, và form chỉnh sửa trong báo cáo chi tiết ngày ở `src/`.
- **Xử lý ngày giờ cục bộ nhất quán:** Không dùng `new Date().toISOString().slice(0, 10)` cho ngày hiện tại ở Việt Nam vì dễ lùi 1 ngày trong khung `00:00–06:59` (GMT+7); dùng hàm format theo local time (`getFullYear()`, `getMonth() + 1`, `getDate()` có `padStart(2, '0')`).
- **Kiểm chứng sau khi sửa:**
  - Khởi động được cả `npm run server` (cổng `5191`) và `npm run dev` (cổng `5190`), gọi thử proxy `/api`.
  - Xác nhận thêm/sửa chi tiêu cập nhật đúng dấu chấm trên lịch tháng, báo cáo chi tiết ngày, ngọn lửa chuỗi tuần và tạo bản ghi mới trong `histories`.
  - Báo rõ file đã sửa, lệnh đã chạy kiểm tra và bất kỳ giới hạn nào chưa test được.
