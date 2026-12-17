# Hợp đồng lệnh: đặt lịch phòng họp tầng 3

Tệp này là phần cố định của đề, giống nhau với mọi sinh viên làm đề Đặt lịch phòng họp. Bộ chấm chạy app của bạn theo đúng các lệnh, kết quả in ra, câu lỗi và mã thoát dưới đây. Phần bạn tự chốt thêm (lệnh mới, cách làm) ghi trong spec, không sửa tệp này.

## 1. Chạy app và dữ liệu

- Chạy: `node src/app.js <lệnh> [tham số]`. Node thuần, CommonJS, không cài gói npm.
- Dữ liệu ở `data/` (lịch thật của tầng 3): `rooms.json`, `bookings.json`. Đọc, ghi chỉ qua `readData`, `writeData` của `src/store.js`: hai hàm này dùng thư mục trong biến môi trường `APP_DATA` nếu có, nên bộ chấm và `scripts/try.js` chạy trên bản sao.
- Hôm nay lấy bằng `today()` của `src/dates.js` (biến môi trường `TODAY` nếu có). Dữ liệu mẫu lấy hôm nay là thứ Sáu 18/12/2026; `node scripts/try.js ...` đặt sẵn ngày này và chạy trên bản sao, thử bao nhiêu lần dữ liệu thật cũng không đổi.
- Thành công: in kết quả bằng `console.log`, mã thoát 0. Lỗi do người dùng gõ: in đúng một câu bằng `console.error`, không in gì bằng `console.log`, mã thoát 1, dữ liệu không đổi.
- Không gõ lệnh, hoặc lệnh không có: in khối cách dùng (dòng đầu là `Cách dùng:`) bằng `console.error`, mã thoát 1. Thêm lệnh mới thì thêm một dòng vào khối này.
- Mã phòng, mã đặt gõ vào không phân biệt hoa thường và bỏ khoảng trắng hai đầu (`r302` như `R302`). Câu in ra dùng mã viết hoa như trong dữ liệu; câu lỗi "Không có ..." in lại đúng chữ người dùng gõ (đã bỏ khoảng trắng hai đầu).
- Ngày lưu dạng `YYYY-MM-DD`, in `dd/mm/yyyy`. Giờ dạng `HH:MM`.

## 2. Dữ liệu

| Tệp | Mỗi phần tử | Ghi chú |
|---|---|---|
| `rooms.json` | `code` (R301), `name`, `seats` | 3 phòng: Sen 4 chỗ, Mai 8 chỗ, Đào 12 chỗ |
| `bookings.json` | `code` (D001), `room`, `date`, `start`, `minutes`, `people`, `booked_by` | D001–D009; thứ tự trong tệp là thứ tự đặt, không theo giờ |

Quy định của tầng 3:

1. Phòng mở thứ Hai đến thứ Sáu, từ 08:00 đến 18:00; cuộc họp phải bắt đầu và kết thúc trong khung đó (kết thúc đúng 18:00 được).
2. Giờ bắt đầu có phút là 00 hoặc 30. Số phút là bội của 30, từ 30 đến 240.
3. Số người từ 1 trở lên và không quá số chỗ của phòng.
4. Không đặt, không hủy lịch của ngày trước hôm nay. Ngày hôm nay vẫn đặt, hủy được.
5. Hai lịch cùng phòng, cùng ngày không được chồng giờ; kết thúc lúc 10:30 và bắt đầu lúc 10:30 là sát nhau, không tính trùng.
6. Mã đặt mới = số lớn nhất đang có cộng 1, viết đủ 3 chữ số (D009 → D010). Hủy là bỏ lịch đó khỏi `bookings.json`.

## 3. Các lệnh

### 3.1. `rooms`: danh sách phòng

Mỗi phòng một dòng theo thứ tự trong `rooms.json`: `<mã> | <tên> | <số chỗ> chỗ`. Mã thoát 0.

```text
$ node scripts/try.js rooms
R301 | Sen | 4 chỗ
R302 | Mai | 8 chỗ
R303 | Đào | 12 chỗ
mã thoát 0
```

### 3.2. `schedule [YYYY-MM-DD]`: lịch đặt của một ngày

Không ghi ngày thì lấy hôm nay. Mỗi lịch một dòng, giờ bắt đầu sớm trước (cùng giờ thì theo mã phòng): `<mã đặt> | <mã phòng> <tên phòng> | <bắt đầu>-<kết thúc> | <người đặt> | <số người> người`. Ngày không có lịch: `Ngày 19/12/2026 không có lịch đặt`. Mã thoát 0. Ngày sai: `Ngày không hợp lệ: 2026-02-30`, mã thoát 1.

