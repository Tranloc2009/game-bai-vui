# Bốc Bài — Party Card Table Mode (Offline-First PWA)

Ứng dụng web/PWA bốc bài chơi nhóm **Table Mode / Pass & Play** tối ưu cho **1 điện thoại hoặc máy tính bảng đặt giữa bàn** — không tài khoản, không backend, không phòng mạng, hoạt động offline 100% sau lần tải đầy đủ đầu tiên.

## Tính năng cốt lõi

- **6 bộ bài tiếng Việt nguyên bản (2.700 lá đã kiểm duyệt):**
  - **Tới Bến (`drinking_vn`, 500 lá):** Thử thách vui, diễn xuất, sáng tạo, phối hợp hai người — làm hoặc chọn hình phạt vui vô hại / bỏ qua miễn phí (không cổ vũ rượu bia).
  - **Đứa Nào? (`vote_vn`, 500 lá):** Cả bàn đếm `3 – 2 – 1 Chỉ tay!` với overlay toàn màn hình và ghi điểm tùy chọn (hỗ trợ hòa / không ghi điểm).
  - **5 Giây (`speed_vn`, 500 lá):** Che tuyệt đối nội dung khỏi DOM/accessibility tree trước khi bấm bắt đầu, chạy đồng hồ deadline 5 giây chính xác kèm tiếng bíp & chuông hết giờ.
  - **Tâm Sự Sâu (`deeptalk_vn`, 500 lá):** Hỏi chuyện mở lòng với chế độ tăng dần chiều sâu `Nhẹ → Vừa → Gắt` khi chơi đơn bộ.
  - **Đêm Nay (`couple_vn`, 500 lá):** Kết nối nhẹ nhàng, tinh tế cho cặp đôi hoặc hai người đang tìm hiểu nhau.
  - **Luật Ngầm (`wildcards_vn`, 200 lá):** Toggle trộn riêng (~13% xấp bài), ghim tối đa 2 luật song song với vòng đời đếm lượt chuẩn xác và thay thế FIFO.
- **Engine chính xác & công bằng:**
  - Trộn bộ (Mix Deck), lọc mức độ (Nhẹ / Vừa / Gắt), tùy chọn độ dài xấp bài (`Tất cả`, `30`, `60`, `100` lá) không hoàn lại.
  - Fisher–Yates shuffle không lặp thẻ trong cùng một ván.
  - Shuffle Bag xoay vòng tên `{A}` công bằng theo chu kỳ, không lặp người ở ranh giới chu kỳ (khi >= 2 người), `{B} ≠ {A}` phân bổ đều; fallback tự nhiên khi chơi 0 hoặc 1 người.
  - Undo 1 bước hoàn tác trọn vẹn snapshot (thống kê, luật ngầm, túi người chơi, lịch sử, phase timer) và giữ độc lập danh sách bookmark.
- **Tiện ích bàn tiệc trên trình duyệt:**
  - Lưu phiên tự động vào `localStorage` (`card_party_active_session`), resume chuẩn xác sau F5/đóng mở lại, phát hiện xung đột nhiều tab, chống crash khi bộ nhớ bị khóa hoặc dữ liệu lỗi.
  - Âm thanh tổng hợp bằng Web Audio API (không cần file MP3 ngoài) + Rung phản hồi + Giữ sáng màn hình (Screen Wake Lock API) với fallback an toàn.
  - Font **Be Vietnam Pro** self-hosted (`@fontsource/be-vietnam-pro`), zero CDN runtime.

## Cài đặt & Chạy dự án

Yêu cầu: Node.js 20+ và npm.

