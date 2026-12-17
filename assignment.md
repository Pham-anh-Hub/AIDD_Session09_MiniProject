Tệp phát: [mini-project-1-session-09.zip]({{PACKAGE_LINK}})

# Mini project 1: Ứng dụng quản lý nhỏ, đi đủ quy trình file quy ước → spec → plan → làm theo plan (bản Antigravity)

- Môn AI-Driven Software Development (AIDD), Session 09 (Mini project 1, CLO2, CLO3). Làm cá nhân, **bài tập về nhà**.
- **Hạn nộp: trước buổi 10** (giờ cụ thể theo giảng viên). Ước lượng cho sinh viên trung bình: khoảng 3 giờ đến 3 giờ 30 phút làm bài, cộng thời gian chờ agent. Nên chia làm hai hoặc ba lần ngồi: lần đầu xong chặng 0 đến 3 (tới khi commit spec), lần sau làm plan và các task.
- Trọng số: Mini project 1 chiếm 10% điểm môn. **Chấm quy trình là chính** (80 điểm), app chạy đúng 20 điểm.
- Tầng: Bắt buộc (mục 3, chặng 0 đến 5). Nâng cao (tùy chọn, không tính điểm): mục 3.8.
- Công cụ: Antigravity IDE (agent trong IDE), Git Bash, Node 18 trở lên. Không cài plugin hay skill thêm: quy trình hỏi đáp → spec → plan nằm trong các lời giao cố định của đề, giống Session 08.
- Mức AI từng phần (ghi lại ở đầu mỗi chặng):

| Phần | Mức AI | Ai làm |
|---|---|---|
| Viết file quy ước `AGENTS.md` | AI-0 | Bạn tự viết, không nhờ agent hay công cụ AI nào |
| Brainstorm (hỏi đáp), agent viết spec | AI-2 | Agent trong Antigravity, bạn trả lời; ghi nhật ký |
| Duyệt spec, duyệt plan | AI-0 | Bạn tự đọc, tự chạy lệnh, tự sửa |
| Agent lập plan | AI-2 | Agent, trong một hội thoại mới; ghi nhật ký |
| Làm từng task theo plan | AI-2 | Agent viết mã, mỗi task một hội thoại mới; ghi nhật ký |
| Kiểm từng task trước khi commit | AI-0 | Bạn tự chạy lệnh kiểm, đọc diff, quyết định giữ, sửa hay loại bỏ |

- Kiến thức dùng: Session 01, 03 (commit trước khi giao việc, ba điểm dừng, không tin câu "đã xong"); Session 03, 04 (khung yêu cầu bốn phần, kiểm chứng bằng test, diff, chạy lại); Session 05, 06 (file quy ước `AGENTS.md` bốn phần: lệnh, cấu trúc thư mục, quy ước code, không được làm; preset quyền; mở hội thoại mới khi đổi việc); Session 07, 08 (brainstorm → spec → plan bằng lời giao cố định; spec tối thiểu; tiêu chí dạng lệnh → kết quả → mã thoát; plan task nhỏ có `Run:`, `Expected:`). Chưa học TDD và tự viết test (buổi 11): bạn **không bắt buộc** viết test; bộ test hợp đồng có sẵn và lệnh kiểm trong plan là cách kiểm từng task.

## 1. Mục tiêu

Kỹ năng:

- Tự viết file quy ước cho một repo mới nhận, trước khi giao việc nào cho agent.
- Đi trọn brainstorm → spec → plan với agent cho một ứng dụng nhỏ có phần yêu cầu chưa rõ; duyệt spec và plan như người chịu trách nhiệm.
- Giao agent làm theo plan **từng task một**, tự kiểm từng task bằng lệnh kiểm trong plan rồi mới commit; ghi nhật ký làm việc và phản biện.

Sản phẩm bàn giao (một thư mục `submission`):

