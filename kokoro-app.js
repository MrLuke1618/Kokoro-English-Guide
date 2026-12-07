(function () {
  var XP_KEY = 'kokoro_shared_xp';
  var xp = Number(localStorage.getItem(XP_KEY) || '0') || 0;
  var bgmAudio = null;
  var bgmPlaying = false;
  var bgmTracks = [
    'audio/01. Brand New World.mp3',
    'audio/02. Past, Present, Future.mp3',
    'audio/03. Hear The Magic.mp3',
    'audio/04. Healing Aura.mp3',
    'audio/05. Word Quest.mp3',
  ];

  var year = new Date().getFullYear();
  var wm = document.getElementById('hud-watermark');
  if (wm) wm.textContent = '2025-' + year + ' Developed by MrLuke1618.';

  var xpPill = document.getElementById('xp-pill');
  function renderXp() {
    if (xpPill) xpPill.textContent = '★ ' + xp + ' XP';
    var p = document.getElementById('btn-memory-portal');
    if (p) p.href = 'https://mrluke1618.github.io/Kokoro-Magical-Tour/#memory=from=english-guide&xp=' + xp;
  }
  function addXp(amount) {
    xp += amount;
    try { localStorage.setItem(XP_KEY, String(xp)); } catch (_) {}
    renderXp();
  }
  renderXp();

  if (window.location.hash && window.location.hash.indexOf('memory=') !== -1) {
    var toast = document.getElementById('memory-toast');
    if (toast) {
      toast.textContent = '🌸 Welcome back from Kokoro\'s Magical Tour! Your memories & XP are synced.';
      toast.style.display = 'block';
      setTimeout(function () { toast.style.display = 'none'; }, 5500);
    }
  }

  // BGM toggle
  var btnBgm = document.getElementById('btn-bgm');
  btnBgm.onclick = function () {
    if (!bgmAudio) {
      bgmAudio = new Audio(bgmTracks[0]);
      bgmAudio.loop = true;
      bgmAudio.volume = 0.25;
    }
    if (bgmPlaying) {
      bgmAudio.pause();
      bgmPlaying = false;
      btnBgm.textContent = '♪ BGM: Off';
    } else {
      bgmAudio.play().catch(function () {});
      bgmPlaying = true;
      btnBgm.textContent = '♪ BGM: On';
    }
  };

  // Hover Guide Zone
  var defaultGuide = 'Walk around the Sakura Courtyard with WASD, Arrow Keys, or Click-to-Walk, then press [E] at any lantern to play.';
  var guideTextEl = document.getElementById('hud-guide-text');
  var guideKeyEl = document.getElementById('hud-guide-key');
  function setGuide(text, key) {
    if (guideTextEl) guideTextEl.textContent = text || defaultGuide;
    if (guideKeyEl) {
      if (key) { guideKeyEl.textContent = key; guideKeyEl.style.display = 'inline-block'; }
      else { guideKeyEl.style.display = 'none'; }
    }
  }

  document.addEventListener('pointerover', function (e) {
    var el = e.target && e.target.closest ? e.target.closest('[data-guide]') : null;
    if (el) setGuide(el.getAttribute('data-guide'), el.getAttribute('data-guide-key'));
  });
  document.addEventListener('pointerout', function (e) {
    var rel = e.relatedTarget && e.relatedTarget.closest ? e.relatedTarget.closest('[data-guide]') : null;
    if (!rel) setGuide(defaultGuide, null);
  });

  // Key Modal
  var keyModal = document.getElementById('key-modal');
  var keyInput = document.getElementById('input-gemini-key');
  var btnApiKey = document.getElementById('btn-api-key');
  function refreshKeyBadge() {
    var k = window.KokoroGemini ? window.KokoroGemini.getApiKey() : '';
    btnApiKey.textContent = k ? '🔑 Key Ready' : '🔑 Gemini Key';
  }
  refreshKeyBadge();
  btnApiKey.onclick = function () {
    keyInput.value = window.KokoroGemini ? window.KokoroGemini.getApiKey() : '';
    keyModal.classList.add('open');
  };
  document.getElementById('btn-close-key').onclick = function () { keyModal.classList.remove('open'); };
  document.getElementById('btn-save-key').onclick = function () {
    if (window.KokoroGemini) window.KokoroGemini.setApiKey(keyInput.value);
    refreshKeyBadge();
    keyModal.classList.remove('open');
  };
  document.getElementById('btn-clear-key').onclick = function () {
    if (window.KokoroGemini) window.KokoroGemini.setApiKey('');
    keyInput.value = '';
    refreshKeyBadge();
  };

  document.getElementById('btn-fullscreen').onclick = function () {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen && document.documentElement.requestFullscreen().catch(function () {});
    } else {
      document.exitFullscreen && document.exitFullscreen().catch(function () {});
    }
  };

  var infoModal = document.getElementById('info-modal');
  var infoCard = document.getElementById('info-modal-card');
  function openModal(html) { infoCard.innerHTML = html; infoModal.classList.add('open'); }
  function closeModal() { infoModal.classList.remove('open'); }
  infoModal.onclick = function (e) { if (e.target === infoModal) closeModal(); };

  var jsonCache = {};
  async function loadJson(path) {
    if (jsonCache[path]) return jsonCache[path];
    var res = await fetch(path);
    var data = await res.json();
    jsonCache[path] = data;
    return data;
  }

  function esc(str) {
    return String(str || '').replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  // Multi-layered Animated Stick-Figure + Scenery SVG Builder
  function renderLiveScene(opts) {
    opts = opts || {};
    var accent = opts.accent || '#F472B6';
    var timePos = typeof opts.timePos === 'number' ? opts.timePos : 0.5; // 0.2 Past, 0.5 Now, 0.8 Future
    var isSpan = Boolean(opts.isSpan);
    var caption = opts.caption || 'LIVE SCENE';
    var height = opts.height || 86;
    var actorX = Math.round(Math.max(0.12, Math.min(0.88, timePos)) * 280 + 40);

    var spanRect = isSpan
      ? '<rect x="' + (actorX - 42) + '" y="48" width="84" height="6" rx="3" fill="' + accent + '" opacity="0.45" />'
      : '';

    return (
      '<div class="scene-stage" style="height:' + height + 'px;">' +
      '<svg viewBox="0 0 360 88" preserveAspectRatio="xMidYMid meet" style="width:100%;height:100%;display:block;">' +
      '  <defs><linearGradient id="skyG" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#070B19"/><stop offset="100%" stop-color="#151D3B"/></linearGradient></defs>' +
      '  <rect width="360" height="88" fill="url(#skyG)"/>' +
      '  <!-- Layer 1: Stars & Moon -->' +
      '  <circle cx="46" cy="18" r="1.2" fill="#F8FAFC" opacity="0.65"/><circle cx="132" cy="12" r="1.5" fill="#FBBF24" opacity="0.7"/><circle cx="268" cy="20" r="1.2" fill="#F8FAFC" opacity="0.55"/>' +
      '  <circle cx="318" cy="21" r="10" fill="#FBBF24" opacity="0.2"/><circle cx="318" cy="21" r="6.5" fill="#FBBF24" opacity="0.6"/>' +
      '  <!-- Layer 2: Drifting Clouds & Sakura Petals -->' +
      '  <g class="scene-cloud" opacity="0.28"><ellipse cx="95" cy="24" rx="24" ry="6" fill="#94A3B8"/><ellipse cx="235" cy="18" rx="28" ry="7" fill="#94A3B8"/><circle cx="155" cy="28" r="1.8" fill="#F472B6"/><circle cx="285" cy="34" r="1.6" fill="#F472B6"/></g>' +
      '  <!-- Layer 3: Distant Mountains & Sakura Hills -->' +
      '  <polygon points="0,72 62,40 130,72" fill="#0F172A"/>' +
      '  <polygon points="105,72 185,34 270,72" fill="#131B33"/>' +
      '  <polygon points="230,72 305,42 360,72" fill="#0F172A"/>' +
      '  <rect x="0" y="68" width="360" height="20" fill="#090D16"/>' +
      '  <!-- Layer 4: Grammar Timeline Track -->' +
      '  <line x1="36" y1="51" x2="324" y2="51" stroke="#334155" stroke-width="2" stroke-dasharray="4 4"/>' +
      spanRect +
      '  <circle cx="96" cy="51" r="3.2" fill="#64748B"/><circle cx="180" cy="51" r="3.8" fill="#FBBF24"/><circle cx="264" cy="51" r="3.2" fill="#64748B"/>' +
      '  <text x="96" y="81" fill="#94A3B8" font-size="7.5" font-family="monospace" text-anchor="middle">PAST</text>' +
      '  <text x="180" y="81" fill="#FBBF24" font-size="7.5" font-family="monospace" font-weight="bold" text-anchor="middle">NOW</text>' +
      '  <text x="264" y="81" fill="#94A3B8" font-size="7.5" font-family="monospace" text-anchor="middle">FUTURE</text>' +
      '  <!-- Layer 5: Animated Stick-Figure Hero (outer translate + inner walkBob) -->' +
      '  <g transform="translate(' + actorX + ', 39)">' +
      '    <g class="scene-actor">' +
      '      <ellipse cx="0" cy="24" rx="8" ry="2.5" fill="rgba(0,0,0,0.55)"/>' +
      '      <line x1="0" y1="8" x2="-5" y2="22" stroke="#E2E8F0" stroke-width="2.5" stroke-linecap="round"/>' +
      '      <line x1="0" y1="8" x2="5" y2="22" stroke="#E2E8F0" stroke-width="2.5" stroke-linecap="round"/>' +
      '      <line x1="0" y1="-4" x2="0" y2="9" stroke="' + accent + '" stroke-width="4" stroke-linecap="round"/>' +
      '      <line x1="0" y1="0" x2="-7" y2="7" stroke="#FDE68A" stroke-width="2.2" stroke-linecap="round"/>' +
      '      <line x1="0" y1="0" x2="8" y2="5" stroke="#FDE68A" stroke-width="2.2" stroke-linecap="round"/>' +
      '      <circle cx="0" cy="-10" r="5.5" fill="#FDE68A"/>' +
      '      <circle cx="2" cy="-10" r="1" fill="#0F172A"/>' +
      '      <circle cx="0" cy="11" r="14" fill="none" stroke="' + accent + '" stroke-width="1" opacity="0.35"/>' +
      '    </g>' +
      '  </g>' +
      '  <rect x="8" y="5" width="150" height="14" rx="4" fill="rgba(9,13,22,0.75)"/>' +
      '  <text x="14" y="14.5" fill="' + accent + '" font-size="8" font-family="monospace" font-weight="bold">' + esc(caption) + '</text>' +
      '</svg>' +
      '</div>'
    );
  }

  // Rich, thoroughly researched 12 English Tenses curriculum
  var TENSES = [
    {
      name: 'Present Simple', vi: 'Hiện tại đơn', icon: '☀️', timePos: 0.5, isSpan: true,
      signals: ['always', 'usually', 'every day', 'often'],
      usages: ['Habits & daily routines (things you do repeatedly).', 'General truths & scientific facts.', 'Fixed timetables or schedules (trains, flights).'],
      form: 'S + V(s/es)', neg: 'S + do/does not + V1', quest: 'Do/Does + S + V1?',
      mistake: 'She go to work at 8 AM.', fix: 'She goes to work at 8 AM. (Add -es/-s for he/she/it)',
      examples: [
        { en: 'She goes to the gym every morning.', vi: 'Cô ấy đi tập gym mỗi sáng.' },
        { en: 'Water boils at 100 degrees Celsius.', vi: 'Nước sôi ở 100 độ C.' },
        { en: 'The train leaves at 7:30 PM.', vi: 'Chuyến tàu khởi hành lúc 7:30 tối.' }
      ]
    },
    {
      name: 'Present Continuous', vi: 'Hiện tại tiếp diễn', icon: '🏃', timePos: 0.5, isSpan: false,
      signals: ['now', 'right now', 'at the moment', 'Look!'],
      usages: ['Actions happening right at the moment of speaking.', 'Temporary situations around now (this week/month).', 'Confirmed near-future personal plans.'],
      form: 'S + am/is/are + V-ing', neg: 'S + am/is/are not + V-ing', quest: 'Am/Is/Are + S + V-ing?',
      mistake: 'I am knowing the answer.', fix: 'I know the answer. (Stative verbs like know/like rarely use -ing)',
      examples: [
        { en: 'They are practicing English speaking right now.', vi: 'Họ đang luyện nói tiếng Anh ngay lúc này.' },
        { en: 'I am staying in Kyoto this week.', vi: 'Tuần này tôi đang ở Kyoto.' },
        { en: 'We are meeting our tutor tomorrow afternoon.', vi: 'Chiều mai chúng tôi sẽ gặp gia sư.' }
      ]
    },
    {
      name: 'Present Perfect', vi: 'Hiện tại hoàn thành', icon: '✅', timePos: 0.42, isSpan: true,
      signals: ['already', 'yet', 'just', 'since', 'for', 'ever'],
      usages: ['Life experiences without a specific past time.', 'Past actions with a visible result in the present.', 'Actions that started in the past and still continue.'],
      form: 'S + have/has + V3/ed', neg: 'S + have/has not + V3/ed', quest: 'Have/Has + S + V3/ed?',
      mistake: 'I have seen that movie yesterday.', fix: 'I saw that movie yesterday. (Use Past Simple with finished time words)',
      examples: [
        { en: 'I have visited Tokyo twice.', vi: 'Tôi đã đến thăm Tokyo hai lần.' },
        { en: 'She has just finished her presentation.', vi: 'Cô ấy vừa mới hoàn thành bài thuyết trình.' },
        { en: 'We have lived here since 2021.', vi: 'Chúng tôi đã sống ở đây từ năm 2021.' }
      ]
    },
    {
      name: 'Present Perfect Cont.', vi: 'HTHT tiếp diễn', icon: '🔄', timePos: 0.44, isSpan: true,
      signals: ['for 2 hours', 'since morning', 'all day', 'lately'],
      usages: ['Emphasizes the continuous duration of an action up to now.', 'Explains a present physical result (tired, wet, out of breath).', 'Repeated recent habits.'],
      form: 'S + have/has been + V-ing', neg: 'S + have/has not been + V-ing', quest: 'Have/Has + S + been + V-ing?',
      mistake: 'I am studying English for three years.', fix: 'I have been studying English for three years.',
      examples: [
        { en: 'She has been reading for two hours.', vi: 'Cô ấy đã đọc sách suốt hai tiếng rồi.' },
        { en: 'Your eyes are red. Have you been crying?', vi: 'Mắt bạn đỏ kìa. Bạn vừa khóc đúng không?' },
        { en: 'It has been raining all afternoon.', vi: 'Trời mưa suốt cả buổi chiều nay.' }
      ]
    },
    {
      name: 'Past Simple', vi: 'Quá khứ đơn', icon: '🕒', timePos: 0.2, isSpan: false,
      signals: ['yesterday', 'last week', 'ago', 'in 2020'],
      usages: ['Finished actions at a known time in the past.', 'A sequence of completed events in a story.', 'Past habits that no longer happen.'],
      form: 'S + V2/ed', neg: 'S + did not + V1', quest: 'Did + S + V1?',
      mistake: 'Did you went to the concert?', fix: 'Did you go to the concert? (Use base verb V1 after did/didn\'t)',
      examples: [
        { en: 'I went to the bookstore yesterday.', vi: 'Hôm qua tôi đã đi hiệu sách.' },
        { en: 'She woke up, grabbed coffee, and caught the train.', vi: 'Cô ấy thức dậy, lấy cà phê và bắt chuyến tàu.' },
        { en: 'He played piano when he was a child.', vi: 'Anh ấy từng chơi piano khi còn nhỏ.' }
      ]
    },
    {
      name: 'Past Continuous', vi: 'Quá khứ tiếp diễn', icon: '🌊', timePos: 0.22, isSpan: true,
      signals: ['when', 'while', 'at 8 PM yesterday'],
      usages: ['An action in progress when another past event interrupted it.', 'Two simultaneous actions happening in the past.', 'Setting the background atmosphere of a story.'],
      form: 'S + was/were + V-ing', neg: 'S + was/were not + V-ing', quest: 'Was/Were + S + V-ing?',
      mistake: 'While I walked home, it rained.', fix: 'While I was walking home, it started to rain.',
      examples: [
        { en: 'I was watching TV when the phone rang.', vi: 'Tôi đang xem TV thì điện thoại reo.' },
        { en: 'While he was cooking, she was setting the table.', vi: 'Trong lúc anh ấy nấu ăn, cô ấy dọn bàn.' },
        { en: 'At 9 PM last night, we were driving home.', vi: 'Lúc 9 giờ tối qua, chúng tôi đang lái xe về nhà.' }
      ]
    },
    {
      name: 'Past Perfect', vi: 'Quá khứ hoàn thành', icon: '⏳', timePos: 0.14, isSpan: false,
      signals: ['before', 'after', 'by the time', 'already'],
      usages: ['An earlier past action that finished before another past event.', 'Reported speech about earlier events.', 'Third conditional regrets about the past.'],
      form: 'S + had + V3/ed', neg: 'S + had not + V3/ed', quest: 'Had + S + V3/ed?',
      mistake: 'When we arrived, the movie already started.', fix: 'When we arrived, the movie had already started.',
      examples: [
        { en: 'The train had left before we reached the station.', vi: 'Tàu đã rời bến trước khi chúng tôi tới ga.' },
        { en: 'She realized she had forgotten her passport.', vi: 'Cô ấy nhận ra mình đã quên hộ chiếu.' },
        { en: 'If I had studied harder, I would have passed.', vi: 'Nếu tôi học chăm hơn, tôi đã đỗ rồi.' }
      ]
    },
    {
      name: 'Past Perfect Cont.', vi: 'QKHT tiếp diễn', icon: '♻️', timePos: 0.16, isSpan: true,
      signals: ['for ... before', 'until', 'all day before'],
      usages: ['Shows how long an action had been continuing before a past moment.', 'Explains the cause of a past state or exhaustion.'],
      form: 'S + had been + V-ing', neg: 'S + had not been + V-ing', quest: 'Had + S + been + V-ing?',
      mistake: 'He was tired because he worked all day.', fix: 'He was tired because he had been working all day.',
      examples: [
        { en: 'We had been waiting for an hour before the bus came.', vi: 'Chúng tôi đã đợi cả tiếng trước khi xe buýt tới.' },
        { en: 'The ground was wet because it had been snowing.', vi: 'Mặt đất ướt vì tuyết đã rơi trước đó.' },
        { en: 'She had been teaching for ten years before moving.', vi: 'Cô ấy đã dạy học 10 năm trước khi chuyển đi.' }
      ]
    },
    {
      name: 'Future Simple', vi: 'Tương lai đơn', icon: '➡️', timePos: 0.8, isSpan: false,
      signals: ['tomorrow', 'next week', 'probably', 'I think'],
      usages: ['Spontaneous decisions made at the moment of speaking.', 'Promises, offers, and polite requests.', 'Predictions based on personal opinion.'],
      form: 'S + will + V1', neg: 'S + will not (won\'t) + V1', quest: 'Will + S + V1?',
      mistake: 'I will to call you tomorrow.', fix: 'I will call you tomorrow. (Never put "to" after will)',
      examples: [
        { en: 'Hold on, I will help you carry those bags.', vi: 'Chờ chút, tôi sẽ giúp bạn xách túi.' },
        { en: 'I think it will be sunny tomorrow.', vi: 'Tôi nghĩ ngày mai trời sẽ nắng.' },
        { en: 'I promise I won\'t tell anyone.', vi: 'Tôi hứa sẽ không nói với ai đâu.' }
      ]
    },
    {
      name: 'Future Continuous', vi: 'Tương lai tiếp diễn', icon: '🛣️', timePos: 0.8, isSpan: true,
      signals: ['at this time tomorrow', 'at 8 PM tonight', 'soon'],
      usages: ['An action that will be in progress at a specific future moment.', 'Polite questions about someone\'s future plans.'],
      form: 'S + will be + V-ing', neg: 'S + will not be + V-ing', quest: 'Will + S + be + V-ing?',
      mistake: 'Tomorrow at 9 AM I will fly to Osaka.', fix: 'Tomorrow at 9 AM I will be flying to Osaka.',
      examples: [
        { en: 'At 8 PM tonight, we will be having dinner.', vi: 'Lúc 8 giờ tối nay, chúng tôi sẽ đang ăn tối.' },
        { en: 'This time next week, I will be relaxing on the beach.', vi: 'Giờ này tuần sau, tôi sẽ đang thư giãn trên bãi biển.' },
        { en: 'Will you be using the laptop later?', vi: 'Lát nữa bạn có dùng laptop không?' }
      ]
    },
    {
      name: 'Future Perfect', vi: 'Tương lai hoàn thành', icon: '🚀', timePos: 0.86, isSpan: false,
      signals: ['by next year', 'by 5 PM', 'before Friday'],
      usages: ['An action that will be completely finished before a specific future deadline.'],
      form: 'S + will have + V3/ed', neg: 'S + will not have + V3/ed', quest: 'Will + S + have + V3/ed?',
      mistake: 'By Friday I will finish the report.', fix: 'By Friday I will have finished the report.',
      examples: [
        { en: 'By next year, I will have worked here for five years.', vi: 'Tính tới năm sau, tôi sẽ đã làm ở đây được 5 năm.' },
        { en: 'She will have graduated before June.', vi: 'Cô ấy sẽ tốt nghiệp trước tháng Sáu.' },
        { en: 'By 6 PM, they will have arrived home.', vi: 'Trước 6 giờ chiều, họ sẽ đã về tới nhà.' }
      ]
    },
    {
      name: 'Future Perfect Cont.', vi: 'TLHT tiếp diễn', icon: '⌛', timePos: 0.84, isSpan: true,
      signals: ['by next month ... for', 'by 2030 ... for'],
      usages: ['Highlights the total ongoing duration of an activity up to a future point in time.'],
      form: 'S + will have been + V-ing', neg: 'S + will not have been + V-ing', quest: 'Will + S + have been + V-ing?',
      mistake: 'By June she will live here for a year.', fix: 'By June she will have been living here for a year.',
      examples: [
        { en: 'By June, she will have been living here for a year.', vi: 'Tới tháng Sáu, cô ấy sẽ đã sống ở đây tròn 1 năm.' },
        { en: 'At 5 PM, I will have been coding for eight hours.', vi: 'Lúc 5 giờ chiều, tôi sẽ đã lập trình liên tục 8 tiếng.' },
        { en: 'By 2028, we will have been running this studio for a decade.', vi: 'Tới 2028, chúng tôi sẽ đã vận hành studio này 10 năm.' }
      ]
    },
  ];

  var STATIONS = [
    { id: 'tenses', label: 'Tenses Shrine', sub: 'Game 1', bg: 'images/bg-game-1-english-tenses.jpeg', x: 0.16, y: 0.24, emoji: '⏳', accent: '#FBBF24', guide: 'Master all 12 English tenses with live timeline scenes, signal words, common mistakes, and AI drills.' },
    { id: 'stories', label: 'Story Lanterns', sub: 'Game 2', bg: 'images/bg-game-2-interactive-stories.jpg', x: 0.38, y: 0.22, emoji: '📖', accent: '#F472B6', guide: 'Play 50 branching interactive stories with animated scenes, voice narration, and AI twists.' },
    { id: 'listening', label: 'Listening Pavilion', sub: 'Game 3 · AI', bg: 'images/bg-game-3-listening-practice.jpg', x: 0.62, y: 0.22, emoji: '🎧', accent: '#818CF8', guide: 'Practice natural dialogues with adjustable speed and generate fresh AI conversations.' },
    { id: 'medical', label: 'Medical Clinic', sub: 'Game 4', bg: 'images/bg-game-4-medical-terminology.jpg', x: 0.84, y: 0.24, emoji: '🩺', accent: '#34D399', guide: 'Study 100 medical terms with pronunciation, formal/simple Vietnamese, and AI patient roleplay.' },
    { id: 'reading', label: 'Reading Garden', sub: 'Game 5', bg: 'images/bg-game-5-reading-practice.jpg', x: 0.16, y: 0.56, emoji: '🌿', accent: '#34D399', guide: 'Read bilingual passages with audio playback, skill tags, and live AI inference questions.' },
    { id: 'sentence', label: 'Sentence Bridge', sub: 'Game 6', bg: 'images/bg-game-6-sentences-building.jpg', x: 0.38, y: 0.78, emoji: '🌉', accent: '#38BDF8', guide: 'Build sentences tile-by-tile to light up the bridge with grammar explanations and AI tips.' },
    { id: 'speaking', label: 'Speaking Stage', sub: 'Game 7 · AI', bg: 'images/bg-game-7-speaking-practice.jpg', x: 0.62, y: 0.78, emoji: '🎤', accent: '#F472B6', guide: 'Practice speaking prompts with voice dictation, model audio, and live Gemini feedback.' },
    { id: 'writing', label: 'Writing Atelier', sub: 'Game 8 · AI', bg: 'images/bg-game-8-writing-game.jpg', x: 0.84, y: 0.56, emoji: '✍️', accent: '#FBBF24', guide: 'Write structured essays with a live rubric checklist and instant Gemini scoring.' },
    { id: 'tools', label: 'Tools Box', sub: 'Utilities', bg: 'images/bg-menu.jpg', x: 0.22, y: 0.82, emoji: '🧰', accent: '#818CF8', guide: 'Browse curated Vietnamese & global English study platforms in a 3x2 carousel.' },
    { id: 'portal', label: 'Magical Tour Gate', sub: 'Memory Portal', bg: 'images/bg-menu.jpg', x: 0.78, y: 0.82, emoji: '🌸', accent: '#F472B6', guide: 'Teleport to Kokoro\'s Magical Tour through the intertwined memory portal.' },
  ];

  var stageEl = document.getElementById('hud-stage');
  var courtyardWrap = document.getElementById('courtyard-wrap');
  var moduleRoot = document.getElementById('module-root');
  var btnBack = document.getElementById('btn-courtyard-back');
  var activeStation = null;

  function openStation(st) {
    if (st.id === 'portal') {
      window.location.href = 'https://mrluke1618.github.io/Kokoro-Magical-Tour/#memory=from=english-guide&xp=' + xp;
      return;
    }
    addXp(25);
    activeStation = st;
    courtyardWrap.style.display = 'none';
    moduleRoot.style.display = 'flex';
    btnBack.style.display = 'inline-flex';
    stageEl.style.backgroundImage = "url('" + st.bg + "')";
    renderModule(st);
  }

  function closeStation() {
    activeStation = null;
    moduleRoot.style.display = 'none';
    moduleRoot.innerHTML = '';
    courtyardWrap.style.display = 'grid';
    btnBack.style.display = 'none';
    stageEl.style.backgroundImage = "url('images/bg-menu.jpg')";
  }
  btnBack.onclick = closeStation;

  window.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      if (infoModal.classList.contains('open')) { closeModal(); return; }
      if (keyModal.classList.contains('open')) { keyModal.classList.remove('open'); return; }
      if (activeStation) { closeStation(); return; }
    }
    if (e.key === 'F10' && window.parent !== window) {
      e.preventDefault();
      e.stopPropagation();
      window.parent.postMessage({ type: 'PORTFOLIO_EXIT_GAME' }, '*');
    }
  }, true);

  var listEl = document.getElementById('station-list');
  STATIONS.forEach(function (st) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'station-item';
    b.setAttribute('data-guide', st.guide);
    b.innerHTML = '<span>' + st.emoji + ' ' + st.label + '</span><span style="font-family:ui-monospace,monospace;font-size:10px;color:' + st.accent + ';">' + st.sub + '</span>';
    b.onclick = function () { openStation(st); };
    listEl.appendChild(b);
  });

  async function askKokoroAi(prompt, targetEl) {
    if (!window.KokoroGemini) return;
    var key = window.KokoroGemini.getApiKey();
    if (!key) {
      targetEl.textContent = 'Add your Gemini API key in the top HUD ("🔑 Gemini Key") to unlock live context-driven AI!';
      return;
    }
    targetEl.textContent = 'Thinking with latest Gemini Flash...';
    try {
      var res = await window.KokoroGemini.generateText(prompt, { temperature: 0.88 });
      targetEl.textContent = '[' + res.model + '] ' + res.text;
    } catch (err) {
      targetEl.textContent = 'AI Error: ' + (err && err.message ? err.message : String(err));
    }
  }

  function renderModule(st) {
    if (st.id === 'tenses') return renderTenses();
    if (st.id === 'stories') return renderStories();
    if (st.id === 'listening') return renderListening();
    if (st.id === 'medical') return renderMedical();
    if (st.id === 'reading') return renderReading();
    if (st.id === 'sentence') return renderSentence();
    if (st.id === 'speaking') return renderSpeaking();
    if (st.id === 'writing') return renderWriting();
    if (st.id === 'tools') return renderTools();
  }

  // ==================== 1. TENSES SHRINE ====================
  async function renderTenses() {
    var quizData = await loadJson('JSON/game-1-english-tenses-quiz-data.json');
    var questions = (quizData && quizData.en) || [];
    var mode = 'study';
    var page = 0;
    var lang = 'en';
    var qIdx = 0;
    var quizScore = 0;

    function draw() {
      if (mode === 'study') {
        var totalPages = Math.ceil(TENSES.length / 6);
        var slice = TENSES.slice(page * 6, page * 6 + 6);
        moduleRoot.innerHTML =
          '<div class="module-topbar">' +
          '  <div><span class="bento-label">GAME 1 · TENSES SHRINE</span><h2 class="bento-title">Explore the 12 English Tenses</h2></div>' +
          '  <div class="hud-actions">' +
          '    <button class="hud-btn" id="t-lang" data-guide="Toggle tense titles between English and Vietnamese.">' + (lang === 'en' ? '🇻🇳 Vietnamese' : '🇬🇧 English') + '</button>' +
          '    <button class="hud-btn hud-btn-primary" id="t-mode" data-guide="Switch to interactive Tenses Quiz mode with live AI question generation.">Quiz Mode</button>' +
          '  </div>' +
          '</div>' +
          '<div class="bento-3x2" id="t-grid"></div>' +
          '<div class="pager-bar">' +
          '  <button class="hud-btn" id="t-prev" ' + (page <= 0 ? 'disabled' : '') + ' data-guide="Show the previous 6 tenses.">&lt; Prev</button>' +
          '  <span class="bento-label">Page ' + (page + 1) + ' / ' + totalPages + '</span>' +
          '  <button class="hud-btn" id="t-next" ' + (page >= totalPages - 1 ? 'disabled' : '') + ' data-guide="Show the next 6 tenses.">Next &gt;</button>' +
          '</div>';

        var grid = document.getElementById('t-grid');
        slice.forEach(function (t) {
          var card = document.createElement('button');
          card.type = 'button';
          card.className = 'bento-card bento-card-click';
          card.style.padding = '10px 12px';
          card.setAttribute('data-guide', 'Open ' + t.name + ' to inspect all 3 usages, structure table, common mistakes, and an AI drill.');
          card.innerHTML =
            '<div style="display:flex;justify-content:space-between;align-items:center;width:100%;">' +
            '  <span class="bento-title" style="font-size:14.5px;">' + t.icon + ' ' + esc(lang === 'en' ? t.name : t.vi) + '</span>' +
            '  <span class="bento-label">' + esc(t.form) + '</span>' +
            '</div>' +
            renderLiveScene({ accent: '#FBBF24', timePos: t.timePos, isSpan: t.isSpan, caption: t.signals.slice(0, 2).join(' · '), height: 74 }) +
            '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;width:100%;">' +
            '  <span class="bento-text" style="font-size:11.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">"' + esc(t.examples[0].en) + '"</span>' +
            '  <span style="font-size:11px;color:#F472B6;font-weight:700;flex-shrink:0;">Details &rarr;</span>' +
            '</div>';
          card.onclick = function () { openTenseModal(t); };
          grid.appendChild(card);
        });
        document.getElementById('t-lang').onclick = function () { lang = lang === 'en' ? 'vi' : 'en'; draw(); };
        document.getElementById('t-mode').onclick = function () { mode = 'quiz'; draw(); };
        document.getElementById('t-prev').onclick = function () { if (page > 0) { page--; draw(); } };
        document.getElementById('t-next').onclick = function () { if (page < totalPages - 1) { page++; draw(); } };
      } else {
        var q = questions[qIdx % questions.length];
        moduleRoot.innerHTML =
          '<div class="module-topbar">' +
          '  <div><span class="bento-label">GAME 1 · TENSES QUIZ</span><h2 class="bento-title">Score: ' + quizScore + ' · Question ' + (qIdx + 1) + ' / ' + questions.length + '</h2></div>' +
          '  <div class="hud-actions">' +
          '    <button class="hud-btn hud-btn-portal" id="t-ai-q" data-guide="Generate a fresh tenses challenge using the latest Gemini Flash model.">✨ AI Question</button>' +
          '    <button class="hud-btn" id="t-study">Study Mode</button>' +
          '  </div>' +
          '</div>' +
          '<div class="bento-2col">' +
          '  <div class="bento-card">' +
          '    <span class="bento-label">CHALLENGE PROMPT</span>' +
          '    ' + renderLiveScene({ accent: '#FBBF24', timePos: 0.5, isSpan: true, caption: 'TENSE CHALLENGE', height: 84 }) +
          '    <div class="bento-box-inner"><p class="bento-title" style="font-size:17px;" id="tq-text">' + esc(q.question) + '</p></div>' +
          '    <div class="bento-box-inner" style="flex:0 0 auto;min-height:66px;"><span class="bento-label">GRAMMAR EXPLANATION</span><p class="bento-text" id="tq-exp">Choose an answer on the right to see why it works.</p></div>' +
          '  </div>' +
          '  <div class="bento-card"><span class="bento-label">SELECT ANSWER</span><div style="display:flex;flex-direction:column;gap:8px;flex:1;justify-content:center;" id="tq-opts"></div><div style="display:flex;justify-content:flex-end;"><button class="hud-btn hud-btn-primary" id="tq-next">Next Question &rarr;</button></div></div>' +
          '</div>';

        var optsEl = document.getElementById('tq-opts');
        q.options.forEach(function (opt, idx) {
          var b = document.createElement('button');
          b.type = 'button';
          b.className = 'option-btn';
          b.textContent = opt;
          b.onclick = function () {
            var all = optsEl.querySelectorAll('.option-btn');
            all.forEach(function (x) { x.disabled = true; });
            if (idx === q.correctAnswer) { b.classList.add('correct'); quizScore += 10; addXp(15); }
            else { b.classList.add('wrong'); if (all[q.correctAnswer]) all[q.correctAnswer].classList.add('correct'); }
            document.getElementById('tq-exp').textContent = q.explanation;
          };
          optsEl.appendChild(b);
        });
        document.getElementById('t-study').onclick = function () { mode = 'study'; draw(); };
        document.getElementById('tq-next').onclick = function () { qIdx = (qIdx + 1) % questions.length; draw(); };
        document.getElementById('t-ai-q').onclick = function () {
          askKokoroAi('Create 1 fresh English tense fill-in-the-blank question with 4 options (A-D), the correct answer, and a 1-sentence grammar explanation.', document.getElementById('tq-exp'));
        };
      }
    }

    function openTenseModal(t) {
      var tab = 'usage';
      function renderM() {
        var content = '';
        if (tab === 'usage') {
          content =
            renderLiveScene({ accent: '#FBBF24', timePos: t.timePos, isSpan: t.isSpan, caption: t.name.toUpperCase() + ' TIMELINE', height: 136 }) +
            '<div class="bento-box-inner" style="justify-content:flex-start;">' +
            '  <span class="bento-label">WHEN TO USE (' + esc(t.vi) + ')</span>' +
            t.usages.map(function (u) { return '<p class="bento-text" style="font-size:13px;">• ' + esc(u) + '</p>'; }).join('') +
            '  <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:4px;"><span class="bento-label">SIGNALS:</span>' +
            t.signals.map(function (s) { return '<span class="signal-pill">' + esc(s) + '</span>'; }).join('') +
            '  </div>' +
            '</div>';
        } else if (tab === 'form') {
          content =
            '<div class="bento-box-inner"><table class="grammar-table"><tr><th>Form</th><th>Pattern</th></tr>' +
            '<tr><td>Affirmative (+)</td><td><strong>' + esc(t.form) + '</strong></td></tr>' +
            '<tr><td>Negative (-)</td><td><strong>' + esc(t.neg) + '</strong></td></tr>' +
            '<tr><td>Question (?)</td><td><strong>' + esc(t.quest) + '</strong></td></tr></table></div>' +
            '<div class="bento-2col">' +
            '  <div class="bento-box-inner"><span class="bento-label" style="color:#FB7185;">COMMON MISTAKE</span><p class="bento-text" style="text-decoration:line-through;color:#FDA4AF;">' + esc(t.mistake) + '</p></div>' +
            '  <div class="bento-box-inner"><span class="bento-label" style="color:#34D399;">CORRECT FIX</span><p class="bento-text" style="color:#6EE7B7;">' + esc(t.fix) + '</p></div>' +
            '</div>';
        } else {
          content =
            '<div class="bento-box-inner" style="justify-content:flex-start;">' +
            '  <span class="bento-label">REAL-LIFE EXAMPLES</span>' +
            t.examples.map(function (ex) {
              return '<div style="border-left:2px solid #F472B6;padding-left:8px;"><p class="bento-text" style="color:#FFF;font-weight:600;">' + esc(ex.en) + '</p><p class="bento-text" style="font-size:12px;color:#94A3B8;">' + esc(ex.vi) + '</p></div>';
            }).join('') +
            '</div>' +
            '<div class="bento-box-inner" style="flex:0 0 auto;min-height:60px;"><span class="bento-label">AI LIVE DRILL</span><p class="bento-text" id="t-modal-ai" style="font-size:12.5px;">Click "✨ Generate AI Drill" for a fresh exercise tailored to ' + esc(t.name) + '.</p></div>';
        }
        openModal(
          '<div style="display:flex;justify-content:space-between;align-items:center;">' +
          '  <div><span class="bento-label">' + t.icon + ' COMPLETE GRAMMAR GUIDE</span><h2 class="bento-title">' + esc(t.name) + ' · ' + esc(t.vi) + '</h2></div>' +
          '  <button class="hud-btn" id="tm-close">Close [ESC]</button>' +
          '</div>' +
          '<div class="tab-row">' +
          '  <button class="tab-btn ' + (tab === 'usage' ? 'active' : '') + '" id="tm-u">1. Usage &amp; Timeline</button>' +
          '  <button class="tab-btn ' + (tab === 'form' ? 'active' : '') + '" id="tm-f">2. Structure &amp; Mistakes</button>' +
          '  <button class="tab-btn ' + (tab === 'ex' ? 'active' : '') + '" id="tm-e">3. Examples &amp; AI Drill</button>' +
          '</div>' +
          content +
          '<div style="display:flex;justify-content:space-between;gap:8px;">' +
          '  <button class="hud-btn" id="tm-say">🔊 Hear Example</button>' +
          '  <button class="hud-btn hud-btn-primary" id="tm-ai">✨ Generate AI Drill</button>' +
          '</div>'
        );
        document.getElementById('tm-close').onclick = closeModal;
        document.getElementById('tm-u').onclick = function () { tab = 'usage'; renderM(); };
        document.getElementById('tm-f').onclick = function () { tab = 'form'; renderM(); };
        document.getElementById('tm-e').onclick = function () { tab = 'ex'; renderM(); };
        document.getElementById('tm-say').onclick = function () { if (window.KokoroGemini) window.KokoroGemini.speakText(t.examples[0].en); };
        document.getElementById('tm-ai').onclick = function () {
          tab = 'ex';
          renderM();
          askKokoroAi('Create 1 fresh fill-in-the-blank drill for "' + t.name + '" (' + t.form + ') with the correct answer and 1-sentence reason.', document.getElementById('t-modal-ai'));
        };
      }
      renderM();
    }
    draw();
  }

  // ==================== 2. STORY LANTERNS ====================
  async function renderStories() {
    var db = await loadJson('JSON/game-2-interactive-stories-database.json');
    var allStories = (db.intro && db.intro.options) || [];
    var page = 0;
    var nodeKey = null;

    function draw() {
      if (!nodeKey) {
        var totalPages = Math.ceil(allStories.length / 6);
        var slice = allStories.slice(page * 6, page * 6 + 6);
        moduleRoot.innerHTML =
          '<div class="module-topbar">' +
          '  <div><span class="bento-label">GAME 2 · STORY LANTERNS</span><h2 class="bento-title">Interactive Adventures (' + allStories.length + ' Stories)</h2></div>' +
          '  <button class="hud-btn hud-btn-primary" id="s-rand">🎲 Random Story</button>' +
          '</div>' +
          '<div class="bento-3x2" id="s-grid"></div>' +
          '<div class="pager-bar">' +
          '  <button class="hud-btn" id="s-prev" ' + (page <= 0 ? 'disabled' : '') + '>&lt; Prev</button>' +
          '  <span class="bento-label">Page ' + (page + 1) + ' / ' + totalPages + '</span>' +
          '  <button class="hud-btn" id="s-next" ' + (page >= totalPages - 1 ? 'disabled' : '') + '>Next &gt;</button>' +
          '</div>';

        var grid = document.getElementById('s-grid');
        slice.forEach(function (st, idx) {
          var c = document.createElement('button');
          c.type = 'button';
          c.className = 'bento-card bento-card-click';
          c.setAttribute('data-guide', 'Play "' + st.text + '" and make choices to practice reading comprehension.');
          c.innerHTML =
            '<span class="bento-label">CHAPTER #' + (page * 6 + idx + 1) + '</span>' +
            renderLiveScene({ accent: '#F472B6', timePos: 0.3 + (idx % 3) * 0.2, caption: 'ADVENTURE', height: 64 }) +
            '<h3 class="bento-title" style="font-size:14.5px;">' + esc(st.text) + '</h3>';
          c.onclick = function () { nodeKey = st.next; draw(); };
          grid.appendChild(c);
        });
        document.getElementById('s-prev').onclick = function () { if (page > 0) { page--; draw(); } };
        document.getElementById('s-next').onclick = function () { if (page < totalPages - 1) { page++; draw(); } };
        document.getElementById('s-rand').onclick = function () {
          var pick = allStories[Math.floor(Math.random() * allStories.length)];
          if (pick) { nodeKey = pick.next; draw(); }
        };
      } else {
        var node = db[nodeKey] || { text: 'End of chapter!', options: [] };
        var opts = node.options || [];
        moduleRoot.innerHTML =
          '<div class="module-topbar">' +
          '  <div><span class="bento-label">GAME 2 · ACTIVE STORY</span><h2 class="bento-title">Interactive Adventure</h2></div>' +
          '  <div class="hud-actions">' +
          '    <button class="hud-btn" id="s-hear">🔊 Read Aloud</button>' +
          '    <button class="hud-btn hud-btn-portal" id="s-ai">✨ AI Side-Twist</button>' +
          '    <button class="hud-btn" id="s-back">All Stories</button>' +
          '  </div>' +
          '</div>' +
          '<div class="bento-2col">' +
          '  <div class="bento-card">' +
          renderLiveScene({ accent: '#F472B6', timePos: 0.5, isSpan: true, caption: 'STORY SCENE', height: 80 }) +
          '    <div class="bento-box-inner"><p class="bento-text" style="font-size:15px;">' + esc(node.text) + '</p></div>' +
          '    <div class="bento-box-inner" style="flex:0 0 auto;min-height:60px;"><span class="bento-label">AI CONTINUATION</span><p class="bento-text" id="s-ai-out" style="font-size:12.5px;">Click "✨ AI Side-Twist" to improvise a fresh continuation.</p></div>' +
          '  </div>' +
          '  <div class="bento-card"><span class="bento-label">CHOOSE YOUR PATH</span><div style="display:flex;flex-direction:column;gap:8px;flex:1;justify-content:center;" id="s-opts"></div></div>' +
          '</div>';
        var oEl = document.getElementById('s-opts');
        if (opts.length === 0) {
          oEl.innerHTML = '<p class="bento-title">Adventure Complete! ★ +20 XP</p><button class="hud-btn hud-btn-primary" id="s-done">Choose Another Story</button>';
          addXp(20);
          document.getElementById('s-done').onclick = function () { nodeKey = null; draw(); };
        } else {
          opts.forEach(function (o) {
            var b = document.createElement('button');
            b.type = 'button';
            b.className = 'option-btn';
            b.textContent = o.text;
            b.onclick = function () { nodeKey = o.next; addXp(5); draw(); };
            oEl.appendChild(b);
          });
        }
        document.getElementById('s-hear').onclick = function () { if (window.KokoroGemini) window.KokoroGemini.speakText(node.text); };
        document.getElementById('s-back').onclick = function () { nodeKey = null; draw(); };
        document.getElementById('s-ai').onclick = function () {
          askKokoroAi('Continue this story scene in 2 vivid B1 English sentences with a surprise twist: "' + node.text + '"', document.getElementById('s-ai-out'));
        };
      }
    }
    draw();
  }

  // ==================== 3. LISTENING PAVILION ====================
  function renderListening() {
    var turns = [
      { speaker: 'Sarah', text: 'Good morning! Did you finish reviewing the presentation slides?' },
      { speaker: 'Tom', text: 'Almost. I just need to check the sales chart on page four.' },
      { speaker: 'Sarah', text: 'Great, the meeting starts in ten minutes in Room B.' },
    ];
    var idx = 0;
    var speed = 1.0;
    function draw() {
      var cur = turns[idx] || turns[0];
      moduleRoot.innerHTML =
        '<div class="module-topbar">' +
        '  <div><span class="bento-label">GAME 3 · LISTENING PAVILION</span><h2 class="bento-title">Turn ' + (idx + 1) + ' / ' + turns.length + ' · Speaker: ' + esc(cur.speaker) + '</h2></div>' +
        '  <div class="hud-actions">' +
        '    <select id="l-topic" class="bento-select"><option>Daily Life</option><option>Business Meeting</option><option>Travel &amp; Airport</option><option>Academic Discussion</option></select>' +
        '    <button class="hud-btn hud-btn-primary" id="l-gen">✨ New AI Dialogue</button>' +
        '  </div>' +
        '</div>' +
        '<div class="bento-2col">' +
        '  <div class="bento-card">' +
        renderLiveScene({ accent: '#818CF8', timePos: 0.5, isSpan: true, caption: 'SPEAKER: ' + cur.speaker.toUpperCase(), height: 84 }) +
        '    <div class="bento-box-inner" style="align-items:center;text-align:center;">' +
        '      <button class="hud-btn hud-btn-primary" id="l-play" style="padding:10px 22px;font-size:14px;">🔊 Play Sentence</button>' +
        '      <div style="display:flex;align-items:center;gap:10px;margin-top:6px;"><span class="bento-text">Speed: <strong id="l-spd-val">' + speed.toFixed(1) + 'x</strong></span><input id="l-spd" type="range" min="0.6" max="1.4" step="0.1" value="' + speed + '" /></div>' +
        '    </div>' +
        '    <div class="bento-box-inner" style="flex:0 0 auto;min-height:60px;"><span class="bento-label">STATUS / TRANSCRIPT</span><p class="bento-text" id="l-status">Press Play Sentence, then type what you hear on the right.</p></div>' +
        '  </div>' +
        '  <div class="bento-card"><span class="bento-label">YOUR DICTATION</span><textarea id="l-input" class="bento-textarea" placeholder="Type the exact sentence you heard..."></textarea><div style="display:flex;gap:8px;justify-content:space-between;flex-wrap:wrap;"><div style="display:flex;gap:6px;"><button class="hud-btn" id="l-hint">Hint</button><button class="hud-btn" id="l-reveal">Reveal</button></div><div style="display:flex;gap:6px;"><button class="hud-btn hud-btn-primary" id="l-check">Check Answer</button><button class="hud-btn" id="l-next">Next Turn &rarr;</button></div></div></div>' +
        '</div>';
      document.getElementById('l-spd').oninput = function (e) { speed = parseFloat(e.target.value); document.getElementById('l-spd-val').textContent = speed.toFixed(1) + 'x'; };
      document.getElementById('l-play').onclick = function () { if (window.KokoroGemini) window.KokoroGemini.speakText(cur.text, 'en-US', speed); };
      document.getElementById('l-hint').onclick = function () { var w = cur.text.split(' '); document.getElementById('l-status').textContent = 'Hint: ' + w.slice(0, Math.ceil(w.length / 2)).join(' ') + ' ...'; };
      document.getElementById('l-reveal').onclick = function () { document.getElementById('l-status').textContent = cur.speaker + ': "' + cur.text + '"'; };
      document.getElementById('l-check').onclick = function () {
        var ans = (document.getElementById('l-input').value || '').toLowerCase().replace(/[^a-z0-9 ]/g, '').trim();
        var ref = cur.text.toLowerCase().replace(/[^a-z0-9 ]/g, '').trim();
        if (ans === ref) { addXp(20); document.getElementById('l-status').textContent = '✅ Exact match! +20 XP'; }
        else { document.getElementById('l-status').textContent = 'Almost! Expected: "' + cur.text + '"'; }
      };
      document.getElementById('l-next').onclick = function () { idx = (idx + 1) % turns.length; draw(); };
      document.getElementById('l-gen').onclick = async function () {
        var topic = document.getElementById('l-topic').value;
        var stEl = document.getElementById('l-status');
        if (!window.KokoroGemini || !window.KokoroGemini.getApiKey()) { stEl.textContent = 'Add your Gemini API key in the top HUD ("🔑 Gemini Key") to generate custom dialogues!'; return; }
        stEl.textContent = 'Generating fresh "' + topic + '" dialogue with latest Gemini...';
        try {
          var res = await window.KokoroGemini.generateText('Return ONLY a JSON array of 4 objects [{"speaker":"Name","text":"Clear sentence."}] about "' + topic + '". Seed #' + Math.floor(Math.random() * 999), { temperature: 0.9, generationConfig: { responseMimeType: 'application/json' } });
          var parsed = JSON.parse(res.text);
          if (Array.isArray(parsed) && parsed.length > 0) { turns = parsed; idx = 0; draw(); }
        } catch (err) { stEl.textContent = 'AI Error: ' + (err && err.message ? err.message : String(err)); }
      };
    }
    draw();
  }

  // ==================== 4. MEDICAL CLINIC ====================
  async function renderMedical() {
    var terms = await loadJson('JSON/game-4-medical-terms-database.json');
    var quiz = await loadJson('JSON/game-4-medical-terms-quiz-mode-database.json');
    var mode = 'study', page = 0, query = '', qIdx = 0;

    function draw() {
      if (mode === 'study') {
        var filtered = query ? terms.filter(function (t) { return (t.term + ' ' + t.vietnamese).toLowerCase().indexOf(query.toLowerCase()) !== -1; }) : terms;
        var totalPages = Math.max(1, Math.ceil(filtered.length / 8));
        if (page >= totalPages) page = totalPages - 1;
        var slice = filtered.slice(page * 8, page * 8 + 8);
        moduleRoot.innerHTML =
          '<div class="module-topbar">' +
          '  <div><span class="bento-label">GAME 4 · MEDICAL CLINIC</span><h2 class="bento-title">Medical Terminology (' + filtered.length + ' Terms)</h2></div>' +
          '  <div class="hud-actions"><input id="m-search" class="bento-input" placeholder="Search term..." value="' + esc(query) + '" style="width:160px;" /><button class="hud-btn hud-btn-primary" id="m-quiz">Quiz Mode</button></div>' +
          '</div>' +
          '<div class="bento-4x2" id="m-grid"></div>' +
          '<div class="pager-bar"><button class="hud-btn" id="m-prev" ' + (page <= 0 ? 'disabled' : '') + '>&lt; Prev</button><span class="bento-label">Page ' + (page + 1) + ' / ' + totalPages + '</span><button class="hud-btn" id="m-next" ' + (page >= totalPages - 1 ? 'disabled' : '') + '>Next &gt;</button></div>';

        var grid = document.getElementById('m-grid');
        slice.forEach(function (item) {
          var b = document.createElement('button');
          b.type = 'button';
          b.className = 'bento-card bento-card-click';
          b.setAttribute('data-guide', 'Inspect "' + item.term + '" in English, formal Vietnamese, and simple patient language.');
          b.innerHTML = '<span class="bento-label">' + esc(item.phonetic_en || '') + '</span><div><h3 class="bento-title" style="font-size:15px;">' + esc(item.term) + '</h3><p class="bento-text" style="font-size:12px;color:#34D399;">' + esc(item.vietnamese) + '</p></div><p class="bento-text" style="font-size:11px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + esc(item.definition_en) + '</p>';
          b.onclick = function () { openMedicalModal(item); };
          grid.appendChild(b);
        });
        document.getElementById('m-search').oninput = function (e) { query = e.target.value; page = 0; draw(); };
        document.getElementById('m-quiz').onclick = function () { mode = 'quiz'; draw(); };
        document.getElementById('m-prev').onclick = function () { if (page > 0) { page--; draw(); } };
        document.getElementById('m-next').onclick = function () { if (page < totalPages - 1) { page++; draw(); } };
      } else {
        var q = quiz[qIdx % quiz.length];
        var distractors = quiz.filter(function (_, i) { return i !== (qIdx % quiz.length); }).slice(0, 3).map(function (x) { return x.answer_en; });
        var opts = [q.answer_en].concat(distractors).sort();
        moduleRoot.innerHTML =
          '<div class="module-topbar"><div><span class="bento-label">GAME 4 · MEDICAL QUIZ</span><h2 class="bento-title">Question ' + (qIdx + 1) + ' / ' + quiz.length + '</h2></div><button class="hud-btn" id="m-study">Study Terms</button></div>' +
          '<div class="bento-2col"><div class="bento-card"><span class="bento-label">CLINICAL QUESTION</span>' + renderLiveScene({ accent: '#34D399', timePos: 0.5, caption: 'CLINICAL CHECK', height: 80 }) + '<div class="bento-box-inner"><p class="bento-title">' + esc(q.question_en) + '</p><p class="bento-text" style="color:#34D399;">' + esc(q.question_vn) + '</p></div></div><div class="bento-card"><span class="bento-label">SELECT ANSWER</span><div style="display:flex;flex-direction:column;gap:8px;flex:1;justify-content:center;" id="mq-opts"></div><div style="display:flex;justify-content:flex-end;"><button class="hud-btn hud-btn-primary" id="mq-next">Next &rarr;</button></div></div></div>';
        var oEl = document.getElementById('mq-opts');
        opts.forEach(function (opt) {
          var b = document.createElement('button');
          b.type = 'button';
          b.className = 'option-btn';
          b.textContent = opt;
          b.onclick = function () {
            oEl.querySelectorAll('.option-btn').forEach(function (x) { x.disabled = true; if (x.textContent === q.answer_en) x.classList.add('correct'); });
            if (opt === q.answer_en) addXp(15); else b.classList.add('wrong');
          };
          oEl.appendChild(b);
        });
        document.getElementById('m-study').onclick = function () { mode = 'study'; draw(); };
        document.getElementById('mq-next').onclick = function () { qIdx = (qIdx + 1) % quiz.length; draw(); };
      }
    }

    function openMedicalModal(item) {
      var tab = 'en';
      function renderM() {
        var body = tab === 'en'
          ? '<div class="bento-box-inner"><span class="bento-label">ENGLISH DEFINITION</span><p class="bento-text" style="font-size:14.5px;">' + esc(item.definition_en) + '</p><span class="bento-label" style="margin-top:8px;">EXAMPLE</span><p class="bento-text">"' + esc(item.example_en) + '"</p></div>'
          : '<div class="bento-2col"><div class="bento-box-inner"><span class="bento-label">VIETNAMESE (FORMAL)</span><p class="bento-text">' + esc(item.definition_vn_formal) + '</p></div><div class="bento-box-inner"><span class="bento-label">PATIENT-FRIENDLY (SIMPLE)</span><p class="bento-text">' + esc(item.definition_vn_simple) + '</p></div></div>';
        openModal(
          '<div style="display:flex;justify-content:space-between;align-items:center;"><div><span class="bento-label">' + esc(item.phonetic_en || '') + '</span><h2 class="bento-title">' + esc(item.term) + ' · ' + esc(item.vietnamese) + '</h2></div><button class="hud-btn" id="mm-close">Close [ESC]</button></div>' +
          renderLiveScene({ accent: '#34D399', timePos: 0.5, isSpan: true, caption: 'CLINICAL BRIEFING: ' + item.term.toUpperCase(), height: 112 }) +
          '<div class="tab-row"><button class="tab-btn ' + (tab === 'en' ? 'active' : '') + '" id="mm-en">1. English &amp; Example</button><button class="tab-btn ' + (tab === 'vi' ? 'active' : '') + '" id="mm-vi">2. Vietnamese Formal vs Simple</button></div>' +
          body +
          '<div class="bento-box-inner" style="flex:0 0 auto;min-height:64px;"><p class="bento-text" id="mm-ai" style="font-size:14px;">Click "✨ AI Patient Roleplay" to practice explaining this term simply.</p></div>' +
          '<div style="display:flex;justify-content:space-between;gap:8px;"><button class="hud-btn" id="mm-say">🔊 Pronounce</button><button class="hud-btn hud-btn-primary" id="mm-ai-btn">✨ AI Patient Roleplay</button></div>'
        );
        document.getElementById('mm-close').onclick = closeModal;
        document.getElementById('mm-en').onclick = function () { tab = 'en'; renderM(); };
        document.getElementById('mm-vi').onclick = function () { tab = 'vi'; renderM(); };
        document.getElementById('mm-say').onclick = function () { if (window.KokoroGemini) window.KokoroGemini.speakText(item.term + '. ' + item.example_en); };
        document.getElementById('mm-ai-btn').onclick = function () {
          askKokoroAi('Write a 2-line doctor-to-patient explanation for "' + item.term + '" in warm, plain English.', document.getElementById('mm-ai'));
        };
      }
      renderM();
    }
    draw();
  }

  // ==================== 5. READING GARDEN ====================
  async function renderReading() {
    var passages = await loadJson('JSON/game-5-reading-practice-database.json');
    var pIdx = 0, qIdx = 0, lang = 'en';
    function draw() {
      var p = passages[pIdx % passages.length];
      var q = p.questions[qIdx % p.questions.length];
      moduleRoot.innerHTML =
        '<div class="module-topbar">' +
        '  <div><span class="bento-label">GAME 5 · READING GARDEN · ' + esc((p.skill || 'READING').toUpperCase()) + '</span><h2 class="bento-title">Passage ' + (pIdx + 1) + ' / ' + passages.length + ': ' + esc(p.title[lang]) + '</h2></div>' +
        '  <div class="hud-actions"><button class="hud-btn" id="r-hear">🔊 Listen</button><button class="hud-btn" id="r-lang">' + (lang === 'en' ? '🇻🇳 Tiếng Việt' : '🇬🇧 English') + '</button><button class="hud-btn hud-btn-portal" id="r-ai">✨ AI Extra Question</button><button class="hud-btn hud-btn-primary" id="r-next-p">Next Passage &rarr;</button></div>' +
        '</div>' +
        '<div class="bento-left-wide">' +
        '  <div class="bento-card">' + renderLiveScene({ accent: '#34D399', timePos: 0.5, isSpan: true, caption: 'SKILL: ' + (p.skill || 'COMPREHENSION').toUpperCase(), height: 68 }) + '<div class="bento-box-inner"><p class="bento-text" style="font-size:14px;line-height:1.55;">' + esc(p.text[lang]) + '</p></div><div class="bento-box-inner" style="flex:0 0 auto;min-height:54px;"><span class="bento-label">AI COACH</span><p class="bento-text" id="r-ai-out" style="font-size:12.5px;">Click "✨ AI Extra Question" to test deeper comprehension.</p></div></div>' +
        '  <div class="bento-card"><span class="bento-label">QUESTION ' + (qIdx + 1) + ' / ' + p.questions.length + '</span><h3 class="bento-title" style="font-size:15px;">' + esc(q.q[lang]) + '</h3><div style="display:flex;flex-direction:column;gap:8px;flex:1;justify-content:center;" id="r-opts"></div><div style="display:flex;justify-content:flex-end;"><button class="hud-btn" id="r-next-q">Next Question &rarr;</button></div></div>' +
        '</div>';
      var optsEl = document.getElementById('r-opts');
      q.options.forEach(function (opt, idx) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'option-btn';
        b.textContent = opt[lang];
        b.onclick = function () {
          var all = optsEl.querySelectorAll('.option-btn');
          all.forEach(function (x) { x.disabled = true; });
          if (idx === q.answer) { b.classList.add('correct'); addXp(15); }
          else { b.classList.add('wrong'); if (all[q.answer]) all[q.answer].classList.add('correct'); }
        };
        optsEl.appendChild(b);
      });
      document.getElementById('r-hear').onclick = function () { if (window.KokoroGemini) window.KokoroGemini.speakText(p.text.en); };
      document.getElementById('r-lang').onclick = function () { lang = lang === 'en' ? 'vi' : 'en'; draw(); };
      document.getElementById('r-next-p').onclick = function () { pIdx = (pIdx + 1) % passages.length; qIdx = 0; draw(); };
      document.getElementById('r-next-q').onclick = function () { qIdx = (qIdx + 1) % p.questions.length; draw(); };
      document.getElementById('r-ai').onclick = function () { askKokoroAi('Based on: "' + p.text.en + '", ask 1 fresh inference question and state the short answer.', document.getElementById('r-ai-out')); };
    }
    draw();
  }

  // ==================== 6. SENTENCE BRIDGE ====================
  async function renderSentence() {
    var db = await loadJson('JSON/game-6-sentence-building-database.json');
    var level = 'Easy', idx = 0, chosen = [];
    function draw() {
      var list = (db.categories && db.categories[level]) || [];
      var item = list[idx % list.length];
      var remaining = item.scrambled.slice();
      chosen.forEach(function (w) { var pos = remaining.indexOf(w); if (pos !== -1) remaining.splice(pos, 1); });
      var pct = Math.min(1, chosen.length / Math.max(1, item.scrambled.length));
      moduleRoot.innerHTML =
        '<div class="module-topbar"><div><span class="bento-label">GAME 6 · SENTENCE BRIDGE · ' + esc(item.grammar_focus || '') + '</span><h2 class="bento-title">' + level + ' · Sentence ' + (idx + 1) + ' / ' + list.length + '</h2></div><div class="hud-actions"><select id="sb-lvl" class="bento-select"><option ' + (level === 'Easy' ? 'selected' : '') + '>Easy</option><option ' + (level === 'Medium' ? 'selected' : '') + '>Medium</option><option ' + (level === 'Hard' ? 'selected' : '') + '>Hard</option></select><button class="hud-btn hud-btn-portal" id="sb-ai">✨ AI Grammar Tip</button></div></div>' +
        '<div class="bento-2col">' +
        '  <div class="bento-card"><span class="bento-label">YOUR SENTENCE (CLICK TILES TO BUILD)</span><div class="bento-box-inner" style="flex-direction:row;flex-wrap:wrap;align-content:flex-start;" id="sb-answer"></div><span class="bento-label">WORD BANK</span><div class="bento-box-inner" style="flex-direction:row;flex-wrap:wrap;align-content:flex-start;" id="sb-bank"></div></div>' +
        '  <div class="bento-card"><span class="bento-label">BRIDGE PROGRESS &amp; COACH</span>' + renderLiveScene({ accent: '#38BDF8', timePos: 0.15 + pct * 0.7, isSpan: true, caption: 'BRIDGE PROGRESS: ' + Math.round(pct * 100) + '%', height: 80 }) + '<div class="bento-box-inner"><p class="bento-text" id="sb-fb">Hint: ' + esc(item.hint) + '</p></div><div style="display:flex;gap:8px;justify-content:space-between;"><button class="hud-btn" id="sb-clear">Clear</button><div style="display:flex;gap:6px;"><button class="hud-btn hud-btn-primary" id="sb-check">Check</button><button class="hud-btn" id="sb-next">Next &rarr;</button></div></div></div>' +
        '</div>';
      var ansEl = document.getElementById('sb-answer'), bankEl = document.getElementById('sb-bank');
      chosen.forEach(function (w, i) { var b = document.createElement('button'); b.className = 'hud-btn hud-btn-primary'; b.textContent = w; b.onclick = function () { chosen.splice(i, 1); draw(); }; ansEl.appendChild(b); });
      remaining.forEach(function (w) { var b = document.createElement('button'); b.className = 'hud-btn'; b.textContent = w; b.onclick = function () { chosen.push(w); draw(); }; bankEl.appendChild(b); });
      document.getElementById('sb-lvl').onchange = function (e) { level = e.target.value; idx = 0; chosen = []; draw(); };
      document.getElementById('sb-clear').onclick = function () { chosen = []; draw(); };
      document.getElementById('sb-next').onclick = function () { idx++; chosen = []; draw(); };
      document.getElementById('sb-check').onclick = function () {
        var built = chosen.join(' ').replace(/\s+([.,!?])/g, '$1'), fb = document.getElementById('sb-fb');
        if (built === item.sentence) { addXp(20); fb.textContent = '✅ Perfect! "' + item.sentence + '" — ' + item.explanation; }
        else { fb.textContent = 'Not quite ("' + built + '"). Expected: "' + item.sentence + '"'; }
      };
      document.getElementById('sb-ai').onclick = function () { askKokoroAi('Explain the grammar rule behind "' + item.sentence + '" in 2 crisp sentences.', document.getElementById('sb-fb')); };
    }
    draw();
  }

  // ==================== 7. SPEAKING STAGE ====================
  async function renderSpeaking() {
    var prompts = await loadJson('JSON/game-7-speaking-practice-database.json');
    var idx = 0;
    function draw() {
      var cur = prompts[idx % prompts.length];
      moduleRoot.innerHTML =
        '<div class="module-topbar"><div><span class="bento-label">GAME 7 · SPEAKING STAGE</span><h2 class="bento-title">' + esc(cur.category) + ' · Prompt ' + (idx + 1) + ' / ' + prompts.length + '</h2></div><div class="hud-actions"><button class="hud-btn" id="sp-prev">&lt; Prev</button><button class="hud-btn hud-btn-primary" id="sp-next">Next Prompt &rarr;</button></div></div>' +
        '<div class="bento-2x2">' +
        '  <div class="bento-card"><span class="bento-label">SPEAKING PROMPT</span>' + renderLiveScene({ accent: '#F472B6', timePos: 0.5, caption: 'ON STAGE', height: 64 }) + '<div class="bento-box-inner"><p class="bento-title" style="font-size:15px;">' + esc(cur.question) + '</p></div><button class="hud-btn" id="sp-say-q">🔊 Hear Question</button></div>' +
        '  <div class="bento-card"><span class="bento-label">MODEL ANSWER</span><div class="bento-box-inner"><p class="bento-text" id="sp-model">' + esc(cur.aiAnswer) + '</p></div><div style="display:flex;gap:6px;"><button class="hud-btn" id="sp-say-a">🔊 Listen Model</button><button class="hud-btn hud-btn-portal" id="sp-ai-a">✨ Fresh AI Answer</button></div></div>' +
        '  <div class="bento-card"><span class="bento-label">YOUR SPOKEN RESPONSE</span><textarea id="sp-user" class="bento-textarea" placeholder="Type or dictate your spoken answer here..."></textarea></div>' +
        '  <div class="bento-card"><span class="bento-label">AI EXAMINER FEEDBACK</span><div class="bento-box-inner"><p class="bento-text" id="sp-fb">Click "Evaluate with Latest Gemini" to get natural phrasing &amp; band feedback.</p></div><button class="hud-btn hud-btn-primary" id="sp-eval">✨ Evaluate with Latest Gemini</button></div>' +
        '</div>';
      document.getElementById('sp-prev').onclick = function () { idx = (idx - 1 + prompts.length) % prompts.length; draw(); };
      document.getElementById('sp-next').onclick = function () { idx = (idx + 1) % prompts.length; draw(); };
      document.getElementById('sp-say-q').onclick = function () { if (window.KokoroGemini) window.KokoroGemini.speakText(cur.question); };
      document.getElementById('sp-say-a').onclick = function () { if (window.KokoroGemini) window.KokoroGemini.speakText(document.getElementById('sp-model').textContent); };
      document.getElementById('sp-ai-a').onclick = function () { askKokoroAi('Give a fresh, natural 2-sentence spoken answer to: "' + cur.question + '"', document.getElementById('sp-model')); };
      document.getElementById('sp-eval').onclick = function () {
        var ans = (document.getElementById('sp-user').value || '').trim();
        if (!ans) { document.getElementById('sp-fb').textContent = 'Enter your spoken response on the left first!'; return; }
        addXp(20);
        askKokoroAi('Question: "' + cur.question + '"\nStudent spoke: "' + ans + '"\nGive encouraging 2-sentence speaking feedback + 1 upgraded phrase.', document.getElementById('sp-fb'));
      };
    }
    draw();
  }

  // ==================== 8. WRITING ATELIER ====================
  async function renderWriting() {
    var db = await loadJson('JSON/game-8-writing-practice-database.json');
    var prompts = db.free_writing_prompts || [];
    var idx = 0;
    function draw() {
      var cur = prompts[idx % prompts.length];
      moduleRoot.innerHTML =
        '<div class="module-topbar"><div><span class="bento-label">GAME 8 · WRITING ATELIER</span><h2 class="bento-title">Prompt ' + (idx + 1) + ' / ' + prompts.length + '</h2></div><div class="hud-actions"><button class="hud-btn" id="w-outline">✨ AI Outline</button><button class="hud-btn" id="w-next">Random Prompt</button><button class="hud-btn hud-btn-primary" id="w-analyze">✨ Analyze Writing</button></div></div>' +
        '<div class="bento-left-wide">' +
        '  <div class="bento-card"><span class="bento-label">WRITING PROMPT</span><p class="bento-title" style="font-size:15px;">' + esc(cur.prompt) + '</p><textarea id="w-text" class="bento-textarea" placeholder="Write your paragraph here... Hint: ' + esc(cur.hint) + '"></textarea><div style="display:flex;gap:8px;flex-wrap:wrap;"><span class="signal-pill">1. Hook</span><span class="signal-pill">2. Supporting Detail</span><span class="signal-pill">3. Linking Words</span><span class="signal-pill">4. Conclusion</span></div></div>' +
        '  <div class="bento-card"><span class="bento-label">AI WRITING COACH</span>' + renderLiveScene({ accent: '#FBBF24', timePos: 0.5, isSpan: true, caption: 'WRITING RUBRIC STUDIO', height: 74 }) + '<div class="bento-box-inner"><p class="bento-text" id="w-out">Write your response on the left and click "✨ Analyze Writing" for grammar, vocabulary, and CEFR/IELTS feedback.</p></div></div>' +
        '</div>';
      document.getElementById('w-next').onclick = function () { idx = (idx + 1) % prompts.length; draw(); };
      document.getElementById('w-outline').onclick = function () { askKokoroAi('Give a crisp 3-bullet outline (Topic, Detail, Conclusion) for this prompt: "' + cur.prompt + '"', document.getElementById('w-out')); };
      document.getElementById('w-analyze').onclick = function () {
        var essay = (document.getElementById('w-text').value || '').trim();
        if (essay.length < 15) { document.getElementById('w-out').textContent = 'Write at least a couple of sentences first!'; return; }
        addXp(25);
        askKokoroAi('Prompt: "' + cur.prompt + '"\nEssay: "' + essay + '"\nGive 2 strengths, 2 grammar/vocab upgrades, and an estimated CEFR/IELTS level in concise plain text.', document.getElementById('w-out'));
      };
    }
    draw();
  }

  // ==================== 9. TOOLS BOX ====================
  async function renderTools() {
    var db = await loadJson('JSON/tools-data.json');
    var tools = db.tools || [];
    var page = 0;
    function draw() {
      var total = Math.max(1, Math.ceil(tools.length / 6));
      var slice = tools.slice(page * 6, page * 6 + 6);
      moduleRoot.innerHTML =
        '<div class="module-topbar"><div><span class="bento-label">TOOLS BOX</span><h2 class="bento-title">Curated English Study Utilities (' + tools.length + ')</h2></div></div>' +
        '<div class="bento-3x2" id="tb-grid"></div>' +
        '<div class="pager-bar"><button class="hud-btn" id="tb-prev" ' + (page <= 0 ? 'disabled' : '') + '>&lt; Prev</button><span class="bento-label">Page ' + (page + 1) + ' / ' + total + '</span><button class="hud-btn" id="tb-next" ' + (page >= total - 1 ? 'disabled' : '') + '>Next &gt;</button></div>';
      var grid = document.getElementById('tb-grid');
      slice.forEach(function (tl, idx) {
        var a = document.createElement('a');
        a.href = tl.url; a.target = '_blank'; a.rel = 'noopener noreferrer';
        a.className = 'bento-card bento-card-click'; a.style.textDecoration = 'none';
        a.setAttribute('data-guide', 'Open external resource: ' + tl.title);
        a.innerHTML = '<span class="bento-label">' + esc(tl.category || 'TOOL') + '</span>' + renderLiveScene({ accent: '#818CF8', timePos: 0.25 + (idx % 3) * 0.25, caption: 'STUDY RESOURCE', height: 58 }) + '<h3 class="bento-title" style="font-size:14.5px;">' + esc(tl.title) + '</h3><p class="bento-text" style="font-size:11.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + esc(tl.description) + '</p>';
        grid.appendChild(a);
      });
      document.getElementById('tb-prev').onclick = function () { if (page > 0) { page--; draw(); } };
      document.getElementById('tb-next').onclick = function () { if (page < total - 1) { page++; draw(); } };
    }
    draw();
  }

  // ==================== PLAYABLE 2.5D SAKURA COURTYARD CANVAS ====================
  var canvas = document.getElementById('courtyard-canvas');
  var ctx = canvas.getContext('2d');
  var btnNearby = document.getElementById('btn-enter-nearby');
  var player = { x: 0.5, y: 0.5, vx: 0, vy: 0, facing: 1, walkPhase: 0, targetX: null, targetY: null, pending: null };
  var keys = new Set();
  var petals = Array.from({ length: 30 }, function () {
    return { x: Math.random(), y: Math.random(), r: 2 + Math.random() * 2.5, vx: (Math.random() - 0.3) * 0.0008, vy: 0.0005 + Math.random() * 0.0008, phase: Math.random() * 6.28 };
  });
  var hoverStation = null;
  var nearStation = null;
  var bgImg = new Image();
  var bgLoaded = false;
  bgImg.onload = function () { bgLoaded = true; };
  bgImg.src = 'images/bg-menu.jpg';

  function resizeCanvas() {
    var rect = canvas.parentElement.getBoundingClientRect();
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(320, rect.width) * dpr;
    canvas.height = Math.max(240, rect.height) * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);

  window.addEventListener('keydown', function (e) {
    if (activeStation || keyModal.classList.contains('open') || infoModal.classList.contains('open')) return;
    var k = e.key.toLowerCase();
    if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].indexOf(k) !== -1) {
      keys.add(k); player.targetX = null; player.targetY = null; player.pending = null;
    }
    if ((k === 'e' || k === ' ') && nearStation) { e.preventDefault(); openStation(nearStation); }
  });
  window.addEventListener('keyup', function (e) { keys.delete(e.key.toLowerCase()); });

  canvas.addEventListener('click', function (e) {
    var rect = canvas.getBoundingClientRect();
    var nx = (e.clientX - rect.left) / rect.width, ny = (e.clientY - rect.top) / rect.height;
    var hit = null;
    for (var i = 0; i < STATIONS.length; i++) {
      if (Math.abs(nx - STATIONS[i].x) < 0.08 && Math.abs(ny - STATIONS[i].y) < 0.11) { hit = STATIONS[i]; break; }
    }
    player.targetX = hit ? hit.x : Math.max(0.06, Math.min(0.94, nx));
    player.targetY = hit ? hit.y : Math.max(0.14, Math.min(0.88, ny));
    player.pending = hit;
  });

  canvas.addEventListener('mousemove', function (e) {
    var rect = canvas.getBoundingClientRect();
    var nx = (e.clientX - rect.left) / rect.width, ny = (e.clientY - rect.top) / rect.height;
    var hit = null;
    for (var i = 0; i < STATIONS.length; i++) {
      if (Math.abs(nx - STATIONS[i].x) < 0.08 && Math.abs(ny - STATIONS[i].y) < 0.11) { hit = STATIONS[i]; break; }
    }
    hoverStation = hit;
    if (hit) setGuide(hit.guide, '[Click / E]');
  });

  btnNearby.onclick = function () { if (nearStation) openStation(nearStation); };

  var lastT = performance.now();
  function loop(now) {
    var dt = Math.min(0.05, (now - lastT) / 1000);
    lastT = now;
    if (!activeStation) {
      var w = canvas.clientWidth, h = canvas.clientHeight;
      var dx = 0, dy = 0;
      if (keys.has('w') || keys.has('arrowup')) dy -= 1;
      if (keys.has('s') || keys.has('arrowdown')) dy += 1;
      if (keys.has('a') || keys.has('arrowleft')) dx -= 1;
      if (keys.has('d') || keys.has('arrowright')) dx += 1;
      if (dx === 0 && dy === 0 && player.targetX !== null) {
        var tx = player.targetX - player.x, ty = player.targetY - player.y, dist = Math.hypot(tx, ty);
        if (dist < 0.025) {
          player.targetX = null; player.targetY = null;
          if (player.pending) { var p = player.pending; player.pending = null; openStation(p); }
        } else { dx = tx / dist; dy = ty / dist; }
      }
      var len = Math.hypot(dx, dy);
      if (len > 0) { dx /= len; dy /= len; player.vx = dx * 0.28; player.vy = dy * 0.28; if (Math.abs(dx) > 0.05) player.facing = dx >= 0 ? 1 : -1; player.walkPhase += dt * 11; }
      else { player.vx *= 0.72; player.vy *= 0.72; if (Math.hypot(player.vx, player.vy) < 0.005) { player.vx = 0; player.vy = 0; player.walkPhase = 0; } }
      player.x = Math.max(0.06, Math.min(0.94, player.x + player.vx * dt));
      player.y = Math.max(0.14, Math.min(0.88, player.y + player.vy * dt));

      var closest = null, bestD = 0.13;
      for (var i = 0; i < STATIONS.length; i++) {
        var d = Math.hypot(STATIONS[i].x - player.x, STATIONS[i].y - player.y);
        if (d < bestD) { bestD = d; closest = STATIONS[i]; }
      }
      nearStation = closest;
      if (closest) { btnNearby.style.display = 'inline-flex'; btnNearby.style.borderColor = closest.accent; btnNearby.textContent = 'Enter ' + closest.label + ' [E]'; }
      else { btnNearby.style.display = 'none'; }

      ctx.fillStyle = '#070A14'; ctx.fillRect(0, 0, w, h);
      if (bgLoaded) {
        ctx.save(); ctx.globalAlpha = 0.34;
        var scale = Math.max(w / bgImg.width, h / bgImg.height);
        ctx.drawImage(bgImg, (w - bgImg.width * scale) / 2, (h - bgImg.height * scale) / 2, bgImg.width * scale, bgImg.height * scale);
        ctx.restore();
      }
      ctx.save(); ctx.strokeStyle = 'rgba(251, 191, 36, 0.2)'; ctx.lineWidth = 2; ctx.setLineDash([6, 8]);
      for (var pi = 0; pi < STATIONS.length; pi++) { ctx.beginPath(); ctx.moveTo(w * 0.5, h * 0.52); ctx.lineTo(STATIONS[pi].x * w, STATIONS[pi].y * h + 8); ctx.stroke(); }
      ctx.restore();

      for (var pIdx = 0; pIdx < petals.length; pIdx++) {
        var pt = petals[pIdx]; pt.x = (pt.x + pt.vx + 1) % 1; pt.y = (pt.y + pt.vy) % 1; pt.phase += dt * 2;
        ctx.globalAlpha = 0.45 + Math.sin(pt.phase) * 0.25; ctx.fillStyle = '#F472B6';
        ctx.beginPath(); ctx.ellipse(pt.x * w, pt.y * h, pt.r * 1.4, pt.r * 0.8, pt.phase, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;

      for (var sIdx = 0; sIdx < STATIONS.length; sIdx++) {
        var st = STATIONS[sIdx], sx = st.x * w, sy = st.y * h;
        var active = (nearStation && nearStation.id === st.id) || (hoverStation && hoverStation.id === st.id);
        var pulse = 1 + Math.sin(now * 0.004 + st.x * 5) * 0.07;
        ctx.beginPath(); ctx.ellipse(sx, sy + 10, 32 * pulse, 14 * pulse, 0, 0, Math.PI * 2);
        ctx.fillStyle = active ? st.accent + '33' : st.accent + '18'; ctx.fill();
        ctx.lineWidth = active ? 2.2 : 1.2; ctx.strokeStyle = active ? st.accent : st.accent + '77'; ctx.stroke();
        ctx.fillStyle = st.id === 'portal' ? '#1E1035' : '#0D1224'; ctx.strokeStyle = active ? st.accent : '#1E293B';
        ctx.beginPath(); ctx.roundRect(sx - 56, sy - 38, 112, 36, 9); ctx.fill(); ctx.stroke();
        ctx.font = 'bold 11.5px Inter, sans-serif'; ctx.fillStyle = '#F8FAFC'; ctx.textAlign = 'center';
        ctx.fillText(st.emoji + ' ' + st.label, sx, sy - 22);
        ctx.font = '10px ui-monospace, monospace'; ctx.fillStyle = st.accent;
        ctx.fillText(nearStation && nearStation.id === st.id ? '[E] ENTER' : st.sub, sx, sy - 9);
      }

      var px = player.x * w, py = player.y * h, leg = Math.sin(player.walkPhase) * 6, arm = Math.cos(player.walkPhase) * 5, bob = Math.abs(Math.sin(player.walkPhase)) * 2.5;
      ctx.save(); ctx.translate(px, py - bob);
      ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.beginPath(); ctx.ellipse(0, 18 + bob, 14, 5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.scale(player.facing, 1);
      ctx.strokeStyle = '#E2E8F0'; ctx.lineWidth = 4; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-4, 6); ctx.lineTo(-4 + leg, 16); ctx.moveTo(4, 6); ctx.lineTo(4 - leg, 16); ctx.stroke();
      ctx.fillStyle = '#F472B6'; ctx.beginPath(); ctx.roundRect(-9, -11, 18, 19, 6); ctx.fill();
      ctx.fillStyle = '#FBBF24'; ctx.fillRect(-7, -11, 14, 4);
      ctx.strokeStyle = '#FDE68A'; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.moveTo(-9, -7); ctx.lineTo(-13 + arm * 0.6, 3); ctx.moveTo(9, -7); ctx.lineTo(13 - arm * 0.6, 3); ctx.stroke();
      ctx.fillStyle = '#FDE68A'; ctx.beginPath(); ctx.arc(0, -21, 10, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#1E1B4B'; ctx.beginPath(); ctx.arc(0, -24, 10.5, Math.PI, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#0F172A'; ctx.beginPath(); ctx.arc(3.5, -21, 1.5, 0, Math.PI * 2); ctx.arc(7.5, -21, 1.5, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})();
