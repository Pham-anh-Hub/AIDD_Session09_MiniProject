# Hợp đồng lệnh: thư viện câu lạc bộ đọc sách

Tệp này là phần cố định của đề, giống nhau với mọi sinh viên làm đề Thư viện sách. Bộ chấm chạy app của bạn theo đúng các lệnh, kết quả in ra, câu lỗi và mã thoát dưới đây. Phần bạn tự chốt thêm (lệnh mới, cách làm) ghi trong spec, không sửa tệp này.

## 1. Chạy app và dữ liệu

- Chạy: `node src/app.js <lệnh> [tham số]`. Node thuần, CommonJS, không cài gói npm.
- Dữ liệu ở `data/` (dữ liệu thật của thư viện): `books.json`, `readers.json`, `loans.json`. Đọc, ghi chỉ qua `readData`, `writeData` của `src/store.js`: hai hàm này dùng thư mục trong biến môi trường `APP_DATA` nếu có, nên bộ chấm và `scripts/try.js` chạy trên bản sao.
- Hôm nay lấy bằng `today()` của `src/dates.js` (biến môi trường `TODAY` nếu có). Dữ liệu mẫu lấy hôm nay là thứ Sáu 18/12/2026; `node scripts/try.js ...` đặt sẵn ngày này và chạy trên bản sao, thử bao nhiêu lần dữ liệu thật cũng không đổi.
- Thành công: in kết quả bằng `console.log`, mã thoát 0. Lỗi do người dùng gõ: in đúng một câu bằng `console.error`, không in gì bằng `console.log`, mã thoát 1, dữ liệu không đổi.
- Không gõ lệnh, hoặc lệnh không có: in khối cách dùng (dòng đầu là `Cách dùng:`) bằng `console.error`, mã thoát 1. Thêm lệnh mới thì thêm một dòng vào khối này.
- Mã sách, mã bạn đọc, mã phiếu gõ vào không phân biệt hoa thường và bỏ khoảng trắng hai đầu (`s03` như `S03`). Câu in ra luôn dùng mã viết hoa như trong dữ liệu; câu lỗi "Không có ..." in lại đúng chữ người dùng gõ (đã bỏ khoảng trắng hai đầu).
- Ngày lưu dạng `YYYY-MM-DD`; in cho người đọc dạng `dd/mm/yyyy` (hàm `formatDate`).

## 2. Dữ liệu

| Tệp | Mỗi phần tử | Ghi chú |
|---|---|---|
| `books.json` | `code` (S01), `name`, `author`, `copies` | 8 đầu sách S01–S08 |
| `readers.json` | `code` (BD01), `name` | 5 bạn đọc BD01–BD05 |
| `loans.json` | `code` (PM001), `book`, `reader`, `borrow_date`, `due_date`, `return_date` | `return_date` là `null` khi chưa trả; PM001–PM009 |

Quy định của thư viện:

1. Hạn trả là ngày mượn cộng 14 ngày.
2. Số bản còn của một sách = `copies` trừ số phiếu chưa trả của sách đó.
3. Một bạn đọc giữ tối đa 3 cuốn chưa trả.
4. Bạn đọc đang có phiếu quá hạn (chưa trả, `due_date` trước hôm nay) thì không được mượn thêm. Phiếu có hạn trả đúng hôm nay chưa quá hạn.
5. Mã phiếu mới = số lớn nhất đang có cộng 1, viết đủ 3 chữ số (PM009 → PM010).

## 3. Các lệnh

### 3.1. `books`: danh sách sách

Mỗi sách một dòng, theo thứ tự trong `books.json`: `<mã> | <tên> | <tác giả> | còn <số bản còn>/<số bản>`. Mã thoát 0.

```text
$ node scripts/try.js books
S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2
S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1
...
S08 | Toán rời rạc | Bùi Thanh Tâm | còn 1/2
mã thoát 0
```

### 3.2. `borrow <mã sách> <mã bạn đọc>`: mượn sách

Hợp lệ: thêm phiếu mới vào `loans.json` (`borrow_date` là hôm nay, `return_date` là `null`), in một dòng, mã thoát 0:

```text
$ node scripts/try.js borrow S03 BD05
Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027
mã thoát 0
```

Lỗi, kiểm theo đúng thứ tự dưới đây, gặp lỗi đầu tiên thì in câu đó, mã thoát 1:

| Thứ tự | Trường hợp | Câu in ra (console.error) |
|---|---|---|
| 1 | Thiếu mã sách hoặc mã bạn đọc | `Cách dùng: node src/app.js borrow <mã sách> <mã bạn đọc>` |
| 2 | Không có sách | `Không có sách S99` |
| 3 | Không có bạn đọc | `Không có bạn đọc BD09` |
| 4 | Bạn đọc có phiếu quá hạn | `BD04 có sách quá hạn, cần trả trước khi mượn` |
| 5 | Bạn đọc đang giữ 3 cuốn | `BD03 đang mượn 3 cuốn, không mượn thêm được` |
| 6 | Sách không còn bản | `Sách S02 đã hết bản` |

### 3.3. `return <mã phiếu>`: trả sách

Hợp lệ: ghi `return_date` là hôm nay, in một dòng, mã thoát 0. Trả sau hạn thì thêm số ngày trễ (số ngày từ `due_date` tới hôm nay):

```text
$ node scripts/try.js return PM004
Đã trả phiếu PM004: S03 của BD03
mã thoát 0
$ node scripts/try.js return PM003
Đã trả phiếu PM003: S04 của BD04 (trễ 8 ngày)
mã thoát 0
```

| Thứ tự | Trường hợp | Câu in ra (console.error) |
|---|---|---|
| 1 | Thiếu mã phiếu | `Cách dùng: node src/app.js return <mã phiếu>` |
| 2 | Không có phiếu | `Không có phiếu PM999` |
| 3 | Phiếu đã trả | `Phiếu PM001 đã trả ngày 02/12/2026` |

### 3.4. `overdue`: phiếu quá hạn

Mỗi phiếu chưa trả có `due_date` trước hôm nay một dòng, hạn sớm trước (cùng hạn thì theo mã phiếu): `<mã phiếu> | <mã sách> | <mã bạn đọc> | hạn <dd/mm/yyyy> | trễ <n> ngày`. Không có phiếu nào thì in `Không có phiếu quá hạn`. Mã thoát 0.

```text
$ node scripts/try.js overdue
PM003 | S04 | BD04 | hạn 10/12/2026 | trễ 8 ngày
PM009 | S07 | BD02 | hạn 15/12/2026 | trễ 3 ngày
mã thoát 0
```

## 4. Phần mở (bạn tự chốt trong spec)

Chị Ngọc còn một mong muốn chưa rõ (xem `starter/requirements/library.md`). Bạn brainstorm với agent để chốt thành **ít nhất một lệnh mới** ngoài bốn lệnh trên, ghi đủ tiêu chí chấp nhận trong spec. Bộ chấm không chấm lệnh mới theo một khuôn cố định: nó chạy các tiêu chí trong spec của chính bạn trên app của bạn.

## 5. Tự kiểm

- `npm test`: chạy `test/contract.test.js`, bộ test hợp đồng người soạn viết (18 ca). Lúc nhận repo: 2 ca qua (hai ca "in cách dùng"), 16 ca trượt vì chưa có lệnh nào. Không sửa tệp test này: bộ chấm dùng bản gốc.
- Bộ chấm còn một bộ test hợp đồng khác không công bố, chỉ dùng đúng các quy định trong tệp này (mã viết thường, thứ tự kiểm, hôm nay khác 18/12, nhiều lệnh nối nhau).