```text
$ node scripts/try.js schedule 2026-12-21
D004 | R301 Sen | 09:00-10:00 | Khánh | 4 người
D005 | R302 Mai | 09:30-10:30 | Vy | 5 người
D008 | R301 Sen | 10:00-10:30 | Long | 2 người
D006 | R302 Mai | 13:00-13:30 | Thảo | 2 người
mã thoát 0
```

### 3.3. `book <mã phòng> <ngày> <giờ> <số phút> <số người> <người đặt>`: đặt phòng

Người đặt là mọi chữ sau số người, nối bằng một dấu cách (`Nguyễn Văn An`). Hợp lệ: thêm vào `bookings.json`, in một dòng, mã thoát 0:

```text
$ node scripts/try.js book R302 2026-12-21 10:30 60 5 Hà
Đã đặt D010: R302 Mai, 21/12/2026 10:30-11:30, 5 người
mã thoát 0
```

Lỗi, kiểm theo đúng thứ tự dưới đây, gặp lỗi đầu tiên thì in câu đó, mã thoát 1:

| Thứ tự | Trường hợp | Câu in ra (console.error) |
|---|---|---|
| 1 | Thiếu tham số (dưới 6) | `Cách dùng: node src/app.js book <mã phòng> <ngày> <giờ> <số phút> <số người> <người đặt>` |
| 2 | Không có phòng | `Không có phòng R399` |
| 3 | Ngày không đúng dạng hoặc không có thật | `Ngày không hợp lệ: 2026-02-30` |
| 4 | Giờ sai dạng hoặc phút khác 00, 30 | `Giờ không hợp lệ: 09:15 (cần HH:MM, phút 00 hoặc 30)` |
| 5 | Số phút sai | `Số phút không hợp lệ: 45 (bội của 30, từ 30 đến 240)` |
| 6 | Số người không phải số nguyên từ 1 | `Số người không hợp lệ: 0` |
| 7 | Ngày trước hôm nay | `Không đặt được ngày đã qua: 17/12/2026` |
| 8 | Thứ Bảy, Chủ nhật | `Phòng chỉ mở thứ Hai đến thứ Sáu` |
| 9 | Bắt đầu trước 08:00 hoặc kết thúc sau 18:00 | `Ngoài giờ mở cửa 08:00-18:00` |
| 10 | Quá số chỗ | `Phòng R301 Sen chỉ có 4 chỗ` |
| 11 | Chồng giờ với lịch khác của phòng (báo lịch bắt đầu sớm nhất) | `Trùng lịch D004 (09:00-10:00) của Khánh` |

### 3.4. `cancel <mã đặt>`: hủy một lịch đặt

Hợp lệ: bỏ lịch khỏi `bookings.json`, in `Đã hủy D005`, mã thoát 0.

| Thứ tự | Trường hợp | Câu in ra (console.error) |
|---|---|---|
| 1 | Thiếu mã | `Cách dùng: node src/app.js cancel <mã đặt>` |
| 2 | Không có lịch đặt | `Không có lịch đặt D099` |
| 3 | Lịch của ngày trước hôm nay | `Không hủy được lịch đã qua: D001` |

## 4. Phần mở (bạn tự chốt trong spec)

Chị Thảo còn một mong muốn chưa rõ (xem `starter/requirements/room-booking.md`). Bạn brainstorm với agent để chốt thành **ít nhất một lệnh mới** ngoài bốn lệnh trên, ghi đủ tiêu chí chấp nhận trong spec. Bộ chấm không chấm lệnh mới theo một khuôn cố định: nó chạy các tiêu chí trong spec của chính bạn trên app của bạn.

## 5. Tự kiểm

- `npm test`: chạy `test/contract.test.js`, bộ test hợp đồng người soạn viết (20 ca). Lúc nhận repo: 2 ca qua (hai ca "in cách dùng"), 18 ca trượt vì chưa có lệnh nào. Không sửa tệp test này: bộ chấm dùng bản gốc.
- Bộ chấm còn một bộ test hợp đồng khác không công bố, chỉ dùng đúng các quy định trong tệp này (mã viết thường, giờ sát biên, thứ tự kiểm, người đặt nhiều chữ, nhiều lệnh nối nhau).
