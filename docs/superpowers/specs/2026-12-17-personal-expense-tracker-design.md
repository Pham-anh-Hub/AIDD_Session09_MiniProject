# Đặc tả thiết kế: Ứng dụng Web Quản lý Chi tiêu Cá nhân

**Ngày tạo:** 2026-12-17  
**Trạng thái:** Đã duyệt  
**Tham chiếu quy ước:** [AGENTS.md](../../AGENTS.md)

---

## 1. Mục tiêu & Động lực (Intent & Why)

Ứng dụng web giúp người dùng cá nhân hình thành thói quen theo dõi tài chính hằng ngày bằng cách giải quyết trực tiếp 3 vấn đề thực tế:

1. **Hay quên ghi chép:** Chi tiêu hằng ngày bằng tiền mặt và chuyển khoản diễn ra liên tục nhưng dễ bị bỏ sót nếu thao tác ghi lại rườm rà.
2. **Chi tiêu vượt mức (Over) ngoài kiểm soát:** Không nhìn thấy kịp thời mức độ tiêu dùng so với thu nhập/hạn mức tháng nên dễ tiêu quá tay.
3. **Khó theo dõi tiền tiết kiệm:** Có những lúc chủ động thắt chặt chi tiêu để để dành một khoản (lớn hoặc nhỏ), nhưng không nhớ mình đã tích lũy được bao nhiêu qua từng ngày.

---

## 2. Phạm vi: Goals, Non-goals & Anti-goals

### Goals (Mục tiêu đạt được)
- Ghi chép khoản chi tiền mặt / chuyển khoản nhanh chóng, dễ truy cập ngay từ màn hình chính.
- Theo dõi lịch sử chi tiêu theo tháng (dấu chấm trên lịch) và chi tiết theo từng ngày, cho phép chỉnh sửa kèm lưu vết thay đổi (`histories`).
- Duy trì thói quen ghi chép hằng ngày qua chuỗi tuần (Weekly Streak 7 ngày T2–CN với biểu tượng ngọn lửa).
- Cảnh báo trực quan mức độ chi tiêu trong tháng so với `default_income` (An toàn / Sắp chạm ngưỡng ≥ 80% / Over ≥ 100%).
- Tạo hứng thú tiết kiệm qua **Ống heo (Heo đất)** với hiệu ứng đút tiền và theo dõi tổng số tiền đã tích lũy.

### Non-goals (Chưa làm ở phiên bản này)
- Tự động đồng bộ giao dịch từ ngân hàng, ví điện tử hay quét hóa đơn OCR.
- Chia sẻ sổ chi tiêu nhiều người, chia tiền nhóm, hoặc quản lý nhiều tài khoản/ví phức tạp.
- Trích tự động phần dư cuối ngày vào ống heo (người dùng chủ động đút heo theo Cách A).
- Xuất báo cáo Excel/PDF nâng cao.

### Anti-goals (Tránh tuyệt đối)
- Giao diện nhồi nhét quá nhiều biểu mẫu trên cùng một màn hình khiến người dùng ngại mở app hằng ngày.
- Tính nhầm tiền đút ống heo vào tổng chi tiêu tháng (làm sai lệch cảnh báo Over và chuỗi chi tiêu).
- Lệch ngày do múi giờ UTC (đặc biệt trong khung `00:00–06:59` giờ Việt Nam).

---

## 3. Ràng buộc kỹ thuật (Từ `AGENTS.md`)

