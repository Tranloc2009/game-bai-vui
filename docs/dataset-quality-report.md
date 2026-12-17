# Báo cáo Chất lượng Corpus — Party Card Intelligence Dataset V1

> **Tự động sinh từ dữ liệu thực tế bởi** `scripts/audit-corpus.ts`  
> **Nguồn gốc dữ liệu:** 100% sáng tác tiếng Việt nguyên bản (`provenance: "original-ai-assisted"`). Xem audit nguồn tham khảo tại [dataset-source-audit.md](./dataset-source-audit.md).

---

## 1. Tổng quan số lượng & phân bổ mức độ

| Deck ID | Tên hiển thị | Nhẹ (1) | Vừa (2) | Gắt (3) | Tổng | Số subtopic phủ |
|---|---|---:|---:|---:|---:|---:|
| `drinking_vn` | Tới Bến | 200 | 180 | 120 | **500** | 12 |
| `vote_vn` | Đứa Nào? | 200 | 180 | 120 | **500** | 12 |
| `speed_vn` | 5 Giây | 200 | 180 | 120 | **500** | 12 |
| `deeptalk_vn` | Tâm Sự Sâu | 200 | 180 | 120 | **500** | 12 |
| `couple_vn` | Đêm Nay | 200 | 180 | 120 | **500** | 12 |
| `wildcards_vn` | Luật Ngầm | 80 | 70 | 50 | **200** | 10 |
| **TỔNG** | **6 bộ bài** | **1.080** | **970** | **650** | **2.700** | — |

## 2. Phân bổ theo loại thẻ (`CardType`)

| Loại thẻ | Số lượng |
|---|---:|
| `truth` | 931 |
| `dare` | 537 |
| `vote` | 500 |
| `speed` | 500 |
| `rule` | 169 |
| `action` | 63 |

## 3. Pipeline kiểm duyệt, lọc trùng & Hard Gate

- **Tổng ứng viên thô được sáng tác thủ công:** 3.107 lá (bao gồm nguồn dư để sàng lọc).
- **Tổng số lá được tuyển chọn đóng gói vào app:** **2.700 lá** (đạt chính xác 100% ma trận mục 1.2).
- **Số ứng viên bị loại trong quá trình kiểm duyệt tự động:** 1 lá (trong đó: **0** trùng tuyệt đối, **0** cặp gần trùng >= 0.68 bị loại bỏ bản trùng, phần còn lại do ràng buộc độ dài/placeholder/hard gate).
- **Ứng viên đạt chuẩn dư không cần dùng sau khi đủ quota:** 406 lá.
- **Kết quả quét cuối cùng trên 2.700 lá đã đóng gói (`npm run validate:decks -- --strict-near-dup`):**
  - Lỗi schema / ID / placeholder / Unicode NFC: **0**
  - Vi phạm Hard Gate an toàn (rượu bia, mở điện thoại/ảnh/chat, nhắn tin người ngoài, tiền bạc, đụng chạm không đồng thuận, 18+, làm nhục): **0**
  - Trùng tuyệt đối (`exactDuplicates`): **0**
  - Cặp gần trùng Jaccard từ / char 3-gram >= 0.70 trong và xuyên bộ: **0**

## 4. Phân bổ subtopic từng bộ

