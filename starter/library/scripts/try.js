// Thử lệnh của app trên bản sao dữ liệu: chép data/ ra một thư mục tạm, chạy node src/app.js với lệnh đó,
// in kết quả rồi in dòng "mã thoát N". Dữ liệu thật trong data/ không đổi.
// Hôm nay mặc định là 2026-12-18 (ngày của dữ liệu mẫu); đặt biến môi trường TODAY để đổi.
//
//   node scripts/try.js <lệnh> [tham số]
//   node scripts/try.js <lệnh 1> + <lệnh 2>      nhiều lệnh nối bằng dấu + chạy lần lượt trên cùng một bản sao
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const root = path.join(__dirname, '..');
const params = process.argv.slice(2);
if (!params.length) {
  console.log('Cách dùng: node scripts/try.js <lệnh> [tham số] [+ <lệnh> [tham số]]...');
  process.exit(1);
}
const commandList = [[]];
for (const t of params) {
  if (t === '+') commandList.push([]);
  else commandList[commandList.length - 1].push(t);
}

const clone = fs.mkdtempSync(path.join(os.tmpdir(), 'mini-project-'));
fs.cpSync(path.join(root, 'data'), clone, { recursive: true });
const env = { ...process.env, APP_DATA: clone, TODAY: process.env.TODAY || '2026-12-18' };
let lastCode = 0;
try {
  for (const command of commandList.filter(l => l.length)) {
    if (commandList.length > 1) console.log('$ node src/app.js ' + command.join(' '));
    const r = spawnSync(process.execPath, [path.join(root, 'src', 'app.js'), ...command], { encoding: 'utf8', env });
    process.stdout.write((r.stdout || '') + (r.stderr || ''));
    console.log('mã thoát ' + r.status);
    lastCode = r.status;
  }
} finally {
  fs.rmSync(clone, { recursive: true, force: true });
}
process.exitCode = lastCode;