- **Frontend:** React 19 + Vite (`src/`), chạy `npm run dev` trên cổng `5190`, proxy `/api` -> `http://localhost:5191`. Dùng CSS thuần, biến màu tại `:root`, tất cả nút bấm `border-radius: 12px` có đủ trạng thái `hover`, `active`, `focus-visible`, `disabled`.
- **Backend:** Node HTTP thuần + `node:sqlite` (`server/index.js`, `server/db.js`), chạy `npm run server` trên cổng `5191`. Không cài thêm thư viện ngoài (ORM, router nặng, framework CSS).
- **Ngôn ngữ & Định dạng:** Tiếng Việt (`lang="vi"`), múi giờ `Asia/Ho_Chi_Minh`. Lưu ngày chuẩn ISO (`YYYY-MM-DD` / `YYYY-MM-DDTHH:mm:ss`), hiển thị `DD/MM/YYYY`. Tiền tệ số nguyên VND, hiển thị dạng `150.000 ₫`.
- **Bảo mật & Toàn vẹn:**
  - Mật khẩu hash bằng `node:crypto` `scryptSync` + salt ngẫu nhiên.
  - Phiên đăng nhập xác thực phía server; mọi truy vấn đều lọc theo `user_id` của phiên và dùng prepared statement (`?`).
  - Mỗi lần sửa giao dịch phải ghi snapshot `old_data` / `new_data` vào `histories` trong cùng một SQLite transaction với lệnh `UPDATE`.
  - File runtime `server/data.db*` nằm trong `.gitignore`.

---

## 4. Các phương án đã cân nhắc & Phương án được chọn

1. **Phương án 1 — Một màn hình chính tích hợp (Single-Dashboard):** Mọi khối (ngân sách tháng, thêm chi tiêu, lịch, chi tiết ngày, streak, ống heo) đều hiển thị và thao tác trực tiếp trên 1 trang. *Đánh đổi:* Dễ bị chật và rối mắt khi nhiều form mở cùng lúc.
2. **Phương án 2 — Tách 2 tab riêng biệt ("Chi tiêu" & "Ống heo"):** Mỗi màn hình thoáng hơn. *Đánh đổi:* Phải chuyển tab mới đút heo được, giảm sự liền mạch khi đang xem chi tiêu.
3. **Phương án được chọn — Kết hợp (Hybrid Dashboard + Không gian thao tác riêng):**
   - **Trang chính (Dashboard)** giữ bố cục gọn gàng đúng chuẩn `AGENTS.md`: thanh tổng quan ngân sách tháng + nút hành động nhanh ở trên, cụm 2 cột (Lịch tháng + Chi tiết ngày) ở khu vực trên, Chuỗi tuần + thẻ tóm tắt Ống heo ở khu vực dưới.
   - **Không gian thao tác riêng** (dạng modal/drawer hoặc chế độ tập trung mở ra từ trang chính) cho từng tác vụ chuyên biệt:
     - Thêm / Sửa khoản chi tiêu.
     - Xem lịch sử chỉnh sửa (`histories`) của ngày đang chọn.
     - Không gian **Ống heo tiết kiệm** (hiển thị hình heo đất lớn, hiệu ứng đồng xu rơi khi đút, nút đút nhanh `10k / 20k / 50k / 100k`, nhập số tùy chọn, xem lịch sử đút heo và rút/đập heo).
     - Cài đặt hồ sơ (`username`, `phone`, `default_income`).

---

## 5. Thiết kế chức năng & Luồng người dùng

### 5.1. Xác thực & Hồ sơ
- Người dùng chưa đăng nhập sẽ thấy màn hình **Đăng nhập / Đăng ký** (email + mật khẩu).
- Khi đăng ký thành công, hệ thống tự tạo bản ghi `profile` mặc định (`default_income = 0`).
- Người dùng mở **Không gian Hồ sơ** để cập nhật `username`, `phone`, và `default_income` (thu nhập/hạn mức tháng dùng tính cảnh báo Over).

### 5.2. Thanh tổng quan tháng & Cảnh báo Over (Trang chính)
- Hiển thị tổng chi trong tháng đang xem trên lịch so với `default_income`:
  - Nếu `default_income > 0`: hiển thị `Đã chi / Hạn mức`, phần trăm đã dùng và số tiền còn lại.
    - `< 80%`: trạng thái bình thường (xanh).
    - `80% – < 100%`: cảnh báo sắp chạm ngưỡng (vàng/cam `--streak-amber`).
    - `>= 100%`: cảnh báo **Over** (đỏ/cam đậm, hiển thị số tiền đã vượt).
  - Nếu `default_income = 0`: hiển thị tổng chi tháng và gợi ý nhẹ vào Hồ sơ để thiết lập thu nhập/hạn mức tháng.