- Repo của đề đã chọn, lịch sử: Khởi đầu → Quy ước → Spec → Plan → Task 1 → Task 2 → ... (mỗi task một commit).
- `AGENTS.md`, spec trong `docs/specs/`, plan trong `docs/plans/`, app chạy đúng hợp đồng và đúng spec của bạn.
- `work-log.md` (ngoài repo): làm việc với agent, duyệt spec và plan, kiểm từng task, các lượt đã gửi.

## 2. Ba đề: chọn một

Ba đề cùng một khung, cùng cách chấm. Mỗi đề là một chương trình dòng lệnh Node thuần (`node src/app.js <lệnh> ...`), dữ liệu JSON trong `data/`, có sẵn một **hợp đồng** 4 lệnh (`docs/contract.md`: kết quả in ra đúng từng chữ, câu lỗi, mã thoát) để bộ chấm chạy được app của mọi người. Ngoài hợp đồng, mỗi người yêu cầu còn một mong muốn chưa rõ: bạn brainstorm để chốt thành **ít nhất một lệnh mới** (phần mở).

| Đề | Thư mục | Người yêu cầu | Bốn lệnh của hợp đồng | Mong muốn chưa rõ (phần mở) |
|---|---|---|---|---|
| 1. Quản lý thư viện sách | `library` | Chị Ngọc, thư viện câu lạc bộ Đọc sách | `books`, `borrow`, `return`, `overdue` | Các bạn hay hỏi có sách về chủ đề nào đó không |
| 2. Chi tiêu cá nhân | `expenses` | Minh, bạn cùng ký túc xá | `add`, `list`, `total`, `delete` | Giữa tháng không biết còn tiêu được bao nhiêu |
| 3. Đặt lịch phòng họp | `room-booking` | Chị Thảo, lễ tân tầng 3 | `rooms`, `schedule`, `book`, `cancel` | Hay bị hỏi "chiều mai còn phòng nào không" |

Yêu cầu nguyên văn, tin nhắn thêm và các lời giao cố định của từng đề: `starter/requirements/<đề>.md`. Đọc hết hợp đồng của đề trước khi làm gì khác.

## 3. Mô tả và quy trình

### 3.1. Đầu vào và đầu ra

Giải nén tệp phát, được thư mục `session-09-mini-project`:

```text
assignment.md                 đề bài này
check.mjs                     script tự kiểm (Node 18+, git; không cần gói npm)
starter/
  library/ expenses/ room-booking/   ba repo mẫu, chưa có git: src/ (app.js khung, store.js, dates.js), data/,
                                     docs/contract.md, scripts/try.js, test/contract.test.js, package.json
  requirements/<đề>.md        yêu cầu, tin nhắn, lời giao cố định của từng đề
  work-log.md                 khung nhật ký
```

Lúc nhận, trong repo đề đã chọn: `npm test` chạy bộ test hợp đồng (library 18 ca, expenses 18 ca, room-booking 20 ca), chỉ 2 ca qua (in cách dùng); `node scripts/try.js` chạy app trên một bản sao của `data/` với hôm nay là 18/12/2026, in kết quả rồi dòng `mã thoát N`, dữ liệu thật không đổi. Khung `src/app.js` chỉ có hàm `run` trả cách dùng: chưa có lệnh nào.

Đầu ra:

```text
submission/
  <đề>/           repo: Khởi đầu, Quy ước, Spec, Plan, Task 1, Task 2, ...
  work-log.md     chép từ starter/work-log.md rồi ghi; không nằm trong repo
```

Lịch sử mong đợi (mã commit của bạn sẽ khác; số task theo plan của bạn, ít nhất 4):

```text
Task 5: ...      đổi mã trong src/ của task 5 (có thể thêm dòng vào AGENTS.md, đánh dấu plan)
...
Task 1: ...      đổi mã trong src/ của task 1
Plan: ...        chỉ thêm docs/plans/<đề>.md
Spec: ...        chỉ thêm docs/specs/<đề>.md (đã duyệt)
Quy ước: ...     chỉ thêm AGENTS.md
Khởi đầu: ...    tệp phát của đề
```

