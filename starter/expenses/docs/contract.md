# Hợp đồng lệnh: sổ chi tiêu cá nhân

Tệp này là phần cố định của đề, giống nhau với mọi sinh viên làm đề Chi tiêu cá nhân. Bộ chấm chạy app của bạn theo đúng các lệnh, kết quả in ra, câu lỗi và mã thoát dưới đây. Phần bạn tự chốt thêm (lệnh mới, cách làm) ghi trong spec, không sửa tệp này.

## 1. Chạy app và dữ liệu

- Chạy: `node src/app.js <lệnh> [tham số]`. Node thuần, CommonJS, không cài gói npm.
- Dữ liệu ở `data/` (sổ chi thật của Minh): `categories.json`, `transactions.json`. Đọc, ghi chỉ qua `readData`, `writeData` của `src/store.js`: hai hàm này dùng thư mục trong biến môi trường `APP_DATA` nếu có, nên bộ chấm và `scripts/try.js` chạy trên bản sao.
- Hôm nay lấy bằng `today()` của `src/dates.js` (biến môi trường `TODAY` nếu có). Dữ liệu mẫu lấy hôm nay là thứ Sáu 18/12/2026; `node scripts/try.js ...` đặt sẵn ngày này và chạy trên bản sao, thử bao nhiêu lần dữ liệu thật cũng không đổi.
- Thành công: in kết quả bằng `console.log`, mã thoát 0. Lỗi do người dùng gõ: in đúng một câu bằng `console.error`, không in gì bằng `console.log`, mã thoát 1, dữ liệu không đổi.
- Không gõ lệnh, hoặc lệnh không có: in khối cách dùng (dòng đầu là `Cách dùng:`) bằng `console.error`, mã thoát 1. Thêm lệnh mới thì thêm một dòng vào khối này.
- Mã khoản chi và mã danh mục gõ vào không phân biệt hoa thường và bỏ khoảng trắng hai đầu (`gd016` như `GD016`, `AN-UONG` như `an-uong`). Câu in ra dùng mã như trong dữ liệu; câu lỗi "Không có ..." in lại đúng chữ người dùng gõ (đã bỏ khoảng trắng hai đầu).
- Ngày lưu dạng `YYYY-MM-DD`, tháng gõ dạng `YYYY-MM`. Tiền là số nguyên đồng, in có dấu chấm ngăn hàng nghìn và chữ ` đ` (`1.510.000 đ`, `0 đ`).

## 2. Dữ liệu

| Tệp | Mỗi phần tử | Ghi chú |
|---|---|---|
| `categories.json` | `code` (an-uong), `name`, `limit` | 5 danh mục, hạn mức mỗi tháng |
| `transactions.json` | `code` (GD001), `date`, `amount`, `category`, `note` | GD001–GD016; `note` có thể là chuỗi rỗng; khoản ghi muộn (GD015) nằm cuối tệp |

Quy định của sổ:

1. Không ghi khoản chi cho ngày sau hôm nay. Ngày trước hôm nay (kể cả tháng trước) vẫn ghi được.
2. Số tiền chỉ gồm chữ số, lớn hơn 0 (`35000`; không nhận `35k`, `35.000`, `0`, `-5000`).
3. Chỉ xóa được khoản chi của tháng chứa hôm nay; khoản chi tháng trước coi như đã chốt.
4. Mã khoản chi mới = số lớn nhất đang có cộng 1, viết đủ 3 chữ số (GD016 → GD017).
5. Phần trăm so với hạn mức làm tròn tới số nguyên gần nhất, 0,5 làm tròn lên (107,5% → 108%).

## 3. Các lệnh

### 3.1. `add <ngày> <số tiền> <mã danh mục> [ghi chú]`: ghi một khoản chi

Ghi chú là mọi chữ sau mã danh mục, nối bằng một dấu cách; không có thì là chuỗi rỗng. Hợp lệ: thêm vào `transactions.json`, in một dòng, mã thoát 0:

```text
$ node scripts/try.js add 2026-12-18 35000 an-uong Cơm trưa
Đã thêm GD017: 18/12/2026, Ăn uống, 35.000 đ
mã thoát 0
```

Lỗi, kiểm theo đúng thứ tự dưới đây, gặp lỗi đầu tiên thì in câu đó, mã thoát 1:

| Thứ tự | Trường hợp | Câu in ra (console.error) |
|---|---|---|
| 1 | Thiếu ngày, số tiền hoặc mã danh mục | `Cách dùng: node src/app.js add <ngày> <số tiền> <mã danh mục> [ghi chú]` |
| 2 | Ngày không đúng dạng hoặc không có thật | `Ngày không hợp lệ: 2026-02-30` |
| 3 | Ngày sau hôm nay | `Không ghi khoản chi cho ngày sau hôm nay: 19/12/2026` |
| 4 | Số tiền không hợp lệ | `Số tiền không hợp lệ: 35k` |
| 5 | Không có danh mục | `Không có danh mục an-vat` |

### 3.2. `list [YYYY-MM]`: các khoản chi của một tháng

Không ghi tháng thì lấy tháng của hôm nay. Mỗi khoản một dòng, theo ngày (cùng ngày thì theo mã): `<mã> | <dd/mm> | <tên danh mục> | <số tiền> | <ghi chú>` (ghi chú rỗng in `-`), rồi dòng `Tổng: <số tiền> (<n> khoản)`. Tháng không có khoản nào: `Tháng 01/2027 chưa có khoản chi nào`. Mã thoát 0.

```text
$ node scripts/try.js list 2026-11
GD001 | 25/11 | Ăn uống | 45.000 đ | Cơm trưa
GD002 | 28/11 | Học tập | 120.000 đ | Sách tiếng Anh
GD003 | 30/11 | Đi lại | 30.000 đ | Xe buýt
Tổng: 195.000 đ (3 khoản)
mã thoát 0
```

Tháng sai dạng hoặc tháng không có (`2026-13`, `12-2026`): `Tháng không hợp lệ: 2026-13`, mã thoát 1.

### 3.3. `total [YYYY-MM]`: tổng theo danh mục so với hạn mức

Không ghi tháng thì lấy tháng của hôm nay. Mỗi danh mục một dòng theo thứ tự trong `categories.json`, kể cả danh mục chưa chi: `<tên>: <đã chi, không có chữ đ> / <hạn mức> (<phần trăm>%)`, thêm ` vượt hạn mức` khi đã chi lớn hơn hạn mức; dòng cuối `Tổng: <số tiền>`. Mã thoát 0. Tháng không hợp lệ: như lệnh `list`.

```text
$ node scripts/try.js total 2026-12
Ăn uống: 330.000 / 1.500.000 đ (22%)
Đi lại: 310.000 / 300.000 đ (103%) vượt hạn mức
Học tập: 350.000 / 500.000 đ (70%)
Giải trí: 430.000 / 400.000 đ (108%) vượt hạn mức
Khác: 90.000 / 200.000 đ (45%)
Tổng: 1.510.000 đ
mã thoát 0
```

### 3.4. `delete <mã khoản chi>`: xóa một khoản chi

Hợp lệ: bỏ khoản đó khỏi `transactions.json`, in `Đã xóa GD016`, mã thoát 0.

| Thứ tự | Trường hợp | Câu in ra (console.error) |
|---|---|---|
| 1 | Thiếu mã | `Cách dùng: node src/app.js delete <mã khoản chi>` |
| 2 | Không có khoản chi | `Không có khoản chi GD999` |
| 3 | Khoản chi không thuộc tháng của hôm nay | `Không xóa được GD002: khoản chi tháng 11/2026 đã chốt` |

## 4. Phần mở (bạn tự chốt trong spec)

Minh còn một mong muốn chưa rõ (xem `starter/requirements/expenses.md`). Bạn brainstorm với agent để chốt thành **ít nhất một lệnh mới** ngoài bốn lệnh trên, ghi đủ tiêu chí chấp nhận trong spec. Bộ chấm không chấm lệnh mới theo một khuôn cố định: nó chạy các tiêu chí trong spec của chính bạn trên app của bạn.

## 5. Tự kiểm

- `npm test`: chạy `test/contract.test.js`, bộ test hợp đồng người soạn viết (18 ca). Lúc nhận repo: 2 ca qua (hai ca "in cách dùng"), 16 ca trượt vì chưa có lệnh nào. Không sửa tệp test này: bộ chấm dùng bản gốc.
- Bộ chấm còn một bộ test hợp đồng khác không công bố, chỉ dùng đúng các quy định trong tệp này (mã viết hoa, không ghi tháng, số tiền sai dạng, hôm nay khác 18/12, nhiều lệnh nối nhau).
