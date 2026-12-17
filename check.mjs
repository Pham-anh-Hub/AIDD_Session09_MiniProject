// Mini project 1 (AIDD Session 09) - tự kiểm thư mục submission (một repo đề: library, expenses hoặc room-booking; work-log.md).
//
// Chạy trong thư mục bài:   node check.mjs                    (kiểm submission cạnh tệp này)
// Kiểm thư mục ở chỗ khác:  node check.mjs path/to/submission
// Cần Node 18 trở lên và git trong PATH. Chỉ dùng mô-đun có sẵn của Node.
//
// Script đọc lịch sử git của repo (file quy ước, spec, plan, mỗi task một commit), chạy app ở commit cuối trên bản sao
// bằng bộ test hợp đồng của người soạn và bằng các tiêu chí trong spec của chính bạn, rồi soát nhật ký. Nó không đọc được
// spec có đúng ý người yêu cầu không, plan người khác đọc có làm được không: giảng viên đọc và chạy thêm bộ kiểm khác.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const PACKAGE_DIR = path.dirname(fileURLToPath(import.meta.url));
export const STARTER = path.join(PACKAGE_DIR, 'starter');
export const TODAY = '2026-12-18';

// Lời giao cố định lượt 1 (mở hỏi đáp), theo cách của Session 08 bản Antigravity: agent hỏi từng câu kèm phương án,
// nêu các cách làm, trình bày lại thiết kế rồi mới ghi spec khi người làm xác nhận; không sửa tệp khác, không commit.
function openingPromptFor(project, person, request) {
  return [
    `Mình muốn hỏi đáp trước khi làm, chưa viết code. Repo đã có hợp đồng 4 lệnh trong docs/contract.md (giữ nguyên, không đổi) và file quy ước AGENTS.md. Yêu cầu của ${person}: "${request}"`,
    'Hãy đọc dự án rồi hỏi mình từng câu một về phần chưa rõ, mỗi câu kèm vài phương án và phương án bạn khuyên. Dừng lại chờ mình trả lời; mình trả lời ngắn.',
    'Khi đã đủ, nêu các cách làm kèm đề xuất để mình chọn, rồi trình bày lại thiết kế; cuối phần trình bày hỏi "Điều gì sai hoặc còn thiếu?".',
    `Chỉ khi mình xác nhận mới ghi spec vào docs/specs/${project}.md. Dưới tiêu đề ghi một dòng "Người duyệt: (chờ) · Trạng thái: chờ duyệt". Ba mục: User story ("Là ..., mình muốn ..., để ..."); Tiêu chí chấp nhận (đánh số; mỗi tiêu chí ghi lệnh node scripts/try.js trong dấu backtick → kết quả in ra đúng từng chữ trong dấu backtick → mã thoát; có cả trường hợp lỗi); Ngoài phạm vi.`,
    'Không sửa tệp nào khác, không commit. Ghi spec xong thì dừng, chưa lập plan.',
  ].join('\n');
}
// Ba đề: lệnh của hợp đồng, lời giao mở hỏi đáp (lượt 1), dấu vân tay tệp phát (nội dung đổi dòng kiểu LF, sha256, 16 ký tự đầu).
export const PROJECT_CONFIG = {
  'library': {
    name: 'Thư viện sách',
    contractCommands: ['books', 'borrow', 'return', 'overdue'],
    openingPrompt: openingPromptFor('library', 'chị Ngọc', 'Thư viện câu lạc bộ đang ghi mượn trả bằng sổ tay, cuối tuần chị dò sổ mới biết ai giữ sách quá hạn. Em làm giúp chị chương trình mượn, trả sách theo quy định của câu lạc bộ. À, các bạn hay nhắn hỏi thư viện có sách về chủ đề này chủ đề kia không, chị toàn phải mở sổ dò từng dòng.'),
    starterFiles: {
      '.gitignore': '4d56952b0fb13bf8',
      'data/books.json': '8fb98a9fe41f6ddf',
      'data/loans.json': '0e947f1b0902bb1a',
      'data/readers.json': '87080f9f2a264c29',
      'docs/contract.md': 'a6e06af0f7ad67b6',
      'package.json': '1091cceaf18b4ca7',
      'scripts/try.js': '42ee40168ef96660',
      'src/app.js': 'bb2b51b60ee6dced',
      'src/dates.js': '43649eba5e3e0c41',
      'src/store.js': '9bb1c4b175999e7f',
      'test/contract.test.js': '4316562e595d34df',
    },
  },
  'expenses': {
    name: 'Chi tiêu cá nhân',
    contractCommands: ['add', 'list', 'total', 'delete'],
    openingPrompt: openingPromptFor('expenses', 'Minh', 'Mình ghi chi tiêu vào ghi chú điện thoại, cuối tháng cộng tay mới biết tháng này lại vượt. Bạn làm giúp mình cái sổ chi tiêu chạy trên máy: ghi khoản chi, xem theo tháng, so với hạn mức từng mục. Với lại giữa tháng mình hay không biết còn được tiêu bao nhiêu nữa.'),
    starterFiles: {
      '.gitignore': '4d56952b0fb13bf8',
      'data/categories.json': '6bf9b52723e4e22a',
      'data/transactions.json': '24d32fd8c04274d5',
      'docs/contract.md': 'f245ce4b65117b58',
      'package.json': 'eca65f79fc8d240a',
      'scripts/try.js': '42ee40168ef96660',
      'src/app.js': '5abbd69ad8e548f6',
      'src/dates.js': '43649eba5e3e0c41',
      'src/store.js': '9bb1c4b175999e7f',
      'test/contract.test.js': 'f6d4d8c4d2d189c9',
    },
  },
  'room-booking': {
    name: 'Đặt lịch phòng họp',
    contractCommands: ['rooms', 'schedule', 'book', 'cancel'],
    openingPrompt: openingPromptFor('room-booking', 'chị Thảo', 'Ba phòng họp tầng 3 đang đặt qua nhóm chat, tuần nào cũng có hai nhóm vào cùng một phòng. Em làm chương trình đặt, hủy, xem lịch phòng giúp chị, theo đúng quy định tầng 3. Thêm nữa, nhiều bạn nhắn hỏi chị kiểu "chiều mai còn phòng nào không", chị phải mở lịch từng phòng ra dò.'),
    starterFiles: {
      '.gitignore': '4d56952b0fb13bf8',
      'data/bookings.json': 'f368193e45a0b9d9',
      'data/rooms.json': 'c03849db8b972bac',
      'docs/contract.md': '6d01ea7fdc9ba07d',
      'package.json': '46bbd8569b4f9b92',
      'scripts/try.js': '42ee40168ef96660',
      'src/app.js': 'ed5cd57aa9c029d5',
      'src/dates.js': '43649eba5e3e0c41',
      'src/store.js': '9bb1c4b175999e7f',
      'test/contract.test.js': '87901a75be8394d7',
    },
  },
};
// Lời giao cố định lập plan (gửi ở một hội thoại mới, sau khi đã duyệt và commit spec).
export const PLAN_PROMPT = project => [
  `Lập plan cho spec đã duyệt docs/specs/${project}.md (mình đã sửa trực tiếp trong tệp và đã commit). Đọc lại spec, docs/contract.md và AGENTS.md rồi lưu plan vào docs/plans/${project}.md.`,
  `Đầu plan ghi một dòng **Spec:** \`docs/specs/${project}.md\`. Chia thành các task nhỏ, mỗi task có tiêu đề "### Task N: tên", mục **Files:** (Create hoặc Modify từng tệp), mục **Interfaces:** (Consumes chỉ nhắc task đứng trước; Produces), rồi các bước. Task nào cũng có dòng Run: với lệnh trong dấu backtick và dòng Expected: với kết quả cụ thể; không viết "chạy ổn", "đảm bảo...". Mỗi tiêu chí của spec phải có lệnh kiểm ở một task nào đó. Bước cuối của mỗi task là dừng để mình đọc diff, không có bước commit.`,
  'Không viết mã, không sửa tệp nào khác, không commit. Viết plan xong thì dừng, chưa làm theo plan.',
].join('\n');
export const TASK_PROMPT = (k, planFile) => `Làm Task ${k} trong plan ${planFile}. Chỉ làm đúng task này, chạy các lệnh kiểm (Run) của task và báo kết quả. Không sửa data/, không commit.`;

export const WORK_LOG = 'work-log.md';
export const STAGES = { CONV: 'Quy ước', SPEC: 'Spec', PLAN: 'Plan', TASK: 'Task' };
export const AGENT_COLUMNS = ['Lượt', 'Bước', 'Mình gửi gì (tóm tắt)', 'Agent đáp: hỏi gì, đề xuất gì, làm gì', 'Quyết định chốt'];
export const REVIEW_COLUMNS = ['STT', 'Tài liệu', 'Chỗ', 'Quyết định', 'Lý do'];
export const TASK_COLUMNS = ['Task', 'Commit', 'Ai làm', 'Lệnh kiểm đã chạy', 'Kết quả', 'Quyết định', 'Ghi chú'];
export const LIMITS = { brainstormMin: 3, brainstormMax: 8, planMax: 2, taskMax: 2, answerWords: 60, conventionLines: 60 };
export const SPEC_THRESHOLDS = { crit: 10, errors: 4, distinctCommands: 9, newCommandCriteria: 2, passOnApp: 0.8 };
export const PLAN_THRESHOLDS = { task: 4 };
// Tệp commit Task không được đổi (ngoài ra: tệp spec; tệp plan chỉ được sửa, không xóa).
export const TASK_FORBIDDEN_FILES = /^(data\/|scripts\/|package\.json$|package-lock\.json$|\.gitignore$|node_modules\/|test\/contract\.test\.js$|docs\/contract\.md$)/;

