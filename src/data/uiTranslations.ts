export type SupportedTargetLang = 'en' | 'zh' | 'ja' | 'ko' | 'id' | 'vi' | 'ms';

export interface MultiLangRow {
  th?: string;
  en: string;
  zh: string;
  ja: string;
  ko: string;
  id: string;
  vi: string;
  ms: string;
}

const UI_PHRASEBOOK: MultiLangRow[] = [
  // Navigation & Global Actions
  { th: 'หน้าแรก', en: 'Home', zh: '首页', ja: 'ホーム', ko: '홈', id: 'Beranda', vi: 'Trang chủ', ms: 'Laman Utama' },
  { th: 'ข่าวสาร', en: 'News', zh: '新闻动态', ja: 'ニュース', ko: '뉴스', id: 'Berita', vi: 'Tin tức', ms: 'Berita' },
  { th: 'ตารางงาน', en: 'Schedule', zh: '日程安排', ja: 'スケジュール', ko: '스케줄', id: 'Jadwal', vi: 'Lịch trình', ms: 'Jadual' },
  { th: 'คู่มือพี่ไพรซ์', en: "P'PRIZE Guide", zh: 'PRIZE 新手指南', ja: 'PRIZE ガイド', ko: 'PRIZE 가이드', id: 'Panduan PRIZE', vi: 'Hướng dẫn PRIZE', ms: 'Panduan PRIZE' },
  { th: 'ผลงาน', en: 'Works', zh: '音乐作品', ja: 'ディスコグラフィ', ko: '작품', id: 'Karya', vi: 'Tác phẩm', ms: 'Karya' },
  { th: 'คลังภาพ', en: 'Gallery', zh: '图库影音', ja: 'ギャラリー', ko: '갤러리', id: 'Galeri', vi: 'Thư viện ảnh', ms: 'Galeri' },
  { th: 'เมนูทั้งหมด', en: 'All Pages', zh: '全部页面', ja: '全ページ', ko: '전체 페이지', id: 'Semua Halaman', vi: 'Tất cả trang', ms: 'Semua Halaman' },
  { th: 'ค้นหา', en: 'Search', zh: '搜索', ja: '検索', ko: '검색', id: 'Cari', vi: 'Tìm kiếm', ms: 'Cari' },
  { th: 'ค้นหาข้อมูล', en: 'Search All', zh: '全站搜索', ja: 'すべて検索', ko: '전체 검색', id: 'Cari Semua', vi: 'Tìm kiếm tất cả', ms: 'Cari Semua' },
  { th: 'เข้าสู่ระบบ', en: 'Sign In', zh: '登录', ja: 'ログイン', ko: '로그인', id: 'Masuk', vi: 'Đăng nhập', ms: 'Log Masuk' },
  { th: 'ออกจากระบบ', en: 'Sign Out', zh: '退出登录', ja: 'ログアウト', ko: '로그아웃', id: 'Keluar', vi: 'Đăng xuất', ms: 'Log Keluar' },
  { th: 'เข้าสู่ระบบ / สมัครสมาชิก พี่ไพรซ์', en: 'PRIZE Sign In / Sign Up', zh: 'PRIZE 登录 / 注册', ja: 'PRIZE ログイン / 新規登録', ko: 'PRIZE 로그인 / 회원가입', id: 'Masuk / Daftar PRIZE', vi: 'Đăng nhập / Đăng ký PRIZE', ms: 'Log Masuk / Daftar PRIZE' },
  { th: 'แดชบอร์ดของฉัน', en: 'My Dashboard', zh: '我的主页', ja: 'マイダッシュボード', ko: '내 대시보드', id: 'Dasbor Saya', vi: 'Bảng điều khiển của tôi', ms: 'Papan Pemuka Saya' },
  { th: 'แดชบอร์ด', en: 'Dashboard', zh: '个人主页', ja: 'ダッシュボード', ko: '대시보드', id: 'Dasbor', vi: 'Bảng điều khiển', ms: 'Papan Pemuka' },
  { th: 'แบ่งปันรูป / วิดีโอ', en: 'Share Media', zh: '分享照片 / 视频', ja: '写真・動画を共有', ko: '사진 / 영상 공유', id: 'Bagikan Media', vi: 'Chia sẻ ảnh / video', ms: 'Kongsi Media' },
  { th: 'แบ่งปันสื่อ', en: 'Share Media', zh: '分享媒体', ja: 'メディアを共有', ko: '미디어 공유', id: 'Bagikan Media', vi: 'Chia sẻ media', ms: 'Kongsi Media' },
  { th: 'ธีม', en: 'Theme', zh: '主题', ja: 'テーマ', ko: '테마', id: 'Tema', vi: 'Giao diện', ms: 'Tema' },
  { th: 'มืด', en: 'Dark', zh: '深色', ja: 'ダーク', ko: '다크', id: 'Gelap', vi: 'Tối', ms: 'Gelap' },
  { th: 'สว่าง', en: 'Light', zh: '浅色', ja: 'ライト', ko: '라이트', id: 'Terang', vi: 'Sáng', ms: 'Cerah' },
  { th: 'ธีมมืด', en: 'Dark Mode', zh: '深色模式', ja: 'ダークモード', ko: '다크 모드', id: 'Mode Gelap', vi: 'Chế độ tối', ms: 'Mod Gelap' },
  { th: 'ธีมสว่าง', en: 'Light Mode', zh: '浅色模式', ja: 'ライトモード', ko: '라이트 모드', id: 'Mode Terang', vi: 'Chế độ sáng', ms: 'Mod Cerah' },
  { th: 'ติดต่อ', en: 'Contact', zh: '联系我们', ja: 'お問い合わせ', ko: '문의하기', id: 'Kontak', vi: 'Liên hệ', ms: 'Hubungi' },
  { th: 'ช่วยเหลือ', en: 'Help', zh: '帮助中心', ja: 'ヘルプ', ko: '도움말', id: 'Bantuan', vi: 'Trợ giúp', ms: 'Bantuan' },
  { th: 'เลือกภาษา', en: 'Language', zh: '选择语言', ja: '言語を選択', ko: '언어 선택', id: 'Pilih Bahasa', vi: 'Chọn ngôn ngữ', ms: 'Pilih Bahasa' },
  { th: 'เกี่ยวกับ', en: 'About', zh: '关于', ja: 'このサイトについて', ko: '소개', id: 'Tentang', vi: 'Giới thiệu', ms: 'Mengenai' },
  { th: 'แนะนำสำหรับคุณ', en: 'Recommended for You', zh: '为你推荐', ja: 'おすすめ', ko: '맞춤 추천', id: 'Rekomendasi untuk Anda', vi: 'Đề xuất cho bạn', ms: 'Disyorkan untuk Anda' },
  { th: 'สมาชิก', en: 'Members', zh: '成员资料', ja: 'メンバー', ko: '멤버', id: 'Anggota', vi: 'Thành viên', ms: 'Ahli' },
  { th: 'เกี่ยวกับ DICE', en: 'About DICE', zh: '关于 DICE', ja: 'DICEについて', ko: 'DICE 소개', id: 'Tentang DICE', vi: 'Về DICE', ms: 'Mengenai DICE' },
  { th: 'ข้อมูลวง', en: 'Information', zh: '组合信息', ja: 'グループ情報', ko: '그룹 정보', id: 'Informasi', vi: 'Thông tin nhóm', ms: 'Maklumat' },
  { th: 'เพลงทั้งหมด', en: 'All Song', zh: '全部歌曲', ja: 'すべての楽曲', ko: '전체 곡', id: 'Semua Lagu', vi: 'Tất cả bài hát', ms: 'Semua Lagu' },
  { th: 'อัลบั้ม', en: 'Album', zh: '专辑', ja: 'アルバム', ko: '앨범', id: 'Album', vi: 'Album', ms: 'Album' },
  { th: 'ส่วนเสริม', en: 'Extension', zh: '扩展功能', ja: '拡張機能', ko: '확장 기능', id: 'Ekstensi', vi: 'Tiện ích mở rộng', ms: 'Sambungan' },
  { en: 'ROADMAP', zh: '路线图', ja: 'ロードマップ', ko: '로드맵', id: 'PETA JALAN', vi: 'LỘ TRÌNH', ms: 'PETA JALAN' },
  { en: 'All News', zh: '全部新闻', ja: 'すべてのニュース', ko: '전체 뉴스', id: 'Semua Berita', vi: 'Tất cả tin tức', ms: 'Semua Berita' },

  // Countdown Page
  { th: 'นับถอยหลังสู่การเปิดตัวอย่างเป็นทางการ', en: 'Countdown to Official Launch', zh: '距离正式上线倒计时', ja: '正式公開までカウントダウン', ko: '공식 오픈 카운트다운', id: 'Hitung Mundur Peluncuran Resmi', vi: 'Đếm ngược đến ngày ra mắt chính thức', ms: 'Kira Detik Pelancaran Rasmi' },
  { en: 'OFFICIAL LAUNCH COUNTDOWN', en: 'OFFICIAL LAUNCH COUNTDOWN', zh: '官方上线倒计时', ja: '公式公開カウントダウン', ko: '공식 출시 카운트다운', id: 'HITUNG MUNDUR PELUNCURAN RESMI', vi: 'ĐẾM NGƯỢC RA MẮT CHÍNH THỨC', ms: 'KIRA DETIK PELANCARAN RASMI' },
  { th: 'วัน', en: 'DAYS', zh: '天', ja: '日', ko: '일', id: 'HARI', vi: 'NGÀY', ms: 'HARI' },
  { th: 'ชั่วโมง', en: 'HOURS', zh: '小时', ja: '時間', ko: '시간', id: 'JAM', vi: 'GIỜ', ms: 'JAM' },
  { th: 'นาที', en: 'MIN', zh: '分', ja: '分', ko: '분', id: 'MENIT', vi: 'PHÚT', ms: 'MIN' },
  { th: 'วินาที', en: 'SEC', zh: '秒', ja: '秒', ko: '초', id: 'DETIK', vi: 'GIÂY', ms: 'SAAT' },
  { th: 'ลองกดดูสิ', en: 'Try clicking one', zh: '点点看切换主题', ja: 'タップしてテーマ切替', ko: '눌러서 테마 변경', id: 'Coba klik salah satu', vi: 'Thử nhấn để đổi giao diện', ms: 'Cuba klik salah satu' },
  { th: 'ดูหน้าเว็บปกติ', en: 'Preview Site', zh: '预览正式网页', ko: '웹사이트 미리보기', ja: 'サイトをプレビュー', id: 'Pratinjau Situs', vi: 'Xem trước trang web', ms: 'Pratonton Laman' },
  { th: 'ดูหน้าเว็บปกติก่อนใคร', en: 'Preview Live Website', zh: '提前预览正式网站', ja: '公開前のサイトを見る', ko: '정식 사이트 미리보기', id: 'Pratinjau Situs Langsung', vi: 'Xem trước trang chính thức', ms: 'Pratonton Laman Langsung' },
  { th: 'เข้าสู่ระบบแอดมิน', en: 'Admin Sign In', zh: '管理员登录', ja: '管理者ログイン', ko: '관리자 로그인', id: 'Masuk Admin', vi: 'Đăng nhập Quản trị', ms: 'Log Masuk Admin' },
  { th: 'สำหรับผู้ดูแลระบบ PRIZE FOR DICE', en: 'PRIZE FOR DICE Administrator', zh: 'PRIZE FOR DICE 管理员', ja: 'PRIZE FOR DICE 管理者', ko: 'PRIZE FOR DICE 관리자', id: 'Administrator PRIZE FOR DICE', vi: 'Quản trị viên PRIZE FOR DICE', ms: 'Pentadbir PRIZE FOR DICE' },
  { th: 'อีเมลแอดมิน', en: 'Admin Email', zh: '管理员邮箱', ja: '管理者メール', ko: '관리자 이메일', id: 'Email Admin', vi: 'Email Quản trị', ms: 'E-mel Admin' },
  { th: 'รหัสผ่าน', en: 'Password', zh: '密码', ja: 'パスワード', ko: '비밀번호', id: 'Kata Sandi', vi: 'Mật khẩu', ms: 'Kata Laluan' },
  { th: 'เข้าสู่ระบบอยู่แล้วในชื่อ', en: 'Signed in as', zh: '当前登录账号', ja: 'ログイン中', ko: '로그인 계정', id: 'Masuk sebagai', vi: 'Đang đăng nhập với tên', ms: 'Log masuk sebagai' },
  { th: 'ตั้งเวลานับถอยหลังด่วน (เวลาไทย +07:00)', en: 'Quick Countdown Schedule (+07:00)', zh: '快速设置倒计时 (+07:00)', ja: 'カウントダウン時刻設定 (+07:00)', ko: '카운트다운 일정 설정 (+07:00)', id: 'Atur Hitung Mundur (+07:00)', vi: 'Đặt lịch đếm ngược nhanh (+07:00)', ms: 'Tetapan Kira Detik Pantas (+07:00)' },
  { th: 'บันทึกเวลานับถอยหลัง', en: 'Save Countdown Time', zh: '保存倒计时时间', ja: 'カウントダウンを保存', ko: '카운트다운 저장', id: 'Simpan Hitung Mundur', vi: 'Lưu thời gian đếm ngược', ms: 'Simpan Masa Kira Detik' },
  { th: 'ไปยัง Admin Portal', en: 'Open Admin Portal', zh: '打开管理后台', ja: '管理ポータルを開く', ko: '관리자 포털 열기', id: 'Buka Portal Admin', vi: 'Mở Cổng Quản trị', ms: 'Buka Portal Admin' },
  { th: 'โหมดแอดมิน (ดูหน้าเว็บก่อนเปิดตัว)', en: 'Admin Preview (Pre-Launch Active)', zh: '管理员预览模式（上线前）', ja: '管理者プレビュー（公開前）', ko: '관리자 미리보기 (오픈 전)', id: 'Pratinjau Admin (Pra-Peluncuran Aktif)', vi: 'Chế độ xem trước Admin', ms: 'Pratonton Admin (Pra-Pelancaran Aktif)' },
  { th: 'ดูหน้า Countdown', en: 'Countdown', zh: '倒计时页面', ja: 'カウントダウン', ko: '카운트다운', id: 'Hitung Mundur', vi: 'Đếm ngược', ms: 'Kira Detik' },

  // DICE Social Update Page
  { th: 'อยู่ในระหว่างการพัฒนา', en: 'Under Development', zh: '正在开发中', ja: '開発中', ko: '개발 중', id: 'Dalam Pengembangan', vi: 'Đang trong quá trình phát triển', ms: 'Dalam Pembangunan' },
  { th: 'ระบบซิงก์ฟีดอัตโนมัติจาก X, Facebook, Instagram และคลิปสื่อของ DICE, DICEBLUE, DICERED และสมาชิกทั้ง 10 คน อยู่ในระหว่างการพัฒนา (สามารถเปิดชมคลิปที่ซิงก์แล้วและลิงก์บัญชีทางการทุกช่องทางได้ตามปกติ)', en: 'Auto-sync across X, Facebook, Instagram & media clips for DICE, DICEBLUE, DICERED, and all 10 members is currently Under Development. Synced clips and official account links remain available below.', zh: 'DICE、DICEBLUE、DICERED 及全体 10 名成员的 X、Facebook、Instagram 与视频媒体同步功能正在开发中，您仍可正常浏览已同步动态及全部官方账号入口。', ja: 'DICE・DICEBLUE・DICERED・全メンバー10名の X / Facebook / Instagram 投稿・動画クリップ連携機能は現在「開発中」です。同期済みの動画・公式アカウントリンクは通常通りご利用いただけます。', ko: 'DICE, DICEBLUE, DICERED 및 멤버 10명의 X, Facebook, Instagram 게시물·영상 클립 연동 기능은 현재 개발 중입니다. 동기화된 영상 및 공식 계정 링크는 정상 이용 가능합니다.', id: 'Sinkronisasi otomatis postingan & klip media dari X, Facebook, Instagram milik DICE, DICEBLUE, DICERED, dan seluruh 10 anggota sedang dalam pengembangan. Klip tersinkronisasi dan tautan resmi tetap dapat diakses di bawah.', vi: 'Tính năng đồng bộ bài đăng và video clip từ X, Facebook, Instagram của DICE, DICEBLUE, DICERED và cả 10 thành viên hiện đang trong quá trình phát triển. Bạn vẫn có thể xem các clip đã đồng bộ và liên kết chính thức bên dưới.', ms: 'Penyegerakan automatik hantaran & klip media dari X, Facebook, Instagram untuk DICE, DICEBLUE, DICERED dan semua 10 ahli kini dalam pembangunan. Klip yang disegerakkan dan pautan rasmi masih boleh diakses di bawah.' },
  { th: 'อัปเดตความเคลื่อนไหว โพสต์ และคลิปสื่อจาก X, Facebook, Instagram และ TikTok ของ DICE, DICERED, DICEBLUE และสมาชิกทั้ง 10 คน (อยู่ในระหว่างการพัฒนา)', en: 'Live posts, video clips & media updates from X, Facebook, Instagram & TikTok across DICE, DICERED, DICEBLUE, and all 10 members (Under Development).', zh: '汇集 DICE、DICERED、DICEBLUE 及 10 位成员来自 X、Facebook、Instagram 与 TikTok 的帖子与视频动态（正在开发中）。', ja: 'DICE・DICERED・DICEBLUE とメンバー10名の X・Facebook・Instagram・TikTok 最新投稿＆動画クリップ（開発中）。', ko: 'DICE, DICERED, DICEBLUE 및 10명 멤버의 X, Facebook, Instagram, TikTok 게시물 및 영상 클립 업데이트 (개발 중).', id: 'Pembaruan postingan, klip video & media dari X, Facebook, Instagram & TikTok milik DICE, DICERED, DICEBLUE, dan seluruh 10 anggota (Dalam Pengembangan).', vi: 'Cập nhật bài đăng, video clip & truyền thông từ X, Facebook, Instagram & TikTok của DICE, DICERED, DICEBLUE và cả 10 thành viên (Đang phát triển).', ms: 'Kemas kini hantaran, klip video & media daripada X, Facebook, Instagram & TikTok bagi DICE, DICERED, DICEBLUE dan semua 10 ahli (Dalam Pembangunan).' },
  { th: 'ซิงก์เรียลไทม์', en: 'Live Sync', zh: '实时同步', ja: 'リアルタイム同期', ko: '실시간 동기화', id: 'Sinkronisasi Langsung', vi: 'Đồng bộ trực tiếp', ms: 'Segerak Masa Nyata' },
  { th: 'อัปเดตฟีดล่าสุด', en: 'Refresh Feed', zh: '刷新动态', ja: 'フィードを更新', ko: '피드 새로고침', id: 'Perbarui Feed', vi: 'Làm mới bảng tin', ms: 'Muat Semula Suapan' },
  { th: 'กำลังอัปเดต...', en: 'Syncing...', zh: '正在同步...', ja: '同期中...', ko: '동기화 중...', id: 'Menyinkronkan...', vi: 'Đang đồng bộ...', ms: 'Menyegerakkan...' },
  { th: 'ทั้งหมด (13)', en: 'All (13)', zh: '全部 (13)', ja: 'すべて (13)', ko: '전체 (13)', id: 'Semua (13)', vi: 'Tất cả (13)', ms: 'Semua (13)' },
  { th: 'ทุกแพลตฟอร์ม', en: 'All Platforms', zh: '全部平台', ja: 'すべてのプラットフォーム', ko: '전체 플랫폼', id: 'Semua Platform', vi: 'Tất cả nền tảng', ms: 'Semua Platform' },
  { th: 'เปิดโพสต์ต้นทาง', en: 'View Original', zh: '查看原帖', ja: '元の投稿を開く', ko: '원본 보기', id: 'Buka Postingan Asli', vi: 'Xem bài viết gốc', ms: 'Lihat Hantaran Asal' },
  { th: 'เล่นคลิป', en: 'Play Clip', zh: '播放视频', ja: 'クリップを再生', ko: '클립 재생', id: 'Putar Klip', vi: 'Phát video', ms: 'Mainkan Klip' },
  { th: 'ตรวจสอบโพสต์ล่าสุด', en: 'Check for New Posts', zh: '检查最新动态', ja: '最新の投稿を確認', ko: '새 게시물 확인', id: 'Periksa Postingan Baru', vi: 'Kiểm tra bài mới', ms: 'Semak Hantaran Baharu' },
  { th: 'แสดงทุกโพสต์', en: 'Show All Updates', zh: '显示全部动态', ja: 'すべての投稿を表示', ko: '모든 업데이트 보기', id: 'Tampilkan Semua', vi: 'Hiển thị tất cả', ms: 'Tunjukkan Semua' },
  { th: 'ยังไม่มีโพสต์ในตัวกรองที่เลือกในขณะนี้', en: 'No social updates in this filter yet', zh: '当前筛选条件下暂无社交动态', ja: 'この条件の投稿はまだありません', ko: '선택한 필터에 게시물이 아직 없습니다', id: 'Belum ada pembaruan di filter ini', vi: 'Chưa có bài đăng nào trong bộ lọc này', ms: 'Belum ada hantaran dalam penapis ini' },
  { th: 'ช่องทางทางการทั้งหมดของ DICE, DICEBLUE, DICERED และสมาชิก', en: 'Official Channels Directory (DICE · DICEBLUE · DICERED · All Members)', zh: '官方账号导航（DICE · DICEBLUE · DICERED · 全员）', ja: '公式アカウント一覧（DICE・DICEBLUE・DICERED・全メンバー）', ko: '공식 계정 바로가기 (DICE · DICEBLUE · DICERED · 전체 멤버)', id: 'Direktori Akun Resmi (DICE · DICEBLUE · DICERED · Semua Anggota)', vi: 'Danh bạ kênh chính thức (DICE · DICEBLUE · DICERED · Thành viên)', ms: 'Direktori Akaun Rasmi (DICE · DICEBLUE · DICERED · Semua Ahli)' },

  // News, Schedule, Works, Artist Info, Prize Guide
  { th: 'ข่าวสารและประกาศล่าสุด', en: 'Latest News & Announcements', zh: '最新新闻与公告', ja: '最新ニュース＆お知らせ', ko: '최신 뉴스 및 공지', id: 'Berita & Pengumuman Terbaru', vi: 'Tin tức & Thông báo mới nhất', ms: 'Berita & Pengumuman Terkini' },
  { th: 'อ่านข่าวทั้งหมด →', en: 'All News →', zh: '查看全部新闻 →', ja: 'ニュース一覧へ →', ko: '전체 뉴스 →', id: 'Semua Berita →', vi: 'Tất cả tin tức →', ms: 'Semua Berita →' },
  { th: 'อ่านข่าว', en: 'Read More', zh: '阅读全文', ja: '続きを読む', ko: '더 보기', id: 'Baca Selengkapnya', vi: 'Đọc thêm', ms: 'Baca Lagi' },
  { th: 'ข่าวก่อนหน้า', en: 'Previous Article', zh: '上一篇', ja: '前の記事', ko: '이전 기사', id: 'Artikel Sebelumnya', vi: 'Bài trước', ms: 'Artikel Sebelumnya' },
  { th: 'ข่าวถัดไป', en: 'Next Article', zh: '下一篇', ja: '次の記事', ko: '다음 기사', id: 'Artikel Berikutnya', vi: 'Bài tiếp theo', ms: 'Artikel Seterusnya' },
  { th: 'ถูกใจ', en: 'Like', zh: '点赞', ja: 'いいね', ko: '좋아요', id: 'Suka', vi: 'Thích', ms: 'Suka' },
  { th: 'บันทึกข่าว', en: 'Bookmark article', zh: '收藏新闻', ja: '記事を保存', ko: '기사 저장', id: 'Simpan artikel', vi: 'Lưu bài viết', ms: 'Simpan artikel' },
  { th: 'ตัวใหญ่ขึ้น', en: 'Larger Text', zh: '放大字体', ja: '文字を大きく', ko: '글자 크게', id: 'Teks Lebih Besar', vi: 'Chữ lớn hơn', ms: 'Teks Lebih Besar' },
  { th: 'ตัวปกติ', en: 'Normal Text', zh: '标准字体', ja: '標準サイズ', ko: '기본 글자', id: 'Teks Normal', vi: 'Cỡ chữ thường', ms: 'Teks Biasa' },
  { th: 'มุมมองแบบรายการอ่านง่าย', en: 'Readable list view', zh: '列表阅读视图', ja: 'リスト表示', ko: '목록 보기', id: 'Tampilan Daftar', vi: 'Xem dạng danh sách', ms: 'Paparan Senarai' },
  { th: 'อ่านง่าย', en: 'List', zh: '列表', ja: 'リスト', ko: '목록', id: 'Daftar', vi: 'Danh sách', ms: 'Senarai' },
  { th: 'การ์ด', en: 'Cards', zh: '卡片', ja: 'カード', ko: '카드', id: 'Kartu', vi: 'Thẻ', ms: 'Kad' },
  { th: 'ตารางงานและกิจกรรมของ DICE', en: 'DICE Schedule & Events', zh: 'DICE 日程与活动安排', ja: 'DICE スケジュール＆イベント', ko: 'DICE 스케줄 및 이벤트', id: 'Jadwal & Acara DICE', vi: 'Lịch trình & Sự kiện DICE', ms: 'Jadual & Acara DICE' },
  { th: 'ดูตารางงานทั้งหมด →', en: 'Full Schedule →', zh: '查看完整日程 →', ja: '全スケジュール →', ko: '전체 스케줄 →', id: 'Jadwal Lengkap →', vi: 'Xem toàn bộ lịch →', ms: 'Jadual Penuh →' },
  { th: 'ดูผลงานทั้งหมด →', en: 'Explore Works →', zh: '探索全部作品 →', ja: 'すべての作品 →', ko: '전체 작품 보기 →', id: 'Jelajahi Karya →', vi: 'Xem tất cả tác phẩm →', ms: 'Teroka Karya →' },
  { th: 'ดูสมาชิกทั้งหมด →', en: 'All Members →', zh: '查看全体成员 →', ja: 'メンバー一覧 →', ko: '전체 멤버 보기 →', id: 'Semua Anggota →', vi: 'Tất cả thành viên →', ms: 'Semua Ahli →' },
  { th: 'รู้จักสมาชิก DICE ทั้ง 10 คน (ชื่อจริง · ชื่อเล่น · วันเกิด · อายุ · ช่องทางติดตาม)', en: 'DICE Members Directory (All 10)', zh: 'DICE 全体 10 位成员档案与官方账号', ja: 'DICE 全10メンバープロフィール・SNS', ko: 'DICE 멤버 10인 프로필 및 공식 계정', id: 'Direktori Anggota DICE (10 Orang)', vi: 'Hồ sơ 10 thành viên DICE', ms: 'Direktori Ahli DICE (Semua 10)' },
  { th: 'ดูหน้าโปรไฟล์สมาชิกเต็ม →', en: 'Full Member Profiles →', zh: '查看完整成员档案 →', ja: 'メンバー詳細ページへ →', ko: '전체 멤버 프로필 →', id: 'Profil Anggota Lengkap →', vi: 'Xem hồ sơ đầy đủ →', ms: 'Profil Ahli Penuh →' },
  { th: 'ช่องทางหลัก DICE, YouTube และ Streaming Platforms', en: 'Official DICE Channels, YouTube & Streaming', zh: 'DICE 官方渠道、YouTube 与音乐流媒体', ja: 'DICE 公式SNS・YouTube・配信サービス', ko: 'DICE 공식 채널 · YouTube · 스트리밍', id: 'Kanal Resmi DICE, YouTube & Streaming', vi: 'Kênh chính thức DICE, YouTube & Nhạc số', ms: 'Saluran Rasmi DICE, YouTube & Penstriman' },
  { th: 'ช่องทางโซเชียลมีเดียทางการของวง DICE', en: 'DICE Official Social Media', zh: 'DICE 官方社交媒体', ja: 'DICE 公式ソーシャルメディア', ko: 'DICE 공식 소셜 미디어', id: 'Media Sosial Resmi DICE', vi: 'Mạng xã hội chính thức của DICE', ms: 'Media Sosial Rasmi DICE' },
  { th: 'อีเมลติดต่อสังกัด SONRAY MUSIC', en: 'SONRAY MUSIC Official Emails', zh: 'SONRAY MUSIC 官方联系邮箱', ja: 'SONRAY MUSIC 公式連絡先', ko: 'SONRAY MUSIC 공식 이메일', id: 'Email Resmi SONRAY MUSIC', vi: 'Email chính thức SONRAY MUSIC', ms: 'E-mel Rasmi SONRAY MUSIC' },
  { th: 'วันเกิด:', en: 'Birthday:', zh: '生日：', ja: '誕生日：', ko: '생일:', id: 'Ulang Tahun:', vi: 'Ngày sinh:', ms: 'Tarikh Lahir:' },

  // Footer & Cookie & Legal
  { th: 'ข้อกำหนดการใช้งาน', en: 'Terms of Service', zh: '服务条款', ja: '利用規約', ko: '이용약관', id: 'Ketentuan Layanan', vi: 'Điều khoản dịch vụ', ms: 'Terma Perkhidmatan' },
  { th: 'นโยบายความเป็นส่วนตัว', en: 'Privacy Policy', zh: '隐私政策', ja: 'プライバシーポリシー', ko: '개인정보 처리방침', id: 'Kebijakan Privasi', vi: 'Chính sách bảo mật', ms: 'Dasar Privasi' },
  { th: 'จัดการคุกกี้', en: 'Cookie Settings', zh: 'Cookie 设置', ja: 'Cookie 設定', ko: '쿠키 설정', id: 'Pengaturan Cookie', vi: 'Cài đặt Cookie', ms: 'Tetapan Kuki' },
  {
    th: 'PRIZEFORDICE.COM เป็นเว็บไซต์แฟนคลับอิสระที่จัดทำขึ้นเพื่อสนับสนุนและเผยแพร่ข้อมูลเกี่ยวกับ DICE โดยไม่ได้มีความเกี่ยวข้องอย่างเป็นทางการกับศิลปิน ค่ายเพลง หรือต้นสังกัดแต่อย่างใด ลิขสิทธิ์ของเนื้อหาและผลงานที่เป็นของบุคคลที่สามเป็นของเจ้าของสิทธิ์นั้น ๆ',
    en: 'PRIZEFORDICE.COM is an independent fan-made website and is not affiliated with, endorsed by, or officially associated with DICE or their management. All rights to third-party content belong to their respective owners.',
    zh: 'PRIZEFORDICE.COM 是由粉丝自发运营的独立支持网站，与 DICE 组合及其经纪公司无任何官方隶属或合作关系。所有第三方内容与作品版权均归原权利人所有。',
    ja: 'PRIZEFORDICE.COM はファンによる独立した応援サイトであり、DICE および所属事務所とは一切の公式な関係はありません。第三者に帰属するすべてのコンテンツの権利は各権利所有者に帰属します。',
    ko: 'PRIZEFORDICE.COM은 DICE를 응원하기 위해 제작된 독립 팬 웹사이트이며, 아티스트 및 소속사와 공식적인 관련이 없습니다. 모든 제3자 콘텐츠의 권리는 각 원저작권자에게 있습니다.',
    id: 'PRIZEFORDICE.COM adalah situs web independen buatan penggemar dan tidak berafiliasi dengan, didukung oleh, atau terkait secara resmi dengan DICE maupun manajemen mereka. Seluruh hak atas konten pihak ketiga dimiliki oleh masing-masing pemiliknya.',
    vi: 'PRIZEFORDICE.COM là trang web độc lập do người hâm mộ xây dựng để ủng hộ DICE và không liên kết chính thức với nghệ sĩ hay công ty quản lý. Mọi bản quyền nội dung bên thứ ba thuộc về chủ sở hữu tương ứng.',
    ms: 'PRIZEFORDICE.COM ialah laman web bebas buatan peminat dan tidak bergabung atau disahkan secara rasmi oleh DICE atau pihak pengurusan mereka. Semua hak kandungan pihak ketiga adalah milik pemilik masing-masing.',
  },
  { th: 'ยอมรับทั้งหมด', en: 'Accept All', zh: '全部接受', ja: 'すべて同意', ko: '모두 허용', id: 'Terima Semua', vi: 'Chấp nhận tất cả', ms: 'Terima Semua' },
  { th: 'เฉพาะที่จำเป็น', en: 'Necessary Only', zh: '仅必要 Cookie', ja: '必須のみ', ko: '필수 항목만', id: 'Hanya yang Diperlukan', vi: 'Chỉ cần thiết', ms: 'Perlu Sahaja' },
  { th: 'ตั้งค่าคุกกี้', en: 'Customize', zh: '自定义设置', ja: '設定をカスタマイズ', ko: '설정 변경', id: 'Sesuaikan', vi: 'Tùy chỉnh', ms: 'Sesuaikan' },

  // Dice Roll & Artist Section & Gallery common strings
  { th: 'วันนี้ทอยได้เลขอะไร?', en: 'Roll the Dice for Today', zh: '今天掷出哪一面？', ja: '今日のサイコロを振ろう', ko: '오늘의 주사위를 굴려보세요', id: 'Lempar Dadu Hari Ini', vi: 'Tung xúc xắc hôm nay', ms: 'Lontar Dadu Hari Ini' },
  { th: 'เปิดดูรายละเอียด', en: 'Open Details', zh: '查看详情', ja: '詳細を見る', ko: '자세히 보기', id: 'Lihat Detail', vi: 'Xem chi tiết', ms: 'Lihat Butiran' },
  { th: 'คลังสื่อชุมชน PRIZE', en: 'PRIZE Community Archive', zh: 'PRIZE 粉丝共创图库', ja: 'PRIZE コミュニティギャラリー', ko: 'PRIZE 커뮤니티 아카이브', id: 'Galeri Komunitas PRIZE', vi: 'Thư viện cộng đồng PRIZE', ms: 'Galeri Komuniti PRIZE' },
  { th: 'ทั้งหมด', en: 'All', zh: '全部', ja: 'すべて', ko: '전체', id: 'Semua', vi: 'Tất cả', ms: 'Semua' },
];

