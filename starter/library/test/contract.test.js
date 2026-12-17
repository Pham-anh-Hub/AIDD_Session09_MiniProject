// Bộ test hợp đồng của đề "Thư viện sách" (người soạn viết, KHÔNG sửa tệp này: bộ chấm dùng bản gốc).
// Mỗi ca chạy node src/app.js trên một bản sao mới của data/ (dữ liệu thật không đổi), hôm nay là 2026-12-18.
// Ca có nhiều lệnh thì chạy lần lượt trên cùng bản sao, chỉ so kết quả của lệnh cuối.
// Chạy: npm test   hoặc   node --test test/contract.test.js
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const ROOT = path.join(__dirname, '..');
const APP = path.join(ROOT, 'src', 'app.js');

function lines(text) {
  const d = String(text || '').replace(/\r\n/g, '\n').split('\n').map(x => x.trimEnd());
  while (d.length && d[d.length - 1] === '') d.pop();
  return d;
}
function runChain(commandList, today) {
  const clone = fs.mkdtempSync(path.join(os.tmpdir(), 'contract-'));
  fs.cpSync(path.join(ROOT, 'data'), clone, { recursive: true });
  const env = { ...process.env, APP_DATA: clone, TODAY: today || '2026-12-18' };
  try {
    let r;
    for (const commands of commandList) r = spawnSync(process.execPath, [APP, ...commands], { encoding: 'utf8', env, timeout: 20000 });
    return { code: r.status, output: lines(r.stdout), errors: lines(r.stderr) };
  } finally {
    fs.rmSync(clone, { recursive: true, force: true });
  }
}
// output: các dòng in ra đúng từng chữ, mã thoát 0. loi: một dòng báo lỗi (console.error), không in gì ra, mã thoát 1.
// usage: dòng báo lỗi đầu tiên là "Cách dùng:", mã thoát 1.
function check(testCase) {
  const r = runChain(testCase.commands, testCase.today);
  if (testCase.output) {
    assert.deepStrictEqual(r.output, testCase.output);
    assert.strictEqual(r.code, 0);
  } else {
    assert.deepStrictEqual(r.output, [], 'lỗi phải in bằng console.error, không in ra màn hình');
    if (testCase.usage) assert.strictEqual(r.errors[0], 'Cách dùng:');
    else assert.deepStrictEqual(r.errors, [testCase.errors]);
    assert.strictEqual(r.code, 1);
  }
}

const BOOK_LINES = [
  'S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2',
  'S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1',
  'S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 2/3',
  'S04 | Cơ sở dữ liệu | Phạm Thị Lan | còn 1/2',
  'S05 | Kỹ năng thuyết trình | Đỗ Hoàng Yến | còn 1/1',
  'S06 | Git cho người mới | Vũ Đức Anh | còn 1/2',
  'S07 | Thiết kế giao diện web | Hoàng Mai Phương | còn 0/1',
  'S08 | Toán rời rạc | Bùi Thanh Tâm | còn 1/2',
];
const CASES = [
  { name: 'books: mọi sách theo thứ tự trong dữ liệu, số bản còn', commands: [['books']], output: BOOK_LINES },
  { name: 'borrow: tạo phiếu mới, hạn trả sau 14 ngày', commands: [['borrow', 'S03', 'BD05']], output: ['Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027'] },
  { name: 'borrow: phiếu được ghi lại, sach bớt một bản', commands: [['borrow', 'S03', 'BD05'], ['books']], output: BOOK_LINES.map(d => d.replace('còn 2/3', 'còn 1/3')) },
  { name: 'borrow: không có sách', commands: [['borrow', 'S99', 'BD01']], errors: 'Không có sách S99' },
  { name: 'borrow: không có bạn đọc', commands: [['borrow', 'S01', 'BD09']], errors: 'Không có bạn đọc BD09' },
  { name: 'borrow: bạn đọc có sách quá hạn', commands: [['borrow', 'S05', 'BD04']], errors: 'BD04 có sách quá hạn, cần trả trước khi mượn' },
  { name: 'borrow: bạn đọc đang mượn 3 cuốn', commands: [['borrow', 'S03', 'BD03']], errors: 'BD03 đang mượn 3 cuốn, không mượn thêm được' },
  { name: 'borrow: sách hết bản', commands: [['borrow', 'S02', 'BD05']], errors: 'Sách S02 đã hết bản' },
  { name: 'borrow: thiếu tham số', commands: [['borrow', 'S01']], errors: 'Cách dùng: node src/app.js borrow <mã sách> <mã bạn đọc>' },
  { name: 'borrow: báo lỗi thì dữ liệu giữ nguyên', commands: [['borrow', 'S02', 'BD05'], ['books']], output: BOOK_LINES },
  { name: 'return: trả đúng hạn', commands: [['return', 'PM004']], output: ['Đã trả phiếu PM004: S03 của BD03'] },
  { name: 'return: trả trễ hạn', commands: [['return', 'PM003']], output: ['Đã trả phiếu PM003: S04 của BD04 (trễ 8 ngày)'] },
  { name: 'return: phiếu đã trả', commands: [['return', 'PM001']], errors: 'Phiếu PM001 đã trả ngày 02/12/2026' },
  { name: 'return: không có phiếu', commands: [['return', 'PM999']], errors: 'Không có phiếu PM999' },
  { name: 'overdue: phiếu quá hạn, hạn sớm trước', commands: [['overdue']],
    output: ['PM003 | S04 | BD04 | hạn 10/12/2026 | trễ 8 ngày', 'PM009 | S07 | BD02 | hạn 15/12/2026 | trễ 3 ngày'] },
  { name: 'overdue: trả hết thì không còn phiếu quá hạn', commands: [['return', 'PM003'], ['return', 'PM009'], ['overdue']], output: ['Không có phiếu quá hạn'] },
  { name: 'không gõ lệnh: in cách dùng', commands: [[]], usage: true },
  { name: 'lệnh lạ: in cách dùng', commands: [['delete-all']], usage: true },
];

for (const testCase of CASES) test(testCase.name, () => check(testCase));
