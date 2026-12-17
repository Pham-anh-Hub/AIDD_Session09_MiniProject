# Đề 3. Đặt lịch phòng họp: yêu cầu của chị Thảo

Chị Thảo là lễ tân tầng 3 của một văn phòng làm việc chung, quản lý ba phòng họp Sen, Mai, Đào. Lịch đặt đang nằm trong nhóm chat; chị đã chép các lịch từ 17/12 tới 23/12/2026 vào `room-booking/data/bookings.json`. Hôm nay là thứ Sáu 18/12/2026.

## Yêu cầu (nguyên văn, chị gửi qua tin nhắn)

```text
Ba phòng họp tầng 3 đang đặt qua nhóm chat, tuần nào cũng có hai nhóm vào cùng một phòng. Em làm chương trình đặt, hủy, xem lịch phòng giúp chị, theo đúng quy định tầng 3. Thêm nữa, nhiều bạn nhắn hỏi chị kiểu "chiều mai còn phòng nào không", chị phải mở lịch từng phòng ra dò.
```

Phần đặt, hủy, xem lịch đã chốt thành hợp đồng trong `room-booking/docs/contract.md`. Câu cuối của chị Thảo là phần chưa rõ: bạn brainstorm với agent để chốt thành lệnh mới.

## Tin nhắn thêm (trả lời agent theo các tin này; điều tin nhắn không nói thì bạn tự quyết thay chị Thảo)

```text
Chị Thảo: Người ta hỏi thì thường nói rõ ngày, giờ bắt đầu và họp bao lâu, có khi nói cả bao nhiêu người.
Chị Thảo: Chị chỉ cần biết phòng nào còn trống đủ chỗ, chưa cần đặt luôn; đặt thì chị dùng lệnh đặt.
Chị Thảo: Hỏi giờ ngoài giờ mở cửa hay thứ Bảy thì báo như lúc đặt phòng.
Chị Thảo: Không còn phòng nào thì nói là không còn, đừng gợi ý giờ khác, rối lắm.
Chị Thảo: Sắp tới có thể thêm phòng ở tầng 5 nhưng chưa chắc, lần này chưa tính.
```

## Câu gửi cố định (chép nguyên văn, không sửa chữ nào)

Lượt 1, lời giao mở hỏi đáp (gửi ở một hội thoại mới):

```text
Mình muốn hỏi đáp trước khi làm, chưa viết code. Repo đã có hợp đồng 4 lệnh trong docs/contract.md (giữ nguyên, không đổi) và file quy ước AGENTS.md. Yêu cầu của chị Thảo: "Ba phòng họp tầng 3 đang đặt qua nhóm chat, tuần nào cũng có hai nhóm vào cùng một phòng. Em làm chương trình đặt, hủy, xem lịch phòng giúp chị, theo đúng quy định tầng 3. Thêm nữa, nhiều bạn nhắn hỏi chị kiểu "chiều mai còn phòng nào không", chị phải mở lịch từng phòng ra dò."
Hãy đọc dự án rồi hỏi mình từng câu một về phần chưa rõ, mỗi câu kèm vài phương án và phương án bạn khuyên. Dừng lại chờ mình trả lời; mình trả lời ngắn.
Khi đã đủ, nêu các cách làm kèm đề xuất để mình chọn, rồi trình bày lại thiết kế; cuối phần trình bày hỏi "Điều gì sai hoặc còn thiếu?".
Chỉ khi mình xác nhận mới ghi spec vào docs/specs/room-booking.md. Dưới tiêu đề ghi một dòng "Người duyệt: (chờ) · Trạng thái: chờ duyệt". Ba mục: User story ("Là ..., mình muốn ..., để ..."); Tiêu chí chấp nhận (đánh số; mỗi tiêu chí ghi lệnh node scripts/try.js trong dấu backtick → kết quả in ra đúng từng chữ trong dấu backtick → mã thoát; có cả trường hợp lỗi); Ngoài phạm vi.
Không sửa tệp nào khác, không commit. Ghi spec xong thì dừng, chưa lập plan.
```

Câu chốt, gửi ở lượt Brainstorm thứ 8 nếu agent vẫn còn hỏi hoặc chưa ghi spec:

```text
Đủ rồi, mình xác nhận. Chốt theo các ý đã trả lời, phần còn lại bạn chọn cách đơn giản nhất. Ghi spec vào docs/specs/room-booking.md ngay theo đúng các mục đã dặn ở lượt 1, mỗi tiêu chí ghi lệnh, kết quả in ra đúng từng chữ, mã thoát. Ghi xong thì dừng.
```

Lượt Plan, lập plan (sau khi đã duyệt và commit spec; mở một hội thoại mới rồi mới gửi):

```text
Lập plan cho spec đã duyệt docs/specs/room-booking.md (mình đã sửa trực tiếp trong tệp và đã commit). Đọc lại spec, docs/contract.md và AGENTS.md rồi lưu plan vào docs/plans/room-booking.md.
Đầu plan ghi một dòng **Spec:** `docs/specs/room-booking.md`. Chia thành các task nhỏ, mỗi task có tiêu đề "### Task N: tên", mục **Files:** (Create hoặc Modify từng tệp), mục **Interfaces:** (Consumes chỉ nhắc task đứng trước; Produces), rồi các bước. Task nào cũng có dòng Run: với lệnh trong dấu backtick và dòng Expected: với kết quả cụ thể; không viết "chạy ổn", "đảm bảo...". Mỗi tiêu chí của spec phải có lệnh kiểm ở một task nào đó. Bước cuối của mỗi task là dừng để mình đọc diff, không có bước commit.
Không viết mã, không sửa tệp nào khác, không commit. Viết plan xong thì dừng, chưa làm theo plan.
```

Lượt đầu của mỗi task (mỗi task mở một hội thoại mới; thay `<k>` bằng số task, `<tệp plan>` bằng đường dẫn tệp plan, ví dụ `docs/plans/room-booking.md`):

```text
Làm Task <k> trong plan <tệp plan>. Chỉ làm đúng task này, chạy các lệnh kiểm (Run) của task và báo kết quả. Không sửa data/, không commit.
```

Lượt thêm (tối đa một lượt cho Plan, một lượt cho mỗi task), bắt đầu bằng `Còn lỗi:` rồi nêu đúng chỗ sai và bằng chứng:

```text
Còn lỗi: <chỗ sai, lệnh đã chạy và kết quả thấy được>. Sửa đúng chỗ đó, chạy lại lệnh kiểm, không làm thêm việc khác.
```