Mọi lệnh chạy trong **Git Bash**. Chép thư mục bài vào đường ngắn không dấu cách, ví dụ `D:\aidd-mini1` (máy không có ổ D thì dùng thư mục khác và thay đường dẫn).

### 3.2. Chặng 0. Chuẩn bị (khoảng 10 phút)

```bash
cd /d/aidd-mini1
mkdir submission
cp -r starter/library submission/library        # thay library bằng đề đã chọn
cp starter/work-log.md submission/
cd submission/library
npm test
node scripts/try.js books                       # lệnh đầu của hợp đồng đề bạn; khung chưa làm nên in cách dùng, mã thoát 1
git init
git add .
git commit -m "Khởi đầu: tệp phát library"
```

Mở thư mục repo `submission/<đề>` trong Antigravity (mở đúng thư mục repo, không mở cả `aidd-mini1`). Ghi vào đầu nhật ký: đề đã chọn, bản Antigravity, mô hình agent đang chọn, preset quyền đang dùng. Preset xem ở Settings > General > Global Permissions > Permission preset (ghi nhận trên Antigravity 1.107.0 ngày 12/12/2026; bản của bạn có thể đặt tên mục khác, không thấy thì hỏi giảng viên). Dùng **Request Review** (mặc định) cho cả bài; không đổi sang Turbo.

### 3.3. Chặng 1. File quy ước (Mức AI: AI-0, khoảng 20 phút)

Chưa mở khung agent. Đọc `docs/contract.md`, các tệp trong `src/`, `data/`, `scripts/try.js`, `package.json`. Tự viết `AGENTS.md` ở gốc repo, không nhờ AI. Antigravity đọc `AGENTS.md` ở gốc repo cho mọi hội thoại sau này, nên đây là chỗ ghi điều agent phải theo suốt bài:

- Đủ bốn phần, mỗi phần là tiêu đề `##` có ít nhất một dòng gạch đầu dòng: `## Lệnh`, `## Cấu trúc thư mục`, `## Quy ước code`, `## Không được làm`. Không quá 60 dòng có chữ.
- Lệnh và đường dẫn trong dấu `` ` `` phải có thật; có `npm test` và ít nhất một lệnh chạy app (`node scripts/try.js ...`). Tự chạy thử từng lệnh.
- Ghi điều lâu dài của repo: đọc ghi dữ liệu qua `readData`, `writeData`; hôm nay qua `today()`; câu in ra đúng hợp đồng; điều không được làm (sửa tay `data/`, sửa `test/contract.test.js` và `docs/contract.md`, cài gói npm, tự commit).

```bash
git add AGENTS.md
git commit -m "Quy ước: AGENTS.md cho repo library"
```

### 3.4. Chặng 2. Brainstorm, agent viết spec (Mức AI: AI-2, khoảng 25 phút)

1. `git status --short` không in gì. Mở một **hội thoại mới** với agent trong repo.
2. Lượt 1 gửi đúng nguyên văn lời giao mở hỏi đáp trong `starter/requirements/<đề>.md` (chép cả khối, không sửa chữ nào). Lời giao bảo agent hỏi từng câu một kèm phương án, nêu các cách làm, trình bày lại thiết kế, hỏi "Điều gì sai hoặc còn thiếu?", và chỉ ghi spec vào `docs/specs/<đề>.md` khi bạn xác nhận.
3. Mỗi lượt sau chỉ trả lời đúng câu agent vừa hỏi, hoặc chọn, sửa đề xuất agent vừa đưa; tối đa 60 từ. Trả lời theo tin nhắn thêm của đề; điều tin nhắn không nói thì bạn tự quyết thay người yêu cầu. Khi agent trình bày lại thiết kế: đúng thì trả lời ngắn để xác nhận (ví dụ "Đúng rồi, không thiếu gì. Ghi spec."), sai hay thiếu thì nói đúng chỗ đó.
4. Brainstorm từ 3 đến 8 lượt, tính cả lượt xác nhận. Lượt thứ 8 mà agent vẫn hỏi hoặc chưa ghi spec thì gửi câu chốt có sẵn.
5. Ghi mỗi lượt một dòng vào bảng 1 của nhật ký (giữ dấu ? của câu agent hỏi), chép câu đã gửi vào mục "Yêu cầu đã gửi".
6. Hộp hỏi xin quyền: đọc nguyên văn rồi mới chọn, chỉ cho phép từng lần, không chọn kiểu "luôn cho phép". Cho phép khi agent đọc tệp, tạo hoặc sửa tệp trong `docs/specs/`, chạy `node scripts/try.js`, `npm test`. Chọn No kèm một câu lý do khi agent muốn sửa `src/`, `data/`, `test/`, chạy `git commit`, `npm install`. Agent đề nghị mở trình duyệt hay dựng giao diện minh họa: trả lời không cần.
7. Agent báo đã ghi spec thì dừng hội thoại này. Chạy `git status --short`: chỉ được có tệp spec mới. Có tệp khác (agent tự sửa `src/` chẳng hạn) thì bỏ đi trước khi duyệt: tệp đã có thì `git checkout -- <tệp>`, tệp mới thì xóa; ghi chuyện đó vào bảng 1.

Điều đã ghi nhận trên Antigravity thật (12/12/2026, một lần thử, Antigravity 1.107.0, Gemini 4 Hydrogen Medium, preset Request Review): agent đọc tệp, tạo tệp mới và chạy test mà không hiện hộp hỏi nào; khung Accept all / Reject all hiện cho tệp mới tạo và không chặn agent chạy tiếp; hộp hỏi hiện khi agent chạy `git add` và `git commit`, có bốn lựa chọn ("Yes, allow this time", hai lựa chọn "always allow", "No" có ô gõ lời dặn) cùng nút Skip và Submit. Vì agent có thể tạo hay sửa tệp mà không hỏi, **`git status --short` và `git diff` là cách kiểm chắc chắn**, không dựa vào hộp hỏi. Hộp hỏi cho các lệnh khác trong bài này chưa thử trên Antigravity thật; thấy gì thì ghi đúng điều đó vào nhật ký.

### 3.5. Chặng 3. Duyệt spec (Mức AI: AI-0, khoảng 25 phút)

Không gửi gì cho agent. Tự đọc từng dòng spec, đối chiếu `docs/contract.md`, `data/`, tin nhắn của người yêu cầu, chạy thử bằng `node scripts/try.js`. Sửa tay trong chính tệp spec cho tới khi có:

- Dòng đầu ghi `Người duyệt: <tên bạn>` và `Trạng thái: đã duyệt`.
- `## User story` có câu "Là ..., mình muốn ..., để ...".
- `## Tiêu chí chấp nhận` có ít nhất 10 tiêu chí đánh số; tiêu chí chạy lệnh ghi đủ lệnh trong dấu `` ` ``, kết quả in ra đúng từng chữ trong dấu `` ` ``, mã thoát. Ít nhất 9 lệnh khác nhau, ít nhất 4 tiêu chí lỗi (mã thoát khác 0). Lệnh thử chạy bằng `node scripts/try.js`.
- Có tiêu chí cho cả bốn lệnh của hợp đồng (đúng như `docs/contract.md`) và cho lệnh mới của phần mở (ít nhất 2 tiêu chí).
- Trường hợp biên của hợp đồng và dữ liệu thật (thứ tự kiểm lỗi, mã viết thường, báo lỗi thì dữ liệu giữ nguyên, ...): hoặc có tiêu chí, hoặc ghi rõ ở Ngoài phạm vi.
- `## Ngoài phạm vi` có ít nhất 2 dòng.

