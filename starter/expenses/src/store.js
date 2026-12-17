// Đọc, ghi tệp JSON của thư mục dữ liệu. Mặc định là data/; biến môi trường APP_DATA đổi sang thư mục khác
// (scripts/try.js và bộ test hợp đồng dùng bản sao trong thư mục tạm, nên dữ liệu thật trong data/ không đổi).
const fs = require('fs');
const path = require('path');

function dataDir() {
  return process.env.APP_DATA || path.join(__dirname, '..', 'data');
}

// readData('file_name') -> nội dung tệp data/file_name.json (array)
function readData(name) {
  return JSON.parse(fs.readFileSync(path.join(dataDir(), name + '.json'), 'utf8'));
}

// writeData('file_name', array): ghi đè cả tệp, thụt lề 2 dấu cách, có dòng trống cuối tệp.
function writeData(name, data) {
  fs.writeFileSync(path.join(dataDir(), name + '.json'), JSON.stringify(data, null, 2) + '\n');
}

module.exports = { readData, writeData };