```bash
# Cài dependencies theo lockfile
npm ci

# Kiểm duyệt toàn bộ 2.700 lá bài (schema, quota, Hard Gate, exact & near-duplicate)
npm run validate:decks

# Kiểm tra kiểu TypeScript & lint
npm run typecheck
npm run lint

# Chạy toàn bộ unit & integration test (Vitest)
npm test

# Chạy dev server
npm run dev

# Build production (tự động chạy validate:decks -> tsc -b -> vite build + PWA Service Worker)
npm run build

# Chạy production preview tại http://127.0.0.1:4173
npm run preview
```

> Lưu ý trên Windows PowerShell nếu ExecutionPolicy chặn `npm.ps1`, dùng `npm.cmd` (VD: `npm.cmd run build`).

## Hoạt động Offline & Giới hạn trình duyệt

- **Lần truy cập đầu tiên** cần kết nối mạng để trình duyệt tải bundle, dữ liệu 2.700 lá bài, font chữ self-hosted và kích hoạt Service Worker (`vite-plugin-pwa`). Sau khi Service Worker cài đặt hoàn tất, ứng dụng hoạt động **offline 100%** kể cả khi reload trang.
- Service Worker dùng chiến lược cập nhật an toàn (`registerType: 'prompt'`): **không bao giờ tự reload giữa ván đang chơi**, chỉ hiện thông báo cập nhật ở màn hình Lobby hoặc Recap.
- **Môi trường hỗ trợ Service Worker & Wake Lock:** Yêu cầu `https://` hoặc `http://localhost` / `http://127.0.0.1` (Secure Context).
- **Screen Wake Lock API:** Một số trình duyệt cũ hoặc chế độ tiết kiệm pin trên iOS/Android có thể từ chối giữ sáng; nút giữ sáng hiển thị đúng trạng thái thực tế và không cản trở ván chơi.
- **Web Audio API & Vibration API:** AudioContext chỉ khởi tạo sau tương tác trực tiếp đầu tiên của người chơi; iOS Safari không hỗ trợ `navigator.vibrate` (ứng dụng bỏ qua an toàn).
- **Native Share (`navigator.share`):** Nút chia sẻ ở màn hình Recap chỉ hiện trên trình duyệt hỗ trợ, ẩn hoàn toàn nếu không khả dụng.

## Thêm bộ bài mới hoặc chỉnh sửa thuật toán

- **Cập nhật / biên tập dữ liệu bài:**
  1. Biên soạn các batch JSON trong `data/audit/batches/` theo chuẩn `data/audit/taxonomy.json`.
  2. Chạy `npm run audit:decks` để kiểm duyệt Hard Gate, loại trùng lặp gần (Jaccard từ & char 3-gram < 0.70), biên dịch ra `src/data/decks/*.ts` và cập nhật `docs/dataset-quality-report.md`.
  3. Xác nhận lại bằng `npm run validate:decks`.
- **Kiến trúc Game Engine thuần (`src/engine/`):**
  - `deckBuilder.ts`: Lọc mức độ, trộn bộ, tỷ lệ Wildcards (~13%), Fisher–Yates, Deep Talk tăng dần.
  - `playerBag.ts`: Thuật toán Shuffle Bag gán `{A}`/`{B}` công bằng.
  - `activeRules.ts`: Vòng đời Luật ngầm (kích hoạt sau lượt đọc, đếm ngược, FIFO tối đa 2 luật).
  - `sessionReducer.ts`: State machine ván chơi, idempotency guard, Undo 1 bước.
  - `textFormatter.ts`: Thay placeholder thuần chuỗi an toàn & validator input.
  - `recap.ts`: Tính danh hiệu tích cực, xử lý đồng hạng & chế độ 0 người chơi.
  - `validateDecks.ts`: Bộ kiểm duyệt Zod + Hard Gate + similarity cho corpus.

## Tài liệu kiểm chứng nội dung

- Audit nguồn tham khảo & bản quyền: [`docs/dataset-source-audit.md`](./docs/dataset-source-audit.md)
- Báo cáo chất lượng corpus 2.700 lá: [`docs/dataset-quality-report.md`](./docs/dataset-quality-report.md)
