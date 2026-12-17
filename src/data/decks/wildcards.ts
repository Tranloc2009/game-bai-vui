import type { Deck } from '../../types/game';

export const WILDCARDS_DECK: Deck = {
  "id": "wildcards_vn",
  "name": "Luật Ngầm",
  "subtitle": "Luật tạm thời & hành động đổi nhịp ván",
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
      "text": "Trước khi vào lượt, ai cũng chào kiểu tiếp viên hàng không kèm câu 'Chào mừng quý khách tới chuyến bay vui vẻ!'.",
      "requiresPlayers": 0,
      "durationTurns": 6
    },
    {
      "id": "wc_l1_002",
      "deckId": "wildcards_vn",
      "type": "action",
      "level": 1,
      "text": "Cú ngoặt bất ngờ! Chiều vòng lượt trên bàn lập tức đảo ngược kể từ lượt kế tiếp.",
      "requiresPlayers": 0,
      "actionEffect": "reverse_direction"
    },
    {
      "id": "wc_l1_003",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 1,
      "text": "Khi đang phát biểu, tay bạn bắt buộc phải khua nhẹ minh họa như người thuyết trình; để tay yên là phải diễn lại câu vừa nói.",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l1_004",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 1,
      "text": "{A} và {B} kết thành cặp bài trùng: hễ một người gật đầu xác nhận điều gì, người kia phải đồng thanh 'Chính xác!' ngay.",
      "requiresPlayers": 2,
      "durationTurns": 6
    },
    {
      "id": "wc_l1_005",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 1,
      "text": "Cấm nhắc từ 'không' khi trò chuyện; hễ ai lỡ miệng phải tự đổi sang cách nói tích cực rồi mới nói tiếp.",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l1_006",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 1,
      "text": "Nghi thức vỗ tay kiểu giải golf: sau mỗi lượt, cả bàn vỗ tay thật nhỏ nhẹ và lịch lãm thay vì vỗ ồn ào.",
      "requiresPlayers": 0,
      "durationTurns": 6
    },
    {
      "id": "wc_l1_007",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 1,
      "text": "Cả bàn đồng loạt gọi {A} là 'Trưởng ban ăn chơi'; hễ ai gọi nhầm tên cũ thì phải khen {A} một câu.",
      "requiresPlayers": 1,
      "durationTurns": 6
    },
    {
      "id": "wc_l1_008",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 1,
      "text": "Hễ {A} đặt ngón trỏ lên chóp mũi, cả bàn lập tức làm theo; người chậm nhất kể tên một món ăn sáng yêu thích.",
      "requiresPlayers": 1,
      "durationTurns": 4
    },
    {
      "id": "wc_l1_009",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 1,
      "text": "Chế độ thì thầm bí mật: cả bàn hạ tông giọng xuống mức nhỏ nhẹ như đang bàn kế hoạch tạo bất ngờ ở quán cà phê.",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l1_010",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 1,
      "text": "Trò chơi mắt tinh: ai phát hiện người đối diện chống tay lên mặt đầu tiên thì hô 'Bắt quả tang!' để nhận tràng vỗ tay.",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l1_011",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 1,
      "text": "Mở đầu mỗi phát biểu bằng lời dẫn 'Bản tin nóng từ bàn cà phê xin đưa tin...'; ai quên phải đọc lại cho tròn vai.",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l1_012",
      "deckId": "wildcards_vn",
      "type": "action",
      "level": 1,
      "text": "{A} cầm còi bẻ lái! Vòng chơi xoay ngược chiều ngay lập tức, chuẩn bị tinh thần đón lượt bất ngờ nào.",
      "requiresPlayers": 1,
      "actionEffect": "reverse_direction"
    },
    {
      "id": "wc_l1_013",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 1,
      "text": "Chế độ triết gia: mỗi khi nghe người khác nói, cả bàn đồng loạt chống cằm gật gù cực kỳ suy tư.",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l1_014",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 1,
      "text": "{A} là người phát ngôn còn {B} là phiên dịch hình thể: mỗi lần {A} nói, {B} dùng tay minh họa theo cho sinh động.",
      "requiresPlayers": 2,
      "durationTurns": 4
    },
    {
      "id": "wc_l1_015",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 1,
      "text": "Hễ ai sắp bật cười thành tiếng thì đổi ngay sang câu 'Thật thú vị nha!' bằng giọng thật điềm tĩnh.",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l1_016",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 1,
      "text": "Lễ trao vương miện vô hình: ai vừa xong lượt sẽ giả động tác đội vương miện cho chính mình trước khi nhường lượt tiếp theo.",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l1_017",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 1,
      "text": "Mỗi người tự chọn một món ăn Việt làm mật danh; muốn gọi ai phải gọi đúng tên món người đó chọn.",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l1_018",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 1,
      "text": "Khi có ai vô tình nhắc tới đồ ăn, tất cả nhanh tay xoa bụng một vòng; ai chậm nhất tự nhận danh hiệu 'người hay quên'.",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l1_019",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 1,
      "text": "Cả bàn chuyển sang giọng review ẩm thực cực kỳ có tâm, nói câu gì cũng nghe như đang khen một tô phở ngon xuất sắc.",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l1_020",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 1,
      "text": "Luật né từ đệm: ai vô tình buột miệng 'ờm', 'à', 'kiểu như' phải kể tên một loại trái cây rồi mới nói tiếp.",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l1_021",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 1,
      "text": "Trước mỗi lượt bốc bài, {A} đóng vai MC giới thiệu người sắp chơi kèm một lời tâng bốc ngắn nghe thật kêu.",
      "requiresPlayers": 1,
      "durationTurns": 4
    },
    {
      "id": "wc_l1_022",
      "deckId": "wildcards_vn",
      "type": "action",
      "level": 1,
      "text": "Cả bàn quay xe đổi gió! Chiều vòng lượt lập tức đảo ngược so với hướng đang chạy.",
      "requiresPlayers": 0,
      "actionEffect": "reverse_direction"
    },
    {
      "id": "wc_l1_023",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 1,
      "text": "{A} phải giữ gương mặt siêu nghiêm nghị trong suốt lượt của mình; hễ bật cười thì tự vỗ tay 3 nhịp giải tỏa.",
      "requiresPlayers": 1,
      "durationTurns": 4
    },
    {
      "id": "wc_l1_024",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 1,
      "text": "Khi {A} đang thực hiện thử thách, {B} đóng vai cổ động viên nhiệt tình vỗ tay đều nhịp từ đầu đến cuối.",
      "requiresPlayers": 2,
      "durationTurns": 4
    },
    {
      "id": "wc_l1_025",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 1,
      "text": "Mọi câu hỏi đặt ra trên bàn đều phải bắt đầu bằng 'Cho hỏi nhẹ...'; ai quên phải hỏi lại từ đầu.",
      "requiresPlayers": 0,
      "durationTurns": 5
    },
    {
      "id": "wc_l1_026",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 1,
      "text": "{A} trở thành giám khảo hoa hậu: cuối mỗi lượt của người khác, {A} chấm điểm biểu diễn kèm một lời khen có cánh.",
      "requiresPlayers": 1,
      "durationTurns": 4
    },
    {
      "id": "wc_l1_027",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 1,
      "text": "{A} mang danh hiệu 'Giáo sư' còn {B} là 'Trợ giảng'; ai nhắc tới hai người mà thiếu chức danh phải gật đầu xin lỗi.",
      "requiresPlayers": 2,
      "durationTurns": 6
    },
    {
      "id": "wc_l1_028",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 1,
      "text": "Bất cứ lúc nào {A} giơ ký hiệu chữ V, cả bàn lập tức tạo dáng chụp ảnh nhóm; ai chậm nhất làm mặt dễ thương 3 giây.",
      "requiresPlayers": 1,
      "durationTurns": 5
    },
    {
      "id": "wc_l1_029",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 1,
      "text": "{A} nói chuyện bằng giọng MC hội chợ cực kỳ hào hứng; hễ lỡ tụt năng lượng thì tự vỗ tay 2 cái để bật lại phong độ.",
      "requiresPlayers": 1,
      "durationTurns": 4
    },
    {
      "id": "wc_l1_030",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 1,
      "text": "{A} trở thành nhạc trưởng nhịp vỗ: mỗi khi {A} vỗ tay một cái, cả bàn lập tức vỗ đáp lại đúng hai nhịp giòn tan.",
      "requiresPlayers": 1,
      "durationTurns": 4
    },
    {
      "id": "wc_l1_031",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 1,
      "text": "Kết thúc phần nói của mình, ai cũng chào kết kiểu YouTuber: 'Đừng quên bấm thích và hẹn gặp ở lượt sau!'.",
      "requiresPlayers": 0,
      "durationTurns": 5
    },
    {
      "id": "wc_l1_032",
      "deckId": "wildcards_vn",
      "type": "action",
      "level": 1,
      "text": "Nhịp thở 5 giây: cả bàn cùng duỗi vai, hít sâu một nhịp rồi vỗ tay đồng loạt ba cái để nạp lại năng lượng trước lượt mới.",
      "requiresPlayers": 0
    },
    {
      "id": "wc_l1_033",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 1,
      "text": "Ai muốn xin phát biểu phải giơ tay vuông góc như học sinh gương mẫu, chờ người bên cạnh gật đầu mới nói.",
      "requiresPlayers": 0,
      "durationTurns": 5
    },
    {
      "id": "wc_l1_034",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 1,
      "text": "{A} và {B} lập đội song kiếm hợp bích: muốn xin thêm 3 giây suy nghĩ, cả hai phải đồng loạt giơ hai ngón cái.",
      "requiresPlayers": 2,
      "durationTurns": 5
    },
    {
      "id": "wc_l1_035",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 1,
      "text": "Tạm cấm gọi tên thật của bất kỳ ai; muốn nhắc tới ai thì mô tả màu áo hoặc vị trí ngồi của người đó.",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l1_036",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 1,
      "text": "Cứ xong một lá bài, cả bàn đồng thanh hô 'Tuyệt vời ông mặt trời!' kèm động tác vẫy hai tay cổ vũ.",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l1_037",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 1,
      "text": "{A} tạm nhận biệt danh 'Chủ tịch trà đá'; mỗi khi {A} phát biểu, cả bàn gật gù tỏ vẻ nghiêm túc tiếp thu.",
      "requiresPlayers": 1,
      "durationTurns": 4
    },
    {
      "id": "wc_l1_038",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 1,
      "text": "Hễ có người vừa đọc xong lá bài, cả bàn gõ nhịp 'cộc cộc' lên mặt bàn; ai lỡ nhịp phải hô to 'Có mặt!'.",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l1_039",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 1,
      "text": "Phong cách quý tộc nhẹ nhàng: mọi lời nói đều thêm từ 'xin phép' hoặc 'cảm phiền' nghe thật lịch thiệp.",
      "requiresPlayers": 0,
      "durationTurns": 5
    },
    {
      "id": "wc_l1_040",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 1,
      "text": "Quả bóng vô hình: xong lượt, người chơi giả động tác tung bóng sang người tiếp theo để người kia chụp lấy rồi mới nói.",
      "requiresPlayers": 0,
      "durationTurns": 3
    },
    {
      "id": "wc_l1_041",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 1,
      "text": "Ai tới lượt phải tự giới thiệu tên kèm tâm trạng theo mẫu 'Tôi là..., hôm nay cực kỳ...'; thiếu là nói lại ngay.",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l1_042",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 1,
      "text": "Tăng tốc nhẹ: ai tới lượt cần phản hồi ngay trong 5 giây đầu sau khi đọc xong bài; nghĩ lâu quá thì cả bàn đếm ngược '3, 2, 1!'.",
      "requiresPlayers": 0,
      "durationTurns": 3
    },
    {
      "id": "wc_l1_043",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 1,
      "text": "Mọi biểu cảm ngạc nhiên trên bàn đều phải kèm động tác che miệng nhẹ đầy kịch tính kiểu phim truyền hình.",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l1_044",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 1,
      "text": "Hễ {B} chuẩn bị kết thúc câu nói, {A} phải nối thêm một từ cảm thán vui như 'Quá đỉnh!' hoặc 'Chuẩn bài!' để chốt hạ.",
      "requiresPlayers": 2,
      "durationTurns": 4
    },
    {
      "id": "wc_l1_045",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 1,
      "text": "{A} chọn một từ quen thuộc như 'trà sữa' hay 'đẹp'; cả bàn phải né từ đó, ai lỡ nhắc thì gõ bàn ba cái.",
      "requiresPlayers": 1,
      "durationTurns": 4
    },
    {
      "id": "wc_l1_046",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 1,
      "text": "Nghi thức kéo rèm mở màn: trước khi ai đó trả lời, hai người ngồi cạnh vờ kéo tấm rèm sân khấu sang hai phía cho thật long trọng.",
      "requiresPlayers": 0,
      "durationTurns": 5
    },
    {
      "id": "wc_l1_047",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 1,
      "text": "Đổi xưng hô thành 'đại hiệp' và 'tại hạ' cho đậm chất kiếm hiệp; ai quên thì chắp tay chào nhẹ một cái.",
      "requiresPlayers": 0,
      "durationTurns": 5
    },
    {
      "id": "wc_l1_048",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 1,
      "text": "Cứ mỗi lần {A} chớp mắt liên tục ba cái ra hiệu, {B} phải nhanh miệng hô 'Bắt được rồi!'; trượt nhịp thì hai người cùng vỗ tay.",
      "requiresPlayers": 2,
      "durationTurns": 4
    },
    {
      "id": "wc_l1_049",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 1,
      "text": "Nói như hướng dẫn viên du lịch: hễ giải thích điều gì, hãy xòe tay sang hai bên và dẫn dắt thật cuốn hút.",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l1_050",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 1,
      "text": "Luật nối đuôi nhẹ nhàng: câu mở đầu của người sau phải chứa ít nhất một từ xuất hiện trong câu cuối của người trước.",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l1_051",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 1,
      "text": "Khi {A} mở lời, {B} lập tức dẫn tiếp như người chủ trì: 'Xin một tràng pháo tay cho nhân vật chính!'.",
      "requiresPlayers": 2,
      "durationTurns": 4
    },
    {
      "id": "wc_l1_052",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 1,
      "text": "Nhịp chậm thư giãn: cả bàn chuyển sang nói chuyện chậm rãi như đang ngắm mưa ở Đà Lạt; ai nói vội phải giảm tốc lại.",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l1_053",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 1,
      "text": "Khi {A} kể chuyện hoặc trả lời, tay luôn giữ dáng cầm micro tưởng tượng sát miệng; buông tay xuống là phải nói nhỏ lại.",
      "requiresPlayers": 1,
      "durationTurns": 3
    },
    {
      "id": "wc_l1_054",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 1,
      "text": "{A} nhận vai thư ký vui tính của {B}: sau mỗi lượt của {B}, {A} chấm điểm từ 8 đến 10 kèm một lý do hài hước.",
      "requiresPlayers": 2,
      "durationTurns": 4
    },
    {
      "id": "wc_l1_055",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 1,
      "text": "Luật nói gọn: mỗi lần lên tiếng tối đa 6 chữ; ai nói dài hơn lập tức bị cả bàn vẫy tay dừng lại.",
      "requiresPlayers": 0,
      "durationTurns": 2
    },
    {
      "id": "wc_l1_056",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 1,
      "text": "{A} giữ chiếc chuông tưởng tượng: khi câu trả lời quá hay, {A} bấm 'ting ting!' để cả bàn đồng loạt gật gù tán thưởng.",
      "requiresPlayers": 1,
      "durationTurns": 4
    },
    {
      "id": "wc_l1_057",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 1,
      "text": "Khi nhắc đến {A}, mọi người phải thêm chữ 'Bác sĩ' phía trước; ai lỡ gọi thiếu thì vẫy tay chào lại cho chuẩn lễ.",
      "requiresPlayers": 1,
      "durationTurns": 4
    },
    {
      "id": "wc_l1_058",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 1,
      "text": "Luật chống chỉ tay: ai vô tình chỉ ngón trỏ vào người khác sẽ bị cả bàn nhắc 'Ơ kìa!' rồi đổi sang xòe cả bàn tay.",
      "requiresPlayers": 0,
      "durationTurns": 3
    },
    {
      "id": "wc_l1_059",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 1,
      "text": "{A} nhập vai biên tập viên dự báo thời tiết, trả lời mọi câu hỏi kèm điệu bộ chỉ bản đồ tưởng tượng trước mặt.",
      "requiresPlayers": 1,
      "durationTurns": 3
    },
    {
      "id": "wc_l1_060",
      "deckId": "wildcards_vn",
      "type": "action",
      "level": 1,
      "text": "Nối chữ siêu tốc đúng 1 vòng bàn bắt đầu từ từ 'Cà phê'; ai bí quá 4 giây sẽ hát ngân nga một câu thiếu nhi bất kỳ.",
      "requiresPlayers": 0
    },
    {
      "id": "wc_l1_061",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 1,
      "text": "Ngoại giao lịch lãm: trước khi hỏi hay đáp, ai cũng đặt tay lên ngực trái rồi gật nhẹ chào người đối diện.",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l1_062",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 1,
      "text": "{A} giữ vai đồng hồ bấm giờ: trước mỗi lượt mới, {A} gõ mặt bàn nhẹ 3 nhịp 'tíc tắc' để ra hiệu bắt đầu.",
      "requiresPlayers": 1,
      "durationTurns": 4
    },
    {
      "id": "wc_l1_063",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 1,
      "text": "{B} trở thành chiếc gương biểu cảm của {A}: {A} nhướng mày hay mỉm cười thế nào, {B} lặp lại y chang trong 2 giây.",
      "requiresPlayers": 2,
      "durationTurns": 4
    },
    {
      "id": "wc_l1_064",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 1,
      "text": "Cặp đồng minh {A} và {B} luôn đồng thuận: bất cứ khi nào cả bàn bình chọn, hai người phải chỉ cùng một hướng.",
      "requiresPlayers": 2,
      "durationTurns": 5
    },
    {
      "id": "wc_l1_065",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 1,
      "text": "Ai muốn đồng tình không được nói 'đúng' hay 'chuẩn', mà phải hô 'Chuẩn không cần chỉnh!' kèm gật đầu.",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l1_066",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 1,
      "text": "Sau mỗi lượt hoàn thành, cả bàn giơ tay vẫy chào nhau giữa không trung thay cho cái đập tay từ xa thật lịch sự.",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l1_067",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 1,
      "text": "Mọi người chọn nhanh tên một con vật dễ thương làm tên mới; ai gọi nhầm tên thật phải kêu tiếng con vật mình chọn.",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l1_068",
      "deckId": "wildcards_vn",
      "type": "action",
      "level": 1,
      "text": "Phản xạ tức thì: đếm tới ba, cả bàn đồng loạt giơ từ 1 đến 5 ngón tay; ai trùng số với người bên trái thì chào nhau kiểu quân đội.",
      "requiresPlayers": 0
    },
    {
      "id": "wc_l1_069",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 1,
      "text": "Cả bàn kéo dài âm cuối của mỗi câu nghe thật ngân nga dễ thương; ai quên kéo dài thì tự ngân thêm 'àaaa' một nhịp.",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l1_070",
      "deckId": "wildcards_vn",
      "type": "action",
      "level": 1,
      "text": "Đếm số ăn ý: cả bàn tự chia nhau đếm từ 1 đến 10 không theo vòng; hễ hai người nói trùng số thì cười một nhịp rồi thử lại.",
      "requiresPlayers": 0
    },
    {
      "id": "wc_l1_071",
      "deckId": "wildcards_vn",
      "type": "action",
      "level": 1,
      "text": "{A} giới thiệu lần lượt từng người trong bàn trong 15 giây như đang đọc đội hình ra sân của một đội bóng siêu sao.",
      "requiresPlayers": 1
    },
    {
      "id": "wc_l1_072",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 1,
      "text": "Luật chuyển gậy tiếp sức: sau khi xong lượt, người vừa chơi đọc to tên người kế tiếp kèm câu 'Tới lượt bạn tỏa sáng!'.",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l1_073",
      "deckId": "wildcards_vn",
      "type": "action",
      "level": 1,
      "text": "Làn sóng biểu cảm: người tới lượt làm một gương mặt hài hước, người kế tiếp bắt chước rồi truyền tiếp một vòng quanh bàn.",
      "requiresPlayers": 0
    },
    {
      "id": "wc_l1_074",
      "deckId": "wildcards_vn",
      "type": "action",
      "level": 1,
      "text": "{A} và {B} có 10 giây tự sáng tạo màn chào nhau từ xa thật ngầu rồi biểu diễn ngay cho cả bàn chấm điểm.",
      "requiresPlayers": 2
    },
    {
      "id": "wc_l1_075",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 1,
      "text": "{A} chỉ được đáp lời bằng câu hỏi ngược lại; lỡ nói câu khẳng định thì nháy mắt một cái để sửa sai.",
      "requiresPlayers": 1,
      "durationTurns": 2
    },
    {
      "id": "wc_l1_076",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 1,
      "text": "Trước khi rút thẻ mới, người tới lượt phải gõ mặt bàn 3 nhịp đều như trống khai hội cho cả bàn tập trung.",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l1_077",
      "deckId": "wildcards_vn",
      "type": "action",
      "level": 1,
      "text": "Mỗi người quay sang bạn bên trái tặng ngay một biệt danh dễ thương lấy cảm hứng từ đồ ăn vặt quen thuộc.",
      "requiresPlayers": 0
    },
    {
      "id": "wc_l1_078",
      "deckId": "wildcards_vn",
      "type": "action",
      "level": 1,
      "text": "Oẳn tù tì siêu tốc: cả bàn bắt cặp với người ngồi cạnh đấu đúng 1 ván, ai thua gửi ngay một lời chúc cuối tuần cho người thắng.",
      "requiresPlayers": 0
    },
    {
      "id": "wc_l1_079",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 1,
      "text": "Mọi người nói chuyện bằng giọng lồng tiếng phim xưa cực kỳ truyền cảm; ai nói bình thường sẽ phải diễn lại câu vừa rồi.",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l1_080",
      "deckId": "wildcards_vn",
      "type": "action",
      "level": 1,
      "text": "Chuyền câu chuyện 1 vòng: mỗi người thêm đúng 4 chữ về chuyến đi Đà Lạt trong mơ để ghép thành câu chuyện hoàn chỉnh.",
      "requiresPlayers": 0
    },
    {
      "id": "wc_l2_001",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 2,
      "text": "Chào kiểu họp báo điện ảnh: trước khi trả lời, người chơi vẫy tay hai bên như trước ống kính rồi mới phát biểu.",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l2_002",
      "deckId": "wildcards_vn",
      "type": "action",
      "level": 2,
      "text": "Đường một chiều vừa đổi biển báo! Vòng lượt lập tức quay ngược hướng để tạo cú bất ngờ cho cả bàn.",
      "requiresPlayers": 0,
      "actionEffect": "reverse_direction"
    },
    {
      "id": "wc_l2_003",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 2,
      "text": "Luật bàn tay dính bàn: khi đang nói, cả hai bàn tay phải đặt yên trên mặt bàn; nhấc tay lên diễn tả là phải nói lại câu đó.",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l2_004",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 2,
      "text": "{A} và {B} thành cặp dẫn chuyện ăn ý: hễ {A} cần ví dụ minh họa, {B} nhanh trí bịa ngay một tình huống vui để phụ họa.",
      "requiresPlayers": 2,
      "durationTurns": 6
    },
    {
      "id": "wc_l2_005",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 2,
      "text": "Cấm dùng đại từ 'tôi', 'mình', 'tao'; muốn tự xưng phải gọi chính tên mình nghe như nhân vật hoạt hình.",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l2_006",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 2,
      "text": "Nghi thức trao cúp vô hình: cuối mỗi lượt, người ngồi bên trái vờ trao chiếc cúp lấp lánh cho người vừa hoàn thành thử thách.",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l2_007",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 2,
      "text": "Cả bàn hóa thành phi hành đoàn: người ít tuổi nhất là 'Cơ trưởng', mọi người còn lại đồng loạt gọi nhau là 'Phi hành gia'.",
      "requiresPlayers": 0,
      "durationTurns": 6
    },
    {
      "id": "wc_l2_008",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 2,
      "text": "Bất kỳ khi nào {A} khoanh tay trước ngực, cả bàn lập tức giơ hai tay ngang vai; người phản xạ chậm nhất hô 'Đầu hàng!'.",
      "requiresPlayers": 1,
      "durationTurns": 4
    },
    {
      "id": "wc_l2_009",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 2,
      "text": "Chế độ phim tài liệu thiên nhiên: cả bàn nhận xét hành động của nhau bằng giọng trầm ấm đầy cảm thán như thuyết minh thế giới động vật.",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l2_010",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 2,
      "text": "Luật cài màu bí mật: người vừa xong lượt phải khéo léo gài tên một màu sắc vào câu chốt để cả bàn thử tài phát hiện.",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l2_011",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 2,
      "text": "Mở đầu mỗi lượt bằng câu báo cáo thời tiết cảm xúc, kiểu 'Tâm trạng hôm nay đang nắng đẹp, không mưa...'.",
      "requiresPlayers": 0,
      "durationTurns": 5
    },
    {
      "id": "wc_l2_012",
      "deckId": "wildcards_vn",
      "type": "action",
      "level": 2,
      "text": "{A} và {B} cùng vỗ tay chốt lệnh bẻ cua! Chiều vòng lượt trên bàn chính thức đảo ngược ngay từ bây giờ.",
      "requiresPlayers": 2,
      "actionEffect": "reverse_direction"
    },
    {
      "id": "wc_l2_013",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 2,
      "text": "Diễn bằng đôi mắt: khi ai đó đang kể chuyện, cả bàn mở to mắt hào hứng hết cỡ như đang nghe tin chấn động.",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l2_014",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 2,
      "text": "Luật đỡ lời đồng đội: nếu {A} lỡ vấp hay quên luật đang chạy, {B} được phép lên tiếng chữa cháy giùm bằng một câu thật mượt.",
      "requiresPlayers": 2,
      "durationTurns": 4
    },
    {
      "id": "wc_l2_015",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 2,
      "text": "Mọi câu trả lời phải lồng ghép khéo léo một con số bất kỳ; ai quên cài số sẽ tự đếm to 'một hai ba' rồi cười trừ.",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l2_016",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 2,
      "text": "Khúc nhạc chiến thắng: mỗi khi ai đó làm cả bàn bật cười, tất cả đồng thanh ngân nhanh giai điệu 'tèn ten tén ten!'.",
      "requiresPlayers": 0,
      "durationTurns": 6
    },
    {
      "id": "wc_l2_017",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 2,
      "text": "{A} nhận danh hiệu 'Cố vấn tối cao'; muốn hỏi ý kiến {A}, ai cũng phải mở lời bằng 'Xin thỉnh giáo Cố vấn...'.",
      "requiresPlayers": 1,
      "durationTurns": 4
    },
    {
      "id": "wc_l2_018",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 2,
      "text": "Cứ nghe ai nhắc tới số 1, 2 hoặc 3, cả bàn lập tức vỗ tay đúng số nhịp đó; ai vỗ dư sẽ tự cười xòa chỉnh lại.",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l2_019",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 2,
      "text": "Giọng loa phường buổi sáng: cả bàn nói rõ từng chữ, nhấn nhá rành mạch như đang phát thông báo tổ dân phố.",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l2_020",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 2,
      "text": "Trò chơi né bội số 3: bất cứ con số nào chia hết cho 3 xuất hiện trong lúc nói chuyện phải được đọc thay bằng từ 'Bùm!'.",
      "requiresPlayers": 0,
      "durationTurns": 5
    },
    {
      "id": "wc_l2_021",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 2,
      "text": "Trước khi {A} lên tiếng, cả bàn đồng thanh tung hô 'Xin mời chuyên gia!' kèm hai nhịp vỗ tay rộn ràng.",
      "requiresPlayers": 1,
      "durationTurns": 4
    },
    {
      "id": "wc_l2_022",
      "deckId": "wildcards_vn",
      "type": "action",
      "level": 2,
      "text": "Giải lao mini 10 giây: cả bàn tạm buông thẻ, mỗi người kể nhanh một niềm vui nhỏ xíu trong ngày rồi vào lại đường đua.",
      "requiresPlayers": 0
    },
    {
      "id": "wc_l2_023",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 2,
      "text": "Khi nhấn mạnh ý quan trọng, ai đang nói cũng phải vung tay chỉ huy như nhạc trưởng dàn giao hưởng; quên khua tay thì lặp lại ý đó.",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l2_024",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 2,
      "text": "{A} làm đạo diễn còn {B} làm diễn viên: trước mỗi lượt của {B}, {A} chọn nhanh một cảm xúc như 'hào hứng' hay 'bí ẩn' để {B} nhập vai.",
      "requiresPlayers": 2,
      "durationTurns": 4
    },
    {
      "id": "wc_l2_025",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 2,
      "text": "Luật cấm chữ 'mà' và 'nhưng': muốn nối ý thì đổi sang 'thế nên' hoặc 'ngoài ra'; lỡ nói nhầm phải gõ bàn 2 nhịp.",
      "requiresPlayers": 0,
      "durationTurns": 5
    },
    {
      "id": "wc_l2_026",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 2,
      "text": "{A} giữ vai phóng viên hiện trường, đặt thêm một câu hỏi chớp nhoáng 'Cảm xúc của bạn lúc này thế nào?' sau mỗi lượt.",
      "requiresPlayers": 1,
      "durationTurns": 4
    },
    {
      "id": "wc_l2_027",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 2,
      "text": "Đặt tên theo sở thích: mỗi khi gọi ai trên bàn, phải gắn thêm chữ 'trùm' cùng một đam mê của họ phía trước tên.",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l2_028",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 2,
      "text": "{A} có quyền đặt hai khuỷu tay lên mặt bàn bất ngờ; người cuối cùng bắt chước động tác đó phải khen người bên phải một câu mượt.",
      "requiresPlayers": 1,
      "durationTurns": 5
    },
    {
      "id": "wc_l2_029",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 2,
      "text": "{A} hóa thân thành bình luận viên bóng đá, tường thuật mọi phản ứng trên bàn nghe gay cấn như phút bù giờ chung kết.",
      "requiresPlayers": 1,
      "durationTurns": 4
    },
    {
      "id": "wc_l2_030",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 2,
      "text": "{A} giữ vai trạm kiểm soát tiếng cười: ai cười to hơn {A} trong một lượt sẽ nhận nhiệm vụ mở đầu lượt sau bằng một câu khen duyên dáng.",
      "requiresPlayers": 1,
      "durationTurns": 4
    },
    {
      "id": "wc_l2_031",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 2,
      "text": "Xong lượt của mình, người chơi giới thiệu người kế tiếp như trao giải: 'Và gương mặt sáng giá tiếp theo là...'.",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l2_032",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 2,
      "text": "Nhịp nói hai tốc độ: nửa đầu câu nói thật thong thả, nửa sau câu tăng tốc đọc thật nhanh cho tới hết ý.",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l2_033",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 2,
      "text": "Ai muốn đồng ý với ý kiến trên bàn không được gật đầu mà phải nháy mắt hai cái thật duyên dáng.",
      "requiresPlayers": 0,
      "durationTurns": 5
    },
    {
      "id": "wc_l2_034",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 2,
      "text": "Cặp đôi nhịp điệu: mỗi khi {B} bắt đầu câu nói, {A} gõ nhịp thật nhẹ trên bàn làm nhạc nền podcast cho tới lúc {B} nói xong.",
      "requiresPlayers": 2,
      "durationTurns": 5
    },
    {
      "id": "wc_l2_035",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 2,
      "text": "{A} bị khóa toàn bộ từ liên quan đến thời gian như 'hôm nay', 'sớm', 'muộn'; hễ lỡ lời phải đổi cách diễn đạt khác.",
      "requiresPlayers": 1,
      "durationTurns": 4
    },
    {
      "id": "wc_l2_036",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 2,
      "text": "Nghi lễ bấm nút vàng: hễ câu trả lời nào quá duyên dáng, cả bàn cùng đập nhẹ hai tay lên mặt bàn như nhấn nút chọn tài năng.",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l2_037",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 2,
      "text": "{A} mang mật danh 'Điệp viên 001' còn {B} là 'Điệp viên 002'; mỗi lần gọi nhau, hai người giả động tác bấm bộ đàm trên vai.",
      "requiresPlayers": 2,
      "durationTurns": 6
    },
    {
      "id": "wc_l2_038",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 2,
      "text": "Hễ ai vô tình vuốt tóc hay gãi đầu, người đầu tiên phát hiện hô 'Sóng não đang chạy!' sẽ nhận ngay tràng vỗ tay cổ vũ.",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l2_039",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 2,
      "text": "Phong cách phỏng vấn tuyển dụng: ai trả lời cũng đệm cụm 'Theo kinh nghiệm cá nhân tôi...' nghe cực kỳ chuyên nghiệp.",
      "requiresPlayers": 0,
      "durationTurns": 5
    },
    {
      "id": "wc_l2_040",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 2,
      "text": "Chuyền sóng âm thanh: sau mỗi câu trả lời hay, người ngồi bên trái tạo một tiếng 'Ồoo' rồi truyền dần thành vòng tròn quanh bàn.",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l2_041",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 2,
      "text": "Kiểu chào cổ trang: trước khi cất lời, ai cũng chắp tay trước ngực kèm câu 'Đa tạ chư vị đã lắng nghe!'.",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l2_042",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 2,
      "text": "{A} đóng vai DJ bàn tiệc: trước khi người kế tiếp trả lời, {A} chọn nhanh chế độ 'nhanh như chớp' hay 'chill hết nấc'.",
      "requiresPlayers": 1,
      "durationTurns": 4
    },
    {
      "id": "wc_l2_043",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 2,
      "text": "Quay chậm gấp đôi: mọi cử chỉ giơ tay, vẫy chào hay quay đầu trên bàn đều thực hiện chậm rãi như hiệu ứng điện ảnh.",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l2_044",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 2,
      "text": "Hễ một trong hai người {A} hoặc {B} được gọi tên, người còn lại lập tức giơ tay thay mặt hô 'Có mặt ngay!' trước tiên.",
      "requiresPlayers": 2,
      "durationTurns": 4
    },
    {
      "id": "wc_l2_045",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 2,
      "text": "Ai cài được từ láy như 'nho nhỏ' hay 'xinh xinh' vào câu nói sẽ lập tức được cả bàn khen 'Văn hay chữ tốt!'.",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l2_046",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 2,
      "text": "Vòng tròn tri ân: trước khi sang thẻ tiếp theo, người vừa chơi gửi một lời khen ngắn chân thành tới một bạn bất kỳ trên bàn.",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l2_047",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 2,
      "text": "Cả bàn gọi {A} bằng chức danh 'Chuyên gia giải sầu'; hễ ai gọi lệch tên sẽ phải kể nhanh một tin tốt trong tuần.",
      "requiresPlayers": 1,
      "durationTurns": 4
    },
    {
      "id": "wc_l2_048",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 2,
      "text": "Khi {A} gõ một nhịp xuống bàn, {B} lập tức đáp lại hai nhịp thật chuẩn; lệch tốc độ thì cả hai cùng cúi chào vui vẻ.",
      "requiresPlayers": 2,
      "durationTurns": 4
    },
    {
      "id": "wc_l2_049",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 2,
      "text": "Kể chuyện bí ẩn: cả bàn hạ giọng huyền bí, nhấn nhá mấy chi tiết bình thường nghe như sắp có cú ngoặt lớn.",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l2_050",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 2,
      "text": "Luật không lặp mở bài: ai bắt đầu câu nói trùng từ đầu tiên với người ngay trước đó sẽ phải đổi ngay câu mở đầu khác.",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l2_051",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 2,
      "text": "{A} đóng vai lễ tân khách sạn 5 sao, gửi một lời chào mừng thật trang trọng tới từng người ngay trước lượt của họ.",
      "requiresPlayers": 1,
      "durationTurns": 4
    },
    {
      "id": "wc_l2_052",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 2,
      "text": "Luật khoảng lặng vàng: sau khi người chơi đọc xong thẻ bài, cả bàn im lặng tròn 2 giây đầy kịch tính rồi mới được phản ứng.",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l2_053",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 2,
      "text": "Mỗi khi {A} bật cười, cả bàn lập tức chuyển sang gương mặt cực kỳ trầm ngâm như vừa nghe triết lý sâu xa.",
      "requiresPlayers": 1,
      "durationTurns": 4
    },
    {
      "id": "wc_l2_054",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 2,
      "text": "{A} và {B} chia sẻ góc nhìn: sau khi {A} phát biểu xong, {B} phải tóm tắt lại ý của {A} trong đúng 5 chữ cho cả bàn dễ nhớ.",
      "requiresPlayers": 2,
      "durationTurns": 4
    },
    {
      "id": "wc_l2_055",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 2,
      "text": "Thử thách bắt vần nhẹ: người trước chốt câu bằng chữ gì, người kế tiếp cố gắng mở đầu bằng một từ gần vần với chữ đó.",
      "requiresPlayers": 0,
      "durationTurns": 2
    },
    {
      "id": "wc_l2_056",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 2,
      "text": "{A} làm người giữ nhịp chúc mừng: mỗi khi {A} hô 'Một hai ba!', cả bàn đồng thanh đáp 'Quá xuất sắc!' kèm một tiếng vỗ tay.",
      "requiresPlayers": 1,
      "durationTurns": 4
    },
    {
      "id": "wc_l2_057",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 2,
      "text": "Ai cũng tự phong một chức vụ hài kiểu 'Giám đốc cười mỉm' hay 'Trưởng phòng trà đào' và chỉ đáp lời khi nghe đúng chức vụ.",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l2_058",
      "deckId": "wildcards_vn",
      "type": "action",
      "level": 2,
      "text": "Đua tay ngược chiều: người tới lượt hô 'Trái' thì cả bàn giơ tay phải, hô 'Phải' thì giơ tay trái liên tiếp 3 nhịp thật nhanh!",
      "requiresPlayers": 0
    },
    {
      "id": "wc_l2_059",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 2,
      "text": "{A} trả lời mọi câu hỏi bằng giọng cực kỳ kinh ngạc như thể vừa khám phá ra chân lý mới của vũ trụ.",
      "requiresPlayers": 1,
      "durationTurns": 2
    },
    {
      "id": "wc_l2_060",
      "deckId": "wildcards_vn",
      "type": "action",
      "level": 2,
      "text": "Vòng địa danh siêu tốc: lần lượt quanh bàn kể tên một tỉnh thành Việt Nam không trùng nhau trong 3 giây mỗi người; ai bí sẽ cổ vũ cả nhóm.",
      "requiresPlayers": 0
    },
    {
      "id": "wc_l2_061",
      "deckId": "wildcards_vn",
      "type": "action",
      "level": 2,
      "text": "Giới thiệu chéo siêu tốc: mỗi người có 5 giây giới thiệu bạn ngồi bên phải như đang thuyết minh tiểu sử nhân vật nổi tiếng.",
      "requiresPlayers": 0
    },
    {
      "id": "wc_l2_062",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 2,
      "text": "Chuyển lượt không kẽ hở: ngay khi người trước dứt lời, người kế tiếp phải cất tiếng trong 2 giây để giữ nhịp cuộc vui.",
      "requiresPlayers": 0,
      "durationTurns": 2
    },
    {
      "id": "wc_l2_063",
      "deckId": "wildcards_vn",
      "type": "action",
      "level": 2,
      "text": "Chuỗi cảm xúc 3 giây: lần lượt theo vòng, mỗi người chuyển nhanh từ mặt 'đang đói bụng' sang mặt 'thấy đồ ăn tới' để cả bàn chấm điểm.",
      "requiresPlayers": 0
    },
    {
      "id": "wc_l2_064",
      "deckId": "wildcards_vn",
      "type": "action",
      "level": 2,
      "text": "{A} và {B} đồng thanh đọc đáp án cho câu 'Đi ăn khuya thì chọn món nào?' sau tiếng đếm ba; trùng khớp là cả bàn vỗ tay rần rần!",
      "requiresPlayers": 2
    },
    {
      "id": "wc_l2_065",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 2,
      "text": "Hễ {A} bày tỏ ý kiến, câu nói phải chứa một từ thuộc chủ đề thời tiết như 'nắng', 'gió' hay 'mây trôi'.",
      "requiresPlayers": 1,
      "durationTurns": 4
    },
    {
      "id": "wc_l2_066",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 2,
      "text": "Nghi thức ký tên trên không: sau khi trả lời xong, người chơi dùng ngón trỏ ký một chữ ký thật bay bổng giữa không trung để chốt lượt.",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l2_067",
      "deckId": "wildcards_vn",
      "type": "action",
      "level": 2,
      "text": "{A} đặt cho mỗi người trong bàn một danh hiệu siêu anh hùng đời thường kiểu 'Người luôn đúng giờ' trong 15 giây.",
      "requiresPlayers": 1
    },
    {
      "id": "wc_l2_068",
      "deckId": "wildcards_vn",
      "type": "action",
      "level": 2,
      "text": "Thử thách gật đầu đồng bộ: cả bàn nhìn nhau 3 giây rồi cùng gật đầu đúng lúc hô 'Chốt!'; ai lệch nhịp sẽ đọc một câu chơi chữ vui.",
      "requiresPlayers": 0
    },
    {
      "id": "wc_l2_069",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 2,
      "text": "Phong cách shipper nhiệt tình: kết thúc câu trả lời, người chơi chốt thêm câu 'Chúc cả nhà nhận hàng vui vẻ nha!'.",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l2_070",
      "deckId": "wildcards_vn",
      "type": "action",
      "level": 2,
      "text": "Trò chơi 'Tôi đi cắm trại': mỗi người kể một món mang theo có chữ cái đầu trùng với tên mình, chạy đủ một vòng không ai bị vấp.",
      "requiresPlayers": 0
    },
    {
      "id": "wc_l3_001",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 3,
      "text": "Chào kiểu nhà thám hiểm: trước khi nói, ai cũng giả động tác nhìn ống nhòm quanh bàn rồi hô 'Phát hiện tín hiệu mới!'.",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l3_002",
      "deckId": "wildcards_vn",
      "type": "action",
      "level": 3,
      "text": "Pha bẻ lái phút 90! Chiều vòng lượt trên bàn lập tức xoay ngược lại khiến ai cũng trở tay không kịp.",
      "requiresPlayers": 0,
      "actionEffect": "reverse_direction"
    },
    {
      "id": "wc_l3_003",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 3,
      "text": "Thử thách ánh mắt tập trung: trong 3 giây đầu mỗi lần mở lời, ai cũng cố gắng không chớp mắt để tạo thần thái bí ẩn.",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l3_004",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 3,
      "text": "{A} và {B} dùng chung một bộ não: mỗi khi tới lượt một trong hai, cả hai nói xen kẽ từng cụm từ để ghép thành câu trả lời hoàn chỉnh.",
      "requiresPlayers": 2,
      "durationTurns": 6
    },
    {
      "id": "wc_l3_005",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 3,
      "text": "Xoắn lưỡi cực đại: cấm tuyệt đối các từ bắt đầu bằng chữ C khi phát biểu; hễ lỡ miệng thì gõ bàn 2 nhịp rồi đổi từ khác.",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l3_006",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 3,
      "text": "Nghi thức duyệt kịch bản: sau khi người tới lượt trả lời xong, cả bàn đồng loạt giơ ngón cái hoặc lắc tay ngang như hội đồng thẩm định.",
      "requiresPlayers": 0,
      "durationTurns": 5
    },
    {
      "id": "wc_l3_007",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 3,
      "text": "Luật hoán đổi danh tính: ai cũng tạm mượn tên của người ngồi bên trái mình; gọi nhầm tên cũ thì tự nhận 'Hôm nay tôi lú quá!'.",
      "requiresPlayers": 0,
      "durationTurns": 6
    },
    {
      "id": "wc_l3_008",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 3,
      "text": "{A} là người giữ lệnh ẩn: hễ {A} đặt hai tay lên đỉnh đầu, cả bàn lập tức chạm nhẹ vành tai; ai chậm nhất làm mặt ngạc nhiên 3 giây.",
      "requiresPlayers": 1,
      "durationTurns": 5
    },
    {
      "id": "wc_l3_009",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 3,
      "text": "Phiên tòa hài hước: ai phát biểu cũng nhập vai luật sư tranh luận, đưa ra lý lẽ chặt chẽ cho những chuyện cực kỳ cỏn con.",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l3_010",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 3,
      "text": "Điệp viên ẩn danh: người tới lượt tự nghĩ một từ như 'quán' hay 'nhạc' rồi lồng vào câu nói 2 lần sao cho cả bàn không phát hiện.",
      "requiresPlayers": 0,
      "durationTurns": 5
    },
    {
      "id": "wc_l3_011",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 3,
      "text": "Giới thiệu theo ngôi thứ ba: trước lượt của mình, ai cũng phải tự mô tả bản thân như một nhân vật huyền thoại vừa xuất hiện.",
      "requiresPlayers": 0,
      "durationTurns": 5
    },
    {
      "id": "wc_l3_012",
      "deckId": "wildcards_vn",
      "type": "action",
      "level": 3,
      "text": "{A} kích hoạt chế độ tua ngược! Vòng chơi đảo chiều ngay lập tức, lượt tiếp theo quay về phía đối diện.",
      "requiresPlayers": 1,
      "actionEffect": "reverse_direction"
    },
    {
      "id": "wc_l3_013",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 3,
      "text": "Thử thách mặt poker cả bàn: không ai được để lộ cảm xúc khi nghe thẻ mới; người đầu tiên nhếch mép cười phải tự vỗ tay 3 nhịp thú nhận.",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l3_014",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 3,
      "text": "Hợp đồng đồng thanh: mỗi khi {A} chuẩn bị chốt câu cuối, {B} phải đoán ý và cố nói trùng từ cuối cùng với {A} cho thật ăn ý.",
      "requiresPlayers": 2,
      "durationTurns": 4
    },
    {
      "id": "wc_l3_015",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 3,
      "text": "Luật đảo vị từ: muốn nói 'có' phải đáp 'chắc chắn không sai', muốn nói 'không' phải đáp 'chưa hẳn là đúng nha'.",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l3_016",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 3,
      "text": "Lễ trao micro hoàng gia: người vừa xong lượt dùng hai tay trịnh trọng chuyền chiếc micro vô hình sang cho người kế tiếp rồi mới ngồi thẳng lại.",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l3_017",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 3,
      "text": "{A} nhận tước hiệu siêu dài 'Đại tổng quản niềm vui bàn tròn'; ai gọi tắt hay đọc thiếu chữ nào phải đọc lại cho tròn vành rõ chữ.",
      "requiresPlayers": 1,
      "durationTurns": 4
    },
    {
      "id": "wc_l3_018",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 3,
      "text": "Phản xạ bắt lỗi siêu nhanh: hễ ai buột miệng 'thật sự' hay 'chắc chắn', người đầu tiên gõ bàn hô 'Bắt bài!' nhận ngay tràng vỗ tay.",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l3_019",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 3,
      "text": "Phong cách văn thơ cổ điển: cuối mỗi câu trả lời, người chơi phải chốt bằng một câu thành ngữ Việt Nam bất kỳ nghe cho thật sâu sắc.",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l3_020",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 3,
      "text": "Luật né chữ cái mở đầu: câu nói của bạn không được bắt đầu bằng cùng chữ cái đầu tiên với câu của người vừa nói xong.",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l3_021",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 3,
      "text": "Trước mỗi lần ai đó phát biểu, cả bàn đồng thanh hỏi 'Ai đấy?' để người tới lượt hô một câu mật mã hài mới được vào bài.",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l3_022",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 3,
      "text": "Chế độ tăng tốc leo thang: mỗi lượt sau phải đọc và trả lời nhanh hơn lượt trước một chút cho tới khi cả bàn nói như chạy nước rút.",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l3_023",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 3,
      "text": "{A} chỉ được phép diễn đạt cử chỉ bằng tay trái còn tay phải đặt yên sau lưng; quên quy tắc thì vẫy tay trái chào cả bàn.",
      "requiresPlayers": 1,
      "durationTurns": 4
    },
    {
      "id": "wc_l3_024",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 3,
      "text": "Luật phiên dịch văn hoa: {A} chỉ được nói thật ngắn gọn lạnh lùng, còn {B} lập tức dịch lại câu đó thành phiên bản bay bổng dài gấp đôi.",
      "requiresPlayers": 2,
      "durationTurns": 4
    },
    {
      "id": "wc_l3_025",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 3,
      "text": "{A} chỉ được nói những câu có đúng 5 tiếng cho mỗi lần mở miệng; nói thiếu hay dư đều bị cả bàn đếm ngón tay nhắc khéo.",
      "requiresPlayers": 1,
      "durationTurns": 2
    },
    {
      "id": "wc_l3_026",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 3,
      "text": "{A} giữ chức người thổi kèn nghi lễ: trước mỗi thẻ mới, {A} tạo tiếng kèn miệng 'tò te tí te!' để chính thức khai mạc lượt chơi.",
      "requiresPlayers": 1,
      "durationTurns": 4
    },
    {
      "id": "wc_l3_027",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 3,
      "text": "Hệ thống mã số mật vụ: đếm theo vòng từ 1 trở đi, cả bàn chỉ gọi nhau là 'Đặc vụ số...'; ai lỡ gọi tên thật tự chào kiểu mật vụ.",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l3_028",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 3,
      "text": "Ánh nhìn bất thình lình: khi {A} bất ngờ nhìn thẳng vào ai đó và nhướng mày, người kia phải đáp lại 'Tôi vô tội!' trong 2 giây.",
      "requiresPlayers": 1,
      "durationTurns": 4
    },
    {
      "id": "wc_l3_029",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 3,
      "text": "{A} nói chuyện như trợ lý ảo đang xử lý dữ liệu, thi thoảng đệm thêm âm thanh 'tít tít, đang tải câu trả lời...' cực kỳ máy móc.",
      "requiresPlayers": 1,
      "durationTurns": 4
    },
    {
      "id": "wc_l3_030",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 3,
      "text": "{A} giữ vai máy phát hiện văn chương: hễ ai dùng một từ nghe quá bay bổng hoa mỹ, {A} hô 'Ting!' để cả bàn vỗ tay 2 nhịp.",
      "requiresPlayers": 1,
      "durationTurns": 4
    },
    {
      "id": "wc_l3_031",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 3,
      "text": "Nghi thức chào nối vần: người vào lượt phải gửi lời chào tới người vừa chơi xong bằng một câu ngắn có vần với tên của họ.",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l3_032",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 3,
      "text": "{A} cầm nút 'Tạm dừng': một lần trong lượt của người khác, {A} hô 'Đứng hình!' khiến họ dừng đúng 2 giây rồi nói tiếp trọn mạch.",
      "requiresPlayers": 1,
      "durationTurns": 4
    },
    {
      "id": "wc_l3_033",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 3,
      "text": "Biểu cảm lệch pha: khi nói chuyện vui thì làm mặt trầm tư suy ngẫm, khi kể chuyện nghiêm túc thì cười thật tươi tắn.",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l3_034",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 3,
      "text": "{A} làm người đặt luật phụ cho {B}: trước mỗi lượt của {B}, {A} ra một yêu cầu nhỏ vui như 'nói giọng trầm' hay 'cười mỉm' để {B} diễn theo.",
      "requiresPlayers": 2,
      "durationTurns": 5
    },
    {
      "id": "wc_l3_035",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 3,
      "text": "Thử thách né dấu hỏi và dấu ngã: cả bàn nói chuyện tránh từ mang thanh hỏi, ngã; ai lỡ vấp thì bật cười đổi sang từ thay thế.",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l3_036",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 3,
      "text": "Nghi thức tung pháo giấy vô hình: hễ ai hoàn thành thử thách cực mượt, cả bàn đồng loạt vung tay rải hoa tưởng tượng chúc mừng.",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l3_037",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 3,
      "text": "{A} và {B} đổi tên cho nhau trong suốt hiệu lực luật này; ai trên bàn gọi đúng tên gốc mà quên đổi phải khen cả hai một câu.",
      "requiresPlayers": 2,
      "durationTurns": 6
    },
    {
      "id": "wc_l3_038",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 3,
      "text": "Phản xạ nghịch chiều: khi người đang nói gật đầu thì cả bàn lắc đầu nhẹ, khi họ lắc đầu thì cả bàn gật gù đồng loạt.",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l3_039",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 3,
      "text": "Luật nói chuyện toàn ẩn dụ: thay vì trả lời thẳng, cả bàn phải ví von mọi thứ với đồ ăn, thời tiết hoặc giao thông giờ cao điểm.",
      "requiresPlayers": 0,
      "durationTurns": 5
    },
    {
      "id": "wc_l3_040",
      "deckId": "wildcards_vn",
      "type": "action",
      "level": 3,
      "text": "Đếm nhịp xoắn não: vòng quanh bàn đếm từ 1 tới 14, gặp số có chữ số 4 thì vỗ tay, số chia hết cho 5 thì gõ bàn, ai vấp cả bàn cổ vũ đếm tiếp!",
      "requiresPlayers": 0
    },
    {
      "id": "wc_l3_041",
      "deckId": "wildcards_vn",
      "type": "action",
      "level": 3,
      "text": "{A} và {B} có 15 giây thay nhau giới thiệu đối phương như hai ứng cử viên tranh giải 'Bạn tụ tập xuất sắc của năm' cực kỳ trang trọng.",
      "requiresPlayers": 2
    },
    {
      "id": "wc_l3_042",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 3,
      "text": "Luật đổi tông giữa câu: nửa câu đầu nói nhỏ thì thầm đầy bí mật, nửa câu sau bật sang giọng hào hứng rạng rỡ như đang mở quà.",
      "requiresPlayers": 0,
      "durationTurns": 2
    },
    {
      "id": "wc_l3_043",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 3,
      "text": "{A} và {B} bị khóa ánh nhìn: hễ một người phát biểu, người kia phải nhìn đầy ngưỡng mộ và gật đầu liên tục như người hâm mộ cuồng nhiệt.",
      "requiresPlayers": 2,
      "durationTurns": 5
    },
    {
      "id": "wc_l3_044",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 3,
      "text": "Cặp đôi đối lập hài hước: hễ {A} tỏ vẻ rất đồng tình với chuyện trên bàn, {B} lập tức nhíu mày giả vờ nghi ngờ kiểu thám tử điều tra.",
      "requiresPlayers": 2,
      "durationTurns": 4
    },
    {
      "id": "wc_l3_045",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 3,
      "text": "Luật nói toàn bộ bằng câu hỏi tu từ: thay vì khẳng định, câu nào cũng phải uốn giọng thành câu hỏi đầy ẩn ý.",
      "requiresPlayers": 0,
      "durationTurns": 2
    },
    {
      "id": "wc_l3_046",
      "deckId": "wildcards_vn",
      "type": "action",
      "level": 3,
      "text": "Màn hòa âm kết nối: mỗi người chọn một từ tả không khí hiện tại, đếm 1-2-3 rồi đồng thanh hô to tạo bản giao hưởng độc nhất vô nhị!",
      "requiresPlayers": 0
    },
    {
      "id": "wc_l3_047",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 3,
      "text": "Biệt danh nối dài: mỗi lần một người được nhắc tới, người nói phải gắn thêm một tính từ tích cực mới vào trước tên người đó.",
      "requiresPlayers": 0,
      "durationTurns": 4
    },
    {
      "id": "wc_l3_048",
      "deckId": "wildcards_vn",
      "type": "action",
      "level": 3,
      "text": "Phản xạ 'Đất - Trời - Biển': lần lượt chỉ một người kèm một từ khóa để họ nêu tên loài vật tương ứng trong 3 giây, chơi đủ 4 lượt!",
      "requiresPlayers": 0
    },
    {
      "id": "wc_l3_049",
      "deckId": "wildcards_vn",
      "type": "rule",
      "level": 3,
      "text": "{A} đóng vai nhà phê bình nghệ thuật khó tính nhưng dễ thương, đánh giá mọi câu trả lời trên bàn như đang xem tranh triển lãm.",
      "requiresPlayers": 1,
      "durationTurns": 3
    },
    {
      "id": "wc_l3_050",
      "deckId": "wildcards_vn",
      "type": "action",
      "level": 3,
      "text": "Nối chuyện 'Chuyến du lịch bất ổn': lần lượt quanh bàn, mỗi người nói đúng 2 chữ nối tiếp nhau không nghỉ quá 3 giây cho hết 2 vòng!",
      "requiresPlayers": 0
    }
  ]
};