- Kèm 2 nút thao tác nhanh nổi bật: **+ Ghi chi tiêu** và **Đút ống heo**.

### 5.3. Lịch tháng & Báo cáo chi tiết ngày (Khu vực trên — 2 cột)
- **Cột trái (Lịch tháng):** Cho phép chuyển tháng trước/sau; mặc định chọn ngày hôm nay (theo local time Việt Nam). Ngày nào có ít nhất 1 khoản chi hiển thị đúng 1 dấu chấm trên ô ngày đó.
- **Cột phải (Chi tiết ngày đang chọn):**
  - Hiển thị ngày dạng `DD/MM/YYYY`, tổng chi trong ngày, và danh sách từng khoản chi (`category`, `amount`, `method`, `note`, giờ).
  - Mỗi dòng có icon **Sửa** nhỏ: bấm vào mở không gian sửa khoản chi đó (cho phép sửa `category`, `amount`, `note`, `method`, `tx_datetime`).
  - Có nút **Lịch sử sửa** của ngày đang chọn: bấm vào mở không gian xem các bản chụp trước/sau từ `histories` theo thứ tự mới nhất trước.

### 5.4. Chuỗi tuần (Weekly Streak) & Thẻ Ống heo (Khu vực dưới)
- **Chuỗi tuần:** Hiển thị 7 ngày từ Thứ 2 đến Chủ nhật của tuần chứa ngày đang chọn, kèm biểu tượng ngọn lửa và độ dài chuỗi hiện tại. Ngày có phát sinh chi tiêu thì ngọn lửa sáng tông `--streak-orange` / `--streak-amber` / `--streak-gold`; ngày chưa có chi tiêu để trạng thái tắt/mờ.
- **Thẻ Ống heo trên trang chính:** Hiển thị biểu tượng heo đất, **Tổng tiền đã tích lũy**, và nút mở **Không gian Ống heo** (hoặc bấm đút nhanh).
- **Không gian Ống heo (khi mở ra):**
  - Hình ảnh/SVG **chú lợn con (lợn đất)** trực quan kèm **hiệu ứng đồng xu rơi vào khe heo** mỗi khi đút tiền thành công.
  - **Quy tắc nuôi heo & nút Đập heo hình chiếc búa:**
    - Mức đút tối thiểu: **10.000 ₫** mỗi lần đút (và mỗi ngày cần đút **>= 10.000 ₫**).
    - Các nút chọn nhanh mệnh giá (`10.000 ₫`, `20.000 ₫`, `50.000 ₫`, `100.000 ₫`) và ô nhập số tiền tùy ý (`>= 10.000 ₫`) + ghi chú ngắn động viên (ví dụ: *"Nhịn trà sữa"*, *"Tiền lẻ còn dư"*).
    - **Điều kiện Đập heo:** Hiển thị thanh tiến độ **>= 2/3 tháng (tối thiểu 20 ngày liên tục, ngày nào cũng đút >= 10.000 ₫)**. Nút **Đập heo** là **biểu tượng chiếc búa đặt phía trên chú lợn đất**; khi chưa đủ 20 ngày liên tục, nút chiếc búa ở trạng thái `disabled` (khóa/mờ) kèm lời nhắc số ngày còn lại; khi đạt đủ điều kiện mới mở khóa để đập heo nhận thành quả.
  - Danh sách lịch sử các lần đút/đập heo gần nhất.

---

## 6. Lược đồ dữ liệu (`server/db.js`)

Bật `PRAGMA foreign_keys = ON;`. Giữ nguyên 4 bảng quy ước trong `AGENTS.md` và bổ sung 1 bảng cho ống heo:

1. `users`: `user_id` (PK), `email` (UNIQUE, NOT NULL), `password` (NOT NULL, scrypt hash), `created_at`.
2. `profile`: `profile_id` (PK), `user_id` (UNIQUE, FK -> `users.user_id`), `username`, `phone`, `default_income` (INTEGER >= 0).
3. `transactions`: `transaction_id` (PK), `user_id` (FK -> `users.user_id`), `tx_datetime`, `tx_date` (`YYYY-MM-DD` local), `category`, `amount` (INTEGER > 0), `note`, `method`, `created_at`, `updated_at`.
4. `histories`: `history_id` (PK), `transaction_id` (FK -> `transactions.transaction_id`), `user_id` (FK -> `users.user_id`), `target_date` (`YYYY-MM-DD`), `old_data` (JSON), `new_data` (JSON), `edited_at`.
5. `piggy_entries` *(bổ sung)*:
   - `entry_id` (PK)
   - `user_id` (FK -> `users.user_id`, NOT NULL)
   - `entry_type` (`'deposit'` | `'withdraw'`, NOT NULL)
   - `amount` (INTEGER > 0, NOT NULL)
   - `note` (TEXT, mặc định `''`)
   - `entry_date` (`YYYY-MM-DD` local, NOT NULL)
   - `created_at` (TEXT, NOT NULL)

---

## 7. Hợp đồng API (`server/index.js`)

Tất cả endpoint dùng tiền tố `/api`, `application/json; charset=utf-8`, lỗi trả về `{ "error": "..." }` với mã HTTP `400`, `401`, `403`, `404`, `409`, `500`.

### Endpoint theo `AGENTS.md`
- `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`
- `GET /api/profile`, `PUT /api/profile`
- `GET /api/transactions/calendar?month=YYYY-MM` *(trả danh sách ngày có chi tiêu + tổng chi từng ngày + tổng chi cả tháng)*
- `GET /api/transactions?date=YYYY-MM-DD`
- `GET /api/streaks/weekly?date=YYYY-MM-DD`
- `POST /api/transactions`
- `PATCH /api/transactions/:id` *(tự động ghi 1 bản ghi vào `histories` trong cùng transaction)*
- `GET /api/histories?date=YYYY-MM-DD`

### Endpoint bổ sung cho Ống heo
- `GET /api/piggy`: trả `{ balance, streakDays, requiredDays, canBreak, depositedToday, entries }` (số dư hiện có, số ngày liên tục đã đút `>= 10.000 ₫`, mốc yêu cầu `20` ngày, cờ `canBreak` mở khóa đập heo, đã đút hôm nay chưa, và lịch sử đút/đập heo mới nhất trước).
- `POST /api/piggy/deposit`: nhận `{ amount, note? }`, validate `amount` là số nguyên `>= 10000` (trả `400` nếu nhỏ hơn `10.000 ₫`), ghi 1 dòng `entry_type = 'deposit'` và trả về trạng thái ống heo mới.
- `POST /api/piggy/withdraw`: đập heo — chỉ cho phép khi `canBreak === true` (đạt chuỗi `>= 20` ngày liên tục đút `>= 10.000 ₫`/ngày) và `amount` nguyên dương `<= balance` (nếu chưa đủ ngày hoặc vượt số dư thì trả `400` kèm thông báo tiếng Việt), ghi 1 dòng `entry_type = 'withdraw'`.

---

## 8. Phần để lại cho người triển khai (Left to the builder)

- **Phiên đăng nhập:** Lưu `session_id` trong `HttpOnly` cookie phía trình duyệt (kết hợp bảng `sessions` trong SQLite phía server) để giữ trạng thái đăng nhập liên tục, không bắt người dùng phải sign in lại khi tải lại trang hoặc restart server.
- Danh sách các `category` gợi ý mặc định (ví dụ: *Ăn uống, Di chuyển, Mua sắm, Hóa đơn, Giải trí, Khác*) và 2 `method` chuẩn (*Tiền mặt, Chuyển khoản*).
- Chi tiết hoạt ảnh CSS/SVG đồng xu rơi vào chú lợn đất, biểu tượng chiếc búa phía trên chú lợn, và giao diện responsive cụ thể cho mobile/desktop.