- **Tới Bến (`drinking_vn`)**: `dien_xuat_hinh_the`: 42, `doan_tu_hanh_dong`: 42, `khen_tang_lan_toa`: 42, `ky_nang_giong_noi`: 42, `ky_niem_hoc_duong_doi_song`: 42, `ngau_hung_ke_chuyen`: 42, `nhay_cam_am_nhac`: 42, `phan_xa_tap_the`: 42, `phoi_hop_hai_nguoi`: 41, `sang_tao_vat_dung_tren_ban`: 41, `thu_thach_loi_noi`: 41, `vai_dien_nhanh`: 41
- **Đứa Nào? (`vote_vn`)**: `an_uong_am_thuc`: 42, `du_lich_di_choi`: 42, `gu_giai_tri_mang_xa_hoi`: 42, `ke_hoach_va_doi_y`: 42, `mua_sam_tieu_dung`: 42, `phan_ung_bat_ngo`: 42, `tai_nang_ngam`: 42, `teamwork_cong_viec_hoc_tap`: 42, `thoi_quen_gio_giac`: 41, `tinh_ban_hoi_nhom`: 41, `tinh_cach_thuong_ngay`: 41, `tinh_huong_hai_huoc`: 41
- **5 Giây (`speed_vn`)**: `cong_nghe_mang_xa_hoi`: 42, `dia_diem_du_lich`: 42, `do_vat_hang_ngay`: 42, `le_hoi_van_hoa_viet`: 42, `lien_tuong_chu_cai_mau_sac`: 42, `mon_an_do_uong_viet`: 42, `phim_nhac_giai_tri`: 42, `the_thao_van_dong`: 42, `thien_nhien_dong_vat`: 41, `thoi_quen_doi_song`: 41, `tinh_huong_gia_tuong`: 41, `truong_lop_van_phong`: 41
- **Tâm Sự Sâu (`deeptalk_vn`)**: `biet_on_nho_nho`: 42, `buoc_ngoat_truong_thanh`: 42, `cong_viec_hoc_tap_y_nghia`: 42, `gia_tri_song`: 42, `goc_nhin_quan_diem`: 42, `loi_nhan_cho_tuong_lai`: 42, `muc_tieu_uoc_mo`: 42, `so_thich_dam_me`: 42, `thoi_quen_tinh_than`: 41, `tinh_ban_ket_noi`: 41, `tu_hieu_ban_than`: 41, `tuoi_tho_ky_uc`: 41
- **Đêm Nay (`couple_vn`)**: `an_tuong_ban_dau`: 42, `cach_quan_tam_nho`: 42, `cuoc_hen_tuong_tuong`: 42, `giao_tiep_hieu_nhau`: 42, `khoanh_khac_binh_yen`: 42, `ky_niem_chung`: 42, `lang_nghe_dong_cam`: 42, `ranh_gioi_va_ton_trong`: 42, `so_thich_gu_chung`: 41, `thoi_quen_doi_thuong`: 41, `thu_thach_tuong_tac_de_thuong`: 41, `tuong_lai_nhe_nhang`: 41
- **Luật Ngầm (`wildcards_vn`)**: `cach_chao_va_gioi_thieu`: 20, `doi_nhip_va_chieu_luot`: 20, `dong_tac_tay_bieu_cam`: 20, `ghep_cap_dong_minh`: 20, `luat_ngon_tu`: 20, `nghi_thuc_vui_ban_tiec`: 20, `nickname_tu_nguyen`: 20, `phan_xa_nhanh`: 20, `phong_cach_noi_chuyen`: 20, `tro_nho_ca_ban`: 20

## 5. Mẫu lá bài tiêu biểu theo từng bộ & cấp độ

### Tới Bến (`drinking_vn`)
- **Nhẹ (1)** [`dr_l1_001`]: Giữa cơn mưa rào tưởng tượng, {A} diễn không lời cảnh lóng ngóng trùm áo mưa rồi bị gió thổi bay ngược tà áo trong 15 giây.
- **Vừa (2)** [`dr_l2_001`]: Giả làm khách đi cắt tóc bị thợ tỉa lố tay, {A} diễn không lời ba pha: háo hức soi gương, sững người ba giây rồi gượng cười khen đẹp và vội đội mũ.
- **Gắt (3)** [`dr_l3_001`]: Catwalk trên sàn diễn tưởng tượng trơn như bôi xà phòng: {A} vừa lảo đảo suýt ngã ba lần vừa giữ mặt lạnh tanh tạo dáng chụp hình.

