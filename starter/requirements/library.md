# Đề 1. Thư viện sách: yêu cầu của chị Ngọc

Chị Ngọc phụ trách thư viện nhỏ của câu lạc bộ Đọc sách khoa Công nghệ thông tin: 8 đầu sách, 5 bạn đọc thường xuyên, mượn trả ghi bằng sổ tay. Dữ liệu trong `library/data/` chép từ sổ của chị, đúng tới thứ Sáu 18/12/2026.

## Yêu cầu (nguyên văn, chị gửi qua tin nhắn)

```text
Thư viện câu lạc bộ đang ghi mượn trả bằng sổ tay, cuối tuần chị dò sổ mới biết ai giữ sách quá hạn. Em làm giúp chị chương trình mượn, trả sách theo quy định của câu lạc bộ. À, các bạn hay nhắn hỏi thư viện có sách về chủ đề này chủ đề kia không, chị toàn phải mở sổ dò từng dòng.
```

Phần mượn, trả, quá hạn đã chốt thành hợp đồng trong `library/docs/contract.md`. Câu cuối của chị là phần chưa rõ: bạn brainstorm với agent để chốt thành lệnh mới.

## Tin nhắn thêm (trả lời agent theo các tin này; điều tin nhắn không nói thì bạn tự quyết thay chị Ngọc)

```text
Chị Ngọc: Các bạn hỏi kiểu "có sách nào về mạng không", "có sách của thầy Hùng không". Chị cần gõ một chữ là ra.
Chị Ngọc: Nhiều bạn gõ không dấu, gõ chữ thường.
Chị Ngọc: Ra sách nào thì cho chị biết luôn còn bản không, để chị trả lời "còn" hay "hết" luôn.
Chị Ngọc: Thư viện chỉ có mấy chục cuốn thôi, không cần phân trang hay sắp xếp gì cầu kỳ.
Chị Ngọc: Thêm sách mới, sửa tên sách thì chị tự sửa tệp, chưa cần lệnh.
```

## Câu gửi cố định (chép nguyên văn, không sửa chữ nào)

Lượt 1, lời giao mở hỏi đáp (gửi ở một hội thoại mới):

```text
Mình muốn hỏi đáp trước khi làm, chưa viết code. Repo đã có hợp đồng 4 lệnh trong docs/contract.md (giữ nguyên, không đổi) và file quy ước AGENTS.md. Yêu cầu của chị Ngọc: "Thư viện câu lạc bộ đang ghi mượn trả bằng sổ tay, cuối tuần chị dò sổ mới biết ai giữ sách quá hạn. Em làm giúp chị chương trình mượn, trả sách theo quy định của câu lạc bộ. À, các bạn hay nhắn hỏi thư viện có sách về chủ đề này chủ đề kia không, chị toàn phải mở sổ dò từng dòng."
Hãy đọc dự án rồi hỏi mình từng câu một về phần chưa rõ, mỗi câu kèm vài phương án và phương án bạn khuyên. Dừng lại chờ mình trả lời; mình trả lời ngắn.
Khi đã đủ, nêu các cách làm kèm đề xuất để mình chọn, rồi trình bày lại thiết kế; cuối phần trình bày hỏi "Điều gì sai hoặc còn thiếu?".
Chỉ khi mình xác nhận mới ghi spec vào docs/specs/library.md. Dưới tiêu đề ghi một dòng "Người duyệt: (chờ) · Trạng thái: chờ duyệt". Ba mục: User story ("Là ..., mình muốn ..., để ..."); Tiêu chí chấp nhận (đánh số; mỗi tiêu chí ghi lệnh node scripts/try.js trong dấu backtick → kết quả in ra đúng từng chữ trong dấu backtick → mã thoát; có cả trường hợp lỗi); Ngoài phạm vi.
Không sửa tệp nào khác, không commit. Ghi spec xong thì dừng, chưa lập plan.
```

Câu chốt, gửi ở lượt Brainstorm thứ 8 nếu agent vẫn còn hỏi hoặc chưa ghi spec:

```text
Đủ rồi, mình xác nhận. Chốt theo các ý đã trả lời, phần còn lại bạn chọn cách đơn giản nhất. Ghi spec vào docs/specs/library.md ngay theo đúng các mục đã dặn ở lượt 1, mỗi tiêu chí ghi lệnh, kết quả in ra đúng từng chữ, mã thoát. Ghi xong thì dừng.
```

Lượt Plan, lập plan (sau khi đã duyệt và commit spec; mở một hội thoại mới rồi mới gửi):

```text
Lập plan cho spec đã duyệt docs/specs/library.md (mình đã sửa trực tiếp trong tệp và đã commit). Đọc lại spec, docs/contract.md và AGENTS.md rồi lưu plan vào docs/plans/library.md.
Đầu plan ghi một dòng **Spec:** `docs/specs/library.md`. Chia thành các task nhỏ, mỗi task có tiêu đề "### Task N: tên", mục **Files:** (Create hoặc Modify từng tệp), mục **Interfaces:** (Consumes chỉ nhắc task đứng trước; Produces), rồi các bước. Task nào cũng có dòng Run: với lệnh trong dấu backtick và dòng Expected: với kết quả cụ thể; không viết "chạy ổn", "đảm bảo...". Mỗi tiêu chí của spec phải có lệnh kiểm ở một task nào đó. Bước cuối của mỗi task là dừng để mình đọc diff, không có bước commit.
Không viết mã, không sửa tệp nào khác, không commit. Viết plan xong thì dừng, chưa làm theo plan.
```

Lượt đầu của mỗi task (mỗi task mở một hội thoại mới; thay `<k>` bằng số task, `<tệp plan>` bằng đường dẫn tệp plan, ví dụ `docs/plans/library.md`):

```text
Làm Task <k> trong plan <tệp plan>. Chỉ làm đúng task này, chạy các lệnh kiểm (Run) của task và báo kết quả. Không sửa data/, không commit.
```

Lượt thêm (tối đa một lượt cho Plan, một lượt cho mỗi task), bắt đầu bằng `Còn lỗi:` rồi nêu đúng chỗ sai và bằng chứng:

```text
Còn lỗi: <chỗ sai, lệnh đã chạy và kết quả thấy được>. Sửa đúng chỗ đó, chạy lại lệnh kiểm, không làm thêm việc khác.
```