const LOOKUP_MAPS: Record<SupportedTargetLang, Map<string, string>> = {
  en: new Map(),
  zh: new Map(),
  ja: new Map(),
  ko: new Map(),
  id: new Map(),
  vi: new Map(),
  ms: new Map(),
};

for (const row of UI_PHRASEBOOK) {
  const langs: SupportedTargetLang[] = ['en', 'zh', 'ja', 'ko', 'id', 'vi', 'ms'];
  for (const target of langs) {
    const translated = row[target];
    if (!translated) continue;
    if (row.th) {
      LOOKUP_MAPS[target].set(row.th.trim(), translated);
    }
    if (row.en) {
      LOOKUP_MAPS[target].set(row.en.trim(), translated);
    }
  }
}

export function lookupUiTranslation(text: string, targetLang: string): string | null {
  if (!text || targetLang === 'th') return null;
  const normalizedLang = targetLang.trim().toLowerCase() as SupportedTargetLang;
  const map = LOOKUP_MAPS[normalizedLang];
  if (!map) return null;
  const trimmed = text.trim();
  const exact = map.get(trimmed);
  if (exact) return exact;

  // Handle "Last updated: ..." / "อัปเดตเว็บไซต์ล่าสุด: ..."
  if (trimmed.startsWith('Last updated:')) {
    const datePart = trimmed.slice('Last updated:'.length).trim();
    const prefixMap: Record<SupportedTargetLang, string> = {
      en: 'Last updated:',
      zh: '最后更新：',
      ja: '最終更新：',
      ko: '최종 업데이트:',
      id: 'Terakhir diperbarui:',
      vi: 'Cập nhật lần cuối:',
      ms: 'Kemaskini terakhir:',
    };
    return `${prefixMap[normalizedLang]} ${datePart}`;
  }

  // Handle "· จดหมายถึงSONRAY" footer subtle link cleanly (keep SONRAY protected)
  if (trimmed === '· จดหมายถึงSONRAY' || trimmed === 'จดหมายถึงSONRAY') {
    const letterPrefix = trimmed.startsWith('· ') ? '· ' : '';
    const mapLetter: Record<SupportedTargetLang, string> = {
      en: 'Letter to SONRAY',
      zh: '致 SONRAY 的信',
      ja: 'SONRAY への手紙',
      ko: 'SONRAY에게 보내는 편지',
      id: 'Surat untuk SONRAY',
      vi: 'Thư gửi SONRAY',
      ms: 'Surat kepada SONRAY',
    };
    return `${letterPrefix}${mapLetter[normalizedLang]}`;
  }

  // Handle "Like (N)" / "ถูกใจ (N)"
  const likeMatch = trimmed.match(/^(?:Like|ถูกใจ)\s*\((\d+)\)$/);
  if (likeMatch) {
    const likeWord: Record<SupportedTargetLang, string> = {
      en: 'Like',
      zh: '点赞',
      ja: 'いいね',
      ko: '좋아요',
      id: 'Suka',
      vi: 'Thích',
      ms: 'Suka',
    };
    return `${likeWord[normalizedLang]} (${likeMatch[1]})`;
  }

  // Handle "N reads" / "N ครั้งที่อ่าน"
  const readsMatch = trimmed.match(/^(\d+)\s*(?:reads|ครั้งที่อ่าน)$/);
  if (readsMatch) {
    const readWord: Record<SupportedTargetLang, string> = {
      en: 'reads',
      zh: '次阅读',
      ja: '回閲覧',
      ko: '회 읽음',
      id: 'kali dibaca',
      vi: 'lượt đọc',
      ms: 'kali dibaca',
    };
    return `${readsMatch[1]} ${readWord[normalizedLang]}`;
  }

  return null;
}