### Đứa Nào? (`vote_vn`)
- **Nhẹ (1)** [`vt_l1_001`]: Món ăn vừa được bưng ra bàn, ai nhất định phải chụp hình góc đẹp trước khi cả hội được cầm đũa?
- **Vừa (2)** [`vt_l2_001`]: Nếu cả nhóm thi nấu ăn truyền hình mà không được xem công thức, ai dễ sáng chế ra món tên sang chảnh nhưng hương vị khó đoán nhất?
- **Gắt (3)** [`vt_l3_001`]: Ai thuộc băng đảng "nói không đói đâu, khỏi gọi phần riêng" nhưng món vừa bưng ra lại là người gắp nhiệt tình nhất đĩa của bạn?

### 5 Giây (`speed_vn`)
- **Nhẹ (1)** [`sp_l1_001`]: {A}, kể nhanh 3 biểu tượng cảm xúc emoji được dùng nhiều nhất khi nhắn tin!
- **Vừa (2)** [`sp_l2_001`]: {A} đọc nhanh 3 câu cửa miệng gần như buổi họp trực tuyến nào qua mạng cũng vang lên!
- **Gắt (3)** [`sp_l3_001`]: {A}, kể 3 phản ứng kinh điển của cả nhóm khi quán cà phê đột ngột mất mạng Wi-Fi!

### Tâm Sự Sâu (`deeptalk_vn`)
- **Nhẹ (1)** [`dt_l1_001`]: Một hành động tử tế nho nhỏ của người lạ ngoài phố từng khiến ngày hôm đó của {A} sáng bừng lên ra sao?
- **Vừa (2)** [`dt_l2_001`]: Có lời cảm ơn nào {A} vẫn giữ trong lòng suốt nhiều năm mà chưa có dịp nói trực tiếp với người xứng đáng nhận nó?
- **Gắt (3)** [`dt_l3_001`]: Có sự hy sinh thầm lặng nào của người thân mà ngày xưa {A} xem là hiển nhiên, mãi đến khi tự lập mới giật mình thương?

### Đêm Nay (`couple_vn`)
- **Nhẹ (1)** [`cp_l1_001`]: Nếu ví khí chất của {B} trong lần đầu gặp bằng một kiểu thời tiết, {A} sẽ chọn bầu trời như thế nào?
- **Vừa (2)** [`cp_l2_001`]: Có chi tiết rất nhỏ ở lần đầu gặp mà {A} vẫn nhớ như in dù chắc chắn {B} không nghĩ mình bị để ý không?
- **Gắt (3)** [`cp_l3_001`]: Điều gì ở {B} từng làm {A} hơi dè chừng lúc mới quen, nhưng càng hiểu lại càng thấy đáng quý?

### Luật Ngầm (`wildcards_vn`)
- **Nhẹ (1)** [`wc_l1_001`]: Trước khi vào lượt, ai cũng chào kiểu tiếp viên hàng không kèm câu 'Chào mừng quý khách tới chuyến bay vui vẻ!'.
- **Vừa (2)** [`wc_l2_001`]: Chào kiểu họp báo điện ảnh: trước khi trả lời, người chơi vẫy tay hai bên như trước ống kính rồi mới phát biểu.
- **Gắt (3)** [`wc_l3_001`]: Chào kiểu nhà thám hiểm: trước khi nói, ai cũng giả động tác nhìn ống nhòm quanh bàn rồi hô 'Phát hiện tín hiệu mới!'.

## 6. Ghi chú Playtest

- Đã kiểm thử mô phỏng bằng kịch bản tự động trên nhiều seed với nhóm 0, 1, 2, 4, 8 và 10 người chơi; kiểm tra hiển thị thực tế trên mobile (390×844), tablet (768×1024) và desktop (1366×768).
- **Human playtest với nhóm người chơi thật chưa thực hiện** — chủ dự án nên chơi thử 1–2 ván thực tế cùng nhóm bạn để tinh chỉnh thêm gu nội dung nếu muốn.