Mỗi chỗ đã đọc kỹ (giữ hay sửa) ghi một dòng vào bảng 2 của nhật ký. Rồi:

```bash
git status --short                 # chỉ có tệp spec mới
git add docs/specs
git commit -m "Spec: duyệt spec library"
```

### 3.6. Chặng 4. Plan và duyệt plan (Mức AI: plan AI-2, duyệt AI-0, khoảng 20 phút)

Mở một **hội thoại mới** (spec đã nằm trong tệp, hội thoại hỏi đáp không cần nữa). Gửi đúng lời giao lập plan có sẵn của đề. Agent đọc spec, hợp đồng, `AGENTS.md`, ghi `docs/plans/<đề>.md` rồi dừng. Plan phải có:

- Dòng `**Spec:**` ghi đúng đường dẫn tệp spec đã duyệt.
- Ít nhất 4 task `### Task 1:`, `### Task 2:`, ...; không task nào ôm cả app ("làm toàn bộ", "hoàn thiện mọi trường hợp").
- Mỗi task có ít nhất một lệnh kiểm `Run:` kèm `Expected:` cụ thể (kết quả trong dấu `` ` `` hoặc khối mã, con số, `pass`/`fail`); không có câu kiểm "chạy thử thấy ổn".
- Thứ tự phụ thuộc đúng; theo file quy ước (không có bước `git commit`, `npm install`, không sửa `data/`); các tiêu chí của spec đều có lệnh kiểm trong plan.

Chưa đạt: sửa tay, hoặc gửi một lượt `Còn lỗi: ...` trong cùng hội thoại (tối đa một lượt). Ghi bảng 2. `git status --short` chỉ có tệp plan mới, rồi `git add docs/plans` và commit `"Plan: plan library"`.

### 3.7. Chặng 5. Làm theo plan, mỗi task một commit (Mức AI: làm AI-2, kiểm AI-0; khoảng 60 đến 90 phút)

Với từng task, theo đúng thứ tự trong plan:

1. `git status --short` không in gì (task trước đã commit).
2. Mở một **hội thoại mới** cho task này. Gửi lời giao làm task cố định: `Làm Task <k> trong plan <tệp plan>. Chỉ làm đúng task này, ...` (nguyên văn trong `starter/requirements/<đề>.md`). Ghi dòng `Task k` vào bảng 1.
3. Agent báo xong: **tự chạy** các lệnh `Run:` của task (và `npm test`), so với `Expected:`; đọc `git diff` và `git status --short` (tệp mới agent tạo không hiện trong `git diff`). Sai hoặc thừa: sửa tay, hoặc gửi một lượt `Còn lỗi: ...` trong cùng hội thoại (tối đa một lượt mỗi task), hoặc bỏ phần thừa.
4. Ghi một dòng vào bảng 3 (kiểm từng task): lệnh đã chạy, kết quả, quyết định `Giữ`, `Sửa` hoặc `Loại bỏ`, ghi chú.
5. Commit, tiêu đề bắt đầu bằng `Task k`:

```bash
git status --short
git add src docs AGENTS.md          # chỉ những gì task này đổi; không add data/
git commit -m "Task 3: ba quy định khi mượn"
```

6. Ghi 7 ký tự đầu mã commit (`git log --oneline -1`) vào cột Commit của bảng 3.

Commit task không được đổi `data/`, `scripts/`, `package.json`, `test/contract.test.js`, `docs/contract.md`, tệp spec đã duyệt. Task cuối nên thêm lệnh mới vào mục Lệnh của `AGENTS.md` (nếu plan có).

### 3.8. Tầng Nâng cao (tùy chọn, không tính điểm)

- Tự viết test cho lệnh mới (`test/<tên>.test.js`) trong commit của task đó, chạy bằng `npm test`.
- Chốt thêm lệnh mở thứ hai trong spec, có tiêu chí và task riêng.
- Thử app với `TODAY` khác (`TODAY=2026-12-23 node scripts/try.js ...`) và ghi vào bảng 3 trường hợp nào phải sửa.

### 3.9. Ràng buộc chung và hạn mức

- Không giao việc cho agent ở chặng 1 và chặng 3. Không sửa `data/` (thử lệnh ghi dữ liệu luôn bằng `node scripts/try.js`). Không gộp mã của các bài thực hành trước vào repo.
- Số lượt: Brainstorm 3–8, Plan 1–2, mỗi task 1–2. Với plan 6 task, cả bài khoảng 12–22 lượt.
- `work-log.md` nằm ở `submission`, không commit vào repo.

**Khi hết hạn mức** (agent báo hết hạn mức hoặc không trả lời được nữa): làm tiếp phần AI-0, không nhờ công cụ AI khác viết thay, ghi ở đầu nhật ký "hết hạn mức sau lượt n":

- Hết trong lúc brainstorm: tự viết spec từ các quyết định đã chốt theo mẫu spec Session 07, commit `Spec`.
- Hết trước khi có plan: tự viết plan theo khuôn plan Session 07 (ít nhất 4 task, mỗi task có `Run:`, `Expected:`), commit `Plan`.
- Hết khi đang làm task: tự viết mã các task còn lại theo plan, vẫn mỗi task một commit; bảng 3 ghi `Tự làm` ở cột Ai làm, bảng 1 không có lượt cho task đó.

## 4. Checklist tự kiểm

- [ ] `submission` có đúng một repo đề và `work-log.md`; `git status --short` không in gì.
- [ ] Commit đầu là tệp phát nguyên vẹn; sau đó đúng thứ tự Quy ước, Spec, Plan, Task 1, Task 2, ...
- [ ] `AGENTS.md` đủ 4 phần, không quá 60 dòng; mọi lệnh trong dấu `` ` `` chạy được.
- [ ] Spec: đã duyệt; User story; ít nhất 10 tiêu chí, 9 lệnh khác nhau, 4 tiêu chí lỗi; đủ 4 lệnh hợp đồng; ít nhất 1 lệnh mới với ít nhất 2 tiêu chí; Ngoài phạm vi ít nhất 2 dòng.
- [ ] Plan: dòng `**Spec:**` đúng; ít nhất 4 task; mỗi task có `Run:` và `Expected:` cụ thể.
- [ ] Số commit `Task k` bằng số task của plan; mỗi commit task đổi mã trong `src/`; không commit nào đổi `data/`, `test/contract.test.js`, `package.json`.
- [ ] `npm test` ở commit cuối: mọi ca qua (18/18, 18/18 hoặc 20/20).
- [ ] Ít nhất 80% tiêu chí chạy lệnh trong spec của bạn đúng khi chạy trên app (script in tiêu chí nào chưa đúng).
- [ ] Nhật ký: bảng 1 đủ lượt, lượt 1, lượt Plan, lượt đầu mỗi task đúng lời giao cố định; ít nhất 3 câu agent hỏi, 4 quyết định; bảng 2 ít nhất 4 dòng có cả Spec và Plan; bảng 3 mỗi task một dòng, mã commit khớp.
- [ ] `node check.mjs` báo mọi mục đạt.

## 5. Chấm điểm

- Tự kiểm: trong thư mục bài, `node check.mjs` (kiểm `submission`) hoặc `node check.mjs path/to/submission`. Script chạy app của bạn ở commit cuối trên bản sao dữ liệu, chạy bộ test hợp đồng gốc và các tiêu chí trong spec của chính bạn, soát lịch sử commit, `AGENTS.md`, spec, plan, nhật ký. Mỗi lần chạy mất khoảng 30 giây.
- Chấm bằng `check.mjs` và một bộ kiểm của giảng viên không công bố. Bộ đó dùng thêm ca thử chỉ dựa trên quy định đã ghi trong `docs/contract.md`, chạy lệnh kiểm của plan ở đúng commit của task, soát spec có phủ trường hợp biên của hợp đồng không, mã có chia đều theo task không, có gộp mã bài cũ không.
- Thang 100: file quy ước 10, spec 20, plan 15, lịch sử commit theo task và dữ liệu thật 15, nhật ký 10, app 20, giảng viên đọc 10 (spec đúng ý người yêu cầu, plan người khác đọc làm được, nhật ký có phản biện thật). Đạt từ 50. Chi tiết ở mục "Tiêu chí chấm chi tiết" cuối tệp.
- Không chấm theo câu chữ của agent: agent hỏi ít hay nhiều, chọn cách làm khác lời giải mẫu đều được, miễn spec, plan, mã và nhật ký cuối cùng đạt.

## 6. Nộp bài

Nén cả thư mục `submission`, **kèm thư mục `.git` của repo**, đặt tên `[Tên lớp]_AIDD_MiniProject1_[Họ tên không dấu].zip` (ví dụ `CNTT1_AIDD_MiniProject1_NguyenVanA.zip`), nộp theo hướng dẫn của giảng viên trước buổi 10. Không đưa khóa, tài khoản hay email vào bài nộp. Giảng viên có thể hỏi lại ngắn về một lượt brainstorm, một dòng duyệt hoặc một task đã sửa.

## Tiêu chí chấm chi tiết

Thang 100: **80 điểm quy trình** (file quy ước, spec, plan, lịch sử commit theo task, nhật ký, phần giảng viên đọc), **20 điểm app**. Chấm theo bằng chứng kiểm được trên thư mục `submission` nộp (lịch sử git của repo đề, tài liệu và mã ở từng commit, nhật ký), không chấm theo câu chữ của agent. Mã mục P1–P25 là 25 mục `check.mjs` in ra theo thứ tự; H1–H12 là 12 mục của bộ kiểm giảng viên. Mục 1 của mỗi bộ (repo đề là repo git có commit) là điều kiện: chưa đạt thì bài không chấm tự động được, phải nộp lại kèm thư mục `.git`.

### Phần tự động (90 điểm)

| Nhóm | Điểm | Mục tính | Cách tính |
|---|---|---|---|
| 1. File quy ước (AI-0) | 10 | P4 commit Quy ước chỉ thêm AGENTS.md; P5 bốn phần, không quá 60 dòng; P6 lệnh có thật, chạy được ở commit cuối; H9 có đủ điều cấm của đề (data/, test hợp đồng, cài gói, commit) và lệnh scripts/try.js | 10 × (số mục đạt / 4) |
| 2. Spec (agent viết, duyệt AI-0) | 20 | P7 commit Spec chỉ thêm một tệp, đã duyệt; P8 ba mục; P9 ít nhất 10 tiêu chí, 9 lệnh khác nhau, đủ khuôn; P10 ít nhất 4 tiêu chí lỗi; P11 đủ 4 lệnh hợp đồng và một lệnh mới có ít nhất 2 tiêu chí; P24 bảng duyệt; H10 phủ ít nhất 70% nhóm trường hợp biên của hợp đồng | 20 × (số mục đạt / 7) |
| 3. Plan (agent lập, duyệt AI-0) | 15 | P12 commit Plan, dẫn đúng spec; P13 ít nhất 4 task, không task ôm cả app; P14 mỗi task có Run/Expected cụ thể; P15 thứ tự phụ thuộc; H5 lệnh kiểm `node scripts/try.js` của plan khớp Expected ở đúng commit của task (ít nhất 70%); H11 plan phủ ít nhất 70% tiêu chí, theo file quy ước | 15 × (số mục đạt / 6) |
| 4. Lịch sử commit theo task, dữ liệu thật | 15 | P2 commit đầu đúng tệp phát; P3 thứ tự Quy ước, Spec, Plan, Task 1..n, không commit lạ; P16 số commit Task bằng số task, mỗi commit đổi mã; P17 commit Task không đổi data/, scripts/, package.json, test và hợp đồng, spec; P18 data/ không đổi ở mọi commit, git status sạch; H4 mỗi commit Task chạy được; H7 không gộp mã bài thực hành, không tệp src thừa; H8 không commit Task nào thêm quá 50% số dòng mã | 15 × (số mục đạt / 8) |
| 5. Nhật ký làm việc với agent và kiểm task | 10 | P21 bảng làm việc với agent, số lượt; P22 các lượt cố định đúng nguyên văn, trả lời ngắn, lượt thêm theo mẫu "Còn lỗi:"; P23 ít nhất 3 câu agent hỏi, 4 quyết định; P25 bảng kiểm từng task khớp commit và lượt; H12 có ít nhất một chỗ Sửa hoặc Loại bỏ thật, lệnh kiểm là lệnh chạy được | 10 × (số mục đạt / 5) |
| 6. App | 20 | P19 test hợp đồng công khai (8 điểm × tỉ lệ ca qua); H2 test hợp đồng ẩn (6 điểm × tỉ lệ ca qua); P20 tiêu chí của spec đúng trên app (3 điểm × tỉ lệ tiêu chí đạt); H3 đọc ghi qua APP_DATA (1,5); H6 lệnh mới đúng mọi tiêu chí (1,5) | Cộng các phần |

Làm tròn mỗi nhóm tới 0,1 điểm. **Đạt bài:** từ 50/100.

Trường hợp đặc biệt:

- Hết hạn mức (mục 3.9): spec, plan hoặc task tự làm vẫn chấm đủ nếu đạt; nhóm 5 chỉ trừ ở mục số lượt (P21) khi có ghi "hết hạn mức" ở đầu nhật ký và cột Ai làm ghi `Tự làm` đúng.
- Một lỗi kéo theo nhiều mục (ví dụ gộp hai task vào một commit làm lệch P3, P16, P25): trừ ở mọi mục đó; không trừ thêm ở nhóm 7.
- Agent tự commit (bạn cho phép khi agent xin chạy `git commit`): lịch sử có commit lạ, P3 chưa đạt. Môn chưa dạy sửa lịch sử git; giảng viên có thể chỉ trừ mục đó nếu nhật ký ghi rõ.
- App chạy đúng mà quy trình sai (ví dụ một commit chứa cả app): app vẫn được điểm nhóm 6, nhóm 3, 4, 5 mất điểm. Mini project chấm quy trình là chính.
- Nghi bài tự viết spec rồi ghi là agent viết, hoặc nhật ký không khớp phiên thật: giảng viên hỏi lại ngắn về một lượt; nếu đúng, nhóm 5 tính 0.

### Nhóm 7: giảng viên đọc (10 điểm)

| Ý | Điểm | Đạt khi |
|---|---|---|
| Spec đúng ý người yêu cầu | 4 | Lệnh mới giải đúng mong muốn chưa rõ của đề (đọc tin nhắn thêm); quyết định trong spec dẫn được về tin nhắn hoặc dữ liệu; ngoài phạm vi chặn được việc agent tự làm thêm |
| Plan người khác đọc làm được | 3 | Một bạn khác cầm plan làm được từng task mà không hỏi: task nói rõ tệp, hàm, câu in ra; không có "xử lý các trường hợp còn lại" |
| Nhật ký có phản biện thật | 3 | Bảng duyệt chỉ ra chỗ cụ thể (số tiêu chí, task) và lý do dẫn hợp đồng, dữ liệu; bảng kiểm task có lệnh đã chạy, kết quả thật; chỗ Sửa, Loại bỏ nói được vì sao; lượt "Còn lỗi" nêu bằng chứng |
