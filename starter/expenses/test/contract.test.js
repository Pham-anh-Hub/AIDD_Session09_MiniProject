// Bộ test hợp đồng của đề "Chi tiêu cá nhân" (người soạn viết, KHÔNG sửa tệp này: bộ chấm dùng bản gốc).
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

const DECEMBER_LINES = [
  'GD004 | 01/12 | Ăn uống | 35.000 đ | Bún chả',
  'GD005 | 02/12 | Đi lại | 200.000 đ | Đổ xăng',
  'GD006 | 03/12 | Giải trí | 250.000 đ | Vé xem phim',
  'GD007 | 05/12 | Ăn uống | 40.000 đ | Cơm trưa',
  'GD008 | 07/12 | Học tập | 350.000 đ | Khóa học online',
  'GD009 | 08/12 | Giải trí | 180.000 đ | Hát karaoke',
  'GD010 | 10/12 | Ăn uống | 155.000 đ | Lẩu cùng lớp',
  'GD015 | 11/12 | Đi lại | 50.000 đ | Đổ xăng',
  'GD011 | 12/12 | Khác | 90.000 đ | Cắt tóc',
  'GD012 | 14/12 | Đi lại | 60.000 đ | Gửi xe tháng 12',
  'GD013 | 15/12 | Ăn uống | 45.000 đ | Cơm trưa',
  'GD014 | 16/12 | Ăn uống | 30.000 đ | -',
  'GD016 | 18/12 | Ăn uống | 25.000 đ | Bánh mì',
];
const CASES = [
  { name: 'list: khoản chi của tháng theo ngày, dòng tổng', commands: [['list', '2026-12']], output: [...DECEMBER_LINES, 'Tổng: 1.510.000 đ (13 khoản)'] },
  { name: 'list: tháng khác', commands: [['list', '2026-11']],
    output: ['GD001 | 25/11 | Ăn uống | 45.000 đ | Cơm trưa', 'GD002 | 28/11 | Học tập | 120.000 đ | Sách tiếng Anh', 'GD003 | 30/11 | Đi lại | 30.000 đ | Xe buýt', 'Tổng: 195.000 đ (3 khoản)'] },
  { name: 'list: tháng chưa có khoản chi', commands: [['list', '2027-01']], output: ['Tháng 01/2027 chưa có khoản chi nào'] },
  { name: 'list: tháng không hợp lệ', commands: [['list', '2026-13']], errors: 'Tháng không hợp lệ: 2026-13' },
  { name: 'total: tổng theo danh mục so với hạn mức', commands: [['total', '2026-12']],
    output: ['Ăn uống: 330.000 / 1.500.000 đ (22%)', 'Đi lại: 310.000 / 300.000 đ (103%) vượt hạn mức', 'Học tập: 350.000 / 500.000 đ (70%)',
      'Giải trí: 430.000 / 400.000 đ (108%) vượt hạn mức', 'Khác: 90.000 / 200.000 đ (45%)', 'Tổng: 1.510.000 đ'] },
  { name: 'add: ghi một khoản chi', commands: [['add', '2026-12-18', '35000', 'an-uong', 'Cơm', 'trưa']], output: ['Đã thêm GD017: 18/12/2026, Ăn uống, 35.000 đ'] },
  { name: 'add: khoản chi được ghi lại', commands: [['add', '2026-12-18', '35000', 'an-uong', 'Cơm', 'trưa'], ['list', '2026-12']],
    output: [...DECEMBER_LINES, 'GD017 | 18/12 | Ăn uống | 35.000 đ | Cơm trưa', 'Tổng: 1.545.000 đ (14 khoản)'] },
  { name: 'add: ngày không hợp lệ', commands: [['add', '2026-02-30', '35000', 'an-uong']], errors: 'Ngày không hợp lệ: 2026-02-30' },
  { name: 'add: ngày sau hôm nay', commands: [['add', '2026-12-19', '35000', 'an-uong']], errors: 'Không ghi khoản chi cho ngày sau hôm nay: 19/12/2026' },
  { name: 'add: số tiền không hợp lệ', commands: [['add', '2026-12-18', '35k', 'an-uong']], errors: 'Số tiền không hợp lệ: 35k' },
  { name: 'add: không có danh mục', commands: [['add', '2026-12-18', '35000', 'an-vat']], errors: 'Không có danh mục an-vat' },
  { name: 'add: thiếu tham số', commands: [['add', '2026-12-18', '35000']], errors: 'Cách dùng: node src/app.js add <ngày> <số tiền> <mã danh mục> [ghi chú]' },
  { name: 'delete: xóa khoản chi của tháng này', commands: [['delete', 'GD016']], output: ['Đã xóa GD016'] },
  { name: 'delete: khoản chi được xóa khỏi dữ liệu', commands: [['delete', 'GD016'], ['list', '2026-12']], output: [...DECEMBER_LINES.slice(0, -1), 'Tổng: 1.485.000 đ (12 khoản)'] },
  { name: 'delete: khoản chi tháng trước đã chốt', commands: [['delete', 'GD002']], errors: 'Không xóa được GD002: khoản chi tháng 11/2026 đã chốt' },
  { name: 'delete: không có khoản chi', commands: [['delete', 'GD999']], errors: 'Không có khoản chi GD999' },
  { name: 'không gõ lệnh: in cách dùng', commands: [[]], usage: true },
  { name: 'lệnh lạ: in cách dùng', commands: [['delete-all']], usage: true },
];

for (const testCase of CASES) test(testCase.name, () => check(testCase));
