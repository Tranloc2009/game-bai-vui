import type { Deck } from '../../types/game';

export const WILDCARDS_DECK: Deck = {
  "id": "wildcards_vn",
  "name": "Luật Ngầm",
  "subtitle": "Luật ngầm: cả hội hóa meme!",
  "category": "wildcard",
  "themeColor": "#10B981",
  "accentGradient": "from-emerald-500 to-teal-600",
  "icon": "Zap",
  "cards": [
    {
      "id": "wc_l1_001",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 1,
      "text": "Cứ tới lượt là chào kiểu tiếp viên: «Chào mừng lên chuyến bay tới căn tin!».",
      "requiresPlayers": 0,
      "durationTurns": 6
    },
    {
      "id": "wc_l1_002",
      "deckId": "wildcards_vn",
      "type": "action",
      "level": 1,
      "text": "Ủa alo, quay xe! Đổi chiều chơi ngay từ lượt kế tiếp.",
      "requiresPlayers": 0,
      "actionEffect": "reverse_direction"
    },
    {
      "id": "wc_l1_003",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 1,
      "text": "Bật mode thuyết trình nhóm: nói câu nào minh họa bằng tay câu đó.",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l1_004",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 1,
      "text": "{A} gật đầu là tín hiệu để {B} đáp «Chốt đơn!», kể cả lúc chẳng liên quan.",
      "requiresPlayers": 2,
      "durationTurns": 6
    },
    {
      "id": "wc_l1_005",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 1,
      "text": "Cấm nói «không». Lỡ mồm thì tìm cách diễn đạt mới ngay.",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l1_006",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 1,
      "text": "Xong mỗi lá, cả bàn vỗ tay tí hon như khán giả trong thư viện.",
      "requiresPlayers": 0,
      "durationTurns": 6
    },
    {
      "id": "wc_l1_007",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 1,
      "text": "Phong {A} làm «Chủ tịch hội ăn vặt». Gọi sai chức vụ thì khen chủ tịch một câu.",
      "requiresPlayers": 1,
      "durationTurns": 6
    },
    {
      "id": "wc_l1_008",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 1,
      "text": "{A} chạm mũi là cả bàn bắt chước. Ai chậm nhất kể món khoái khẩu ở căn tin.",
      "requiresPlayers": 1,
      "durationTurns": 4
    },
    {
      "id": "wc_l1_009",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 1,
      "text": "Chế độ lén tám trong giờ tự học: cả bàn nói nhỏ mà vẫn rõ.",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l1_010",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 1,
      "text": "Thấy ai chống cằm, hô «Sắp ngủ gật kìa!». Không tính khi người ấy đang định trả lời.",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l1_011",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 1,
      "text": "Mỗi lần lên tiếng, mở đầu kiểu đọc bản tin: «Tin nóng từ bàn mình đây!».",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l1_012",
      "deckId": "wildcards_vn",
      "type": "action",
      "level": 1,
      "text": "{A} bẻ lái một phát: từ lượt tiếp theo, chơi ngược hướng.",
      "requiresPlayers": 1,
      "actionEffect": "reverse_direction"
    },
    {
      "id": "wc_l1_013",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 1,
      "text": "Nghe người khác nói thì chống cằm gật gù như vừa được tiết lộ công thức vũ trụ.",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l1_014",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 1,
      "text": "{A} làm người phát ngôn, {B} minh họa toàn bộ lời nói bằng động tác tay như đang bật phụ đề sống.",
      "requiresPlayers": 2,
      "durationTurns": 4
    },
    {
      "id": "wc_l1_015",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 1,
      "text": "Lúc suýt cười, thay bằng câu «Tôi thấy chuyện này rất bình thường» với vẻ mặt nghiêm túc.",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l1_016",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 1,
      "text": "Xong lượt, tự đội vương miện tưởng tượng. Hôm nay mình là nhân vật chính.",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l1_017",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 1,
      "text": "Cả bàn tự chọn mật danh là món ăn vặt rồi dùng tên món để gọi nhau.",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l1_018",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 1,
      "text": "Cứ nghe nhắc tới đồ ăn là mọi người xoa bụng một vòng. Người chậm nhất chọn món cho buổi tụ tập tưởng tượng.",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l1_019",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 1,
      "text": "Nói chuyện kiểu review đồ ăn: câu nào cũng có vẻ như đang chấm điểm tô bún 9/10.",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l1_020",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 1,
      "text": "Ai buột miệng «ờm», «à», «kiểu» thì chen một tên trái cây vào đúng chỗ ấy.",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l1_021",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 1,
      "text": "{A} làm MC, giới thiệu người sắp bốc bài như idol vừa xuất hiện.",
      "requiresPlayers": 1,
      "durationTurns": 4
    },
    {
      "id": "wc_l1_022",
      "deckId": "wildcards_vn",
      "type": "action",
      "level": 1,
      "text": "Plot twist! Bàn này đổi chiều chơi từ lượt tiếp theo.",
      "requiresPlayers": 0,
      "actionEffect": "reverse_direction"
    },
    {
      "id": "wc_l1_023",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 1,
      "text": "{A} bật gương mặt học sinh đang nghe giám thị. Lỡ cười thì tự vỗ tay ba nhịp.",
      "requiresPlayers": 1,
      "durationTurns": 4
    },
    {
      "id": "wc_l1_024",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 1,
      "text": "{A} lên bài, {B} làm fan đứng hình vẫy lightstick tưởng tượng để cổ vũ.",
      "requiresPlayers": 2,
      "durationTurns": 4
    },
    {
      "id": "wc_l1_025",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 1,
      "text": "Hỏi câu gì cũng mở đầu bằng «Ê hỏi nhẹ cái...».",
      "requiresPlayers": 0,
      "durationTurns": 5
    },
    {
      "id": "wc_l1_026",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 1,
      "text": "{A} làm giám khảo chương trình tài năng, nhận xét mỗi lượt bằng một lời khen có lý do.",
      "requiresPlayers": 1,
      "durationTurns": 4
    },
    {
      "id": "wc_l1_027",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 1,
      "text": "Cả bàn gọi {A} là «Giáo sư deadline», {B} là «Trợ giảng chill». Gọi thiếu chức danh thì sửa ngay.",
      "requiresPlayers": 2,
      "durationTurns": 6
    },
    {
      "id": "wc_l1_028",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 1,
      "text": "{A} giơ chữ V là cả bàn tạo dáng ảnh lớp trong một giây.",
      "requiresPlayers": 1,
      "durationTurns": 5
    },
    {
      "id": "wc_l1_029",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 1,
      "text": "{A} nói câu nào cũng hào hứng như vừa hô trúng giải lớn ở hội chợ trường.",
      "requiresPlayers": 1,
      "durationTurns": 4
    },
    {
      "id": "wc_l1_030",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 1,
      "text": "{A} vỗ tay một cái, cả bàn phải đáp lại đúng hai cái.",
      "requiresPlayers": 1,
      "durationTurns": 4
    },
    {
      "id": "wc_l1_031",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 1,
      "text": "Xong lượt thì chào kiểu YouTuber: «Video tới đây là hết, hẹn mọi người lá sau!».",
      "requiresPlayers": 0,
      "durationTurns": 5
    },
    {
      "id": "wc_l1_032",
      "deckId": "wildcards_vn",
      "type": "action",
      "level": 1,
      "text": "Nghỉ năm giây: duỗi vai, hít thở, cả bàn vỗ tay ba cái rồi quay lại game.",
      "requiresPlayers": 0
    },
    {
      "id": "wc_l1_033",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 1,
      "text": "Muốn phát biểu phải giơ tay như học sinh sắp xung phong lấy điểm cộng.",
      "requiresPlayers": 0,
      "durationTurns": 5
    },
    {
      "id": "wc_l1_034",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 1,
      "text": "{A} với {B} muốn xin thêm ba giây thì cùng giơ hai ngón cái như vừa duyệt ngân sách.",
      "requiresPlayers": 2,
      "durationTurns": 5
    },
    {
      "id": "wc_l1_035",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 1,
      "text": "Cấm gọi tên thật! Chỉ được gọi nhau bằng màu áo hoặc vị trí ngồi.",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l1_036",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 1,
      "text": "Cứ xong một lá, cả nhóm đồng thanh «Mượt như nhạc!» và làm động tác cổ vũ.",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l1_037",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 1,
      "text": "{A} làm «Chủ tịch trà đá», nói gì cả bàn cũng gật gù như nghe đề án lớn.",
      "requiresPlayers": 1,
      "durationTurns": 4
    },
    {
      "id": "wc_l1_038",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 1,
      "text": "Nghe lá mới đọc xong, cả bàn gõ nhẹ hai nhịp như tiết mục bắt đầu.",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l1_039",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 1,
      "text": "Nói chuyện kiểu quý tộc: chen «xin phép» hoặc «phiền quý vị» vào câu.",
      "requiresPlayers": 0,
      "durationTurns": 5
    },
    {
      "id": "wc_l1_040",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 1,
      "text": "Xong bài thì giả vờ tung quả bóng sang người kế tiếp để người đó đón lượt.",
      "requiresPlayers": 0,
      "durationTurns": 3
    },
    {
      "id": "wc_l1_041",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 1,
      "text": "Tự giới thiệu tên kèm mood hôm nay trước khi vào lượt. Mood được đặt tên vô tri.",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l1_042",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 1,
      "text": "Đọc xong lá, trả lời trong năm giây nếu có thể; cả bàn đếm ngược vui «3, 2, 1!».",
      "requiresPlayers": 0,
      "durationTurns": 3
    },
    {
      "id": "wc_l1_043",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 1,
      "text": "Muốn tỏ ra bất ngờ thì phải che miệng như đang xem tập cuối phim tình cảm.",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l1_044",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 1,
      "text": "{B} vừa dứt câu là {A} chèn ngay một tiếng «Uầy!», «Xịn!» hay «Ghê nha!».",
      "requiresPlayers": 2,
      "durationTurns": 4
    },
    {
      "id": "wc_l1_045",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 1,
      "text": "{A} chọn từ cấm. Ai nói trúng thì gõ bàn ba tiếng để báo tự bắt quả tang.",
      "requiresPlayers": 1,
      "durationTurns": 4
    },
    {
      "id": "wc_l1_046",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 1,
      "text": "Trước mỗi lượt, hai bạn ngồi cạnh giả vờ kéo rèm để nhân vật chính lên sân khấu.",
      "requiresPlayers": 0,
      "durationTurns": 5
    },
    {
      "id": "wc_l1_047",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 1,
      "text": "Từ nay xưng «đại hiệp» và «tại hạ». Quên thì chắp tay chào rồi nói lại.",
      "requiresPlayers": 0,
      "durationTurns": 5
    },
    {
      "id": "wc_l1_048",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 1,
      "text": "{A} chớp mắt ba cái, {B} đáp «Tín hiệu đã nhận!». Lệch sóng thì cười bỏ qua.",
      "requiresPlayers": 2,
      "durationTurns": 4
    },
    {
      "id": "wc_l1_049",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 1,
      "text": "Giải thích chuyện gì cũng như hướng dẫn viên review tour đi uống trà sữa.",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l1_050",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 1,
      "text": "Người sau phải nhét một từ trong câu của người trước vào câu mở đầu của mình.",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l1_051",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 1,
      "text": "{A} vừa bắt đầu nói, {B} làm MC đệm thêm «Xin spotlight cho nhân vật chính!».",
      "requiresPlayers": 2,
      "durationTurns": 4
    },
    {
      "id": "wc_l1_052",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 1,
      "text": "Bật chế độ Đà Lạt: kéo chậm tốc độ nói như cả bàn đang ngồi ngắm mây.",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l1_053",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 1,
      "text": "{A} cầm micro tưởng tượng mỗi khi trả lời. Rớt micro thì nói nhỏ như sắp hết pin.",
      "requiresPlayers": 1,
      "durationTurns": 3
    },
    {
      "id": "wc_l1_054",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 1,
      "text": "Sau mỗi lượt của {B}, {A} cho điểm 8 đến 10 kèm nhận xét kiểu giám khảo yêu đời.",
      "requiresPlayers": 2,
      "durationTurns": 4
    },
    {
      "id": "wc_l1_055",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 1,
      "text": "Nói chuyện phiên bản cap ngắn: mỗi lần phát biểu tối đa sáu tiếng.",
      "requiresPlayers": 0,
      "durationTurns": 2
    },
    {
      "id": "wc_l1_056",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 1,
      "text": "{A} làm chuông báo câu hay: thích thì hô «Ting ting!», cả bàn cùng gật đầu.",
      "requiresPlayers": 1,
      "durationTurns": 4
    },
    {
      "id": "wc_l1_057",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 1,
      "text": "Mọi người gọi {A} bằng «Bác sĩ chữa chán». Thiếu chức danh thì tự đính chính.",
      "requiresPlayers": 1,
      "durationTurns": 4
    },
    {
      "id": "wc_l1_058",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 1,
      "text": "Chuyển thói quen chỉ ngón trỏ sang xòe bàn tay kiểu MC giới thiệu tiết mục.",
      "requiresPlayers": 0,
      "durationTurns": 3
    },
    {
      "id": "wc_l1_059",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 1,
      "text": "{A} trả lời bằng phong cách dự báo thời tiết, kể cả câu hỏi chẳng dính tí khí tượng nào.",
      "requiresPlayers": 1,
      "durationTurns": 3
    },
    {
      "id": "wc_l1_060",
      "deckId": "wildcards_vn",
      "type": "action",
      "level": 1,
      "text": "Nối chữ từ «Cà phê» đúng một vòng. Bí hơn bốn giây thì được ngân một câu nhạc vui rồi chuyền.",
      "requiresPlayers": 0
    },
    {
      "id": "wc_l1_061",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 1,
      "text": "Trước khi nói, đặt tay lên ngực và cúi đầu như đại sứ vừa gặp nguyên thủ.",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l1_062",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 1,
      "text": "{A} làm đồng hồ đếm ngược, trước mỗi lượt gõ ba tiếng «tích tắc tích».",
      "requiresPlayers": 1,
      "durationTurns": 4
    },
    {
      "id": "wc_l1_063",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 1,
      "text": "{B} làm chiếc gương của {A}: nhướng mày hay cười thì bắt chước trong hai giây.",
      "requiresPlayers": 2,
      "durationTurns": 4
    },
    {
      "id": "wc_l1_064",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 1,
      "text": "{A} và {B} thử đoán người kia sẽ bầu chọn ai; đoán trùng thì tự ăn mừng.",
      "requiresPlayers": 2,
      "durationTurns": 5
    },
    {
      "id": "wc_l1_065",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 1,
      "text": "Thay vì «đúng» hoặc «chuẩn», chỉ được đáp «Điểm mười khỏi bàn!».",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l1_066",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 1,
      "text": "Sau mỗi lượt, cả bàn vẫy tay chào nhau như vừa xong show diễn.",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l1_067",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 1,
      "text": "Mỗi người chọn tên con vật làm nickname. Lỡ gọi tên thật thì tự bắt chước tiếng con đã chọn.",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l1_068",
      "deckId": "wildcards_vn",
      "type": "action",
      "level": 1,
      "text": "Đếm tới ba, mọi người giơ một đến năm ngón. Trùng số với bạn bên trái thì chào nhau kiểu đặc vụ.",
      "requiresPlayers": 0
    },
    {
      "id": "wc_l1_069",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 1,
      "text": "Kéo dài tiếng cuối mỗi câu một nhịp. Nói chuyện mà như đang hát karaoke.",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l1_070",
      "deckId": "wildcards_vn",
      "type": "action",
      "level": 1,
      "text": "Cùng đếm 1 đến 10 không theo vòng, hai tiếng trùng nhau thì reset một lần rồi tiếp tục game.",
      "requiresPlayers": 0
    },
    {
      "id": "wc_l1_071",
      "deckId": "wildcards_vn",
      "type": "action",
      "level": 1,
      "text": "{A} có 15 giây giới thiệu cả hội như danh sách cầu thủ bước vào trận chung kết.",
      "requiresPlayers": 1
    },
    {
      "id": "wc_l1_072",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 1,
      "text": "Xong lượt, gọi người tiếp theo và thêm câu «Mic thuộc về bạn rồi đó!».",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l1_073",
      "deckId": "wildcards_vn",
      "type": "action",
      "level": 1,
      "text": "Mỗi người bắt chước một biểu cảm vui mà người bên cạnh vừa làm, chuyền hết một vòng.",
      "requiresPlayers": 0
    },
    {
      "id": "wc_l1_074",
      "deckId": "wildcards_vn",
      "type": "action",
      "level": 1,
      "text": "{A} với {B} có 10 giây nghĩ ra màn chào riêng không chạm nhau rồi diễn luôn.",
      "requiresPlayers": 2
    },
    {
      "id": "wc_l1_075",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 1,
      "text": "{A} chỉ đáp bằng câu hỏi. Lỡ khẳng định thì biến câu đó thành câu hỏi ngay.",
      "requiresPlayers": 1,
      "durationTurns": 2
    },
    {
      "id": "wc_l1_076",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 1,
      "text": "Trước khi bốc, gõ bàn ba nhịp như tiếng trống báo mở màn liveshow.",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l1_077",
      "deckId": "wildcards_vn",
      "type": "action",
      "level": 1,
      "text": "Quay sang trái và tặng nhau một nickname món ăn vặt thật dễ thương, ai thích thì giữ.",
      "requiresPlayers": 0
    },
    {
      "id": "wc_l1_078",
      "deckId": "wildcards_vn",
      "type": "action",
      "level": 1,
      "text": "Oẳn tù tì với người cạnh mình đúng một ván. Người thua chúc người thắng cuối tuần vui.",
      "requiresPlayers": 0
    },
    {
      "id": "wc_l1_079",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 1,
      "text": "Bật giọng lồng tiếng phim ngày xưa. Ai lỡ nói bình thường thì thử lại câu đó.",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l1_080",
      "deckId": "wildcards_vn",
      "type": "action",
      "level": 1,
      "text": "Sáng tác kịch bản đi Đà Lạt: mỗi người thêm đúng bốn tiếng, hết một vòng thì chốt.",
      "requiresPlayers": 0
    },
    {
      "id": "wc_l2_001",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 2,
      "text": "Trước lượt chơi, vẫy chào hai phía như diễn viên bước lên thảm đỏ.",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l2_002",
      "deckId": "wildcards_vn",
      "type": "action",
      "level": 2,
      "text": "Bản đồ vừa cập nhật! Đổi hướng vòng chơi từ lá tiếp theo.",
      "requiresPlayers": 0,
      "actionEffect": "reverse_direction"
    },
    {
      "id": "wc_l2_003",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 2,
      "text": "Tay đặt trên bàn khi nói, thử diễn đạt bằng nét mặt thay cho tay.",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l2_004",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 2,
      "text": "{A} kể chuyện, {B} chuyên bịa ví dụ tưởng tượng cho đoạn cần minh họa.",
      "requiresPlayers": 2,
      "durationTurns": 6
    },
    {
      "id": "wc_l2_005",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 2,
      "text": "Cấm xưng «tôi», «mình», «tao». Tự gọi bằng tên như nhân vật trong anime.",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l2_006",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 2,
      "text": "Xong lá bài, người bên trái trao chiếc cúp tưởng tượng kiểu trao giải cuối năm.",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l2_007",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 2,
      "text": "Mọi người tự gọi mình là phi hành gia, riêng người nhỏ tuổi nhất giữ chức cơ trưởng.",
      "requiresPlayers": 0,
      "durationTurns": 6
    },
    {
      "id": "wc_l2_008",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 2,
      "text": "{A} khoanh tay là cả bàn giơ hai tay ngang vai. Chậm thì hô «Não chưa load!».",
      "requiresPlayers": 1,
      "durationTurns": 4
    },
    {
      "id": "wc_l2_009",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 2,
      "text": "Thuyết minh hành động của nhau bằng giọng phim tài liệu về một loài sinh vật cực ham ăn.",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l2_010",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 2,
      "text": "Xong lượt phải cài tên một màu vào câu chốt, ai phát hiện thì gọi tên màu đó.",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l2_011",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 2,
      "text": "Mở đầu lượt bằng bản tin dự báo mood: nắng, mưa hay mây đen deadline kéo đến.",
      "requiresPlayers": 0,
      "durationTurns": 5
    },
    {
      "id": "wc_l2_012",
      "deckId": "wildcards_vn",
      "type": "action",
      "level": 2,
      "text": "{A} và {B} đồng thanh «quay xe!», lượt kế tiếp đảo chiều.",
      "requiresPlayers": 2,
      "actionEffect": "reverse_direction"
    },
    {
      "id": "wc_l2_013",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 2,
      "text": "Nghe kể chuyện, cả bàn tròn mắt như đang hóng plot phim nhưng không nói chen.",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l2_014",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 2,
      "text": "Nếu {A} quên luật, {B} làm trợ lý nhắc lại quy tắc bằng một câu siêu ngắn.",
      "requiresPlayers": 2,
      "durationTurns": 4
    },
    {
      "id": "wc_l2_015",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 2,
      "text": "Nhét một con số bất kỳ vào câu trả lời; lỡ thiếu thì đếm «1, 2, 3» rồi nói tiếp.",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l2_016",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 2,
      "text": "Ai chọc cả bàn bật cười thì mọi người ngân một đoạn nhạc chiến thắng tự bịa.",
      "requiresPlayers": 0,
      "durationTurns": 6
    },
    {
      "id": "wc_l2_017",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 2,
      "text": "{A} phong làm «Cố vấn chọn quán». Trước khi hỏi ý kiến nhớ gọi đúng chức vụ.",
      "requiresPlayers": 1,
      "durationTurns": 4
    },
    {
      "id": "wc_l2_018",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 2,
      "text": "Nghe số một, hai, ba là vỗ tay đúng số nhịp ấy, nghe nhầm thì vui vẻ sửa.",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l2_019",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 2,
      "text": "Đọc mọi câu như loa phát tin buổi sáng, rõ từng chữ mà không cần hét.",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l2_020",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 2,
      "text": "Gặp số chia hết cho ba trong lời nói, thay luôn bằng «Bùm!».",
      "requiresPlayers": 0,
      "durationTurns": 5
    },
    {
      "id": "wc_l2_021",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 2,
      "text": "Trước khi {A} phát biểu, cả bàn hô «Ê chuyên gia lên sóng!» và vỗ tay hai cái.",
      "requiresPlayers": 1,
      "durationTurns": 4
    },
    {
      "id": "wc_l2_022",
      "deckId": "wildcards_vn",
      "type": "action",
      "level": 2,
      "text": "Nghỉ 10 giây. Mỗi người kể nhanh một chuyện vui tí xíu trong ngày rồi chơi tiếp.",
      "requiresPlayers": 0
    },
    {
      "id": "wc_l2_023",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 2,
      "text": "Đoạn nào muốn nhấn mạnh, phải vung tay như chỉ huy dàn nhạc giao hưởng.",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l2_024",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 2,
      "text": "{A} đạo diễn, {B} diễn viên: mỗi lượt {B} chọn một mood vui trong các gợi ý của {A}.",
      "requiresPlayers": 2,
      "durationTurns": 4
    },
    {
      "id": "wc_l2_025",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 2,
      "text": "Cấm dùng «mà» và «nhưng». Ai lỡ miệng thì đổi từ nối sau hai nhịp gõ bàn.",
      "requiresPlayers": 0,
      "durationTurns": 5
    },
    {
      "id": "wc_l2_026",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 2,
      "text": "{A} làm phóng viên hiện trường, hỏi «Mood lúc này thế nào?» sau khi người khác xong lượt.",
      "requiresPlayers": 1,
      "durationTurns": 4
    },
    {
      "id": "wc_l2_027",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 2,
      "text": "Gọi ai cũng thêm «trùm» và một sở thích dễ thương của họ, ví dụ trùm mì cay.",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l2_028",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 2,
      "text": "{A} chống hai khuỷu tay lên bàn, cả nhóm làm theo. Chậm thì khen bạn bên phải một câu.",
      "requiresPlayers": 1,
      "durationTurns": 5
    },
    {
      "id": "wc_l2_029",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 2,
      "text": "{A} bình luận mọi lượt như thể cả lớp đang xem pha đá phạt phút 90.",
      "requiresPlayers": 1,
      "durationTurns": 4
    },
    {
      "id": "wc_l2_030",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 2,
      "text": "Ai cười to hơn {A} được mở đầu lượt sau bằng lời khen hội mình.",
      "requiresPlayers": 1,
      "durationTurns": 4
    },
    {
      "id": "wc_l2_031",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 2,
      "text": "Giới thiệu người kế tiếp như đang đọc tên người đoạt cúp: «Và giải tiếp theo thuộc về...».",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l2_032",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 2,
      "text": "Nửa đầu câu nói thong thả, nửa sau tăng tốc như nhạc gặp beat drop.",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l2_033",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 2,
      "text": "Đồng ý thì nháy mắt hai lần, không gật đầu.",
      "requiresPlayers": 0,
      "durationTurns": 5
    },
    {
      "id": "wc_l2_034",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 2,
      "text": "{B} lên tiếng thì {A} gõ nhịp nhẹ làm nhạc nền podcast cho tới khi bạn nói xong.",
      "requiresPlayers": 2,
      "durationTurns": 5
    },
    {
      "id": "wc_l2_035",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 2,
      "text": "{A} bị khóa từ về thời gian như «sớm», «muộn», «hôm nay». Nói sao cho cả bàn vẫn hiểu ý!",
      "requiresPlayers": 1,
      "durationTurns": 4
    },
    {
      "id": "wc_l2_036",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 2,
      "text": "Câu trả lời nào cuốn quá thì cả bàn giả bấm nút vàng trên mặt bàn.",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l2_037",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 2,
      "text": "{A} với {B} thành hai đặc vụ; gọi nhau bằng mã 001, 002 và giả bộ đàm đang kết nối.",
      "requiresPlayers": 2,
      "durationTurns": 6
    },
    {
      "id": "wc_l2_038",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 2,
      "text": "Thấy ai vuốt tóc, hô «Đang load ý tưởng!» rồi để người đó tiếp tục nói.",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l2_039",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 2,
      "text": "Trả lời câu nào cũng mở đầu «Theo nhiều năm nghiên cứu của tôi...».",
      "requiresPlayers": 0,
      "durationTurns": 5
    },
    {
      "id": "wc_l2_040",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 2,
      "text": "Người đầu tiên nghe câu hay tạo tiếng «Ồ!», tiếng ồ chạy theo vòng tới hết bàn.",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l2_041",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 2,
      "text": "Chắp tay chào cả hội trước khi nói: «Các vị đồng môn xin lắng nghe!».",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l2_042",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 2,
      "text": "{A} làm DJ chọn mode nhanh hoặc chill cho người sắp trả lời, miễn ai cũng thấy thoải mái.",
      "requiresPlayers": 1,
      "durationTurns": 4
    },
    {
      "id": "wc_l2_043",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 2,
      "text": "Mọi cử chỉ đều diễn slow motion như MV quay 120 FPS.",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l2_044",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 2,
      "text": "{A} được nhắc tên thì {B} giơ tay hô «Có mặt!», và đổi vai khi {B} được gọi.",
      "requiresPlayers": 2,
      "durationTurns": 4
    },
    {
      "id": "wc_l2_045",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 2,
      "text": "Ai nhét được một từ láy vào câu tự nhiên sẽ được cả bàn chấm «Văn 10 điểm!».",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l2_046",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 2,
      "text": "Trước khi sang lá mới, gửi một lời khen có thật tới bạn bất kỳ trong bàn.",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l2_047",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 2,
      "text": "Phong {A} làm «Trùm chữa mood». Gọi nhầm tên thì chia sẻ một tin vui tuần này.",
      "requiresPlayers": 1,
      "durationTurns": 4
    },
    {
      "id": "wc_l2_048",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 2,
      "text": "{A} gõ một nhịp, {B} đáp hai nhịp. Lỗi beat thì cả hai cúi chào như nghệ sĩ.",
      "requiresPlayers": 2,
      "durationTurns": 4
    },
    {
      "id": "wc_l2_049",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 2,
      "text": "Kể chuyện bình thường bằng giọng bí ẩn như chuẩn bị tung twist cuối phim.",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l2_050",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 2,
      "text": "Từ mở đầu câu của mình không được trùng với từ mở đầu câu vừa nghe.",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l2_051",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 2,
      "text": "{A} vào vai lễ tân khách sạn tưởng tượng, đón từng người với một câu chào đặc biệt.",
      "requiresPlayers": 1,
      "durationTurns": 4
    },
    {
      "id": "wc_l2_052",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 2,
      "text": "Đọc xong lá mới, im lặng đúng hai giây như chờ trailer công bố nội dung.",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l2_053",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 2,
      "text": "Hễ {A} cười, cả bàn chuyển gương mặt cực suy tư như đang giải đề triết học.",
      "requiresPlayers": 1,
      "durationTurns": 4
    },
    {
      "id": "wc_l2_054",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 2,
      "text": "Nghe {A} nói xong, {B} làm cap tóm tắt đúng năm tiếng cho mọi người.",
      "requiresPlayers": 2,
      "durationTurns": 4
    },
    {
      "id": "wc_l2_055",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 2,
      "text": "Người sau cố mở đầu bằng một tiếng có vần giống chữ người trước vừa chốt.",
      "requiresPlayers": 0,
      "durationTurns": 2
    },
    {
      "id": "wc_l2_056",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 2,
      "text": "{A} hô «Một hai ba», cả bàn đáp «Đề nghị trao cúp!» cùng một nhịp vỗ tay.",
      "requiresPlayers": 1,
      "durationTurns": 4
    },
    {
      "id": "wc_l2_057",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 2,
      "text": "Tự phong chức vụ kỳ quặc kiểu «Giám đốc ngủ nướng» rồi chỉ đáp khi nghe đúng tên ấy.",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l2_058",
      "deckId": "wildcards_vn",
      "type": "action",
      "level": 2,
      "text": "Người tới lượt hô trái thì giơ tay phải, hô phải thì giơ tay trái, chơi ba nhịp liên tiếp.",
      "requiresPlayers": 0
    },
    {
      "id": "wc_l2_059",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 2,
      "text": "{A} trả lời với giọng ngạc nhiên như vừa thấy đề thi có câu mình ôn trúng.",
      "requiresPlayers": 1,
      "durationTurns": 2
    },
    {
      "id": "wc_l2_060",
      "deckId": "wildcards_vn",
      "type": "action",
      "level": 2,
      "text": "Một vòng kể tên tỉnh thành Việt Nam, mỗi người có ba giây. Bí thì chuyền cho bạn.",
      "requiresPlayers": 0
    },
    {
      "id": "wc_l2_061",
      "deckId": "wildcards_vn",
      "type": "action",
      "level": 2,
      "text": "Mỗi người có năm giây giới thiệu bạn bên phải như idol vừa debut. Chỉ dùng điểm tốt.",
      "requiresPlayers": 0
    },
    {
      "id": "wc_l2_062",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 2,
      "text": "Ngay khi người trước dứt lời, người kế tiếp chào một câu trong hai giây để giữ nhịp.",
      "requiresPlayers": 0,
      "durationTurns": 2
    },
    {
      "id": "wc_l2_063",
      "deckId": "wildcards_vn",
      "type": "action",
      "level": 2,
      "text": "Mỗi người diễn hai biểu cảm «đói muốn xỉu» và «đồ ăn tới rồi» trong ba giây.",
      "requiresPlayers": 0
    },
    {
      "id": "wc_l2_064",
      "deckId": "wildcards_vn",
      "type": "action",
      "level": 2,
      "text": "{A} và {B} cùng hô món muốn ăn khuya lúc đếm ba. Trùng thì chốt kèo tưởng tượng.",
      "requiresPlayers": 2
    },
    {
      "id": "wc_l2_065",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 2,
      "text": "{A} nhét một từ về thời tiết vào mỗi phát biểu, kể cả khi nói về đồ ăn.",
      "requiresPlayers": 1,
      "durationTurns": 4
    },
    {
      "id": "wc_l2_066",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 2,
      "text": "Chốt lượt bằng việc ký tên tưởng tượng giữa không trung như idol ký album.",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l2_067",
      "deckId": "wildcards_vn",
      "type": "action",
      "level": 2,
      "text": "{A} có 15 giây phong danh hiệu siêu anh hùng vui vẻ cho từng bạn.",
      "requiresPlayers": 1
    },
    {
      "id": "wc_l2_068",
      "deckId": "wildcards_vn",
      "type": "action",
      "level": 2,
      "text": "Nhìn quanh bàn ba giây rồi cùng gật đầu ở chữ «Chốt!». Lệch nhịp thì chế một câu vui.",
      "requiresPlayers": 0
    },
    {
      "id": "wc_l2_069",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 2,
      "text": "Kết câu trả lời bằng «Đơn đã tới, chúc quý khách vui vẻ!».",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l2_070",
      "deckId": "wildcards_vn",
      "type": "action",
      "level": 2,
      "text": "Đi cắm trại tưởng tượng! Mỗi người kể món đồ bắt đầu bằng chữ cái đầu tên mình, đủ một vòng.",
      "requiresPlayers": 0
    },
    {
      "id": "wc_l3_001",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 3,
      "text": "Mở miệng là giơ ống nhòm tưởng tượng: «Radar phát hiện một thông tin mới!».",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l3_002",
      "deckId": "wildcards_vn",
      "type": "action",
      "level": 3,
      "text": "Cú bẻ lái khét lẹt: bắt đầu từ lượt tới, vòng chơi đi chiều ngược lại.",
      "requiresPlayers": 0,
      "actionEffect": "reverse_direction"
    },
    {
      "id": "wc_l3_003",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 3,
      "text": "Mỗi lần mở lời hãy nhìn xa xăm ba giây như đang chuẩn bị phát biểu một chân lý.",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l3_004",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 3,
      "text": "{A} với {B} chung một CPU: tới lượt một người thì cả hai nối xen kẽ từng cụm để trả lời.",
      "requiresPlayers": 2,
      "durationTurns": 6
    },
    {
      "id": "wc_l3_005",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 3,
      "text": "Cấm từ bắt đầu bằng C. Lỡ nói thì gõ bàn hai cái và thử tìm từ khác.",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l3_006",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 3,
      "text": "Nghe hết một lá bài, cả bàn đồng loạt làm dấu OK hoặc suy tư như hội đồng duyệt kịch bản.",
      "requiresPlayers": 0,
      "durationTurns": 5
    },
    {
      "id": "wc_l3_007",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 3,
      "text": "Mượn tên người ngồi bên trái làm nickname tạm thời, lỡ gọi sai thì tự sửa.",
      "requiresPlayers": 0,
      "durationTurns": 6
    },
    {
      "id": "wc_l3_008",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 3,
      "text": "{A} chạm đầu, cả bàn chạm vành tai mình. Ai chậm thì diễn nét mặt mất sóng ba giây.",
      "requiresPlayers": 1,
      "durationTurns": 5
    },
    {
      "id": "wc_l3_009",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 3,
      "text": "Mọi lập luận đều theo phong cách luật sư bào chữa, dù chuyện chỉ là chọn trà sữa hay cà phê.",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l3_010",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 3,
      "text": "Giấu một từ mình tự chọn trong câu nói hai lần; cả bàn thử đoán từ khóa.",
      "requiresPlayers": 0,
      "durationTurns": 5
    },
    {
      "id": "wc_l3_011",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 3,
      "text": "Tự giới thiệu theo ngôi thứ ba như trailer giới thiệu nhân vật chính.",
      "requiresPlayers": 0,
      "durationTurns": 5
    },
    {
      "id": "wc_l3_012",
      "deckId": "wildcards_vn",
      "type": "action",
      "level": 3,
      "text": "{A} hô «Undo!» và toàn bộ thứ tự chơi đảo chiều từ lượt tiếp.",
      "requiresPlayers": 1,
      "actionEffect": "reverse_direction"
    },
    {
      "id": "wc_l3_013",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 3,
      "text": "Nghe lá mới với mặt poker. Ai không nhịn cười được thì tự vỗ tay ba lần.",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l3_014",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 3,
      "text": "{A} chuẩn bị chốt, {B} đoán đúng chữ cuối trước khi nghe rõ. Trúng thì ăn mừng.",
      "requiresPlayers": 2,
      "durationTurns": 4
    },
    {
      "id": "wc_l3_015",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 3,
      "text": "Nói «có» phải đổi thành «chắc chắn không sai», nói «không» thành «chưa hẳn là đúng».",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l3_016",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 3,
      "text": "Xong lượt, trao chiếc micro tưởng tượng bằng hai tay như đang trao vật phẩm huyền thoại.",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l3_017",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 3,
      "text": "Mọi người phải gọi {A} bằng «Đại tổng quản vũ trụ ăn vặt». Quên chữ nào tự đọc lại.",
      "requiresPlayers": 1,
      "durationTurns": 4
    },
    {
      "id": "wc_l3_018",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 3,
      "text": "Nghe chữ «thật sự» hoặc «chắc chắn», ai hô «Check var!» trước thì được cả bàn vỗ tay.",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l3_019",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 3,
      "text": "Mỗi câu trả lời chốt bằng một thành ngữ hoặc câu ví von tự chế nghe có vẻ thâm sâu.",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l3_020",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 3,
      "text": "Chữ cái mở đầu câu phải khác chữ cái mở đầu câu người trước.",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l3_021",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 3,
      "text": "Cả bàn hỏi «Ai đang online?», người tới lượt đáp bằng một câu mật hiệu tự bịa.",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l3_022",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 3,
      "text": "Tăng nhẹ tốc độ qua mỗi lượt, nhưng ai cần thêm thời gian cứ nói nhé.",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l3_023",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 3,
      "text": "{A} minh họa câu nói bằng tay trái, lỡ dùng tay phải thì vẫy tay trái để reset.",
      "requiresPlayers": 1,
      "durationTurns": 4
    },
    {
      "id": "wc_l3_024",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 3,
      "text": "{A} nói thật ngắn, {B} dịch sang kiểu văn nghị luận dài gấp đôi.",
      "requiresPlayers": 2,
      "durationTurns": 4
    },
    {
      "id": "wc_l3_025",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 3,
      "text": "{A} trả lời bằng câu đúng năm tiếng. Cả bàn đếm hộ trong im lặng bằng ngón tay.",
      "requiresPlayers": 1,
      "durationTurns": 2
    },
    {
      "id": "wc_l3_026",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 3,
      "text": "{A} tạo tiếng kèn miệng «tò te tí te» trước lá mới như nhạc mở màn game.",
      "requiresPlayers": 1,
      "durationTurns": 4
    },
    {
      "id": "wc_l3_027",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 3,
      "text": "Đánh số theo vòng và gọi nhau «Đặc vụ số 01», «Đặc vụ số 02» thay tên thật.",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l3_028",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 3,
      "text": "{A} nhướng mày với người bất kỳ, người đó đáp «Tôi vô tội!» trong hai giây.",
      "requiresPlayers": 1,
      "durationTurns": 4
    },
    {
      "id": "wc_l3_029",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 3,
      "text": "{A} nói kiểu chatbot đang tải dữ liệu, thêm «tít tít» lúc tìm ý tưởng.",
      "requiresPlayers": 1,
      "durationTurns": 4
    },
    {
      "id": "wc_l3_030",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 3,
      "text": "Ai buông một từ quá văn chương, {A} báo «Thi học kỳ tới rồi!» rồi cả bàn vỗ tay.",
      "requiresPlayers": 1,
      "durationTurns": 4
    },
    {
      "id": "wc_l3_031",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 3,
      "text": "Chào người vừa chơi xong bằng một câu vần vui với tên của họ, biến tấu nếu khó.",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l3_032",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 3,
      "text": "{A} hô «Pause!» một lần mỗi lượt để mọi người đứng hình hai giây rồi nói tiếp.",
      "requiresPlayers": 1,
      "durationTurns": 4
    },
    {
      "id": "wc_l3_033",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 3,
      "text": "Kể chuyện hài với vẻ mặt suy tư; chuyện nhẹ nhàng thì biểu cảm tươi rói.",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l3_034",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 3,
      "text": "{A} đề xuất một giọng diễn kỳ quặc cho {B}, người diễn được đổi sang mood mình thích.",
      "requiresPlayers": 2,
      "durationTurns": 5
    },
    {
      "id": "wc_l3_035",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 3,
      "text": "Né từ có dấu hỏi và dấu ngã trong câu nói. Vấp thì đổi từ chứ không tính thua.",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l3_036",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 3,
      "text": "Ai làm thử thách mượt, cả hội tung confetti tưởng tượng lên không trung.",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l3_037",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 3,
      "text": "{A} và {B} đổi nickname cho nhau. Gọi lộn thì khen cả hai một câu.",
      "requiresPlayers": 2,
      "durationTurns": 6
    },
    {
      "id": "wc_l3_038",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 3,
      "text": "Người nói gật đầu thì cả bàn lắc đầu nhẹ, người nói lắc thì cả bàn gật.",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l3_039",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 3,
      "text": "Trả lời bằng ví von đồ ăn, giao thông hoặc thời tiết như nhà thơ hệ căn tin.",
      "requiresPlayers": 0,
      "durationTurns": 5
    },
    {
      "id": "wc_l3_040",
      "deckId": "wildcards_vn",
      "type": "action",
      "level": 3,
      "text": "Đếm 1–14 quanh bàn: gặp chữ số 4 thì vỗ tay, bội số 5 thì gõ bàn. Vấp thì cả bàn cổ vũ.",
      "requiresPlayers": 0
    },
    {
      "id": "wc_l3_041",
      "deckId": "wildcards_vn",
      "type": "action",
      "level": 3,
      "text": "{A} và {B} có 15 giây giới thiệu điểm đáng quý của nhau như nhà vô địch giải bạn bè.",
      "requiresPlayers": 2
    },
    {
      "id": "wc_l3_042",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 3,
      "text": "Nửa câu đầu thì thầm như bật mí, nửa sau hào hứng như vừa mở quà.",
      "requiresPlayers": 0,
      "durationTurns": 2
    },
    {
      "id": "wc_l3_043",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 3,
      "text": "{A} nói thì {B} làm gương mặt fan đang xem concert, đổi vai mỗi lúc {B} có lượt.",
      "requiresPlayers": 2,
      "durationTurns": 5
    },
    {
      "id": "wc_l3_044",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 3,
      "text": "{A} gật gù thì {B} nhíu mày như thám tử vừa nghi ngờ một manh mối ngớ ngẩn.",
      "requiresPlayers": 2,
      "durationTurns": 4
    },
    {
      "id": "wc_l3_045",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 3,
      "text": "Nói câu nào cũng uốn giọng thành câu hỏi: ngay cả khi mọi người đều biết đáp án rồi?",
      "requiresPlayers": 0,
      "durationTurns": 2
    },
    {
      "id": "wc_l3_046",
      "deckId": "wildcards_vn",
      "type": "action",
      "level": 3,
      "text": "Tự chọn một từ mô tả mood cả bàn, đếm 1-2-3 rồi nói cùng lúc.",
      "requiresPlayers": 0
    },
    {
      "id": "wc_l3_047",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 3,
      "text": "Mỗi lần gọi một người, thêm một tính từ tích cực mới trước tên họ.",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l3_048",
      "deckId": "wildcards_vn",
      "type": "action",
      "level": 3,
      "text": "Chơi bốn lượt «Đất - Trời - Biển»: gọi tên bạn và từ khóa, họ có ba giây kể con vật tương ứng.",
      "requiresPlayers": 0
    },
    {
      "id": "wc_l3_049",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 3,
      "text": "{A} làm nhà phê bình nghệ thuật, nhận xét từng câu trả lời như vừa xem triển lãm.",
      "requiresPlayers": 1,
      "durationTurns": 3
    },
    {
      "id": "wc_l3_050",
      "deckId": "wildcards_vn",
      "type": "action",
      "level": 3,
      "text": "Chuyện chuyến du lịch bất ổn: mỗi người thêm đúng hai tiếng vào câu chuyện, tối đa ba giây, đủ hai vòng.",
      "requiresPlayers": 0
    }
  ]
};
