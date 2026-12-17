// Bộ test hợp đồng của đề "Đặt lịch phòng họp" (người soạn viết, KHÔNG sửa tệp này: bộ chấm dùng bản gốc).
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

const SCHEDULE_21 = [
  'D004 | R301 Sen | 09:00-10:00 | Khánh | 4 người',
  'D005 | R302 Mai | 09:30-10:30 | Vy | 5 người',
  'D008 | R301 Sen | 10:00-10:30 | Long | 2 người',
  'D006 | R302 Mai | 13:00-13:30 | Thảo | 2 người',
];
const CASES = [
  { name: 'rooms: danh sách phòng', commands: [['rooms']], output: ['R301 | Sen | 4 chỗ', 'R302 | Mai | 8 chỗ', 'R303 | Đào | 12 chỗ'] },
  { name: 'schedule: lịch đặt của ngày, sớm trước', commands: [['schedule', '2026-12-21']], output: SCHEDULE_21 },
  { name: 'schedule: ngày không có lịch đặt', commands: [['schedule', '2026-12-19']], output: ['Ngày 19/12/2026 không có lịch đặt'] },
  { name: 'schedule: ngày không hợp lệ', commands: [['schedule', '2026-02-30']], errors: 'Ngày không hợp lệ: 2026-02-30' },
  { name: 'book: đặt phòng, sát giờ kết thúc của lịch khác vẫn được', commands: [['book', 'R302', '2026-12-21', '10:30', '60', '5', 'Hà']],
    output: ['Đã đặt D010: R302 Mai, 21/12/2026 10:30-11:30, 5 người'] },
  { name: 'book: lịch đặt được ghi lại', commands: [['book', 'R302', '2026-12-21', '10:30', '60', '5', 'Hà'], ['schedule', '2026-12-21']],
    output: [...SCHEDULE_21.slice(0, 3), 'D010 | R302 Mai | 10:30-11:30 | Hà | 5 người', SCHEDULE_21[3]] },
  { name: 'book: trùng lịch', commands: [['book', 'R301', '2026-12-21', '09:30', '60', '3', 'Hà']], errors: 'Trùng lịch D004 (09:00-10:00) của Khánh' },
  { name: 'book: quá số chỗ', commands: [['book', 'R301', '2026-12-22', '09:00', '60', '6', 'Hà']], errors: 'Phòng R301 Sen chỉ có 4 chỗ' },
  { name: 'book: ngày đã qua', commands: [['book', 'R301', '2026-12-17', '15:00', '60', '2', 'Hà']], errors: 'Không đặt được ngày đã qua: 17/12/2026' },
  { name: 'book: thứ Bảy', commands: [['book', 'R301', '2026-12-19', '09:00', '60', '2', 'Hà']], errors: 'Phòng chỉ mở thứ Hai đến thứ Sáu' },
  { name: 'book: kết thúc sau 18:00', commands: [['book', 'R303', '2026-12-22', '17:30', '60', '4', 'Hà']], errors: 'Ngoài giờ mở cửa 08:00-18:00' },
  { name: 'book: giờ không đúng phút 00 hoặc 30', commands: [['book', 'R301', '2026-12-22', '09:15', '60', '2', 'Hà']], errors: 'Giờ không hợp lệ: 09:15 (cần HH:MM, phút 00 hoặc 30)' },
  { name: 'book: số phút không hợp lệ', commands: [['book', 'R301', '2026-12-22', '09:00', '45', '2', 'Hà']], errors: 'Số phút không hợp lệ: 45 (bội của 30, từ 30 đến 240)' },
  { name: 'book: không có phòng', commands: [['book', 'R399', '2026-12-22', '09:00', '60', '2', 'Hà']], errors: 'Không có phòng R399' },
  { name: 'book: thiếu tham số', commands: [['book', 'R301', '2026-12-22', '09:00']], errors: 'Cách dùng: node src/app.js book <mã phòng> <ngày> <giờ> <số phút> <số người> <người đặt>' },
  { name: 'cancel: hủy lịch đặt', commands: [['cancel', 'D005']], output: ['Đã hủy D005'] },
  { name: 'cancel: lịch đã qua', commands: [['cancel', 'D001']], errors: 'Không hủy được lịch đã qua: D001' },
  { name: 'cancel: không có lịch đặt', commands: [['cancel', 'D099']], errors: 'Không có lịch đặt D099' },
  { name: 'không gõ lệnh: in cách dùng', commands: [[]], usage: true },
  { name: 'lệnh lạ: in cách dùng', commands: [['delete-all']], usage: true },
];

for (const testCase of CASES) test(testCase.name, () => check(testCase));