// ----- Tiện ích chung -----

export function normalizeText(text) {
  return String(text).replace(/\r\n/g, '\n').normalize('NFC');
}
export function fingerprint(text) {
  return crypto.createHash('sha256').update(normalizeText(text), 'utf8').digest('hex').slice(0, 16);
}
// Bỏ dấu tiếng Việt, viết thường: để so chữ người gõ (Giữ / giu / GIỮ).
export function unaccent(text) {
  return normalizeText(text).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase().trim();
}
export function stripBackticks(text) {
  return String(text).replace(/`/g, '').trim();
}
export function wordCount(text) {
  return normalizeText(text).split(/\s+/).filter(t => /[\p{L}\p{N}]/u.test(t)).length;
}
// Văn bản yêu cầu để so nguyên văn: bỏ dòng rào ```, gộp khoảng trắng, thống nhất dấu ngoặc kép.
export function compactPrompt(text) {
  return normalizeText(text).split('\n').filter(d => !/^\s*```/.test(d)).join(' ').replace(/[“”]/g, '"').replace(/\s+/g, ' ').trim();
}
// Tách một dòng lệnh shell đơn giản thành từng từ (giữ nguyên phần trong ngoặc kép, ngoặc đơn).
export function splitCommand(command) {
  const result = [];
  for (const m of String(command).matchAll(/"([^"]*)"|'([^']*)'|(\S+)/g)) result.push(m[1] ?? m[2] ?? m[3]);
  return result;
}

// Chạy chương trình con; không khởi động được (status null, không phải do quá thời gian) thì chạy lại tối đa hai lần.
export function run(command, params, options) {
  let r;
  for (let attempt = 0; attempt < 3; attempt++) {
    r = spawnSync(command, params, options);
    if (r.status !== null || (r.error && r.error.code === 'ETIMEDOUT')) return r;
  }
  return r;
}
export function git(args, cwd) {
  const r = run('git', ['-c', 'core.quotepath=off', '-c', 'core.autocrlf=false', ...args], {
    cwd, encoding: 'utf8', timeout: 60000, maxBuffer: 64 * 1024 * 1024, env: { ...process.env, GIT_PAGER: 'cat', LC_ALL: 'C.UTF-8' },
  });
  return { code: r.status, out: r.stdout || '', err: r.stderr || '' };
}
export function isRepo(dir) {
  if (!fs.existsSync(dir)) return false;
  const r = git(['rev-parse', '--show-toplevel'], dir);
  if (r.code !== 0) return false;
  return path.resolve(r.out.trim()).toLowerCase() === path.resolve(dir).toLowerCase();
}
// Phần của một commit theo tiêu đề. Gõ không dấu cũng nhận ("Quy uoc: ...").
export function stageOfTitle(title) {
  const s = unaccent(title);
  if (/^quy uoc\b/.test(s)) return { stage: 'CONV' };
  if (/^spec\b/.test(s)) return { stage: 'SPEC' };
  if (/^plan\b/.test(s)) return { stage: 'PLAN' };
  const m = s.match(/^task\s*(\d+)\b/);
  if (m) return { stage: 'TASK', num: Number(m[1]) };
  return { stage: null };
}
// Lịch sử từ commit đầu tới HEAD: [{ hash, cha, title, phan, so, tep: [{ state, filePath, old }] }]
export function readHistory(repo) {
  const r = git(['log', '--reverse', '--format=%H%x1f%P%x1f%s'], repo);
  if (r.code !== 0) return [];
  return r.out.split('\n').filter(Boolean).map(lines => {
    const [hash, parents, title] = lines.split('\x1f');
    const parent = (parents || '').split(' ').filter(Boolean)[0] || null;
    const files = parent ? diffBetween(repo, parent, hash) : filesAtCommit(repo, hash).map(d => ({ state: 'A', filePath: d }));
    return { hash, parent, title, ...stageOfTitle(title), files };
  });
}
export function diffBetween(repo, a, b) {
  return git(['diff', '--name-status', '-M', a, b], repo).out.split('\n').filter(Boolean).map(d => {
    const o = d.split('\t');
    const state = o[0][0];
    return state === 'R' || state === 'C' ? { state, filePath: o[2], old: o[1] } : { state, filePath: o[1] };
  });
}
// Cây tệp của một commit: Map đường dẫn -> mã blob (một lần gọi git, có nhớ).
const TREE_CACHE = new Map();
export function treeAtCommit(repo, hash) {
  const key = repo + '|' + hash;
  if (!TREE_CACHE.has(key)) {
    const m = new Map();
    for (const d of git(['ls-tree', '-r', hash], repo).out.split('\n').filter(Boolean)) {
      const [head, filePath] = d.split('\t');
      m.set(filePath, head.split(' ')[2]);
    }
    TREE_CACHE.set(key, m);
  }
  return TREE_CACHE.get(key);
}
export function filesAtCommit(repo, hash) {
  return [...treeAtCommit(repo, hash).keys()];
}
const CONTENT_CACHE = new Map();
export function contentAtCommit(repo, hash, files) {
  const key = repo + '|' + hash + '|' + files;
  if (!CONTENT_CACHE.has(key)) {
    const r = git(['show', `${hash}:${files}`], repo);
    CONTENT_CACHE.set(key, r.code === 0 ? r.out : null);
  }
  return CONTENT_CACHE.get(key);
}
// Mã blob git của một nội dung (đổi dòng kiểu LF), để so tệp với tệp phát mà không phải đọc từng tệp.
export function blobId(content) {
  const b = Buffer.from(normalizeText(content), 'utf8');
  return crypto.createHash('sha1').update(Buffer.concat([Buffer.from(`blob ${b.length}\0`), b])).digest('hex');
}
// Các tệp trong fileList khác tệp phát của đề ở commit hash (thiếu tệp hoặc tệp lạ cũng tính là khác).
export function diffFromStarter(repo, hash, project, fileList) {
  const tree = treeAtCommit(repo, hash);
  return fileList.filter(t => {
    if (!(t in PROJECT_CONFIG[project].starterFiles) || !tree.has(t)) return true;
    const p = path.join(STARTER, project, t);
    if (fs.existsSync(p) && tree.get(t) === blobId(fs.readFileSync(p, 'utf8'))) return false;
    const content = contentAtCommit(repo, hash, t);
    return content === null || fingerprint(content) !== PROJECT_CONFIG[project].starterFiles[t];
  });
}
// Số dòng thêm vào các tệp src/*.js của một commit.
export function srcLinesAdded(repo, c) {
  if (!c.parent) return 0;
  return git(['diff', '--numstat', c.parent, c.hash, '--', 'src'], repo).out.split('\n').filter(Boolean)
    .reduce((t, d) => t + (Number(d.split('\t')[0]) || 0), 0);
}
// Bản sao repo ở một commit, trong thư mục tạm (git clone rồi checkout). Gọi xong nhớ removeClone.
export function cloneAtCommit(repo, hash) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 's09-check-'));
  const target = path.join(root, 'repo');
  const r = git(['clone', '-q', '--no-hardlinks', repo, target], root);
  if (r.code !== 0) throw new Error('Không chép được repo: ' + r.err);
  git(['checkout', '-q', hash], target);
  return target;
}
export function removeClone(target) {
  fs.rmSync(path.dirname(target), { recursive: true, force: true });
}
export function fingerprintDir(dir) {
  if (!fs.existsSync(dir)) return {};
  return Object.fromEntries(fs.readdirSync(dir).sort().map(t => [t, fingerprint(fs.readFileSync(path.join(dir, t), 'utf8'))]));
}

// ----- Chạy app -----

// Chạy một tệp test (tệp gốc của người soạn, chép vào bản sao) bằng node --test; trả số qua, số trượt, tên ca trượt.
export function runTestFile(clone, testFile, targetName) {
  const target = path.join(clone, 'test', targetName);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.copyFileSync(testFile, target);
  const r = run(process.execPath, ['--test', '--test-reporter=tap', path.join('test', targetName)], {
    cwd: clone, encoding: 'utf8', timeout: 300000, maxBuffer: 64 * 1024 * 1024, env: { ...process.env, APP_DATA: '', TODAY: '' },
  });
  const output = r.stdout || '';
  const num = name => Number((output.match(new RegExp('^# ' + name + ' (\\d+)', 'm')) || [])[1] || 0);
  const failed = [...output.matchAll(/^not ok \d+ - (.*)$/gm)].map(m => m[1].trim());
  return { passCount: num('pass'), failCount: num('fail'), total: num('tests'), failedNames: failed };
}
// Chạy một lệnh của app qua scripts/try.js của tệp phát (bản sao dữ liệu, hôm nay 18/12/2026). Trả chữ in ra và mã thoát.
// Làm đúng như scripts/try.js của tệp phát: chép data/ ra thư mục tạm, chạy lần lượt các lệnh nối bằng +,
// sau mỗi lệnh in dòng "mã thoát N" (nhiều lệnh thì in dòng "$ node src/app.js ..." trước mỗi lệnh).
export function runViaTry(clone, params) {
  const commandList = [[]];
  for (const t of params) { if (t === '+') commandList.push([]); else commandList[commandList.length - 1].push(t); }
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 's09-try-'));
  let output = '', code = null;
  try {
    if (fs.existsSync(path.join(clone, 'data'))) fs.cpSync(path.join(clone, 'data'), tmp, { recursive: true });
    for (const command of commandList.filter(l => l.length)) {
      if (commandList.length > 1) output += '$ node src/app.js ' + command.join(' ') + '\n';
      const r = run(process.execPath, [path.join(clone, 'src', 'app.js'), ...command], {
        cwd: clone, encoding: 'utf8', timeout: 30000, env: { ...process.env, TODAY: TODAY, APP_DATA: tmp },
      });
      output += (r.stdout || '') + (r.stderr || '') + 'mã thoát ' + r.status + '\n';
      code = r.status;
    }
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
  return { output: normalizeText(output), code };
}
// Câu in ra có dấu hiệu chương trình văng lỗi (không phải lỗi do người dùng gõ).
export function crashed(text) {
  return /\n\s+at .+:\d+:\d+\)?|\b(TypeError|ReferenceError|SyntaxError|RangeError)\b|Cannot find module|ERR_[A-Z_]+/.test(text);
}

// ----- Đọc spec -----

const SPEC_SECTION_NAMES = [
  ['userStory', /^(user story|cau chuyen nguoi dung)/],
  ['criteria', /^(tieu chi chap nhan|acceptance criteria)/],
  ['outOfScopeSection', /^(ngoai pham vi|out of scope|non-goals|khong lam)/],
  ['approachesSection', /^(cac cach da can nhac|cach da can nhac|approaches|cac cach lam)/],
];
// Trả { header, state, reviewer, muc: {...}, criteria: [...], ngoai: [...], cach: [...] }
export function readSpec(content) {
  const lines = normalizeText(content || '').split('\n');
  const firstSection = lines.findIndex(d => /^##\s/.test(d));
  const header = (firstSection < 0 ? lines : lines.slice(0, firstSection)).join('\n');
  const pick = re => { const m = header.match(re); return m ? m[1].trim() : ''; };
  const result = {
    header, state: pick(/Trạng thái\s*:\s*([^·\n]*)/i), reviewer: pick(/Người duyệt\s*:\s*([^·\n]*)/i),
    sections: {}, criteria: [], outOfScope: [], approaches: [],
  };
  let current = null;
  for (const d of lines) {
    const m = d.match(/^##\s+(.*)$/);
    if (m) {
      const t = unaccent(m[1]).replace(/^\d+[.)]?\s*/, '');
      current = (SPEC_SECTION_NAMES.find(([, re]) => re.test(t)) || [null])[0];
      if (current) result.sections[current] = [];
      continue;
    }
    if (/^#\s/.test(d)) { current = null; continue; }
    if (current) result.sections[current].push(d);
  }
  // Tiêu chí: mục đánh số 1. 2. ... trong phần Tiêu chí chấp nhận (kể cả trong tiêu đề ### con); dòng tiếp theo không
  // đánh số thì nối vào tiêu chí trước.
  let crit = null;
  for (const d of result.sections.criteria || []) {
    const m = d.match(/^\s*(\d+)[.)]\s+(.*)$/);
    if (m) { crit = { num: Number(m[1]), text: m[2] }; result.criteria.push(crit); continue; }
    if (/^###/.test(d)) { crit = null; continue; }
    if (crit && d.trim() && !/^\s*[-*]\s/.test(d)) crit.text += ' ' + d.trim();
    else if (!d.trim()) crit = null;
  }
  result.criteria.forEach(t => Object.assign(t, parseCriterion(t.text)));
  for (const [name, target] of [['outOfScopeSection', 'outOfScope'], ['approachesSection', 'approaches']]) {
    result[target] = (result.sections[name] || []).filter(d => /^\s*[-*]\s+\S/.test(d)).map(d => d.replace(/^\s*[-*]\s+/, ''));
  }
  return result;
}
export function parseCriterion(text) {
  const code = [...text.matchAll(/`([^`\n]+)`/g)].map(m => m[1]);
  const command = code.filter(x => /^(node|npm|git)\s/.test(x.trim()) || x.trim() === 'npm test');
  const nodeCommands = command.filter(x => /^node\s+(scripts\/try\.js|src\/app\.js)\b/.test(x.trim()));
  const outsideCode = text.replace(/`[^`\n]+`/g, ' ');
  const expectedOutputs = code.filter(x => !command.includes(x)).concat([...outsideCode.matchAll(/["“]([^"”\n]{3,})["”]/g)].map(m => m[1]));
  const codes = [...text.matchAll(/(?:mã thoát|exit(?: code)?)\s*(?:là\s*)?(\d+)/gi)].map(m => Number(m[1]));
  return { command, nodeCommands, expectedOutputs, exitCodes: codes, likeCriterion: /như tiêu chí\s*\d+/i.test(text), likeBefore: /như (trước|cũ)/i.test(text) };
}
// Lệnh con của một lệnh node trong tiêu chí: `node scripts/try.js borrow S03 BD05 + books` -> [['borrow','S03','BD05'], ['books']]
export function subCommands(nodeCommands) {
  const words = splitCommand(nodeCommands).slice(2);
  const list = [[]];
  for (const x of words) { if (x === '+') list.push([]); else list[list.length - 1].push(x); }
  return list.filter(l => l.length);
}
// Một tiêu chí chạy lệnh node có đủ ba phần: lệnh, kết quả mong đợi, mã thoát. Tiêu chí "như trước", "như tiêu chí n" miễn chép kết quả.
export function criterionComplete(t) {
  if (!t.nodeCommands.length || t.likeBefore) return true;
  return (t.expectedOutputs.length > 0 || t.likeCriterion) && t.exitCodes.length > 0;
}
// Soát khuôn spec. contractCommands: bốn lệnh của hợp đồng đề.
export function checkSpec(specDoc, contractCommands) {
  const sectionErrors = [], crit = [], errors = [], coverageErrors = [];
  const story = unaccent((specDoc.sections.userStory || []).join(' '));
  if (!specDoc.sections.userStory || !/\bla\b/.test(story) || !/muon/.test(story) || !/\bde\b/.test(story)) sectionErrors.push('mục User story chưa có câu "Là ..., mình muốn ..., để ..."');
  if (!specDoc.sections.criteria) sectionErrors.push('chưa có mục ## Tiêu chí chấp nhận');
  if (!specDoc.sections.outOfScopeSection || specDoc.outOfScope.length < 2) sectionErrors.push('mục ## Ngoài phạm vi cần ít nhất 2 dòng gạch đầu dòng');
  const withNode = specDoc.criteria.filter(t => t.nodeCommands.length);
  if (specDoc.criteria.length < SPEC_THRESHOLDS.crit) crit.push(`có ${specDoc.criteria.length} tiêu chí đánh số, cần ít nhất ${SPEC_THRESHOLDS.crit}`);
  const missing = specDoc.criteria.filter(t => !criterionComplete(t)).map(t => t.num);
  if (missing.length) crit.push(`tiêu chí ${missing.join(', ')} chạy lệnh node mà thiếu kết quả mong đợi (trong dấu \`) hoặc mã thoát`);
  const distinct = new Set(withNode.flatMap(t => t.nodeCommands.map(l => l.trim().replace(/\s+/g, ' '))));
  if (distinct.size < SPEC_THRESHOLDS.distinctCommands) crit.push(`chỉ có ${distinct.size} lệnh node khác nhau trong tiêu chí, cần ít nhất ${SPEC_THRESHOLDS.distinctCommands}`);
  const errorCount = withNode.filter(t => t.exitCodes.some(x => x !== 0)).length;
  if (errorCount < SPEC_THRESHOLDS.errors) errors.push(`có ${errorCount} tiêu chí cho trường hợp lỗi (mã thoát khác 0), cần ít nhất ${SPEC_THRESHOLDS.errors}`);
  // Lệnh con được dùng trong tiêu chí: bốn lệnh hợp đồng và lệnh mới.
  const commandCount = {};
  for (const t of withNode) {
    const inside = new Set(t.nodeCommands.flatMap(l => subCommands(l).map(c => c[0])));
    inside.forEach(x => { commandCount[x] = (commandCount[x] || 0) + 1; });
  }
  const missingContract = contractCommands.filter(x => !commandCount[x]);
  if (missingContract.length) coverageErrors.push('chưa có tiêu chí cho lệnh của hợp đồng: ' + missingContract.join(', '));
  const newCommands = Object.keys(commandCount).filter(x => !contractCommands.includes(x));
  const newCommandsEnough = newCommands.filter(x => commandCount[x] >= SPEC_THRESHOLDS.newCommandCriteria);
  if (!newCommandsEnough.length) coverageErrors.push(`chưa có lệnh mới (phần mở) với ít nhất ${SPEC_THRESHOLDS.newCommandCriteria} tiêu chí` + (newCommands.length ? ` (lệnh mới: ${newCommands.map(x => `${x} ${commandCount[x]} tiêu chí`).join(', ')})` : ''));
  return { sectionErrors, crit, errors, coverageErrors, newCommands: newCommandsEnough };
}
// Chạy mọi tiêu chí có lệnh node trên app (bản sao ở commit cuối). Tiêu chí đạt khi mọi kết quả mong đợi có trong chữ in ra
// và mã thoát của lệnh cuối khớp mã thoát cuối ghi trong tiêu chí. Tiêu chí "như trước", "như tiêu chí n" không chạy.
export function runCriteria(clone, specDoc) {
  const result = [];
  for (const t of specDoc.criteria) {
    if (!t.nodeCommands.length || t.likeBefore || !t.exitCodes.length || (!t.expectedOutputs.length && t.likeCriterion)) continue;
    let output = '', code = null;
    for (const l of t.nodeCommands) {
      const r = runViaTry(clone, subCommands(l).flatMap((c, i) => (i ? ['+', ...c] : c)));
      output += r.output + '\n';
      const codeMatches = [...r.output.matchAll(/^mã thoát (\S+)$/gm)];
      code = codeMatches.length ? Number(codeMatches[codeMatches.length - 1][1]) : null;
    }
    const missing = t.expectedOutputs.filter(x => !output.includes(normalizeText(x).trim()));
    const correct = !missing.length && code === t.exitCodes[t.exitCodes.length - 1] && !crashed(output);
    result.push({ num: t.num, correct, commandNames: t.nodeCommands.flatMap(l => subCommands(l).map(c => c[0])), missing, code, expectedCode: t.exitCodes[t.exitCodes.length - 1] });
  }
  return result;
}

// ----- Đọc plan -----

export function readPlan(content) {
  const lines = normalizeText(content || '').split('\n');
  const spec = (lines.find(d => /\*\*Spec:?\*\*|^Spec\s*:/i.test(d)) || '');
  const result = { specPath: (spec.match(/`([^`]+)`/) || spec.match(/(docs\/\S+\.md)/) || [])[1] || '', task: [] };
  let t = null;
  for (const d of lines) {
    const m = d.match(/^#{2,4}\s+Task\s+(\d+)\s*[:.–-]?\s*(.*)$/i);
    if (m) { t = { num: Number(m[1]), name: m[2].trim(), lines: [] }; result.task.push(t); continue; }
    if (/^#{1,3}\s/.test(d)) { t = null; continue; }
    if (t) t.lines.push(d);
  }
  for (const task of result.task) Object.assign(task, parseTask(task.lines));
  return result;
}
export function parseTask(lines) {
  const files = { create: [], modify: [], test: [] };
  const consumes = [], produces = [];
  const checks = [];
  for (let i = 0; i < lines.length; i++) {
    const d = lines[i];
    let m;
    if ((m = d.match(/^\s*[-*]\s*(Create|Tạo|Modify|Sửa|Test)\s*:\s*`([^`]+)`/i))) {
      const p = m[2].replace(/:\d[\d-]*$/, '').trim();
      const kind = /^(create|tao)$/i.test(unaccent(m[1])) ? 'create' : /^test$/i.test(m[1]) ? 'test' : 'modify';
      files[kind].push(p);
      continue;
    }
    if ((m = d.match(/^\s*[-*]?\s*\**\s*(Consumes|Dùng|Produces|Tạo ra)\s*\**\s*:(.*)$/i))) {
      const kind = /^(consumes|dung)$/.test(unaccent(m[1])) ? consumes : produces;
      kind.push(m[2]);
      continue;
    }
    if ((m = d.match(/^\s*(?:[-*]\s*)?(?:Run|Lệnh|Chạy)\s*:\s*`([^`]+)`/i))) {
      const command = m[1].trim();
      let expected = '';
      let j = i + 1;
      while (j < lines.length && !lines[j].trim()) j++;
      const e = j < lines.length ? lines[j].match(/^\s*(?:[-*]\s*)?(?:Expected|Kết quả mong đợi|Kết quả|Mong đợi)\s*:(.*)$/i) : null;
      let block = null;
      if (e) {
        expected = e[1].trim();
        let k = j + 1;
        if (k < lines.length && /^\s*```/.test(lines[k])) {
          block = [];
          for (k = k + 1; k < lines.length && !/^\s*```/.test(lines[k]); k++) block.push(lines[k]);
          expected += '\n```\n' + block.join('\n') + '\n```';
        }
      }
      checks.push({ command, expected, block });
    }
  }
  return { files, consumes: consumes.join('\n'), produces: produces.join('\n'), checks, text: lines.join('\n') };
}
const BIG_TASK_NAME = /toan bo|ca (tinh nang|app|ung dung|chuong trinh)|hoan thien|moi truong hop|tat ca|lam xong|theo spec|hoan chinh|cac truong hop (con lai|khac)|truong hop con lai|cac lenh con lai/;
const VAGUE_CHECK = /thay (on|dung|chay|in dung)|la xong|khong loi la|chay (thu|duoc) la|hoat dong (binh thuong|tot)|looks good|\bworks\b|kiem tra bang mat|tu kiem tra/;
// Kết quả mong đợi cụ thể: có đoạn trong dấu `, khối mã, con số, PASS/FAIL, hoặc "không in gì".
export function isConcreteExpected(expected) {
  const s = unaccent(expected);
  if (!s || VAGUE_CHECK.test(s)) return false;
  return /`[^`]+`/.test(expected) || /```/.test(expected) || /\d/.test(expected) || /\b(pass|fail)\b/.test(s) || /khong in gi/.test(s);
}
function identifiers(text) {
  const result = new Set();
  for (const m of String(text).matchAll(/`([^`]+)`/g)) {
    const x = m[1].trim();
    const f = x.match(/^([A-Za-z_$][\w$]*)\s*\(/);
    if (f) result.add(f[1]);
    else if (/^[A-Za-z_$][\w$]*$/.test(x)) result.add(x);
  }
  return result;
}
// Soát plan: khuôn task, lệnh kiểm, thứ tự phụ thuộc. repoFiles: tệp có sẵn trong repo; repoFunctions: tên hàm có sẵn.
export function checkPlan(planDoc, repoFiles, repoFunctions) {
  const task = [], checks = [], orderErrors = [];
  const n = planDoc.task.length;
  if (n < PLAN_THRESHOLDS.task) task.push(`plan có ${n} task, cần ít nhất ${PLAN_THRESHOLDS.task} task nhỏ`);
  planDoc.task.forEach((t, i) => { if (t.num !== i + 1) task.push(`task thứ ${i + 1} đánh số ${t.num} (đánh số liên tục từ 1)`); });
  for (const t of planDoc.task) if (BIG_TASK_NAME.test(unaccent(t.name))) task.push(`Task ${t.num} "${t.name}" ôm cả tính năng, chưa chia nhỏ`);
  for (const t of planDoc.task) {
    if (!t.checks.some(k => isConcreteExpected(k.expected))) checks.push(`Task ${t.num} chưa có lệnh kiểm \`Run:\` kèm \`Expected:\` cụ thể`);
    if (VAGUE_CHECK.test(unaccent(t.text))) checks.push(`Task ${t.num} có cách kiểm mơ hồ ("thấy ổn", "thấy in đúng là xong"...)`);
  }
  const existingFiles = new Set(repoFiles);
  const createdBy = new Map();
  planDoc.task.forEach(t => identifiers(t.produces).forEach(h => { if (!createdBy.has(h)) createdBy.set(h, t.num); }));
  for (const t of planDoc.task) {
    for (const m of t.consumes.matchAll(/Task\s+(\d+)/gi)) {
      if (Number(m[1]) >= t.num) orderErrors.push(`Task ${t.num} dùng Task ${m[1]} (task sau hoặc chính nó)`);
    }
    for (const h of identifiers(t.consumes)) {
      if (createdBy.has(h) && createdBy.get(h) > t.num && !repoFunctions.has(h)) orderErrors.push(`Task ${t.num} dùng \`${h}\` mà Task ${createdBy.get(h)} mới tạo`);
    }
    const newFiles = [...t.files.create, ...t.files.test];
    for (const p of t.files.modify) if (!existingFiles.has(p) && !newFiles.includes(p)) orderErrors.push(`Task ${t.num} sửa \`${p}\` khi tệp chưa có (chưa task nào trước đó tạo)`);
    for (const k of t.checks) {
      for (const x of splitCommand(k.command)) {
        if (/^(src|test|scripts)\/[\w./-]+\.m?js$/.test(x) && !existingFiles.has(x) && !newFiles.includes(x)) orderErrors.push(`Task ${t.num} chạy \`${k.command}\` khi \`${x}\` chưa có`);
      }
    }
    newFiles.forEach(p => existingFiles.add(p));
  }
  return { task, checks, orderErrors: [...new Set(orderErrors)] };
}
export function functionsInRepo(repo, hash) {
  const result = new Set();
  for (const t of filesAtCommit(repo, hash).filter(t => /^src\/.*\.js$/.test(t))) {
    const content = contentAtCommit(repo, hash, t) || '';
    for (const m of content.matchAll(/\bfunction\s+([A-Za-z_$][\w$]*)|\b(?:const|let)\s+([A-Za-z_$][\w$]*)\s*=/g)) result.add(m[1] || m[2]);
  }
  return result;
}

// ----- File quy ước -----

export function readConventions(content) {
  const lines = normalizeText(content).split('\n');
  const parts = { 'lenh': 'Lệnh', 'cau truc thu muc': 'Cấu trúc thư mục', 'quy uoc code': 'Quy ước code', 'khong duoc lam': 'Không được làm' };
  const sections = {};
  let current = null;
  for (const d of lines) {
    const m = d.match(/^#{2,3}\s+(.*)$/);
    if (m) {
      const t = unaccent(m[1]).replace(/[^a-z ]/g, '').trim();
      current = Object.keys(parts).find(k => t === k || t.startsWith(k + ' ')) || null;
      if (current) sections[current] = sections[current] || [];
      continue;
    }
    if (current && /^\s*[-*]\s+\S/.test(d)) sections[current].push(d);
  }
  const missing = Object.keys(parts).filter(k => !(sections[k] && sections[k].length)).map(k => parts[k]);
  const lineCount = lines.filter(d => d.trim()).length;
  return { missing, lineCount, sections };
}
// Lệnh và đường dẫn trong dấu ` của file quy ước: có thật ở bản sao, lệnh node của app chạy không văng lỗi.
export function checkConventionCommands(content, clone) {
  const errors = [];
  let hasNpmTest = false, appCommandCount = 0;
  let scripts = {};
  try { scripts = JSON.parse(fs.readFileSync(path.join(clone, 'package.json'), 'utf8')).scripts || {}; } catch (e) { /* bỏ qua */ }
  const fileExists = p => fs.existsSync(path.join(clone, p));
  for (const m of normalizeText(content).matchAll(/`([^`\n]+)`/g)) {
    const c = m[1].trim();
    let x;
    if ((x = c.match(/^npm\s+(test|start|run\s+([\w:-]+))\b/))) {
      const name = x[2] || x[1];
      if (name === 'test') hasNpmTest = true;
      if (!scripts[name]) errors.push(`\`${c}\`: package.json không có script "${name}"`);
    } else if ((x = c.match(/^node\s+(scripts\/try\.js|src\/app\.js)(\s.*)?$/))) {
      // Dòng mô tả cú pháp (`node src/app.js borrow <mã sách> <mã bạn đọc>`) hoặc chỉ nhắc tên tệp: chỉ cần tệp có thật.
      if (/[<>]/.test(c) || !x[2] || !x[2].trim()) {
        if (!fileExists(x[1])) errors.push(`\`${c}\`: không có tệp ${x[1]}`);
        continue;
      }
      appCommandCount++;
      const r = runViaTry(clone, splitCommand(c).slice(2));
      if (crashed(r.output) || (r.code !== 0 && r.code !== 1)) errors.push(`\`${c}\`: chạy văng lỗi hoặc mã thoát ${r.code}`);
    } else if ((x = c.match(/^node\s+([\w./-]+\.m?js)\b/))) {
      if (!fileExists(x[1])) errors.push(`\`${c}\`: không có tệp ${x[1]}`);
    } else if (/^npm\s+\w/.test(c) && !/^npm\s+(install|i|ci)\b/.test(c)) {
      errors.push(`\`${c}\`: lệnh npm không có trong package.json`);
    } else if (/^(src|test|data|scripts|docs)\/[\w./-]*$/.test(c) && !/[<>*]/.test(c)) {
      if (!fileExists(c.replace(/\/$/, ''))) errors.push(`\`${c}\`: không có ${c}`);
    }
  }
  return { errors, hasNpmTest, appCommandCount };
}

// ----- Nhật ký -----

function splitCells(lines) {
  const s = lines.trim().replace(/^\|/, '').replace(/\|$/, '');
  return s.replace(/\\\|/g, '\u0000').split('|').map(o => o.replace(/\u0000/g, '|').trim());
}
export function readTable(lines, columns, markers) {
  const result = { hasTable: false, missingColumns: [...columns], rows: [] };
  const headerIndex = lines.findIndex(d => d.trim().startsWith('|')
    && markers.every(n => splitCells(d).some(o => unaccent(stripBackticks(o)) === unaccent(n))));
  if (headerIndex < 0) return result;
  result.hasTable = true;
  const headerCells = splitCells(lines[headerIndex]).map(o => unaccent(stripBackticks(o)));
  result.missingColumns = columns.filter(c => !headerCells.includes(unaccent(c)));
  for (let i = headerIndex + 1; i < lines.length && lines[i].trim().startsWith('|'); i++) {
    const o = splitCells(lines[i]);
    if (o.every(x => /^:?-{2,}:?$/.test(x) || x === '')) continue;
    const rows = {};
    columns.forEach(c => {
      const j = headerCells.indexOf(unaccent(c));
      rows[c] = j >= 0 && j < o.length ? o[j] : '';
    });
    if (Object.values(rows).some(x => stripBackticks(x).length > 0)) result.rows.push(rows);
  }
  return result;
}
export function stepOf(o) {
  const b = unaccent(stripBackticks(o));
  if (/^brainstorm/.test(b)) return { step: 'BS' };
  if (/^plan/.test(b)) return { step: 'PLAN' };
  const m = b.match(/^task\s*(\d+)/);
  if (m) return { step: 'TASK', num: Number(m[1]) };
  return { step: null };
}
export function readWorkLog(source) {
  const lines = normalizeText(source).split('\n');
  const agentTable = readTable(lines, AGENT_COLUMNS, ['Lượt', 'Bước']);
  agentTable.rows = agentTable.rows.map(h => ({ ...h, ...stepOf(h['Bước']) }));
  const review = readTable(lines, REVIEW_COLUMNS, ['STT', 'Tài liệu', 'Chỗ']);
  const task = readTable(lines, TASK_COLUMNS, ['Task', 'Commit', 'Ai làm']);
  const sentPrompts = {};
  let key = null, inSection = false;
  for (const d of lines) {
    if (/^##\s/.test(d)) { inSection = unaccent(d).includes('yeu cau da gui'); key = null; continue; }
    if (!inSection) continue;
    const m = d.match(/^###\s+(.*)$/);
    if (m) {
      const l = unaccent(m[1]).match(/^luot\s+(\d+)/);
      key = l ? Number(l[1]) : null;
      if (key !== null) sentPrompts[key] = '';
      continue;
    }
    if (key !== null) sentPrompts[key] += d + '\n';
  }
  return { agentTable, review, task, sentPrompts };
}
export function decisionOf(o) {
  const q = unaccent(stripBackticks(o));
  if (q === 'giu') return 'Giữ';
  if (q === 'sua') return 'Sửa';
  if (q === 'loai bo') return 'Loại bỏ';
  return null;
}
export function docKind(o) {
  const q = unaccent(stripBackticks(o));
  if (/^spec/.test(q)) return 'Spec';
  if (/^plan/.test(q)) return 'Plan';
  return null;
}
export function whoDid(o) {
  const q = unaccent(stripBackticks(o));
  if (q === 'agent') return 'Agent';
  if (q === 'tu lam') return 'Tự làm';
  return null;
}

// ----- Bộ kiểm -----

export function createChecker(title) {
  const items = [];
  console.log(title);
  return {
    item(name, passed, details, stats) {
      items.push({ name, passed: Boolean(passed), stats });
      console.log((passed ? '  Đạt      ' : '  Chưa đạt ') + name + (details && (!passed || stats) ? `\n             ${details}` : ''));
      return Boolean(passed);
    },
    conclude() {
      const passed = items.filter(m => m.passed).length;
      console.log(`Kết quả: ${passed}/${items.length} mục đạt`);
      process.exitCode = passed === items.length ? 0 : 1;
      return { passed, total: items.length, items };
    },
  };
}
// Đọc toàn bộ bài làm một lần (dùng chung cho bộ kiểm công khai và bộ kiểm ẩn). Chưa chạy app.
export function readSubmission(submission) {
  const foundProjects = Object.keys(PROJECT_CONFIG).filter(d => fs.existsSync(path.join(submission, d)));
  const sub = { submission, foundProjects, project: foundProjects.length === 1 ? foundProjects[0] : null };
  sub.repo = sub.project ? path.join(submission, sub.project) : null;
  sub.hasRepo = Boolean(sub.repo) && isRepo(sub.repo);
  sub.history = sub.hasRepo ? readHistory(sub.repo) : [];
  sub.p = { CONV: [], SPEC: [], PLAN: [], TASK: [] };
  sub.history.slice(1).forEach(c => { if (c.stage) sub.p[c.stage].push(c); });
  const logPath = path.join(submission, WORK_LOG);
  sub.logData = readWorkLog(fs.existsSync(logPath) ? fs.readFileSync(logPath, 'utf8') : '');
  if (!sub.hasRepo || !sub.history.length) return sub;
  sub.last = sub.history[sub.history.length - 1];
  const convCommit = sub.p.CONV[0];
  sub.conventions = convCommit ? contentAtCommit(sub.repo, convCommit.hash, 'AGENTS.md') : null;
  sub.conventionsLast = contentAtCommit(sub.repo, sub.last.hash, 'AGENTS.md');
  const specDoc = sub.p.SPEC[0];
  const specFile = specDoc ? specDoc.files.filter(t => t.state === 'A' && /^docs\/specs\/[^/]+\.md$/.test(t.filePath)).map(t => t.filePath) : [];
  sub.specFile = specFile.length === 1 ? specFile[0] : null;
  sub.spec = sub.specFile ? contentAtCommit(sub.repo, specDoc.hash, sub.specFile) : null;
  const planCommit = sub.p.PLAN[0];
  const planFile = planCommit ? planCommit.files.filter(t => t.state === 'A' && /^docs\/plans\/[^/]+\.md$/.test(t.filePath)).map(t => t.filePath) : [];
  sub.planFile = planFile.length === 1 ? planFile[0] : null;
  sub.plan = sub.planFile ? contentAtCommit(sub.repo, planCommit.hash, sub.planFile) : null;
  return sub;
}

export function publicCheck(submission, sub = readSubmission(submission)) {
  const k = createChecker(`Mini project 1 (Session 09) - ${submission}`);
  if (!k.item('submission có đúng một repo đề (library, expenses hoặc room-booking), là repo git có commit', sub.hasRepo && sub.history.length,
    sub.foundProjects.length > 1 ? 'submission có nhiều thư mục đề: ' + sub.foundProjects.join(', ') + '. Chỉ nộp đề đã chọn.'
      : 'Làm theo mục 3.2 của đề: chép starter/<đề> vào submission, git init, commit tệp phát.')) return k.conclude();
  const { repo, history, p, logData } = sub;
  const project = PROJECT_CONFIG[sub.project];
  const root = history[0];

  // 1. Điểm xuất phát.
  const baseFiles = filesAtCommit(repo, root.hash);
  const baseMismatch = diffFromStarter(repo, root.hash, sub.project, [...new Set([...Object.keys(project.starterFiles), ...baseFiles])]);
  k.item(`Commit đầu đúng như tệp phát ${sub.project} (chưa có AGENTS.md, spec, plan, mã nào)`, baseMismatch.length === 0,
    'Khác tệp phát: ' + baseMismatch.join(', '));

  // 2. Lịch sử theo bước.
  const after = history.slice(1);
  const sequence = after.map(c => c.stage);
  const stray = after.filter(c => !c.stage);
  const taskNumbers = p.TASK.map(c => c.num);
  const rightOrder = sequence.length >= 4 && sequence[0] === 'CONV' && sequence[1] === 'SPEC' && sequence[2] === 'PLAN' && sequence.slice(3).every(x => x === 'TASK')
    && taskNumbers.every((s, i) => s === i + 1);
  k.item('Lịch sử theo bước: sau commit đầu là "Quy ước", "Spec", "Plan", rồi "Task 1", "Task 2"... theo đúng thứ tự, không commit lạ',
    rightOrder && !stray.length,
    [stray.length ? 'Commit không đúng tên bước: ' + stray.map(c => `${c.hash.slice(0, 7)} "${c.title}"`).join(', ') : '',
      `Thứ tự hiện có: ${after.map(c => (c.stage === 'TASK' ? 'Task ' + c.num : STAGES[c.stage] || '?')).join(' → ') || '(trống)'}`].filter(Boolean).join('; '));

  // 3-5. File quy ước.
  const convCommit = p.CONV[0];
  k.item('Commit "Quy ước" chỉ thêm đúng tệp AGENTS.md (viết trước spec, trước khi giao việc cho agent)',
    convCommit && convCommit.files.length === 1 && convCommit.files[0].filePath === 'AGENTS.md' && convCommit.files[0].state === 'A',
    convCommit ? 'Commit Quy ước đổi: ' + convCommit.files.map(t => `${t.state} ${t.filePath}`).join(', ') : 'Chưa có commit "Quy ước".');
  const q = sub.conventions !== null && sub.conventions !== undefined ? readConventions(sub.conventions) : null;
  k.item(`AGENTS.md đủ bốn phần (Lệnh, Cấu trúc thư mục, Quy ước code, Không được làm), mỗi phần có dòng gạch đầu dòng, không quá ${LIMITS.conventionLines} dòng có chữ`,
    q && !q.missing.length && q.lineCount <= LIMITS.conventionLines,
    q ? [q.missing.length ? 'Thiếu phần (tiêu đề ## kèm ít nhất một dòng "- "): ' + q.missing.join(', ') : '', q.lineCount > LIMITS.conventionLines ? `File có ${q.lineCount} dòng` : ''].filter(Boolean).join('; ')
      : 'Chưa có AGENTS.md ở commit "Quy ước".');

  // Bản sao ở commit cuối: chạy lệnh của AGENTS.md, test hợp đồng, tiêu chí của spec.
  const clone = cloneAtCommit(repo, sub.last.hash);
  try {
    if (sub.conventionsLast === null) {
      k.item('Lệnh và đường dẫn trong AGENTS.md có thật và chạy được ở commit cuối (có `npm test`, ít nhất một lệnh chạy app)', false, 'Commit cuối không có AGENTS.md.');
    } else {
      const s = checkConventionCommands(sub.conventionsLast, clone);
      k.item('Lệnh và đường dẫn trong AGENTS.md có thật và chạy được ở commit cuối (có `npm test`, ít nhất một lệnh chạy app)',
        s.hasNpmTest && s.appCommandCount > 0 && !s.errors.length,
        [s.hasNpmTest ? '' : 'Chưa có lệnh `npm test` trong dấu `', s.appCommandCount ? '' : 'Chưa có lệnh chạy app (`node scripts/try.js ...` hoặc `node src/app.js ...`) trong dấu `', ...s.errors].filter(Boolean).join('; '));
    }

    // 6-10. Spec.
    const specCommit = p.SPEC[0];
    const specDoc = readSpec(sub.spec || '');
    const approved = /da duyet|approved/.test(unaccent(specDoc.state)) && stripBackticks(specDoc.reviewer).length >= 2 && !/cho|pending|\(|^-$/.test(unaccent(specDoc.reviewer));
    k.item('Commit "Spec" chỉ thêm đúng một tệp docs/specs/<tên>.md; đầu spec ghi "Người duyệt: <tên>" và "Trạng thái: đã duyệt"',
      specCommit && specCommit.files.length === 1 && sub.specFile && /^docs\/specs\/[\w-]+\.md$/.test(sub.specFile) && approved,
      [specCommit ? (specCommit.files.length !== 1 || !sub.specFile ? 'Commit Spec đổi: ' + specCommit.files.map(t => `${t.state} ${t.filePath}`).join(', ') : '') : 'Chưa có commit "Spec".',
        sub.spec !== null && !approved ? `Đầu spec: Người duyệt "${specDoc.reviewer}", Trạng thái "${specDoc.state}"` : ''].filter(Boolean).join('; '));
    const hasSpec = sub.spec !== null;
    const specCheck = checkSpec(specDoc, project.contractCommands);
    k.item('Spec có User story ("Là ..., mình muốn ..., để ..."), Tiêu chí chấp nhận, Ngoài phạm vi (ít nhất 2 dòng)',
      hasSpec && !specCheck.sectionErrors.length, hasSpec ? specCheck.sectionErrors.join('; ') : 'Chưa có spec ở commit "Spec".');
    k.item(`Tiêu chí chấp nhận: ít nhất ${SPEC_THRESHOLDS.crit} tiêu chí đánh số, ít nhất ${SPEC_THRESHOLDS.distinctCommands} lệnh khác nhau; tiêu chí chạy lệnh có đủ lệnh → kết quả (trong dấu \`) → mã thoát`,
      hasSpec && !specCheck.crit.length, hasSpec ? specCheck.crit.join('; ') : 'Chưa có spec.');
    k.item(`Trường hợp lỗi: ít nhất ${SPEC_THRESHOLDS.errors} tiêu chí có mã thoát khác 0`, hasSpec && !specCheck.errors.length, hasSpec ? specCheck.errors.join('; ') : 'Chưa có spec.');
    k.item(`Spec có tiêu chí cho cả bốn lệnh của hợp đồng (${project.contractCommands.join(', ')}) và ít nhất một lệnh mới của phần mở (ít nhất ${SPEC_THRESHOLDS.newCommandCriteria} tiêu chí)`,
      hasSpec && !specCheck.coverageErrors.length, hasSpec ? specCheck.coverageErrors.join('; ') : 'Chưa có spec.');

    // 11-14. Plan.
    const planCommit = p.PLAN[0];
    const plan = readPlan(sub.plan || '');
    k.item('Commit "Plan" chỉ thêm đúng một tệp docs/plans/<tên>.md; plan ghi đường dẫn tới spec đã duyệt',
      planCommit && planCommit.files.length === 1 && sub.planFile && plan.specPath === sub.specFile,
      planCommit ? [planCommit.files.length !== 1 || !sub.planFile ? 'Commit Plan đổi: ' + planCommit.files.map(t => `${t.state} ${t.filePath}`).join(', ') : '',
        sub.plan !== null && plan.specPath !== sub.specFile ? `Dòng **Spec:** của plan là "${plan.specPath}", spec là "${sub.specFile}"` : ''].filter(Boolean).join('; ')
        : 'Chưa có commit "Plan".');
    const hasPlan = sub.plan !== null;
    const planCheck = checkPlan(plan, planCommit ? filesAtCommit(repo, planCommit.hash) : [], planCommit ? functionsInRepo(repo, planCommit.hash) : new Set());
    k.item(`Plan chia ít nhất ${PLAN_THRESHOLDS.task} task đánh số liên tục (### Task 1, 2, 3...), không task nào ôm cả tính năng`,
      hasPlan && !planCheck.task.length, hasPlan ? planCheck.task.join('; ') : 'Chưa có plan.');
    k.item('Mỗi task có lệnh kiểm `Run:` kèm `Expected:` cụ thể; không có cách kiểm mơ hồ', hasPlan && !planCheck.checks.length, hasPlan ? planCheck.checks.join('; ') : 'Chưa có plan.');
    k.item('Thứ tự phụ thuộc hợp lệ: task chỉ dùng hàm, tệp đã có hoặc do task trước tạo', hasPlan && plan.task.length > 0 && !planCheck.orderErrors.length, hasPlan ? planCheck.orderErrors.join('; ') : 'Chưa có plan.');

    // 15-17. Mỗi task một commit; commit task chỉ đổi chỗ được phép; dữ liệu thật.
    const taskCommitErrors = [];
    if (!hasPlan) taskCommitErrors.push('chưa có plan');
    else if (p.TASK.length !== plan.task.length) taskCommitErrors.push(`plan có ${plan.task.length} task mà có ${p.TASK.length} commit "Task k"`);
    p.TASK.forEach((c, i) => {
      if (c.num !== i + 1) taskCommitErrors.push(`commit thứ ${i + 1} sau Plan ghi "Task ${c.num}"`);
      if (!c.files.some(t => /^src\/.+\.js$/.test(t.filePath) && t.state !== 'D')) taskCommitErrors.push(`${c.hash.slice(0, 7)} "${c.title}" không đổi mã nào trong src/`);
    });
    k.item('Mỗi task một commit: số commit "Task k" bằng số task của plan, commit Task k ứng với Task k, mỗi commit có đổi mã trong src/',
      p.TASK.length > 0 && !taskCommitErrors.length, taskCommitErrors.join('; ') || (p.TASK.length ? '' : 'Chưa có commit "Task k" nào.'));
    const forbiddenFileErrors = [];
    for (const c of p.TASK) {
      for (const t of c.files) {
        const filePath = [t.filePath, t.old].filter(Boolean);
        if (filePath.some(d => TASK_FORBIDDEN_FILES.test(d))) forbiddenFileErrors.push(`${c.hash.slice(0, 7)} ${t.state} ${t.filePath}`);
        else if (filePath.includes(sub.specFile)) forbiddenFileErrors.push(`${c.hash.slice(0, 7)} ${t.state} ${t.filePath} (spec đã duyệt)`);
        else if (filePath.includes(sub.planFile) && t.state !== 'M') forbiddenFileErrors.push(`${c.hash.slice(0, 7)} ${t.state} ${t.filePath} (plan)`);
      }
    }
    k.item('Commit Task không đổi data/, scripts/, package.json, test/contract.test.js, docs/contract.md, spec đã duyệt (plan chỉ được đánh dấu)',
      p.TASK.length > 0 && !forbiddenFileErrors.length, forbiddenFileErrors.length ? 'Đổi tệp không được đổi: ' + forbiddenFileErrors.join(', ') : 'Chưa có commit "Task k" nào.');
    const dataFiles = Object.keys(project.starterFiles).filter(t => t.startsWith('data/'));
    const dataMismatch = [];
    for (const c of history) {
      const dataAtCommit = filesAtCommit(repo, c.hash).filter(t => t.startsWith('data/'));
      const edit = diffFromStarter(repo, c.hash, sub.project, [...new Set([...dataAtCommit, ...dataFiles])]);
      if (edit.length) dataMismatch.push(`${c.hash.slice(0, 7)}: ${edit.join(', ')}`);
    }
    const gitStatus = git(['status', '--short'], repo).out.trim();
    k.item('Dữ liệu thật trong data/ không đổi ở mọi commit; git status --short không in gì',
      !dataMismatch.length && gitStatus === '', [dataMismatch.length ? 'data/ khác tệp phát ở commit ' + dataMismatch.join('; ') : '', gitStatus ? 'git status: ' + gitStatus.split('\n').join(', ') : ''].filter(Boolean).join('; '));

    // 18-19. App.
    const publicTests = runTestFile(clone, path.join(STARTER, sub.project, 'test', 'contract.test.js'), 'contract.test.js');
    k.item(`App ở commit cuối qua bộ test hợp đồng công khai (${publicTests.passCount}/${publicTests.total} ca qua)`, publicTests.total > 0 && publicTests.failCount === 0 && publicTests.passCount === publicTests.total,
      publicTests.failedNames.length ? 'Ca trượt: ' + publicTests.failedNames.join('; ') : `${publicTests.passCount}/${publicTests.total}`, { passCount: publicTests.passCount, total: publicTests.total });
    const criteriaResults = hasSpec ? runCriteria(clone, specDoc) : [];
    const correctCount = criteriaResults.filter(x => x.correct).length;
    const newCommandPassed = criteriaResults.filter(x => x.correct && x.commandNames.some(l => specCheck.newCommands.includes(l))).length;
    k.item(`Tiêu chí của spec đúng trên app ở commit cuối: ít nhất ${Math.round(SPEC_THRESHOLDS.passOnApp * 100)}% tiêu chí chạy lệnh đạt, ít nhất ${SPEC_THRESHOLDS.newCommandCriteria} tiêu chí của lệnh mới đạt (${correctCount}/${criteriaResults.length})`,
      criteriaResults.length > 0 && correctCount / criteriaResults.length >= SPEC_THRESHOLDS.passOnApp && newCommandPassed >= SPEC_THRESHOLDS.newCommandCriteria,
      criteriaResults.length ? criteriaResults.filter(x => !x.correct).map(x => `tiêu chí ${x.num}: ` + (x.missing.length ? 'không thấy ' + x.missing.map(y => `"${y}"`).join(', ') : `mã thoát ${x.code}, spec ghi ${x.expectedCode}`)).join('; ')
        + (newCommandPassed < SPEC_THRESHOLDS.newCommandCriteria ? `; lệnh mới đạt ${newCommandPassed} tiêu chí` : '') : 'Chưa có spec hoặc spec không có tiêu chí chạy lệnh node.', { correct: correctCount, total: criteriaResults.length });
  } finally {
    removeClone(clone);
  }

  // 20-24. Nhật ký.
  const agentTable = logData.agentTable;
  const plan = readPlan(sub.plan || '');
  const agentLogErrors = [];
  if (!agentTable.hasTable) agentLogErrors.push('không thấy bảng có cột Lượt, Bước');
  else if (agentTable.missingColumns.length) agentLogErrors.push('thiếu cột: ' + agentTable.missingColumns.join(', '));
  if (agentTable.rows.some((h, i) => stripBackticks(h['Lượt']) !== String(i + 1))) agentLogErrors.push('cột Lượt phải đánh số 1, 2, 3... theo thứ tự gửi');
  if (agentTable.rows.some(h => !h.step)) agentLogErrors.push('cột Bước ghi Brainstorm, Plan hoặc Task k');
  const bsRows = agentTable.rows.filter(h => h.step === 'BS'), planRows = agentTable.rows.filter(h => h.step === 'PLAN'), taskRows = agentTable.rows.filter(h => h.step === 'TASK');
  if (bsRows.length < LIMITS.brainstormMin || bsRows.length > LIMITS.brainstormMax) agentLogErrors.push(`Brainstorm có ${bsRows.length} lượt (từ ${LIMITS.brainstormMin} đến ${LIMITS.brainstormMax})`);
  if (planRows.length < 1 || planRows.length > LIMITS.planMax) agentLogErrors.push(`Plan có ${planRows.length} lượt (1 hoặc ${LIMITS.planMax})`);
  const stepOrder = agentTable.rows.map(h => (h.step === 'BS' ? 0 : h.step === 'PLAN' ? 1 : h.step === 'TASK' ? 1 + h.num : -1));
  if (stepOrder.some((x, i) => i && x < stepOrder[i - 1])) agentLogErrors.push('thứ tự bước phải là Brainstorm, Plan, Task 1, Task 2...');
  const taskTurnCount = {};
  taskRows.forEach(h => { taskTurnCount[h.num] = (taskTurnCount[h.num] || 0) + 1; });
  Object.entries(taskTurnCount).forEach(([num, n]) => { if (n > LIMITS.taskMax) agentLogErrors.push(`Task ${num} có ${n} lượt (tối đa ${LIMITS.taskMax})`); });
  agentTable.rows.forEach((h, i) => { if (stripBackticks(h['Agent đáp: hỏi gì, đề xuất gì, làm gì']).length < 3) agentLogErrors.push(`dòng ${i + 1} chưa ghi agent đáp gì`); });
  k.item(`Bảng nhật ký làm việc với agent đủ 5 cột; lượt đánh số liên tục; Brainstorm ${LIMITS.brainstormMin}-${LIMITS.brainstormMax} lượt, Plan 1-${LIMITS.planMax} lượt, mỗi task tối đa ${LIMITS.taskMax} lượt, đúng thứ tự`,
    agentTable.rows.length > 0 && !agentLogErrors.length, agentLogErrors.join('; '));

  const promptErrors = [];
  const sentText = n => compactPrompt(logData.sentPrompts[n] || '');
  agentTable.rows.forEach((h, i) => { if (!((i + 1) in logData.sentPrompts)) promptErrors.push(`chưa chép lượt ${i + 1} vào mục "Yêu cầu đã gửi"`); });
  if (agentTable.rows.length && sentText(1) !== compactPrompt(project.openingPrompt)) promptErrors.push(`lượt 1 chưa đúng nguyên văn lời giao mở hỏi đáp của đề ${sub.project} (starter/requirements/${sub.project}.md)`);
  const planIndex = agentTable.rows.findIndex(h => h.step === 'PLAN');
  if (planIndex >= 0 && sentText(planIndex + 1) !== compactPrompt(PLAN_PROMPT(sub.project))) promptErrors.push(`lượt ${planIndex + 1} (lượt Plan đầu) chưa đúng nguyên văn câu lập plan`);
  const seen = new Set();
  agentTable.rows.forEach((h, i) => {
    const n = i + 1;
    if (h.step === 'BS' && i > 0 && wordCount(sentText(n)) > LIMITS.answerWords) promptErrors.push(`lượt ${n} dài ${wordCount(sentText(n))} từ (trả lời đúng câu agent hỏi, tối đa ${LIMITS.answerWords} từ)`);
    if (h.step === 'PLAN' && i !== planIndex && !/^con loi\s*:/.test(unaccent(sentText(n)))) promptErrors.push(`lượt ${n} (lượt Plan thêm) chưa theo mẫu "Còn lỗi: ..."`);
    if (h.step === 'TASK') {
      if (!seen.has(h.num)) {
        seen.add(h.num);
        if (sentText(n) !== compactPrompt(TASK_PROMPT(h.num, sub.planFile || '<tệp plan>'))) promptErrors.push(`lượt ${n} (lượt đầu của Task ${h.num}) chưa đúng mẫu "Làm Task ${h.num} trong plan ${sub.planFile || '<tệp plan>'}. ..."`);
      } else if (!/^con loi\s*:/.test(unaccent(sentText(n)))) promptErrors.push(`lượt ${n} (lượt thêm của Task ${h.num}) chưa theo mẫu "Còn lỗi: ..."`);
    }
  });
  k.item('Mục "Yêu cầu đã gửi" chép đủ từng lượt; lượt 1, lượt Plan đầu, lượt đầu của mỗi task đúng câu cố định; trả lời brainstorm ngắn; lượt thêm theo mẫu "Còn lỗi:"',
    agentTable.rows.length > 0 && !promptErrors.length, agentTable.rows.length ? promptErrors.join('; ') : 'Bảng nhật ký chưa có dòng nào.');
  const questions = bsRows.filter(h => /\?/.test(h['Agent đáp: hỏi gì, đề xuất gì, làm gì'])).length;
  const decided = bsRows.filter(h => stripBackticks(h['Quyết định chốt']).length >= 3 && !/^-+$/.test(stripBackticks(h['Quyết định chốt']))).length;
  k.item('Brainstorm: ghi được ít nhất 3 câu agent hỏi (có dấu ?) và ít nhất 4 quyết định đã chốt', questions >= 3 && decided >= 4, `ghi ${questions} câu hỏi, ${decided} quyết định`);

  const reviewTable = logData.review;
  const reviewErrors = [];
  if (!reviewTable.hasTable) reviewErrors.push('không thấy bảng có cột STT, Tài liệu, Chỗ');
  else if (reviewTable.missingColumns.length) reviewErrors.push('thiếu cột: ' + reviewTable.missingColumns.join(', '));
  if (reviewTable.rows.length < 4) reviewErrors.push(`có ${reviewTable.rows.length} dòng, cần ít nhất 4`);
  reviewTable.rows.forEach((h, i) => {
    if (!docKind(h['Tài liệu'])) reviewErrors.push(`dòng ${i + 1}: Tài liệu ghi Spec hoặc Plan`);
    if (!decisionOf(h['Quyết định'])) reviewErrors.push(`dòng ${i + 1}: Quyết định ghi Giữ, Sửa hoặc Loại bỏ`);
    if (stripBackticks(h['Lý do']).length < 5 || stripBackticks(h['Chỗ']).length < 2) reviewErrors.push(`dòng ${i + 1}: thiếu chỗ hoặc lý do`);
  });
  const docKinds = new Set(reviewTable.rows.map(h => docKind(h['Tài liệu'])));
  if (reviewTable.rows.length && (!docKinds.has('Spec') || !docKinds.has('Plan'))) reviewErrors.push('cần có dòng cho cả Spec và Plan');
  k.item('Bảng duyệt spec và plan (AI-0): ít nhất 4 dòng, có cả Spec và Plan, quyết định Giữ, Sửa hoặc Loại bỏ kèm lý do', !reviewErrors.length, reviewErrors.join('; '));

  const taskTable = logData.task;
  const taskTableErrors = [];
  if (!taskTable.hasTable) taskTableErrors.push('không thấy bảng có cột Task, Commit, Ai làm');
  else if (taskTable.missingColumns.length) taskTableErrors.push('thiếu cột: ' + taskTable.missingColumns.join(', '));
  const planTaskCount = plan.task.length;
  for (let num = 1; num <= planTaskCount; num++) {
    const rows = taskTable.rows.filter(h => (stripBackticks(h.Task).match(/\d+/) || [])[0] === String(num));
    if (rows.length !== 1) { taskTableErrors.push(`Task ${num}: cần đúng một dòng, có ${rows.length}`); continue; }
    const h = rows[0];
    const c = p.TASK.find(x => x.num === num);
    const code = stripBackticks(h.Commit).toLowerCase();
    if (!c || code.length < 7 || !c.hash.startsWith(code)) taskTableErrors.push(`Task ${num}: cột Commit "${stripBackticks(h.Commit)}" không khớp commit "Task ${num}"${c ? ' (' + c.hash.slice(0, 7) + ')' : ''}`);
    const doer = whoDid(h['Ai làm']);
    if (!doer) taskTableErrors.push(`Task ${num}: cột Ai làm ghi Agent hoặc Tự làm`);
    if (doer === 'Agent' && !taskTurnCount[num]) taskTableErrors.push(`Task ${num}: ghi Agent làm mà bảng làm việc với agent không có lượt Task ${num}`);
    if (doer === 'Tự làm' && taskTurnCount[num]) taskTableErrors.push(`Task ${num}: ghi Tự làm mà vẫn có lượt Task ${num} gửi agent`);
    if (!/`[^`]+`/.test(h['Lệnh kiểm đã chạy'])) taskTableErrors.push(`Task ${num}: lệnh kiểm ghi trong dấu \``);
    if (stripBackticks(h['Kết quả']).length < 3) taskTableErrors.push(`Task ${num}: chưa ghi kết quả`);
    if (!decisionOf(h['Quyết định'])) taskTableErrors.push(`Task ${num}: Quyết định ghi Giữ, Sửa hoặc Loại bỏ`);
    if (stripBackticks(h['Ghi chú']).length < 5) taskTableErrors.push(`Task ${num}: ghi chú đã đọc diff, sửa hay bỏ gì`);
  }
  if (!planTaskCount) taskTableErrors.push('chưa có plan để đối chiếu');
  k.item('Bảng kiểm từng task (AI-0): mỗi task của plan đúng một dòng, commit khớp, Ai làm khớp nhật ký, có lệnh kiểm, kết quả, quyết định, ghi chú',
    !taskTableErrors.length, taskTableErrors.join('; '));
  return k.conclude();
}

if (process.argv[1] && pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url) {
  const submission = path.resolve(process.argv[2] || path.join(PACKAGE_DIR, 'submission'));
  if (!fs.existsSync(submission)) {
    console.log(`Không thấy thư mục ${submission}. Tạo submission theo mục 3.2 của đề, hoặc ghi đường dẫn: node check.mjs duong/dan/submission`);
    process.exitCode = 1;
  } else {
    publicCheck(submission);
  }
}
