(function () {
  var XP_KEY = 'kokoro_shared_xp';
  var xp = Number(localStorage.getItem(XP_KEY) || '0') || 0;
  var appLang = localStorage.getItem('kokoro_app_lang') === 'vi' ? 'vi' : 'en';
  var bgmAudio = null;
  var bgmPlaying = true;
  var bgmTrackIdx = 0;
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

  // BGM Auto-On + Song Switcher
  var btnBgm = document.getElementById('btn-bgm');
  var btnBgmNext = document.getElementById('btn-bgm-next');
  function ensureBgm() {
    if (!bgmAudio) {
      bgmAudio = new Audio(bgmTracks[bgmTrackIdx]);
      bgmAudio.loop = true;
      bgmAudio.volume = 0.24;
    }
  }
  function updateBgmUi() {
    if (btnBgm) btnBgm.textContent = bgmPlaying ? '♪ BGM: On' : '♪ BGM: Off';
    if (btnBgmNext) btnBgmNext.textContent = '⏭ Song ' + (bgmTrackIdx + 1) + '/' + bgmTracks.length;
  }
  function startBgm() {
    ensureBgm();
    if (bgmPlaying) bgmAudio.play().catch(function () {});
    updateBgmUi();
  }
  startBgm();
  function unlockAutoplay() {
    if (bgmPlaying && bgmAudio && bgmAudio.paused) bgmAudio.play().catch(function () {});
    window.removeEventListener('pointerdown', unlockAutoplay);
    window.removeEventListener('keydown', unlockAutoplay);
  }
  window.addEventListener('pointerdown', unlockAutoplay);
  window.addEventListener('keydown', unlockAutoplay);

  btnBgm.onclick = function () {
    ensureBgm();
    if (bgmPlaying) { bgmAudio.pause(); bgmPlaying = false; }
    else { bgmAudio.play().catch(function () {}); bgmPlaying = true; }
    updateBgmUi();
  };
  if (btnBgmNext) {
    btnBgmNext.onclick = function () {
      bgmTrackIdx = (bgmTrackIdx + 1) % bgmTracks.length;
      ensureBgm();
      bgmAudio.src = bgmTracks[bgmTrackIdx];
      if (bgmPlaying) bgmAudio.play().catch(function () {});
      updateBgmUi();
    };
  }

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

  function speakLocalized(enText, viText, rate) {
    if (!window.KokoroGemini) return;
    if (appLang === 'vi') {
      window.KokoroGemini.speakText(viText || enText, 'vi-VN', rate);
    } else {
      window.KokoroGemini.speakText(enText || viText, 'en-US', rate);
    }
  }

  function wrapScene(viewW, viewH, inner, opts) {
    opts = opts || {};
    var cls = opts.fill ? 'scene-stage scene-stage-fill' : 'scene-stage';
    var st = opts.fill ? '' : 'height:' + (opts.height || 130) + 'px;';
    var badgeHtml = opts.badge
      ? '<div class="scene-badge" style="color:' + (opts.badgeColor || '#FBBF24') + ';">' + esc(opts.badge) + '</div>'
      : '';
    var bottomHtml = opts.bottomBar || '';
    return (
      '<div class="' + cls + '" style="' + st + '">' +
      badgeHtml +
      '<svg viewBox="0 0 ' + viewW + ' ' + viewH + '" preserveAspectRatio="xMidYMid slice" style="width:100%;height:100%;display:block;">' +
      inner +
      '</svg>' +
      bottomHtml +
      '</div>'
    );
  }

  function drawHero(x, y, accent, propHtml, gender) {
    var backHair = gender === 'female'
      ? '<circle cx="0" cy="-15.5" r="8.2" fill="#1E1B4B"/>' +
        '<path d="M-8.5,-16 Q-12.5,-4 -10.5,8 Q-5.5,12 -3,6 L3,6 Q5.5,12 10.5,8 Q12.5,-4 8.5,-16 Z" fill="#1E1B4B"/>'
      : '';
    var frontHair = gender === 'female'
      ? '<path d="M-7.8,-15 Q-7.8,-23 0,-23 Q7.8,-23 7.8,-15 Q3.5,-18.5 0,-15.5 Q-3.5,-18.5 -7.8,-15 Z" fill="#1E1B4B"/>' +
        '<path d="M-7,-14 Q-9,-6 -7,1 M7,-14 Q9,-6 7,1" stroke="#1E1B4B" stroke-width="2.4" fill="none" stroke-linecap="round"/>' +
        '<circle cx="-3" cy="-12" r="1.2" fill="#F472B6" opacity="0.55"/><circle cx="4.5" cy="-12" r="1.2" fill="#F472B6" opacity="0.55"/>'
      : '<path d="M-7,-16 A7.5,7.5 0 0,1 7,-16 Z" fill="#1E1B4B"/>';
    var tunic = gender === 'female'
      ? '<polygon points="-4,-5 4,-5 8,12 -8,12" fill="' + accent + '"/>'
      : '<line x1="0" y1="-6" x2="0" y2="11" stroke="' + accent + '" stroke-width="5" stroke-linecap="round"/>';
    return (
      '<g transform="translate(' + x + ',' + y + ')">' +
      '  <g class="scene-actor">' +
      '    <ellipse cx="0" cy="30" rx="11" ry="3.5" fill="rgba(0,0,0,0.55)"/>' +
      backHair +
      '    <line x1="0" y1="10" x2="-6" y2="28" stroke="#E2E8F0" stroke-width="3" stroke-linecap="round"/>' +
      '    <line x1="0" y1="10" x2="6" y2="28" stroke="#E2E8F0" stroke-width="3" stroke-linecap="round"/>' +
      tunic +
      '    <line x1="0" y1="0" x2="-10" y2="9" stroke="#FDE68A" stroke-width="2.6" stroke-linecap="round"/>' +
      '    <line x1="0" y1="0" x2="10" y2="7" stroke="#FDE68A" stroke-width="2.6" stroke-linecap="round"/>' +
      '    <circle cx="0" cy="-14" r="7" fill="#FDE68A"/>' +
      '    <circle cx="-2" cy="-14" r="1.1" fill="#0F172A"/><circle cx="3" cy="-14" r="1.1" fill="#0F172A"/>' +
      frontHair +
      (propHtml || '') +
      '  </g>' +
      '</g>'
    );
  }

  // Game 1: Context-Matched Action + Timeline Scene (zero clipped SVG text)
  function renderLiveScene(opts) {
    opts = opts || {};
    var accent = opts.accent || '#FBBF24';
    var timePos = typeof opts.timePos === 'number' ? opts.timePos : 0.5;
    var isSpan = Boolean(opts.isSpan);
    var caption = opts.caption || 'TIMELINE';
    var action = opts.action || 'default';
    var gender = opts.gender || 'male';
    var actorX = Math.round(Math.max(0.24, Math.min(0.76, timePos)) * 320 + 80);
    var spanRect = isSpan ? '<rect x="' + (actorX - 52) + '" y="94" width="104" height="7" rx="3.5" fill="' + accent + '" opacity="0.45" />' : '';

    var sceneProp = '';
    var heroProp = '';
    if (action === 'gym') {
      sceneProp = '<rect x="145" y="64" width="190" height="44" rx="6" fill="#0F172A" opacity="0.65"/><rect x="165" y="96" width="50" height="8" rx="3" fill="#334155"/><rect x="305" y="54" width="6" height="50" fill="#475569"/><rect x="295" y="60" width="26" height="6" rx="2" fill="#F472B6"/>';
      heroProp = '<g class="scene-float"><line x1="-18" y1="-24" x2="18" y2="-24" stroke="#CBD5E1" stroke-width="2.5"/><rect x="-22" y="-30" width="6" height="12" rx="1.5" fill="#F472B6"/><rect x="16" y="-30" width="6" height="12" rx="1.5" fill="#F472B6"/></g>';
    } else if (action === 'speaking') {
      sceneProp = '<g class="scene-float"><rect x="206" y="26" width="68" height="22" rx="10" fill="#1E293B" stroke="#818CF8" stroke-width="1.5"/><circle cx="226" cy="37" r="2.5" fill="#F472B6"/><circle cx="240" cy="37" r="2.5" fill="#FBBF24"/><circle cx="254" cy="37" r="2.5" fill="#38BDF8"/></g>' + drawHero(actorX + 56, 70, '#38BDF8', '', 'female');
    } else if (action === 'tokyo') {
      sceneProp = '<rect x="315" y="42" width="6" height="64" fill="#EF4444"/><rect x="355" y="42" width="6" height="64" fill="#EF4444"/><rect x="304" y="38" width="68" height="7" rx="2" fill="#EF4444"/><rect x="310" y="52" width="56" height="5" fill="#DC2626"/>';
      heroProp = '<rect x="7" y="-2" width="9" height="7" rx="1.5" fill="#38BDF8"/>';
    } else if (action === 'reading') {
      sceneProp = '<rect x="260" y="76" width="54" height="30" rx="3" fill="#1E293B"/><circle cx="298" cy="48" r="14" fill="#FBBF24" opacity="0.2"/><line x1="298" y1="54" x2="298" y2="76" stroke="#FBBF24" stroke-width="2.5"/>';
      heroProp = '<rect x="6" y="0" width="12" height="9" rx="1" fill="#FEF3C7"/>';
    } else if (action === 'bookstore') {
      sceneProp = '<rect x="275" y="42" width="84" height="64" rx="4" fill="#1E1B4B" stroke="#FBBF24" stroke-width="1.2"/><rect x="284" y="54" width="22" height="30" fill="#FBBF24" opacity="0.45"/><rect x="318" y="54" width="28" height="22" fill="#38BDF8" opacity="0.45"/>';
      heroProp = '<rect x="7" y="-2" width="10" height="4" fill="#F472B6"/><rect x="7" y="-7" width="10" height="4" fill="#38BDF8"/>';
    } else if (action === 'tv') {
      sceneProp = '<rect x="275" y="52" width="56" height="38" rx="4" fill="#0F172A" stroke="#38BDF8" stroke-width="2"/><rect x="281" y="58" width="44" height="26" fill="#38BDF8" opacity="0.4"/><g class="scene-float"><rect x="352" y="64" width="16" height="22" rx="3" fill="#F472B6"/></g>';
    } else if (action === 'train') {
      sceneProp = '<g class="scene-cloud"><rect x="265" y="58" width="92" height="32" rx="7" fill="#334155" stroke="#FBBF24" stroke-width="1.5"/><rect x="276" y="66" width="16" height="12" fill="#FEF08A"/><rect x="300" y="66" width="16" height="12" fill="#FEF08A"/><rect x="324" y="66" width="16" height="12" fill="#FEF08A"/></g>';
    } else if (action === 'bus') {
      sceneProp = '<line x1="300" y1="42" x2="300" y2="104" stroke="#94A3B8" stroke-width="2.5"/><circle cx="300" cy="40" r="8" fill="#38BDF8"/><g class="scene-cloud"><rect x="325" y="62" width="66" height="28" rx="5" fill="#FBBF24" opacity="0.85"/></g>';
    } else if (action === 'bags') {
      heroProp = '<rect x="-15" y="8" width="8" height="11" rx="1.5" fill="#F472B6"/><rect x="8" y="8" width="8" height="11" rx="1.5" fill="#38BDF8"/>';
      sceneProp = drawHero(actorX + 46, 70, '#34D399', '', 'female');
    } else if (action === 'dinner') {
      sceneProp = '<rect x="206" y="76" width="68" height="7" rx="2" fill="#78350F"/><line x1="240" y1="83" x2="240" y2="106" stroke="#78350F" stroke-width="4"/><circle cx="240" cy="68" r="5" fill="#FBBF24"/>' + drawHero(276, 70, '#F472B6', '', 'female');
      actorX = 204;
    } else if (action === 'office') {
      sceneProp = '<rect x="285" y="72" width="64" height="32" rx="3" fill="#1E293B"/><polygon points="295,72 308,54 328,54 320,72" fill="#38BDF8"/><circle cx="336" cy="54" r="7" fill="#FBBF24"/>';
    } else if (action === 'garden') {
      sceneProp = '<rect x="285" y="44" width="64" height="60" rx="4" fill="#1E1B4B" stroke="#34D399" stroke-width="1.2"/><circle cx="265" cy="90" r="9" fill="#34D399"/><circle cx="255" cy="84" r="4" fill="#F472B6"/>';
      heroProp = '<rect x="8" y="2" width="10" height="8" rx="2" fill="#38BDF8"/>';
    }

    var inner =
      '<defs><linearGradient id="skyG1" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#070B19"/><stop offset="100%" stop-color="#151D3B"/></linearGradient></defs>' +
      '<rect width="480" height="140" fill="url(#skyG1)"/>' +
      '<circle cx="110" cy="24" r="1.6" fill="#F8FAFC" opacity="0.7"/><circle cx="215" cy="18" r="2" fill="#FBBF24" opacity="0.7"/><circle cx="345" cy="28" r="1.6" fill="#F8FAFC" opacity="0.55"/>' +
      '<circle cx="395" cy="28" r="14" fill="#FBBF24" opacity="0.2"/><circle cx="395" cy="28" r="9" fill="#FBBF24" opacity="0.65"/>' +
      '<g class="scene-cloud" opacity="0.25"><ellipse cx="145" cy="34" rx="32" ry="7" fill="#94A3B8"/><ellipse cx="305" cy="26" rx="34" ry="8" fill="#94A3B8"/></g>' +
      '<polygon points="0,114 95,62 190,114" fill="#0F172A"/><polygon points="150,114 250,52 365,114" fill="#131B33"/><polygon points="315,114 410,65 480,114" fill="#0F172A"/>' +
      '<rect x="0" y="106" width="480" height="34" fill="#090D16"/>' +
      sceneProp +
      '<line x1="90" y1="98" x2="390" y2="98" stroke="#334155" stroke-width="2.5" stroke-dasharray="6 5"/>' +
      spanRect +
      '<circle cx="145" cy="98" r="4.5" fill="#64748B"/><circle cx="240" cy="98" r="5.5" fill="#FBBF24"/><circle cx="335" cy="98" r="4.5" fill="#64748B"/>' +
      drawHero(actorX, 70, accent, heroProp, gender);

    var tlBar =
      '<div class="scene-timeline-bar">' +
      '<span style="color:#94A3B8;">' + (appLang === 'vi' ? 'QUÁ KHỨ' : 'PAST') + '</span>' +
      '<span style="color:#FBBF24;">' + (appLang === 'vi' ? 'HIỆN TẠI' : 'NOW') + '</span>' +
      '<span style="color:#94A3B8;">' + (appLang === 'vi' ? 'TƯƠNG LAI' : 'FUTURE') + '</span>' +
      '</div>';

    return wrapScene(480, 140, inner, {
      fill: opts.fill,
      height: opts.height,
      badge: caption,
      badgeColor: accent,
      bottomBar: tlBar,
    });
  }

  // Game 2: 50 Distinct Story World Scenes (unique sky, architecture, prop & hero per chapter)
  var STORY_PRESETS = [
    ['SPACE PROBE', '#030712', '#1E1B4B', '#38BDF8', 'probe', 'helmet'],
    ['HAUNTED MANOR', '#0F0720', '#2E1065', '#C084FC', 'manor', 'lantern'],
    ['DRAGON LAIR', '#1C0A09', '#450A0A', '#FB923C', 'volcano', 'sword'],
    ['SUNLIT DESERT', '#2A1205', '#78350F', '#FBBF24', 'oasis', 'scarf'],
    ['MISSING DIAMOND', '#090D16', '#1E293B', '#38BDF8', 'museum', 'magnifier'],
    ['WHISPERING WOODS', '#052E16', '#064E3B', '#34D399', 'forest', 'lantern'],
    ['EGYPTIAN TOMB', '#1F1206', '#713F12', '#FBBF24', 'pyramid', 'torch'],
    ['EARTH CORE', '#260904', '#7C2D12', '#F97316', 'drill', 'helmet'],
    ['SUNKEN CITY', '#042F2E', '#0F172A', '#2DD4BF', 'columns', 'helmet'],
    ['ROBOT UPRISING', '#111827', '#3F1D2B', '#F43F5E', 'mech', 'visor'],
    ['CURSED TREASURE', '#13072E', '#064E3B', '#FBBF24', 'chest', 'sword'],
    ['TIME DILEMMA', '#090D16', '#1E3A8A', '#38BDF8', 'clock', 'staff'],
    ['ROGUE AI SHIP', '#18050A', '#3B0764', '#EF4444', 'ai_core', 'visor'],
    ['MARS COLONY', '#270E07', '#7C2D12', '#FB923C', 'biodome', 'helmet'],
    ['JUNGLE PLANET', '#0B1E2D', '#065F46', '#34D399', 'mushrooms', 'helmet'],
    ['ALIEN ARTIFACT', '#0C0A1E', '#312E81', '#A78BFA', 'monolith', 'magnifier'],
    ['EXPRESS TRAIN', '#070B19', '#1E1B4B', '#FBBF24', 'train', 'lantern'],
    ['UNDERSEA LAB', '#021B2E', '#0F172A', '#38BDF8', 'sub', 'helmet'],
    ['ICE PLANET', '#082F49', '#0F172A', '#7DD3FC', 'aurora', 'scarf'],
    ['FIRST CONTACT', '#050814', '#1E1B4B', '#34D399', 'ufo', 'magnifier'],
    ['ELVEN RELIC', '#062019', '#1E1B4B', '#6EE7B7', 'elven', 'staff'],
    ['STOLEN MAGIC', '#160B29', '#3B0764', '#F472B6', 'citadel', 'staff'],
    ['PIRATE VOYAGE', '#042F2E', '#1E293B', '#2DD4BF', 'galleon', 'sword'],
    ['OPERA PHANTOM', '#260612', '#0F172A', '#FB7185', 'opera', 'lantern'],
    ['RESCUE MISSION', '#0F172A', '#1E293B', '#FBBF24', 'chopper', 'visor'],
    ['LOST LIBRARY', '#1A1108', '#312E81', '#FDE047', 'books', 'lantern'],
    ['DYSTOPIAN CITY', '#090D16', '#1E293B', '#38BDF8', 'drone', 'visor'],
    ['MAGIC SCHOOL', '#110B29', '#312E81', '#C084FC', 'cauldron', 'staff'],
    ['RACE VS TIME', '#0B0F26', '#4C1D95', '#FBBF24', 'stopwatch', 'visor'],
    ['OLD CASTLE', '#0F172A', '#334155', '#94A3B8', 'castle', 'torch'],
    ['LAST STAND', '#2B0909', '#450A0A', '#FBBF24', 'banner', 'sword'],
    ['CYBER HEIST', '#090D16', '#3B0764', '#F472B6', 'cyber', 'visor'],
    ['CRYSTAL CAVE', '#0E0B29', '#1E1B4B', '#38BDF8', 'crystals', 'lantern'],
    ['ISLAND WRECK', '#06283D', '#0F766E', '#FBBF24', 'island', 'torch'],
    ['VAMPIRE BALL', '#1E050E', '#3B0764', '#FB7185', 'bats', 'lantern'],
    ['GHOST CARNIVAL', '#140826', '#2E1065', '#C084FC', 'ferris', 'lantern'],
    ['TEMPLE PROPHECY', '#1E1306', '#451A03', '#FBBF24', 'eclipse', 'staff'],
    ['STARSHIP WARP', '#020617', '#1E1B4B', '#38BDF8', 'starship', 'helmet'],
    ['CITY SEWERS', '#061A17', '#0F172A', '#34D399', 'sewer', 'lantern'],
    ['DRAGON PROMISE', '#09152B', '#1E293B', '#FB923C', 'friendly_dragon', 'scarf'],
    ['WIZARD DUEL', '#12082B', '#3B0764', '#F472B6', 'duel', 'staff'],
    ['GOBLIN MAZE', '#141B0B', '#27272A', '#A3E635', 'maze', 'sword'],
    ['MYTHIC BEAST', '#052328', '#134E4A', '#6EE7B7', 'waterfall', 'magnifier'],
    ['FINAL CASE', '#0B0F1A', '#1E293B', '#FBBF24', 'alley', 'magnifier'],
    ['SURVIVOR', '#1F1309', '#3F2712', '#FB923C', 'ruins', 'scarf'],
    ['WHISPER WINDS', '#0A192F', '#1E3A8A', '#7DD3FC', 'windmill', 'scarf'],
    ['PHARAOH CURSE', '#06231C', '#14532D', '#FBBF24', 'scarab', 'torch'],
    ['CITY OF GEARS', '#1C1308', '#451A03', '#F59E0B', 'gears', 'visor'],
    ['COSMIC PUZZLE', '#050214', '#2E1065', '#A855F7', 'wormhole', 'helmet'],
    ['TWO WORLDS', '#1F0C24', '#0B132B', '#F472B6', 'twoworlds', 'staff']
  ];

  function renderStoryWorldScene(title, idx, opts) {
    var i = Math.max(0, Math.min(49, idx || 0));
    var cfg = STORY_PRESETS[i] || STORY_PRESETS[0];
    var label = cfg[0], c0 = cfg[1], c1 = cfg[2], accent = cfg[3], kind = cfg[4], gear = cfg[5];
    var vs = opts.visualState || {};
    var hx = typeof vs.heroX === 'number' ? Math.round(90 + Math.max(0, Math.min(1, vs.heroX)) * 270) : (120 + (i % 5) * 28);

    var fxLayer = '';
    if (vs.mood === 'danger') fxLayer += '<rect width="480" height="140" fill="#EF4444" opacity="0.16"/><circle cx="420" cy="24" r="8" fill="#EF4444" class="scene-wave"/>';
    else if (vs.mood === 'tense') fxLayer += '<rect width="480" height="140" fill="#F59E0B" opacity="0.12"/>';
    else if (vs.mood === 'triumph') fxLayer += '<rect width="480" height="140" fill="#FBBF24" opacity="0.12"/><g class="scene-float"><circle cx="160" cy="30" r="3" fill="#FDE047"/><circle cx="240" cy="22" r="4" fill="#FDE047"/><circle cx="320" cy="34" r="3" fill="#FDE047"/></g>';
    if (vs.effect === 'sparks') fxLayer += '<g class="scene-float"><line x1="' + (hx + 22) + '" y1="62" x2="' + (hx + 34) + '" y2="52" stroke="#FBBF24" stroke-width="2.5"/></g>';
    else if (vs.effect === 'shield' || vs.effect === 'radar') fxLayer += '<circle cx="' + hx + '" cy="78" r="28" fill="none" stroke="#38BDF8" stroke-width="2" stroke-dasharray="5 4" class="scene-spin"/>';
    else if (vs.effect === 'fire') fxLayer += '<g class="scene-float"><circle cx="230" cy="86" r="7" fill="#FB923C" opacity="0.8"/></g>';

    var prop = '';
    if (gear === 'helmet') prop = '<circle cx="0" cy="-14" r="11" fill="none" stroke="#38BDF8" stroke-width="1.8" opacity="0.8"/>';
    else if (gear === 'staff') prop = '<line x1="10" y1="8" x2="18" y2="-16" stroke="#FBBF24" stroke-width="2.5"/><circle cx="18" cy="-17" r="4" fill="' + accent + '"/>';
    else if (gear === 'sword') prop = '<line x1="10" y1="6" x2="22" y2="-10" stroke="#E2E8F0" stroke-width="2.6"/><line x1="8" y1="2" x2="14" y2="8" stroke="#FBBF24" stroke-width="2"/>';
    else if (gear === 'visor') prop = '<rect x="-6" y="-17" width="14" height="5" rx="2" fill="' + accent + '"/>';
    else if (gear === 'lantern') prop = '<polygon points="10,7 46,-5 46,18" fill="#FEF08A" opacity="0.22"/><circle cx="11" cy="7" r="3.5" fill="#FBBF24"/>';
    else if (gear === 'magnifier') prop = '<circle cx="15" cy="-4" r="5.5" fill="none" stroke="#38BDF8" stroke-width="2"/><line x1="11" y1="0" x2="8" y2="6" stroke="#CBD5E1" stroke-width="2"/>';
    else if (gear === 'torch') prop = '<line x1="10" y1="7" x2="14" y2="-8" stroke="#92400E" stroke-width="2.5"/><circle cx="14" cy="-10" r="4.5" fill="#FB923C"/>';
    else if (gear === 'scarf') prop = '<path d="M-4,-6 Q-14,-2 -18,4" stroke="' + accent + '" stroke-width="3.5" fill="none" stroke-linecap="round"/>';

    var extra = '';
    if (kind === 'probe') extra = '<circle cx="345" cy="44" r="20" fill="#6366F1" opacity="0.5"/><ellipse cx="345" cy="44" rx="36" ry="8" fill="none" stroke="#38BDF8" stroke-width="2" transform="rotate(-14 345 44)"/><g class="scene-float"><rect x="210" y="28" width="24" height="14" rx="4" fill="#CBD5E1"/><rect x="186" y="32" width="22" height="6" fill="#38BDF8"/><rect x="236" y="32" width="22" height="6" fill="#38BDF8"/></g>';
    else if (kind === 'manor') extra = '<circle cx="340" cy="30" r="16" fill="#E9D5FF" opacity="0.45"/><rect x="285" y="42" width="76" height="70" fill="#090D16"/><polygon points="278,42 323,14 368,42" fill="#1E1B4B"/><rect x="304" y="60" width="12" height="16" fill="#FBBF24"/><rect x="332" y="60" width="12" height="16" fill="#FBBF24"/>';
    else if (kind === 'volcano') extra = '<polygon points="220,112 295,46 370,112" fill="#270E07"/><polygon points="282,46 295,62 308,46" fill="#FB923C"/><g class="scene-float"><path d="M250,36 Q285,16 320,34 Q295,48 270,44 Z" fill="#FB923C"/></g>';
    else if (kind === 'oasis') extra = '<circle cx="350" cy="32" r="18" fill="#FBBF24" opacity="0.75"/><path d="M180,112 Q260,80 340,112" fill="#B45309"/><rect x="330" y="56" width="6" height="56" fill="#78350F"/><ellipse cx="333" cy="54" rx="22" ry="8" fill="#10B981"/>';
    else if (kind === 'museum') extra = '<polygon points="295,12 250,110 340,110" fill="#38BDF8" opacity="0.14"/><rect x="275" y="74" width="40" height="36" fill="#1E293B"/><rect x="285" y="52" width="20" height="22" fill="none" stroke="#38BDF8" stroke-width="1.5"/>';
    else if (kind === 'forest') extra = '<polygon points="235,112 265,42 295,112" fill="#065F46"/><polygon points="285,112 325,30 365,112" fill="#047857"/><g class="scene-cloud"><circle cx="220" cy="48" r="3" fill="#FDE047"/><circle cx="310" cy="38" r="3" fill="#FDE047"/></g>';
    else if (kind === 'pyramid') extra = '<polygon points="200,112 275,38 350,112" fill="#B45309"/><polygon points="300,112 365,54 430,112" fill="#92400E"/><rect x="258" y="88" width="34" height="14" rx="3" fill="#FBBF24"/>';
    else if (kind === 'drill') extra = '<circle cx="330" cy="76" r="36" fill="#F97316" opacity="0.35"/><polygon points="230,66 285,80 230,94" fill="#CBD5E1"/><rect x="195" y="70" width="36" height="20" rx="4" fill="#475569"/>';
    else if (kind === 'columns') extra = '<rect x="240" y="50" width="12" height="60" fill="#0F766E"/><rect x="280" y="58" width="12" height="52" fill="#0F766E"/><rect x="320" y="46" width="12" height="64" fill="#0F766E"/><g class="scene-float"><circle cx="290" cy="34" r="5" fill="#99F6E4" opacity="0.7"/></g>';
    else if (kind === 'mech') extra = '<rect x="285" y="42" width="44" height="46" rx="6" fill="#334155"/><rect x="296" y="24" width="22" height="18" rx="3" fill="#475569"/><rect x="300" y="30" width="14" height="5" fill="#F43F5E"/><line x1="296" y1="88" x2="296" y2="112" stroke="#475569" stroke-width="6"/><line x1="318" y1="88" x2="318" y2="112" stroke="#475569" stroke-width="6"/>';
    else if (kind === 'chest') extra = '<rect x="275" y="74" width="56" height="36" rx="4" fill="#78350F" stroke="#FBBF24" stroke-width="2"/><rect x="275" y="66" width="56" height="12" rx="4" fill="#FBBF24"/><circle cx="303" cy="84" r="4" fill="#FEF08A"/>';
    else if (kind === 'clock') extra = '<g transform="translate(305,62)"><g class="scene-spin"><circle cx="0" cy="0" r="30" fill="none" stroke="#38BDF8" stroke-width="2.5" stroke-dasharray="6 4"/><line x1="0" y1="0" x2="0" y2="-20" stroke="#FBBF24" stroke-width="2.5"/><line x1="0" y1="0" x2="14" y2="6" stroke="#F472B6" stroke-width="2"/></g></g>';
    else if (kind === 'ai_core') extra = '<rect x="235" y="24" width="130" height="86" fill="#090D16" stroke="#EF4444" stroke-width="1.5"/><circle cx="300" cy="66" r="20" fill="#EF4444" opacity="0.25"/><circle cx="300" cy="66" r="10" fill="#EF4444" class="scene-wave"/>';
    else if (kind === 'biodome') extra = '<path d="M230,110 A65,55 0 0,1 360,110 Z" fill="#38BDF8" opacity="0.25" stroke="#FB923C" stroke-width="2"/><rect x="260" y="76" width="18" height="34" fill="#CBD5E1"/><rect x="295" y="66" width="22" height="44" fill="#94A3B8"/>';
    else if (kind === 'mushrooms') extra = '<rect x="260" y="72" width="10" height="38" fill="#A7F3D0"/><ellipse cx="265" cy="70" rx="22" ry="12" fill="#F472B6"/><rect x="325" y="82" width="8" height="28" fill="#A7F3D0"/><ellipse cx="329" cy="80" rx="16" ry="9" fill="#38BDF8"/>';
    else if (kind === 'monolith') extra = '<g class="scene-float"><polygon points="295,24 318,24 326,100 287,100" fill="#1E1B4B" stroke="#A78BFA" stroke-width="2"/><circle cx="306" cy="54" r="6" fill="#38BDF8"/></g>';
    else if (kind === 'train') extra = '<line x1="0" y1="90" x2="480" y2="90" stroke="#FBBF24" stroke-width="2" stroke-dasharray="6 4"/><g class="scene-cloud"><rect x="235" y="54" width="120" height="32" rx="8" fill="#312E81" stroke="#FBBF24" stroke-width="1.5"/><rect x="250" y="62" width="18" height="12" fill="#FEF08A"/><rect x="280" y="62" width="18" height="12" fill="#FEF08A"/><rect x="310" y="62" width="18" height="12" fill="#FEF08A"/></g>';
    else if (kind === 'sub') extra = '<g class="scene-float"><ellipse cx="295" cy="64" rx="44" ry="18" fill="#FBBF24"/><rect x="285" y="38" width="16" height="14" fill="#F59E0B"/><circle cx="280" cy="64" r="6" fill="#38BDF8"/><circle cx="305" cy="64" r="6" fill="#38BDF8"/></g>';
    else if (kind === 'aurora') extra = '<path d="M120,34 Q220,10 320,36 T460,24" fill="none" stroke="#34D399" stroke-width="7" opacity="0.45"/><polygon points="230,112 290,42 350,112" fill="#BAE6FD" opacity="0.55"/><polygon points="310,112 370,34 430,112" fill="#E0F2FE" opacity="0.65"/>';
    else if (kind === 'ufo') extra = '<polygon points="295,48 255,110 335,110" fill="#34D399" opacity="0.2"/><g class="scene-float"><ellipse cx="295" cy="44" rx="34" ry="10" fill="#94A3B8"/><ellipse cx="295" cy="38" rx="16" ry="8" fill="#34D399"/></g>';
    else if (kind === 'elven') extra = '<path d="M260,110 Q295,24 330,110" fill="none" stroke="#6EE7B7" stroke-width="4"/><g class="scene-float"><polygon points="295,46 305,62 295,78 285,62" fill="#A7F3D0"/></g>';
    else if (kind === 'citadel') extra = '<rect x="255" y="42" width="24" height="68" fill="#1E1B4B"/><rect x="295" y="28" width="30" height="82" fill="#312E81"/><rect x="340" y="48" width="22" height="62" fill="#1E1B4B"/><circle cx="310" cy="20" r="7" fill="#F472B6" class="scene-wave"/>';
    else if (kind === 'galleon') extra = '<path d="M0,98 Q60,86 120,98 T240,98 T360,98 T480,98 L480,140 L0,140 Z" fill="#0F766E" opacity="0.8"/><g class="scene-float"><polygon points="255,88 335,88 320,104 268,104" fill="#78350F"/><line x1="295" y1="40" x2="295" y2="88" stroke="#E2E8F0" stroke-width="2.5"/><polygon points="295,42 325,66 295,74" fill="#F8FAFC"/></g>';
    else if (kind === 'opera') extra = '<rect x="140" y="0" width="24" height="110" fill="#831843"/><rect x="370" y="0" width="24" height="110" fill="#831843"/><g class="scene-float"><circle cx="295" cy="34" r="14" fill="#FDE047" opacity="0.75"/></g>';
    else if (kind === 'chopper') extra = '<line x1="255" y1="32" x2="345" y2="32" stroke="#E2E8F0" stroke-width="3" class="scene-cloud"/><ellipse cx="300" cy="46" rx="28" ry="12" fill="#334155"/><rect x="322" y="44" width="30" height="5" fill="#475569"/>';
    else if (kind === 'books') extra = '<rect x="250" y="24" width="120" height="86" fill="#1E1B4B" stroke="#FBBF24" stroke-width="1"/><line x1="255" y1="52" x2="365" y2="52" stroke="#FBBF24" stroke-width="2"/><line x1="255" y1="80" x2="365" y2="80" stroke="#FBBF24" stroke-width="2"/><g class="scene-float"><rect x="205" y="44" width="24" height="18" fill="#FEF08A"/></g>';
    else if (kind === 'drone') extra = '<rect x="255" y="30" width="32" height="80" fill="#0F172A" stroke="#38BDF8" stroke-width="1"/><rect x="305" y="20" width="36" height="90" fill="#0F172A" stroke="#F472B6" stroke-width="1"/><g class="scene-float"><ellipse cx="220" cy="44" rx="16" ry="6" fill="#38BDF8"/><circle cx="220" cy="44" r="3" fill="#EF4444"/></g>';
    else if (kind === 'cauldron') extra = '<ellipse cx="295" cy="92" rx="24" ry="16" fill="#1E293B" stroke="#C084FC" stroke-width="2"/><g class="scene-float"><circle cx="288" cy="64" r="5" fill="#C084FC"/><circle cx="302" cy="54" r="4" fill="#34D399"/></g>';
    else if (kind === 'stopwatch') extra = '<circle cx="300" cy="64" r="28" fill="#0F172A" stroke="#FBBF24" stroke-width="3"/><line x1="300" y1="64" x2="300" y2="42" stroke="#F472B6" stroke-width="2.5"/><line x1="300" y1="64" x2="316" y2="64" stroke="#FBBF24" stroke-width="2"/>';
    else if (kind === 'castle') extra = '<rect x="265" y="46" width="76" height="64" fill="#1E293B"/><rect x="265" y="34" width="14" height="14" fill="#334155"/><rect x="296" y="34" width="14" height="14" fill="#334155"/><rect x="327" y="34" width="14" height="14" fill="#334155"/>';
    else if (kind === 'banner') extra = '<line x1="295" y1="24" x2="295" y2="110" stroke="#CBD5E1" stroke-width="3"/><polygon points="295,26 345,40 295,54" fill="#EF4444"/><polygon points="255,60 275,60 265,108" fill="#E2E8F0"/>';
    else if (kind === 'cyber') extra = '<rect x="245" y="30" width="30" height="80" fill="#0F172A" stroke="#F472B6" stroke-width="1.5"/><rect x="288" y="18" width="38" height="92" fill="#0F172A" stroke="#38BDF8" stroke-width="1.5"/><rect x="338" y="42" width="30" height="68" fill="#0F172A" stroke="#A855F7" stroke-width="1.5"/>';
    else if (kind === 'crystals') extra = '<polygon points="260,110 275,54 290,110" fill="#38BDF8" opacity="0.85"/><polygon points="295,110 315,38 335,110" fill="#A855F7" opacity="0.85"/><polygon points="330,110 345,62 360,110" fill="#67E8F9" opacity="0.85"/>';
    else if (kind === 'island') extra = '<ellipse cx="295" cy="108" rx="68" ry="14" fill="#D97706"/><rect x="315" y="54" width="6" height="50" fill="#78350F"/><ellipse cx="318" cy="52" rx="20" ry="7" fill="#10B981"/><polygon points="255,96 275,96 265,78" fill="#FB923C"/>';
    else if (kind === 'bats') extra = '<circle cx="330" cy="36" r="22" fill="#FB7185" opacity="0.45"/><path d="M235,44 Q245,34 255,44 Q265,34 275,44" stroke="#090D16" stroke-width="3" fill="none"/><path d="M285,30 Q293,22 301,30 Q309,22 317,30" stroke="#090D16" stroke-width="2.5" fill="none"/>';
    else if (kind === 'ferris') extra = '<g transform="translate(305,64)"><g class="scene-spin"><circle cx="0" cy="0" r="34" fill="none" stroke="#C084FC" stroke-width="2.5"/><line x1="-34" y1="0" x2="34" y2="0" stroke="#C084FC" stroke-width="1.2"/><line x1="0" y1="-34" x2="0" y2="34" stroke="#C084FC" stroke-width="1.2"/><circle cx="34" cy="0" r="4" fill="#FBBF24"/><circle cx="-34" cy="0" r="4" fill="#FBBF24"/></g></g>';
    else if (kind === 'eclipse') extra = '<circle cx="295" cy="38" r="18" fill="#FBBF24"/><circle cx="298" cy="38" r="15" fill="#1E1306"/><polygon points="275,110 295,62 315,110" fill="#78350F" stroke="#FBBF24" stroke-width="1.5"/>';
    else if (kind === 'starship') extra = '<line x1="60" y1="24" x2="120" y2="24" stroke="#38BDF8" stroke-width="1.5"/><line x1="340" y1="42" x2="410" y2="42" stroke="#F472B6" stroke-width="1.5"/><g class="scene-float"><polygon points="245,64 315,52 335,64 315,76" fill="#E2E8F0"/><polygon points="235,64 255,58 255,70" fill="#38BDF8"/></g>';
    else if (kind === 'sewer') extra = '<path d="M180,110 A95,75 0 0,1 370,110 Z" fill="#0F172A" stroke="#334155" stroke-width="4"/><rect x="0" y="102" width="480" height="14" fill="#10B981" opacity="0.45"/><line x1="255" y1="54" x2="255" y2="104" stroke="#475569" stroke-width="3"/><line x1="275" y1="48" x2="275" y2="104" stroke="#475569" stroke-width="3"/><line x1="295" y1="54" x2="295" y2="104" stroke="#475569" stroke-width="3"/>';
    else if (kind === 'friendly_dragon') extra = '<polygon points="230,112 300,52 370,112" fill="#1E293B"/><g class="scene-float"><ellipse cx="295" cy="48" rx="18" ry="11" fill="#FB923C"/><polygon points="282,42 260,26 286,36" fill="#FDBA74"/><circle cx="305" cy="46" r="2.2" fill="#FEF08A"/></g>';
    else if (kind === 'duel') extra = '<circle cx="240" cy="66" r="14" fill="#38BDF8" opacity="0.65" class="scene-wave"/><circle cx="290" cy="66" r="14" fill="#F472B6" opacity="0.65" class="scene-wave"/><line x1="248" y1="66" x2="282" y2="66" stroke="#FEF08A" stroke-width="4"/>';
    else if (kind === 'maze') extra = '<rect x="215" y="40" width="22" height="70" fill="#3F6212"/><rect x="255" y="54" width="22" height="56" fill="#4D7C0F"/><rect x="295" y="34" width="24" height="76" fill="#3F6212"/><rect x="335" y="60" width="22" height="50" fill="#4D7C0F"/>';
    else if (kind === 'waterfall') extra = '<rect x="270" y="24" width="48" height="86" fill="#38BDF8" opacity="0.45"/><polygon points="220,110 270,30 270,110" fill="#065F46"/><polygon points="318,30 375,110 318,110" fill="#065F46"/>';
    else if (kind === 'alley') extra = '<line x1="315" y1="30" x2="315" y2="110" stroke="#94A3B8" stroke-width="3"/><circle cx="315" cy="30" r="8" fill="#FBBF24"/><polygon points="315,36 275,110 355,110" fill="#FBBF24" opacity="0.16"/>';
    else if (kind === 'ruins') extra = '<polygon points="235,110 265,48 280,110" fill="#44403C"/><rect x="295" y="64" width="42" height="46" fill="#292524"/><circle cx="265" cy="96" r="7" fill="#FB923C" class="scene-wave"/>';
    else if (kind === 'windmill') extra = '<rect x="292" y="54" width="16" height="56" fill="#334155"/><g transform="translate(300,56)"><g class="scene-spin"><line x1="-26" y1="0" x2="26" y2="0" stroke="#7DD3FC" stroke-width="3"/><line x1="0" y1="-26" x2="0" y2="26" stroke="#7DD3FC" stroke-width="3"/></g></g>';
    else if (kind === 'scarab') extra = '<circle cx="295" cy="58" r="18" fill="#FBBF24" opacity="0.25"/><ellipse cx="295" cy="58" rx="11" ry="15" fill="#FBBF24"/><line x1="278" y1="58" x2="312" y2="58" stroke="#14532D" stroke-width="2"/>';
    else if (kind === 'gears') extra = '<g transform="translate(275,58)"><g class="scene-spin"><circle cx="0" cy="0" r="20" fill="none" stroke="#F59E0B" stroke-width="5" stroke-dasharray="6 4"/></g></g><g transform="translate(320,76)"><g class="scene-spin"><circle cx="0" cy="0" r="14" fill="none" stroke="#FBBF24" stroke-width="4" stroke-dasharray="5 3"/></g></g>';
    else if (kind === 'wormhole') extra = '<g transform="translate(295,62)"><g class="scene-spin"><circle cx="0" cy="0" r="28" fill="none" stroke="#A855F7" stroke-width="2.5" stroke-dasharray="10 6"/><circle cx="0" cy="0" r="16" fill="none" stroke="#38BDF8" stroke-width="2" stroke-dasharray="6 4"/></g></g>';
    else if (kind === 'twoworlds') extra = '<rect x="0" y="0" width="240" height="140" fill="#F472B6" opacity="0.16"/><rect x="240" y="0" width="240" height="140" fill="#38BDF8" opacity="0.16"/><ellipse cx="240" cy="64" rx="16" ry="34" fill="none" stroke="#FDE047" stroke-width="3" class="scene-wave"/>';

    var gid = 'sg_' + i;
    var inner =
      '<defs><linearGradient id="' + gid + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="' + c0 + '"/><stop offset="100%" stop-color="' + c1 + '"/></linearGradient></defs>' +
      '<rect width="480" height="140" fill="url(#' + gid + ')"/>' +
      '<circle cx="' + (110 + (i * 17) % 90) + '" cy="24" r="1.5" fill="#FFF" opacity="0.65"/><circle cx="' + (210 + (i * 23) % 90) + '" cy="18" r="1.8" fill="' + accent + '" opacity="0.75"/>' +
      extra +
      fxLayer +
      '<rect x="0" y="110" width="480" height="30" fill="#070A14" opacity="0.9"/>' +
      drawHero(hx, 80, accent, prop);
    var bottomBar = vs.consequenceBadge
      ? '<div class="scene-timeline-bar"><span style="color:' + accent + ';">' + esc(vs.consequenceBadge) + '</span></div>'
      : '';
    return wrapScene(480, 140, inner, { fill: opts.fill, height: opts.height, badge: '#' + (i + 1) + ' · ' + label, badgeColor: accent, bottomBar: bottomBar });
  }

  // Game 3: Listening Studio & Two-Speaker Dialogue Stage
  function renderListeningScene(speaker, speed, opts) {
    var bars = [18, 32, 24, 42, 28, 36, 20, 38, 26].map(function (h, i) {
      return '<rect class="scene-wave" x="' + (182 + i * 13) + '" y="' + (82 - h) + '" width="7" height="' + h + '" rx="3.5" fill="#818CF8" style="animation-delay:' + (i * 0.1) + 's"/>';
    }).join('');
    var inner =
      '<defs><linearGradient id="lg3" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#0B1026"/><stop offset="100%" stop-color="#1E1B4B"/></linearGradient></defs>' +
      '<rect width="480" height="140" fill="url(#lg3)"/>' +
      bars +
      '<rect x="40" y="106" width="400" height="10" rx="4" fill="#1E293B"/>' +
      '<rect x="0" y="114" width="480" height="26" fill="#070A14"/>' +
      drawHero(130, 76, '#38BDF8', '<circle cx="16" cy="-6" r="5" fill="none" stroke="#38BDF8" stroke-width="1.5"/>', 'female') +
      drawHero(350, 76, '#F472B6');
    return wrapScene(480, 140, inner, { fill: opts.fill, height: opts.height, badge: 'ON AIR · ' + (speaker || 'SPEAKER').toUpperCase() + ' (' + (speed || 1).toFixed(1) + 'x)', badgeColor: '#F472B6' });
  }

  // Game 4: Medical Clinic & Live ECG Monitor
  function renderMedicalScene(caption, opts) {
    var inner =
      '<defs><linearGradient id="mg4" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#042F2E"/><stop offset="100%" stop-color="#090D16"/></linearGradient></defs>' +
      '<rect width="480" height="140" fill="url(#mg4)"/>' +
      '<rect x="210" y="26" width="210" height="68" rx="8" fill="#070A14" stroke="#34D399" stroke-width="1.5"/>' +
      '<polyline points="222,64 255,64 268,38 280,84 294,52 306,64 345,64 358,36 370,86 384,56 396,64 410,64" fill="none" stroke="#34D399" stroke-width="2.6" stroke-linejoin="round"/>' +
      '<g class="scene-float"><rect x="78" y="34" width="24" height="8" rx="2" fill="#34D399"/><rect x="86" y="26" width="8" height="24" rx="2" fill="#34D399"/></g>' +
      '<rect x="0" y="112" width="480" height="28" fill="#070A14"/>' +
      drawHero(145, 80, '#34D399', '', 'female');
    return wrapScene(480, 140, inner, { fill: opts.fill, height: opts.height, badge: caption || 'CLINIC MONITOR', badgeColor: '#34D399' });
  }

  // Game 5: Reading Garden Gazebo & Floating Book
  function renderReadingScene(skill, opts) {
    var inner =
      '<defs><linearGradient id="rg5" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#052E16"/><stop offset="100%" stop-color="#0F172A"/></linearGradient></defs>' +
      '<rect width="480" height="140" fill="url(#rg5)"/>' +
      '<g class="scene-cloud" opacity="0.6"><circle cx="150" cy="30" r="3" fill="#F472B6"/><circle cx="290" cy="24" r="3" fill="#F472B6"/><circle cx="360" cy="40" r="2.5" fill="#FDE047"/></g>' +
      '<g class="scene-float"><rect x="240" y="42" width="44" height="30" rx="3" fill="#FEF3C7"/><rect x="286" y="42" width="44" height="30" rx="3" fill="#FDE68A"/><line x1="248" y1="52" x2="276" y2="52" stroke="#92400E" stroke-width="2"/><line x1="294" y1="52" x2="322" y2="52" stroke="#92400E" stroke-width="2"/></g>' +
      '<rect x="0" y="112" width="480" height="28" fill="#070A14"/>' +
      drawHero(150, 80, '#34D399', '', 'female');
    return wrapScene(480, 140, inner, { fill: opts.fill, height: opts.height, badge: 'SKILL: ' + (skill || 'READING').toUpperCase(), badgeColor: '#34D399' });
  }

  // Game 6: Sentence Lantern Suspension Bridge
  function renderBridgeScene(pct, opts) {
    var heroX = Math.round(105 + Math.max(0, Math.min(1, pct || 0)) * 270);
    var lanterns = [0, 1, 2, 3, 4, 5].map(function (i) {
      var lx = 115 + i * 50;
      var lit = (i / 5) <= (pct || 0);
      return '<circle cx="' + lx + '" cy="86" r="6" fill="' + (lit ? '#FBBF24' : '#334155') + '" opacity="' + (lit ? '0.95' : '0.45') + '"/>';
    }).join('');
    var inner =
      '<defs><linearGradient id="bg6" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#082F49"/><stop offset="100%" stop-color="#090D16"/></linearGradient></defs>' +
      '<rect width="480" height="140" fill="url(#bg6)"/>' +
      '<path d="M0,124 Q120,114 240,124 T480,124 L480,140 L0,140 Z" fill="#0369A1" opacity="0.45"/>' +
      '<rect x="0" y="98" width="480" height="8" fill="#334155"/>' +
      lanterns +
      drawHero(heroX, 68, '#38BDF8');
    return wrapScene(480, 140, inner, { fill: opts.fill, height: opts.height, badge: 'BRIDGE: ' + Math.round((pct || 0) * 100) + '%', badgeColor: '#38BDF8' });
  }

  // Game 7: Speaking Spotlight Stage
  function renderSpeakingScene(category, opts) {
    var inner =
      '<defs><linearGradient id="spg7" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#2E1065"/><stop offset="100%" stop-color="#090D16"/></linearGradient></defs>' +
      '<rect width="480" height="140" fill="url(#spg7)"/>' +
      '<polygon points="240,0 130,120 350,120" fill="#F472B6" opacity="0.16"/>' +
      '<rect x="0" y="0" width="38" height="140" fill="#831843" opacity="0.75"/><rect x="442" y="0" width="38" height="140" fill="#831843" opacity="0.75"/>' +
      '<line x1="275" y1="54" x2="275" y2="112" stroke="#CBD5E1" stroke-width="3"/><circle cx="275" cy="50" r="6" fill="#F472B6"/>' +
      '<rect x="0" y="112" width="480" height="28" fill="#070A14"/>' +
      drawHero(225, 80, '#F472B6', '', 'female');
    return wrapScene(480, 140, inner, { fill: opts.fill, height: opts.height, badge: 'STAGE: ' + (category || 'SPEAKING').toUpperCase(), badgeColor: '#F472B6' });
  }

  // Game 8: Writing Atelier Desk & Quill
  function renderWritingScene(opts) {
    var inner =
      '<defs><linearGradient id="wg8" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#1C1917"/><stop offset="100%" stop-color="#090D16"/></linearGradient></defs>' +
      '<rect width="480" height="140" fill="url(#wg8)"/>' +
      '<circle cx="370" cy="40" r="32" fill="#FBBF24" opacity="0.15"/><rect x="364" y="42" width="12" height="34" rx="2" fill="#FEF3C7"/><circle cx="370" cy="36" r="5" fill="#FBBF24"/>' +
      '<rect x="200" y="46" width="130" height="58" rx="4" fill="#FEF3C7" opacity="0.92"/>' +
      '<line x1="216" y1="62" x2="312" y2="62" stroke="#78350F" stroke-width="2.5"/><line x1="216" y1="76" x2="296" y2="76" stroke="#78350F" stroke-width="2.5"/><line x1="216" y1="90" x2="275" y2="90" stroke="#78350F" stroke-width="2.5"/>' +
      '<rect x="0" y="112" width="480" height="28" fill="#070A14"/>' +
      drawHero(140, 80, '#FBBF24', '', 'female');
    return wrapScene(480, 140, inner, { fill: opts.fill, height: opts.height, badge: 'WRITING STUDIO', badgeColor: '#FBBF24' });
  }

  // Tools Box: Distinct Utility Mini-Preview
  function renderToolScene(category, idx, opts) {
    var colors = ['#818CF8', '#38BDF8', '#34D399', '#F472B6', '#FBBF24', '#A78BFA'];
    var c = colors[(idx || 0) % colors.length];
    var bars = [1, 2, 3, 4].map(function (n) {
      return '<rect x="' + (150 + n * 48) + '" y="' + (42 + ((n + idx) % 3) * 10) + '" width="36" height="44" rx="5" fill="rgba(15,23,42,0.9)" stroke="' + c + '" stroke-width="1.2"/>';
    }).join('');
    var inner =
      '<rect width="480" height="140" fill="#070B19"/>' +
      '<circle cx="' + (120 + ((idx * 55) % 240)) + '" cy="36" r="46" fill="' + c + '" opacity="0.12"/>' +
      bars +
      '<rect x="0" y="112" width="480" height="28" fill="#090D16"/>' +
      drawHero(118, 80, c);
    return wrapScene(480, 140, inner, { fill: opts.fill, height: opts.height, badge: (category || 'STUDY TOOL').toUpperCase(), badgeColor: c });
  }

  // Rich, thoroughly researched 12 English Tenses curriculum
  var TENSES = [
    {
      name: 'Present Simple', vi: 'Hiện tại đơn', icon: '☀️', timePos: 0.5, isSpan: true, action: 'gym', gender: 'female',
      signals: ['always', 'usually', 'every day', 'often'],
      usages: ['Habits & daily routines (things you do repeatedly).', 'General truths & scientific facts.', 'Fixed timetables or schedules (trains, flights).'],
      usagesVi: ['Thói quen & lịch sinh hoạt lặp lại hằng ngày.', 'Sự thật hiển nhiên & quy luật khoa học.', 'Lịch trình cố định (tàu xe, chuyến bay).'],
      form: 'S + V(s/es)', neg: 'S + do/does not + V1', quest: 'Do/Does + S + V1?',
      mistake: 'She go to work at 8 AM.', fix: 'She goes to work at 8 AM. (Add -es/-s for he/she/it)',
      examples: [
        { en: 'She goes to the gym every morning.', vi: 'Cô ấy đi tập gym mỗi sáng.' },
        { en: 'Water boils at 100 degrees Celsius.', vi: 'Nước sôi ở 100 độ C.' },
        { en: 'The train leaves at 7:30 PM.', vi: 'Chuyến tàu khởi hành lúc 7:30 tối.' }
      ]
    },
    {
      name: 'Present Continuous', vi: 'Hiện tại tiếp diễn', icon: '🏃', timePos: 0.5, isSpan: false, action: 'speaking', gender: 'male',
      signals: ['now', 'right now', 'at the moment', 'Look!'],
      usages: ['Actions happening right at the moment of speaking.', 'Temporary situations around now (this week/month).', 'Confirmed near-future personal plans.'],
      usagesVi: ['Hành động đang diễn ra ngay tại thời điểm nói.', 'Tình huống tạm thời trong khoảng thời gian hiện tại.', 'Kế hoạch cá nhân đã chốt trong tương lai gần.'],
      form: 'S + am/is/are + V-ing', neg: 'S + am/is/are not + V-ing', quest: 'Am/Is/Are + S + V-ing?',
      mistake: 'I am knowing the answer.', fix: 'I know the answer. (Stative verbs like know/like rarely use -ing)',
      examples: [
        { en: 'They are practicing English speaking right now.', vi: 'Họ đang luyện nói tiếng Anh ngay lúc này.' },
        { en: 'I am staying in Kyoto this week.', vi: 'Tuần này tôi đang ở Kyoto.' },
        { en: 'We are meeting our tutor tomorrow afternoon.', vi: 'Chiều mai chúng tôi sẽ gặp gia sư.' }
      ]
    },
    {
      name: 'Present Perfect', vi: 'Hiện tại hoàn thành', icon: '✅', timePos: 0.42, isSpan: true, action: 'tokyo', gender: 'male',
      signals: ['already', 'yet', 'just', 'since', 'for', 'ever'],
      usages: ['Life experiences without a specific past time.', 'Past actions with a visible result in the present.', 'Actions that started in the past and still continue.'],
      usagesVi: ['Trải nghiệm sống không nêu mốc thời gian cụ thể.', 'Hành động quá khứ để lại kết quả rõ rệt ở hiện tại.', 'Hành động bắt đầu trong quá khứ và còn tiếp diễn.'],
      form: 'S + have/has + V3/ed', neg: 'S + have/has not + V3/ed', quest: 'Have/Has + S + V3/ed?',
      mistake: 'I have seen that movie yesterday.', fix: 'I saw that movie yesterday. (Use Past Simple with finished time words)',
      examples: [
        { en: 'I have visited Tokyo twice.', vi: 'Tôi đã đến thăm Tokyo hai lần.' },
        { en: 'She has just finished her presentation.', vi: 'Cô ấy vừa mới hoàn thành bài thuyết trình.' },
        { en: 'We have lived here since 2021.', vi: 'Chúng tôi đã sống ở đây từ năm 2021.' }
      ]
    },
    {
      name: 'Present Perfect Cont.', vi: 'HTHT tiếp diễn', icon: '🔄', timePos: 0.44, isSpan: true, action: 'reading', gender: 'female',
      signals: ['for 2 hours', 'since morning', 'all day', 'lately'],
      usages: ['Emphasizes the continuous duration of an action up to now.', 'Explains a present physical result (tired, wet, out of breath).', 'Repeated recent habits.'],
      usagesVi: ['Nhấn mạnh khoảng thời gian liên tục kéo dài tới hiện tại.', 'Giải thích hệ quả hiện tại (mệt, ướt, hụt hơi).', 'Thói quen lặp đi lặp lại gần đây.'],
      form: 'S + have/has been + V-ing', neg: 'S + have/has not been + V-ing', quest: 'Have/Has + S + been + V-ing?',
      mistake: 'I am studying English for three years.', fix: 'I have been studying English for three years.',
      examples: [
        { en: 'She has been reading for two hours.', vi: 'Cô ấy đã đọc sách suốt hai tiếng rồi.' },
        { en: 'Your eyes are red. Have you been crying?', vi: 'Mắt bạn đỏ kìa. Bạn vừa khóc đúng không?' },
        { en: 'It has been raining all afternoon.', vi: 'Trời mưa suốt cả buổi chiều nay.' }
      ]
    },
    {
      name: 'Past Simple', vi: 'Quá khứ đơn', icon: '🕒', timePos: 0.2, isSpan: false, action: 'bookstore', gender: 'male',
      signals: ['yesterday', 'last week', 'ago', 'in 2020'],
      usages: ['Finished actions at a known time in the past.', 'A sequence of completed events in a story.', 'Past habits that no longer happen.'],
      usagesVi: ['Hành động đã kết thúc hẳn tại mốc thời gian quá khứ.', 'Chuỗi sự kiện nối tiếp nhau trong một câu chuyện.', 'Thói quen trong quá khứ nay không còn nữa.'],
      form: 'S + V2/ed', neg: 'S + did not + V1', quest: 'Did + S + V1?',
      mistake: 'Did you went to the concert?', fix: 'Did you go to the concert? (Use base verb V1 after did/didn\'t)',
      examples: [
        { en: 'I went to the bookstore yesterday.', vi: 'Hôm qua tôi đã đi hiệu sách.' },
        { en: 'She woke up, grabbed coffee, and caught the train.', vi: 'Cô ấy thức dậy, lấy cà phê và bắt chuyến tàu.' },
        { en: 'He played piano when he was a child.', vi: 'Anh ấy từng chơi piano khi còn nhỏ.' }
      ]
    },
    {
      name: 'Past Continuous', vi: 'Quá khứ tiếp diễn', icon: '🌊', timePos: 0.22, isSpan: true, action: 'tv', gender: 'male',
      signals: ['when', 'while', 'at 8 PM yesterday'],
      usages: ['An action in progress when another past event interrupted it.', 'Two simultaneous actions happening in the past.', 'Setting the background atmosphere of a story.'],
      usagesVi: ['Hành động đang diễn ra thì có sự việc khác xen vào.', 'Hai hành động diễn ra song song trong quá khứ.', 'Miêu tả bối cảnh nền cho một câu chuyện.'],
      form: 'S + was/were + V-ing', neg: 'S + was/were not + V-ing', quest: 'Was/Were + S + V-ing?',
      mistake: 'While I walked home, it rained.', fix: 'While I was walking home, it started to rain.',
      examples: [
        { en: 'I was watching TV when the phone rang.', vi: 'Tôi đang xem TV thì điện thoại reo.' },
        { en: 'While he was cooking, she was setting the table.', vi: 'Trong lúc anh ấy nấu ăn, cô ấy dọn bàn.' },
        { en: 'At 9 PM last night, we were driving home.', vi: 'Lúc 9 giờ tối qua, chúng tôi đang lái xe về nhà.' }
      ]
    },
    {
      name: 'Past Perfect', vi: 'Quá khứ hoàn thành', icon: '⏳', timePos: 0.14, isSpan: false, action: 'train', gender: 'male',
      signals: ['before', 'after', 'by the time', 'already'],
      usages: ['An earlier past action that finished before another past event.', 'Reported speech about earlier events.', 'Third conditional regrets about the past.'],
      usagesVi: ['Hành động xảy ra và hoàn tất trước một mốc quá khứ khác.', 'Câu tường thuật lại sự việc xảy ra trước đó.', 'Câu điều kiện loại 3 diễn tả sự tiếc nuối.'],
      form: 'S + had + V3/ed', neg: 'S + had not + V3/ed', quest: 'Had + S + V3/ed?',
      mistake: 'When we arrived, the movie already started.', fix: 'When we arrived, the movie had already started.',
      examples: [
        { en: 'The train had left before we reached the station.', vi: 'Tàu đã rời bến trước khi chúng tôi tới ga.' },
        { en: 'She realized she had forgotten her passport.', vi: 'Cô ấy nhận ra mình đã quên hộ chiếu.' },
        { en: 'If I had studied harder, I would have passed.', vi: 'Nếu tôi học chăm hơn, tôi đã đỗ rồi.' }
      ]
    },
    {
      name: 'Past Perfect Cont.', vi: 'QKHT tiếp diễn', icon: '♻️', timePos: 0.16, isSpan: true, action: 'bus', gender: 'male',
      signals: ['for ... before', 'until', 'all day before'],
      usages: ['Shows how long an action had been continuing before a past moment.', 'Explains the cause of a past state or exhaustion.'],
      usagesVi: ['Cho thấy hành động đã kéo dài bao lâu trước một mốc quá khứ.', 'Giải thích nguyên nhân của một trạng thái trong quá khứ.'],
      form: 'S + had been + V-ing', neg: 'S + had not been + V-ing', quest: 'Had + S + been + V-ing?',
      mistake: 'He was tired because he worked all day.', fix: 'He was tired because he had been working all day.',
      examples: [
        { en: 'We had been waiting for an hour before the bus came.', vi: 'Chúng tôi đã đợi cả tiếng trước khi xe buýt tới.' },
        { en: 'The ground was wet because it had been snowing.', vi: 'Mặt đất ướt vì tuyết đã rơi trước đó.' },
        { en: 'She had been teaching for ten years before moving.', vi: 'Cô ấy đã dạy học 10 năm trước khi chuyển đi.' }
      ]
    },
    {
      name: 'Future Simple', vi: 'Tương lai đơn', icon: '➡️', timePos: 0.8, isSpan: false, action: 'bags', gender: 'male',
      signals: ['tomorrow', 'next week', 'probably', 'I think'],
      usages: ['Spontaneous decisions made at the moment of speaking.', 'Promises, offers, and polite requests.', 'Predictions based on personal opinion.'],
      usagesVi: ['Quyết định tức thời ngay tại thời điểm nói.', 'Lời hứa, lời đề nghị giúp đỡ và yêu cầu lịch sự.', 'Dự đoán dựa trên cảm nhận cá nhân.'],
      form: 'S + will + V1', neg: 'S + will not (won\'t) + V1', quest: 'Will + S + V1?',
      mistake: 'I will to call you tomorrow.', fix: 'I will call you tomorrow. (Never put "to" after will)',
      examples: [
        { en: 'Hold on, I will help you carry those bags.', vi: 'Chờ chút, tôi sẽ giúp bạn xách túi.' },
        { en: 'I think it will be sunny tomorrow.', vi: 'Tôi nghĩ ngày mai trời sẽ nắng.' },
        { en: 'I promise I won\'t tell anyone.', vi: 'Tôi hứa sẽ không nói với ai đâu.' }
      ]
    },
    {
      name: 'Future Continuous', vi: 'Tương lai tiếp diễn', icon: '🛣️', timePos: 0.8, isSpan: true, action: 'dinner', gender: 'male',
      signals: ['at this time tomorrow', 'at 8 PM tonight', 'soon'],
      usages: ['An action that will be in progress at a specific future moment.', 'Polite questions about someone\'s future plans.'],
      usagesVi: ['Hành động sẽ đang diễn ra tại một thời điểm cụ thể ở tương lai.', 'Câu hỏi lịch sự về kế hoạch của ai đó.'],
      form: 'S + will be + V-ing', neg: 'S + will not be + V-ing', quest: 'Will + S + be + V-ing?',
      mistake: 'Tomorrow at 9 AM I will fly to Osaka.', fix: 'Tomorrow at 9 AM I will be flying to Osaka.',
      examples: [
        { en: 'At 8 PM tonight, we will be having dinner.', vi: 'Lúc 8 giờ tối nay, chúng tôi sẽ đang ăn tối.' },
        { en: 'This time next week, I will be relaxing on the beach.', vi: 'Giờ này tuần sau, tôi sẽ đang thư giãn trên bãi biển.' },
        { en: 'Will you be using the laptop later?', vi: 'Lát nữa bạn có dùng laptop không?' }
      ]
    },
    {
      name: 'Future Perfect', vi: 'Tương lai hoàn thành', icon: '🚀', timePos: 0.86, isSpan: false, action: 'office', gender: 'male',
      signals: ['by next year', 'by 5 PM', 'before Friday'],
      usages: ['An action that will be completely finished before a specific future deadline.'],
      usagesVi: ['Hành động sẽ hoàn thành trọn vẹn trước một thời hạn ở tương lai.'],
      form: 'S + will have + V3/ed', neg: 'S + will not have + V3/ed', quest: 'Will + S + have + V3/ed?',
      mistake: 'By Friday I will finish the report.', fix: 'By Friday I will have finished the report.',
      examples: [
        { en: 'By next year, I will have worked here for five years.', vi: 'Tính tới năm sau, tôi sẽ đã làm ở đây được 5 năm.' },
        { en: 'She will have graduated before June.', vi: 'Cô ấy sẽ tốt nghiệp trước tháng Sáu.' },
        { en: 'By 6 PM, they will have arrived home.', vi: 'Trước 6 giờ chiều, họ sẽ đã về tới nhà.' }
      ]
    },
    {
      name: 'Future Perfect Cont.', vi: 'TLHT tiếp diễn', icon: '⌛', timePos: 0.84, isSpan: true, action: 'garden', gender: 'female',
      signals: ['by next month ... for', 'by 2030 ... for'],
      usages: ['Highlights the total ongoing duration of an activity up to a future point in time.'],
      usagesVi: ['Nhấn mạnh tổng thời lượng liên tục của một hoạt động tính tới mốc tương lai.'],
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
    { id: 'tenses', label: 'Tenses Shrine', viLabel: 'Đền 12 Thì', sub: 'Game 1', bg: 'images/bg-game-1-english-tenses.jpeg', x: 0.16, y: 0.24, emoji: '⏳', accent: '#FBBF24', guide: 'Master all 12 English tenses with live timeline scenes, signal words, common mistakes, and AI drills.' },
    { id: 'stories', label: 'Story Lanterns', viLabel: 'Đèn Lồng Truyện', sub: 'Game 2', bg: 'images/bg-game-2-interactive-stories.jpg', x: 0.38, y: 0.22, emoji: '📖', accent: '#F472B6', guide: 'Play 50 branching interactive stories with animated scenes, voice narration, and AI twists.' },
    { id: 'listening', label: 'Listening Pavilion', viLabel: 'Lầu Luyện Nghe', sub: 'Game 3 · AI', bg: 'images/bg-game-3-listening-practice.jpg', x: 0.62, y: 0.22, emoji: '🎧', accent: '#818CF8', guide: 'Practice natural dialogues with adjustable speed and generate fresh AI conversations.' },
    { id: 'medical', label: 'Medical Clinic', viLabel: 'Phòng Khám Y Khoa', sub: 'Game 4', bg: 'images/bg-game-4-medical-terminology.jpg', x: 0.84, y: 0.24, emoji: '🩺', accent: '#34D399', guide: 'Study 100 medical terms with pronunciation, formal/simple Vietnamese, and AI patient roleplay.' },
    { id: 'reading', label: 'Reading Garden', viLabel: 'Vườn Đọc Hiểu', sub: 'Game 5', bg: 'images/bg-game-5-reading-practice.jpg', x: 0.16, y: 0.56, emoji: '🌿', accent: '#34D399', guide: 'Read bilingual passages with audio playback, skill tags, and live AI inference questions.' },
    { id: 'sentence', label: 'Sentence Bridge', viLabel: 'Cầu Ghép Câu', sub: 'Game 6', bg: 'images/bg-game-6-sentences-building.jpg', x: 0.38, y: 0.78, emoji: '🌉', accent: '#38BDF8', guide: 'Build sentences tile-by-tile to light up the bridge with grammar explanations and AI tips.' },
    { id: 'speaking', label: 'Speaking Stage', viLabel: 'Sân Khấu Nói', sub: 'Game 7 · AI', bg: 'images/bg-game-7-speaking-practice.jpg', x: 0.62, y: 0.78, emoji: '🎤', accent: '#F472B6', guide: 'Practice speaking prompts with voice dictation, model audio, and live Gemini feedback.' },
    { id: 'writing', label: 'Writing Atelier', viLabel: 'Xưởng Viết Luận', sub: 'Game 8 · AI', bg: 'images/bg-game-8-writing-game.jpg', x: 0.84, y: 0.56, emoji: '✍️', accent: '#FBBF24', guide: 'Write structured essays with a live rubric checklist and instant Gemini scoring.' },
    { id: 'tools', label: 'Tools Box', viLabel: 'Kho Công Cụ', sub: 'Utilities', bg: 'images/bg-menu.jpg', x: 0.22, y: 0.82, emoji: '🧰', accent: '#818CF8', guide: 'Browse curated Vietnamese & global English study platforms in a 3x2 carousel.' },
    { id: 'portal', label: 'Magical Tour Gate', viLabel: 'Cổng Ký Ức', sub: 'Memory Portal', bg: 'images/bg-menu.jpg', x: 0.78, y: 0.82, emoji: '🌸', accent: '#F472B6', guide: 'Teleport to Kokoro\'s Magical Tour through the intertwined memory portal.' },
  ];

  var stageEl = document.getElementById('hud-bg-layer');
  var courtyardWrap = document.getElementById('courtyard-wrap');
  var moduleRoot = document.getElementById('module-root');
  var btnBack = document.getElementById('btn-courtyard-back');
  var activeStation = null;

  function openStation(st) {
    if (st.id === 'portal') {
      window.location.href = 'https://mrluke1618.github.io/Kokoro-Magical-Tour/#memory=from=english-guide&xp=' + xp;
      return;
    }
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
  function renderStationList() {
    listEl.innerHTML = '';
    STATIONS.forEach(function (st) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'station-item';
      b.setAttribute('data-guide', st.guide);
      b.innerHTML = '<span>' + st.emoji + ' ' + (appLang === 'vi' ? st.viLabel : st.label) + '</span><span style="font-family:ui-monospace,monospace;font-size:10px;color:' + st.accent + ';">' + st.sub + '</span>';
      b.onclick = function () { openStation(st); };
      listEl.appendChild(b);
    });
  }
  renderStationList();

  var btnGlobalLang = document.getElementById('btn-lang-global');
  function applyGlobalLangUi() {
    if (btnGlobalLang) btnGlobalLang.textContent = appLang === 'vi' ? '🇻🇳 VN' : '🌐 EN';
    defaultGuide = appLang === 'vi'
      ? 'Di chuyển quanh Sân Hoa Anh Đào bằng WASD, Phím mũi tên hoặc Nhấp chuột, rồi nhấn [E] tại đèn lồng để học.'
      : 'Walk around the Sakura Courtyard with WASD, Arrow Keys, or Click-to-Walk, then press [E] at any lantern to play.';
    if (btnBack) btnBack.textContent = appLang === 'vi' ? '← Sân chính' : '← Courtyard';
    setGuide(defaultGuide, null);
    renderStationList();
  }
  applyGlobalLangUi();
  if (btnGlobalLang) {
    btnGlobalLang.onclick = function () {
      appLang = appLang === 'en' ? 'vi' : 'en';
      try { localStorage.setItem('kokoro_app_lang', appLang); } catch (_) {}
      applyGlobalLangUi();
      if (activeStation) renderModule(activeStation);
    };
  }

  async function askKokoroAi(prompt, targetEl) {
    if (!window.KokoroGemini) return;
    var key = window.KokoroGemini.getApiKey();
    if (!key) {
      targetEl.textContent = appLang === 'vi'
        ? 'Hãy nhập Gemini API key ở thanh trên cùng ("🔑 Gemini Key") để mở khóa AI!'
        : 'Add your Gemini API key in the top HUD ("🔑 Gemini Key") to unlock live context-driven AI!';
      return;
    }
    targetEl.textContent = appLang === 'vi' ? 'Đang suy nghĩ với Gemini Flash mới nhất...' : 'Thinking with latest Gemini Flash...';
    var finalPrompt = appLang === 'vi'
      ? prompt + ' Respond naturally in Vietnamese (keep English example sentences in quotes where helpful).'
      : prompt;
    try {
      var res = await window.KokoroGemini.generateText(finalPrompt, { temperature: 0.88 });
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
    var qIdx = 0;
    var quizScore = 0;

    function draw() {
      var isVi = appLang === 'vi';
      if (mode === 'study') {
        var totalPages = Math.ceil(TENSES.length / 6);
        var slice = TENSES.slice(page * 6, page * 6 + 6);
        moduleRoot.innerHTML =
          '<div class="module-topbar">' +
          '  <div><span class="bento-label">' + (isVi ? 'TRÒ CHƠI 1 · ĐỀN 12 THÌ' : 'GAME 1 · TENSES SHRINE') + '</span><h2 class="bento-title">' + (isVi ? 'Khám Phá 12 Thì Tiếng Anh' : 'Explore the 12 English Tenses') + '</h2></div>' +
          '  <div class="hud-actions">' +
          '    <button class="hud-btn" id="t-lang" data-guide="Toggle between English and Vietnamese across the whole app.">' + (isVi ? '🇬🇧 English' : '🇻🇳 Tiếng Việt') + '</button>' +
          '    <button class="hud-btn hud-btn-primary" id="t-mode" data-guide="Switch to interactive Tenses Quiz mode with live AI question generation.">' + (isVi ? 'Làm Quiz' : 'Quiz Mode') + '</button>' +
          '  </div>' +
          '</div>' +
          '<div class="bento-3x2" id="t-grid"></div>' +
          '<div class="pager-bar">' +
          '  <button class="hud-btn" id="t-prev" ' + (page <= 0 ? 'disabled' : '') + ' data-guide="Show the previous 6 tenses.">&lt; ' + (isVi ? 'Trước' : 'Prev') + '</button>' +
          '  <span class="bento-label">' + (isVi ? 'Trang ' : 'Page ') + (page + 1) + ' / ' + totalPages + '</span>' +
          '  <button class="hud-btn" id="t-next" ' + (page >= totalPages - 1 ? 'disabled' : '') + ' data-guide="Show the next 6 tenses.">' + (isVi ? 'Sau' : 'Next') + ' &gt;</button>' +
          '</div>';

        var grid = document.getElementById('t-grid');
        slice.forEach(function (t) {
          var card = document.createElement('button');
          card.type = 'button';
          card.className = 'bento-card bento-card-click';
          card.style.padding = '10px 12px';
          card.setAttribute('data-guide', isVi ? ('Mở ' + t.vi + ' để xem cách dùng, công thức, lỗi sai và bài tập AI.') : ('Open ' + t.name + ' to inspect all 3 usages, structure table, common mistakes, and an AI drill.'));
          card.innerHTML =
            '<div style="display:flex;justify-content:space-between;align-items:center;width:100%;">' +
            '  <span class="bento-title" style="font-size:14.5px;">' + t.icon + ' ' + esc(isVi ? t.vi : t.name) + '</span>' +
            '  <span class="bento-label">' + esc(t.form) + '</span>' +
            '</div>' +
            renderLiveScene({ accent: '#FBBF24', timePos: t.timePos, isSpan: t.isSpan, action: t.action, gender: t.gender, caption: t.signals.slice(0, 2).join(' · '), fill: true }) +
            '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;width:100%;">' +
            '  <span class="bento-text" style="font-size:11.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">"' + esc(isVi ? t.examples[0].vi : t.examples[0].en) + '"</span>' +
            '  <span style="font-size:11px;color:#F472B6;font-weight:700;flex-shrink:0;">' + (isVi ? 'Chi tiết →' : 'Details &rarr;') + '</span>' +
            '</div>';
          card.onclick = function () { openTenseModal(t); };
          grid.appendChild(card);
        });
        document.getElementById('t-lang').onclick = function () {
          appLang = appLang === 'en' ? 'vi' : 'en';
          try { localStorage.setItem('kokoro_app_lang', appLang); } catch (_) {}
          applyGlobalLangUi();
          draw();
        };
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
          '    ' + renderLiveScene({ accent: '#FBBF24', timePos: 0.5, isSpan: true, caption: 'TENSE CHALLENGE', height: 150 }) +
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
        var isVi = appLang === 'vi';
        var content = '';
        if (tab === 'usage') {
          var usageList = (isVi && t.usagesVi) ? t.usagesVi : t.usages;
          content =
            renderLiveScene({ accent: '#FBBF24', timePos: t.timePos, isSpan: t.isSpan, action: t.action, gender: t.gender, caption: (isVi ? t.vi : t.name).toUpperCase(), height: 185 }) +
            '<div class="bento-box-inner" style="justify-content:flex-start;">' +
            '  <span class="bento-label">' + (isVi ? 'CÁCH DÙNG (' + esc(t.name) + ')' : 'WHEN TO USE (' + esc(t.vi) + ')') + '</span>' +
            usageList.map(function (u) { return '<p class="bento-text" style="font-size:14px;">• ' + esc(u) + '</p>'; }).join('') +
            '  <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:4px;"><span class="bento-label">' + (isVi ? 'DẤU HIỆU:' : 'SIGNALS:') + '</span>' +
            t.signals.map(function (s) { return '<span class="signal-pill">' + esc(s) + '</span>'; }).join('') +
            '  </div>' +
            '</div>';
        } else if (tab === 'form') {
          content =
            '<div class="bento-box-inner"><table class="grammar-table"><tr><th>' + (isVi ? 'Thể' : 'Form') + '</th><th>' + (isVi ? 'Công thức' : 'Pattern') + '</th></tr>' +
            '<tr><td>' + (isVi ? 'Khẳng định (+)' : 'Affirmative (+)') + '</td><td><strong>' + esc(t.form) + '</strong></td></tr>' +
            '<tr><td>' + (isVi ? 'Phủ định (-)' : 'Negative (-)') + '</td><td><strong>' + esc(t.neg) + '</strong></td></tr>' +
            '<tr><td>' + (isVi ? 'Nghi vấn (?)' : 'Question (?)') + '</td><td><strong>' + esc(t.quest) + '</strong></td></tr></table></div>' +
            '<div class="bento-2col">' +
            '  <div class="bento-box-inner"><span class="bento-label" style="color:#FB7185;">' + (isVi ? 'LỖI HAY GẶP' : 'COMMON MISTAKE') + '</span><p class="bento-text" style="text-decoration:line-through;color:#FDA4AF;">' + esc(t.mistake) + '</p></div>' +
            '  <div class="bento-box-inner"><span class="bento-label" style="color:#34D399;">' + (isVi ? 'CÁCH SỬA ĐÚNG' : 'CORRECT FIX') + '</span><p class="bento-text" style="color:#6EE7B7;">' + esc(t.fix) + '</p></div>' +
            '</div>';
        } else {
          content =
            '<div class="bento-box-inner" style="justify-content:flex-start;">' +
            '  <span class="bento-label">' + (isVi ? 'VÍ DỤ THỰC TẾ' : 'REAL-LIFE EXAMPLES') + '</span>' +
            t.examples.map(function (ex) {
              return '<div style="border-left:2px solid #F472B6;padding-left:8px;"><p class="bento-text" style="color:#FFF;font-weight:600;">' + esc(ex.en) + '</p><p class="bento-text" style="font-size:13px;color:#94A3B8;">' + esc(ex.vi) + '</p></div>';
            }).join('') +
            '</div>' +
            '<div class="bento-box-inner" style="flex:0 0 auto;min-height:60px;"><span class="bento-label">AI LIVE DRILL</span><p class="bento-text" id="t-modal-ai" style="font-size:13.5px;">' + (isVi ? 'Nhấn "✨ Tạo Bài Tập AI" để nhận câu hỏi mới.' : 'Click "✨ Generate AI Drill" for a fresh exercise tailored to ' + esc(t.name) + '.') + '</p></div>';
        }
        openModal(
          '<div style="display:flex;justify-content:space-between;align-items:center;">' +
          '  <div><span class="bento-label">' + t.icon + ' ' + (isVi ? 'CẨM NANG NGỮ PHÁP' : 'COMPLETE GRAMMAR GUIDE') + '</span><h2 class="bento-title">' + esc(t.name) + ' · ' + esc(t.vi) + '</h2></div>' +
          '  <button class="hud-btn" id="tm-close">' + (isVi ? 'Đóng [ESC]' : 'Close [ESC]') + '</button>' +
          '</div>' +
          '<div class="tab-row">' +
          '  <button class="tab-btn ' + (tab === 'usage' ? 'active' : '') + '" id="tm-u">' + (isVi ? '1. Cách dùng & Minh họa' : '1. Usage &amp; Timeline') + '</button>' +
          '  <button class="tab-btn ' + (tab === 'form' ? 'active' : '') + '" id="tm-f">' + (isVi ? '2. Công thức & Lỗi sai' : '2. Structure &amp; Mistakes') + '</button>' +
          '  <button class="tab-btn ' + (tab === 'ex' ? 'active' : '') + '" id="tm-e">' + (isVi ? '3. Ví dụ & Bài tập AI' : '3. Examples &amp; AI Drill') + '</button>' +
          '</div>' +
          content +
          '<div style="display:flex;justify-content:space-between;gap:8px;">' +
          '  <button class="hud-btn" id="tm-say">🔊 ' + (isVi ? 'Nghe Phát Âm' : 'Hear Example') + '</button>' +
          '  <button class="hud-btn hud-btn-primary" id="tm-ai">✨ ' + (isVi ? 'Tạo Bài Tập AI' : 'Generate AI Drill') + '</button>' +
          '</div>'
        );
        document.getElementById('tm-close').onclick = closeModal;
        document.getElementById('tm-u').onclick = function () { tab = 'usage'; renderM(); };
        document.getElementById('tm-f').onclick = function () { tab = 'form'; renderM(); };
        document.getElementById('tm-e').onclick = function () { tab = 'ex'; renderM(); };
        document.getElementById('tm-say').onclick = function () { speakLocalized(t.examples[0].en, t.examples[0].vi); };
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

  function deriveVisualFromText(nodeText, lastChoice, stepCount, isEnd) {
    var txt = ((nodeText || '') + ' ' + (lastChoice || '')).toLowerCase();
    var mood = 'calm';
    if (isEnd && /safe|win|success|save|found|escape|victory|home/.test(txt)) mood = 'triumph';
    else if (/danger|trap|attack|alarm|explode|fail|dark|monster|fire|crash/.test(txt)) mood = 'danger';
    else if (/override|ping|search|lock|secret|whisper|hurry|unknown/.test(txt)) mood = 'tense';
    var effect = 'none';
    if (/override|spark|wire|circuit|laser|power/.test(txt)) effect = 'sparks';
    else if (/ping|scan|signal|radar|shield|protect/.test(txt)) effect = 'radar';
    else if (/fire|dragon|burn|flame|lava/.test(txt)) effect = 'fire';
    var badge = lastChoice
      ? ('⚡ CONSEQUENCE: ' + lastChoice)
      : '🎬 PREMISE SCENE · STEP 1';
    return {
      mood: mood,
      effect: effect,
      heroX: Math.min(0.88, 0.18 + (stepCount || 0) * 0.16),
      consequenceBadge: badge,
    };
  }

  // ==================== 2. STORY LANTERNS ====================
  async function renderStories() {
    var db = await loadJson('JSON/game-2-interactive-stories-database.json');
    var allStories = (db.intro && db.intro.options) || [];
    var page = 0;
    var nodeKey = null;
    var activeStoryTitle = '';
    var activeStoryIdx = 0;
    var lastChoiceText = '';
    var stepCount = 0;
    var aiNode = null;

    function draw() {
      var isVi = appLang === 'vi';
      if (!nodeKey && !aiNode) {
        var totalPages = Math.ceil(allStories.length / 6);
        var slice = allStories.slice(page * 6, page * 6 + 6);
        moduleRoot.innerHTML =
          '<div class="module-topbar">' +
          '  <div><span class="bento-label">' + (isVi ? 'TRÒ CHƠI 2 · ĐÈN LỒNG TRUYỆN' : 'GAME 2 · STORY LANTERNS') + '</span><h2 class="bento-title">' + (isVi ? 'Phiêu Lưu Tương Tác (' + allStories.length + ' Truyện)' : 'Interactive Adventures (' + allStories.length + ' Stories)') + '</h2></div>' +
          '  <button class="hud-btn hud-btn-primary" id="s-rand">🎲 ' + (isVi ? 'Truyện Ngẫu Nhiên' : 'Random Story') + '</button>' +
          '</div>' +
          '<div class="bento-3x2" id="s-grid"></div>' +
          '<div class="pager-bar">' +
          '  <button class="hud-btn" id="s-prev" ' + (page <= 0 ? 'disabled' : '') + '>&lt; ' + (isVi ? 'Trước' : 'Prev') + '</button>' +
          '  <span class="bento-label">' + (isVi ? 'Trang ' : 'Page ') + (page + 1) + ' / ' + totalPages + '</span>' +
          '  <button class="hud-btn" id="s-next" ' + (page >= totalPages - 1 ? 'disabled' : '') + '>' + (isVi ? 'Sau' : 'Next') + ' &gt;</button>' +
          '</div>';

        var grid = document.getElementById('s-grid');
        slice.forEach(function (st, idx) {
          var globalIdx = page * 6 + idx;
          var c = document.createElement('button');
          c.type = 'button';
          c.className = 'bento-card bento-card-click';
          c.style.padding = '10px 12px';
          c.setAttribute('data-guide', 'Play "' + st.text + '" and make choices to practice reading comprehension.');
          c.innerHTML =
            '<span class="bento-label">CHAPTER #' + (globalIdx + 1) + '</span>' +
            renderStoryWorldScene(st.text, globalIdx, { fill: true }) +
            '<h3 class="bento-title" style="font-size:14.5px;">' + esc(st.text) + '</h3>';
          c.onclick = function () { nodeKey = st.next; activeStoryTitle = st.text; activeStoryIdx = globalIdx; lastChoiceText = ''; stepCount = 0; aiNode = null; draw(); };
          grid.appendChild(c);
        });
        document.getElementById('s-prev').onclick = function () { if (page > 0) { page--; draw(); } };
        document.getElementById('s-next').onclick = function () { if (page < totalPages - 1) { page++; draw(); } };
        document.getElementById('s-rand').onclick = function () {
          var rIdx = Math.floor(Math.random() * allStories.length);
          var pick = allStories[rIdx];
          if (pick) { nodeKey = pick.next; activeStoryTitle = pick.text; activeStoryIdx = rIdx; lastChoiceText = ''; stepCount = 0; aiNode = null; draw(); }
        };
      } else {
        var node = aiNode || db[nodeKey] || { text: 'End of chapter!', options: [] };
        var opts = node.options || [];
        var vis = (aiNode && aiNode.visual) ? aiNode.visual : deriveVisualFromText(node.text, lastChoiceText, stepCount, opts.length === 0);
        var conseqSummary = lastChoiceText
          ? (isVi ? 'Kết quả từ lựa chọn: "' + lastChoiceText + '" → [' + vis.mood + ' · ' + vis.effect + ']' : 'Choice outcome: "' + lastChoiceText + '" → [' + vis.mood + ' · ' + vis.effect + ']')
          : (isVi ? 'Bối cảnh mở đầu đã sẵn sàng. Chọn hành động bên dưới để thay đổi cảnh quan bên trái!' : 'Opening premise active. Choose an action below to dynamically shift the visual stage on the left!');

        moduleRoot.innerHTML =
          '<div class="module-topbar">' +
          '  <div><span class="bento-label">GAME 2 · ' + esc((activeStoryTitle || 'ACTIVE STORY').toUpperCase()) + '</span><h2 class="bento-title">' + (aiNode ? '✨ AI Dynamic Story Mode' : (isVi ? 'Phiêu Lưu Tương Tác' : 'Interactive Adventure')) + ' · Step ' + (stepCount + 1) + '</h2></div>' +
          '  <div class="hud-actions">' +
          '    <button class="hud-btn" id="s-hear">🔊 ' + (isVi ? 'Đọc Truyện' : 'Read Aloud') + '</button>' +
          '    <button class="hud-btn hud-btn-portal" id="s-ai">✨ ' + (isVi ? 'AI Tiếp Diễn (JSON)' : 'AI Story Turn') + '</button>' +
          '    <button class="hud-btn" id="s-back">' + (isVi ? 'Tất Cả Truyện' : 'All Stories') + '</button>' +
          '  </div>' +
          '</div>' +
          '<div class="bento-2col">' +
          '  <div class="bento-card" style="padding:10px;">' +
          '    <span class="bento-label">LIVE VISUAL STAGE · ' + esc((vis.mood || 'calm').toUpperCase()) + '</span>' +
          renderStoryWorldScene(activeStoryTitle || 'Interactive Adventure', activeStoryIdx || 0, { fill: true, visualState: vis }) +
          '  </div>' +
          '  <div class="bento-card" style="justify-content:flex-start;gap:10px;">' +
          '    <div class="bento-box-inner" style="flex:1.2;justify-content:flex-start;">' +
          '      <span class="bento-label">1. ' + (isVi ? 'DIỄN BIẾN CÂU CHUYỆN' : 'STORY NARRATION') + '</span>' +
          '      <p class="bento-text" style="font-size:15px;line-height:1.55;color:#F8FAFC;">' + esc(node.text) + '</p>' +
          '    </div>' +
          '    <div class="bento-box-inner" style="flex:0 0 auto;min-height:62px;">' +
          '      <span class="bento-label">2. ' + (isVi ? 'HỆ QUẢ & ĐẠO DIỄN HÌNH ẢNH' : 'CONSEQUENCE & VISUAL DIRECTOR') + '</span>' +
          '      <p class="bento-text" id="s-ai-out" style="font-size:13px;color:#FBBF24;">' + esc(conseqSummary) + '</p>' +
          '    </div>' +
          '    <div class="bento-box-inner" style="flex:1;justify-content:flex-start;">' +
          '      <span class="bento-label">3. ' + (isVi ? 'CHỌN HƯỚNG ĐI' : 'CHOOSE YOUR PATH') + '</span>' +
          '      <div style="display:flex;flex-direction:column;gap:8px;flex:1;justify-content:center;" id="s-opts"></div>' +
          '    </div>' +
          '  </div>' +
          '</div>';

        var oEl = document.getElementById('s-opts');
        if (opts.length === 0) {
          oEl.innerHTML = '<p class="bento-title">Adventure Complete! ★ +20 XP</p><button class="hud-btn hud-btn-primary" id="s-done">Choose Another Story</button>';
          addXp(20);
          document.getElementById('s-done').onclick = function () { nodeKey = null; aiNode = null; draw(); };
        } else {
          opts.forEach(function (o) {
            var b = document.createElement('button');
            b.type = 'button';
            b.className = 'option-btn';
            b.textContent = o.text;
            b.onclick = function () {
              lastChoiceText = o.text;
              stepCount++;
              if (aiNode && o.isAi) {
                triggerAiStoryTurn(o.text);
              } else {
                aiNode = null;
                nodeKey = o.next;
                addXp(5);
                draw();
              }
            };
            oEl.appendChild(b);
          });
        }

        async function triggerAiStoryTurn(chosenAction) {
          var outEl = document.getElementById('s-ai-out');
          if (!window.KokoroGemini || !window.KokoroGemini.getApiKey()) {
            outEl.textContent = isVi ? 'Hãy nhập Gemini API key ở thanh trên cùng để mở khóa AI Story Director!' : 'Add your Gemini API key in the top HUD to unlock the AI Visual Director!';
            return;
          }
          outEl.textContent = isVi ? 'AI Director đang dựng cảnh & lựa chọn mới...' : 'AI Director is generating the next scene & visual state...';
          var prompt =
            'Continue this interactive story ("' + activeStoryTitle + '"). Current scene: "' + node.text + '". ' +
            (chosenAction ? 'Player chose: "' + chosenAction + '". ' : '') +
            'Return ONLY valid JSON: {"text":"2 vivid sentences' + (isVi ? ' in Vietnamese' : ' in B1 English') + '","visual":{"mood":"calm|tense|danger|triumph","effect":"none|sparks|shield|radar|fire","heroX":0.2-0.85,"consequenceBadge":"short 4-word visual badge"},"options":[{"text":"Short choice 1","isAi":true},{"text":"Short choice 2","isAi":true}]}.';
          try {
            var res = await window.KokoroGemini.generateText(prompt, { temperature: 0.9, generationConfig: { responseMimeType: 'application/json' } });
            var parsed = JSON.parse(res.text);
            if (parsed && parsed.text) {
              aiNode = parsed;
              addXp(10);
              draw();
            }
          } catch (err) {
            outEl.textContent = 'AI Error: ' + (err && err.message ? err.message : String(err));
          }
        }

        document.getElementById('s-hear').onclick = function () {
          if (window.KokoroGemini) window.KokoroGemini.speakText(node.text, appLang === 'vi' ? 'vi-VN' : 'en-US');
        };
        document.getElementById('s-back').onclick = function () { nodeKey = null; aiNode = null; draw(); };
        document.getElementById('s-ai').onclick = function () { triggerAiStoryTurn(lastChoiceText || 'Improvise a dramatic twist'); };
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
        renderListeningScene(cur.speaker, speed, { height: 165 }) +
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
          '<div class="bento-2col"><div class="bento-card"><span class="bento-label">CLINICAL QUESTION</span>' + renderMedicalScene('CLINICAL CHECK', { height: 145 }) + '<div class="bento-box-inner"><p class="bento-title">' + esc(q.question_en) + '</p><p class="bento-text" style="color:#34D399;">' + esc(q.question_vn) + '</p></div></div><div class="bento-card"><span class="bento-label">SELECT ANSWER</span><div style="display:flex;flex-direction:column;gap:8px;flex:1;justify-content:center;" id="mq-opts"></div><div style="display:flex;justify-content:flex-end;"><button class="hud-btn hud-btn-primary" id="mq-next">Next &rarr;</button></div></div></div>';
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
          renderMedicalScene('CLINICAL BRIEFING: ' + item.term.toUpperCase(), { height: 155 }) +
          '<div class="tab-row"><button class="tab-btn ' + (tab === 'en' ? 'active' : '') + '" id="mm-en">1. English &amp; Example</button><button class="tab-btn ' + (tab === 'vi' ? 'active' : '') + '" id="mm-vi">2. Vietnamese Formal vs Simple</button></div>' +
          body +
          '<div class="bento-box-inner" style="flex:0 0 auto;min-height:64px;"><p class="bento-text" id="mm-ai" style="font-size:14px;">Click "✨ AI Patient Roleplay" to practice explaining this term simply.</p></div>' +
          '<div style="display:flex;justify-content:space-between;gap:8px;"><button class="hud-btn" id="mm-say">🔊 Pronounce</button><button class="hud-btn hud-btn-primary" id="mm-ai-btn">✨ AI Patient Roleplay</button></div>'
        );
        document.getElementById('mm-close').onclick = closeModal;
        document.getElementById('mm-en').onclick = function () { tab = 'en'; renderM(); };
        document.getElementById('mm-vi').onclick = function () { tab = 'vi'; renderM(); };
        document.getElementById('mm-say').onclick = function () { speakLocalized(item.term + '. ' + item.example_en, item.vietnamese + '. ' + (item.definition_vn_simple || item.definition_vn_formal)); };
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
    var pIdx = 0, qIdx = 0;
    function draw() {
      var lang = appLang;
      var p = passages[pIdx % passages.length];
      var q = p.questions[qIdx % p.questions.length];
      moduleRoot.innerHTML =
        '<div class="module-topbar">' +
        '  <div><span class="bento-label">GAME 5 · READING GARDEN · ' + esc((p.skill || 'READING').toUpperCase()) + '</span><h2 class="bento-title">Passage ' + (pIdx + 1) + ' / ' + passages.length + ': ' + esc(p.title[lang]) + '</h2></div>' +
        '  <div class="hud-actions"><button class="hud-btn" id="r-hear">🔊 Listen</button><button class="hud-btn" id="r-lang">' + (lang === 'en' ? '🇻🇳 Tiếng Việt' : '🇬🇧 English') + '</button><button class="hud-btn hud-btn-portal" id="r-ai">✨ AI Extra Question</button><button class="hud-btn hud-btn-primary" id="r-next-p">Next Passage &rarr;</button></div>' +
        '</div>' +
        '<div class="bento-left-wide">' +
        '  <div class="bento-card">' + renderReadingScene(p.skill, { height: 120 }) + '<div class="bento-box-inner"><p class="bento-text" style="font-size:14px;line-height:1.55;">' + esc(p.text[lang]) + '</p></div><div class="bento-box-inner" style="flex:0 0 auto;min-height:54px;"><span class="bento-label">AI COACH</span><p class="bento-text" id="r-ai-out" style="font-size:12.5px;">Click "✨ AI Extra Question" to test deeper comprehension.</p></div></div>' +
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
      document.getElementById('r-hear').onclick = function () { speakLocalized(p.text.en, p.text.vi); };
      document.getElementById('r-lang').onclick = function () {
        appLang = appLang === 'en' ? 'vi' : 'en';
        try { localStorage.setItem('kokoro_app_lang', appLang); } catch (_) {}
        applyGlobalLangUi();
        draw();
      };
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
        '  <div class="bento-card"><span class="bento-label">BRIDGE PROGRESS &amp; COACH</span>' + renderBridgeScene(pct, { height: 155 }) + '<div class="bento-box-inner"><p class="bento-text" id="sb-fb">Hint: ' + esc(item.hint) + '</p></div><div style="display:flex;gap:8px;justify-content:space-between;"><button class="hud-btn" id="sb-clear">Clear</button><div style="display:flex;gap:6px;"><button class="hud-btn hud-btn-primary" id="sb-check">Check</button><button class="hud-btn" id="sb-next">Next &rarr;</button></div></div></div>' +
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
        '  <div class="bento-card"><span class="bento-label">SPEAKING PROMPT</span>' + renderSpeakingScene(cur.category, { height: 105 }) + '<div class="bento-box-inner"><p class="bento-title" style="font-size:15px;">' + esc(cur.question) + '</p></div><button class="hud-btn" id="sp-say-q">🔊 Hear Question</button></div>' +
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
        '  <div class="bento-card"><span class="bento-label">AI WRITING COACH</span>' + renderWritingScene({ height: 155 }) + '<div class="bento-box-inner"><p class="bento-text" id="w-out">Write your response on the left and click "✨ Analyze Writing" for grammar, vocabulary, and CEFR/IELTS feedback.</p></div></div>' +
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
        a.innerHTML = '<span class="bento-label">' + esc(tl.category || 'TOOL') + '</span>' + renderToolScene(tl.category, page * 6 + idx, { fill: true }) + '<h3 class="bento-title" style="font-size:14.5px;">' + esc(tl.title) + '</h3><p class="bento-text" style="font-size:11.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + esc(tl.description) + '</p>';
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
        ctx.save(); ctx.globalAlpha = 0.38;
        var kbZoom = 1.035 + Math.sin(now * 0.00035) * 0.035;
        var scale = Math.max(w / bgImg.width, h / bgImg.height) * kbZoom;
        var ox = Math.sin(now * 0.0002) * 10;
        ctx.drawImage(bgImg, (w - bgImg.width * scale) / 2 + ox, (h - bgImg.height * scale) / 2, bgImg.width * scale, bgImg.height * scale);
        ctx.restore();
      }
      ctx.save(); ctx.strokeStyle = 'rgba(251, 191, 36, 0.2)'; ctx.lineWidth = 2; ctx.setLineDash([6, 8]);
      for (var pi = 0; pi < STATIONS.length; pi++) { ctx.beginPath(); ctx.moveTo(w * 0.5, h * 0.52); ctx.lineTo(STATIONS[pi].x * w, STATIONS[pi].y * h + 8); ctx.stroke(); }
      ctx.restore();

      // Unlocked & Toggled Courtyard Props
      if (isPropActive('flowers')) {
        for (var fl = 0; fl < 14; fl++) {
          var fx = ((fl * 79 + 40) % 100) * 0.01 * w;
          var fy = h * 0.68 + ((fl * 31) % 24) * 0.01 * h + Math.sin(now * 0.002 + fl) * 2;
          ctx.fillStyle = fl % 2 === 0 ? '#F472B6' : '#FBBF24';
          ctx.beginPath(); ctx.arc(fx, fy, 4, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#FEF08A'; ctx.beginPath(); ctx.arc(fx, fy, 1.5, 0, Math.PI * 2); ctx.fill();
        }
      }
      if (isPropActive('fireflies')) {
        for (var ff = 0; ff < 18; ff++) {
          var ffx = ((Math.sin(now * 0.0005 + ff * 1.7) * 0.4 + 0.5)) * w;
          var ffy = ((Math.cos(now * 0.0007 + ff * 2.1) * 0.35 + 0.5)) * h;
          ctx.globalAlpha = 0.45 + Math.sin(now * 0.006 + ff) * 0.45;
          ctx.fillStyle = '#BEF264'; ctx.beginPath(); ctx.arc(ffx, ffy, 2.8, 0, Math.PI * 2); ctx.fill();
        }
        ctx.globalAlpha = 1;
      }
      if (isPropActive('lanterns')) {
        for (var ln = 0; ln < 6; ln++) {
          var lx = (0.12 + ln * 0.15) * w + Math.sin(now * 0.001 + ln) * 8;
          var ly = h * 0.14 + Math.cos(now * 0.0014 + ln * 2) * 10;
          ctx.fillStyle = 'rgba(251,191,36,0.22)'; ctx.beginPath(); ctx.arc(lx, ly, 16, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#F59E0B'; ctx.beginPath(); ctx.roundRect(lx - 6, ly - 9, 12, 16, 4); ctx.fill();
        }
      }
      if (isPropActive('birds')) {
        for (var bd = 0; bd < 4; bd++) {
          var bx = ((now * 0.04 + bd * 220) % (w + 60)) - 30;
          var by = h * (0.12 + bd * 0.06) + Math.sin(now * 0.004 + bd) * 6;
          var flap = Math.sin(now * 0.015 + bd) * 5;
          ctx.strokeStyle = '#E2E8F0'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(bx - 8, by + flap); ctx.quadraticCurveTo(bx - 3, by - 4, bx, by); ctx.quadraticCurveTo(bx + 3, by - 4, bx + 8, by + flap); ctx.stroke();
        }
      }
      if (isPropActive('aurora')) {
        var aurG = ctx.createLinearGradient(0, 0, w, h * 0.35);
        aurG.addColorStop(0, 'rgba(52,211,153,0.22)'); aurG.addColorStop(0.5, 'rgba(56,189,248,0.24)'); aurG.addColorStop(1, 'rgba(244,114,182,0.22)');
        ctx.strokeStyle = aurG; ctx.lineWidth = 18;
        ctx.beginPath(); ctx.moveTo(0, h * 0.14); ctx.bezierCurveTo(w * 0.3, h * 0.04 + Math.sin(now * 0.001) * 14, w * 0.7, h * 0.24 + Math.cos(now * 0.0012) * 14, w, h * 0.1); ctx.stroke();
      }
      if (isPropActive('torii')) {
        ctx.save(); ctx.globalAlpha = 0.55; ctx.fillStyle = '#DC2626';
        ctx.fillRect(w * 0.44, h * 0.28, 8, h * 0.26); ctx.fillRect(w * 0.55, h * 0.28, 8, h * 0.26);
        ctx.fillStyle = '#EF4444'; ctx.fillRect(w * 0.41, h * 0.27, w * 0.18, 7); ctx.fillRect(w * 0.43, h * 0.33, w * 0.14, 5);
        ctx.restore();
      }
      if (isPropActive('fireworks')) {
        var fwPhase = (now * 0.0012) % 1;
        var fwx = w * (0.25 + (Math.floor(now * 0.0012) % 3) * 0.25), fwy = h * 0.24;
        var fwc = ['#F472B6', '#38BDF8', '#FBBF24'][Math.floor(now * 0.0012) % 3];
        ctx.globalAlpha = Math.max(0, 1 - fwPhase);
        for (var sp = 0; sp < 10; sp++) {
          var ang = (sp / 10) * Math.PI * 2;
          ctx.fillStyle = fwc;
          ctx.beginPath(); ctx.arc(fwx + Math.cos(ang) * fwPhase * 42, fwy + Math.sin(ang) * fwPhase * 42, 2.5, 0, Math.PI * 2); ctx.fill();
        }
        ctx.globalAlpha = 1;
      }

      var pCount = isPropActive('sakura_storm') ? petals.length : Math.min(18, petals.length);
      for (var pIdx = 0; pIdx < pCount; pIdx++) {
        var pt = petals[pIdx]; pt.x = (pt.x + pt.vx * (isPropActive('sakura_storm') ? 2.4 : 1) + 1) % 1; pt.y = (pt.y + pt.vy * (isPropActive('sakura_storm') ? 1.8 : 1)) % 1; pt.phase += dt * 2;
        ctx.globalAlpha = 0.45 + Math.sin(pt.phase) * 0.25; ctx.fillStyle = '#F472B6';
        ctx.beginPath(); ctx.ellipse(pt.x * w, pt.y * h, pt.r * 1.4, pt.r * 0.8, pt.phase, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;

      for (var sIdx = 0; sIdx < STATIONS.length; sIdx++) {
        var st = STATIONS[sIdx], sx = st.x * w, sy = st.y * h;
        var active = (nearStation && nearStation.id === st.id) || (hoverStation && hoverStation.id === st.id);
        drawLiveGate(st, sx, sy, now, active);
      }

      // 1.75x Larger Courtyard Female Stick-Figure Hero (Kokoro) + Equipped Cosmetics
      var px = player.x * w, py = player.y * h, leg = Math.sin(player.walkPhase) * 6, arm = Math.cos(player.walkPhase) * 5, bob = Math.abs(Math.sin(player.walkPhase)) * 3;
      ctx.save(); ctx.translate(px, py - bob); ctx.scale(1.75, 1.75);
      ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.beginPath(); ctx.ellipse(0, 18 + bob / 1.75, 14, 5, 0, 0, Math.PI * 2); ctx.fill();
      if (isCosmeticActive('aura')) {
        ctx.strokeStyle = 'rgba(251, 191, 36, ' + (0.45 + Math.sin(now * 0.006) * 0.25) + ')';
        ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, 24 + Math.sin(now * 0.005) * 2, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.scale(player.facing, 1);
      if (isCosmeticActive('wings')) {
        ctx.fillStyle = 'rgba(244,114,182,0.55)';
        ctx.beginPath(); ctx.ellipse(-14, -4, 12, 5, -0.5, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(-12, 3, 9, 4, -0.2, 0, Math.PI * 2); ctx.fill();
      }
      if (isCosmeticActive('cape')) {
        ctx.fillStyle = '#10B981'; ctx.beginPath(); ctx.moveTo(-4, -8); ctx.lineTo(-16, 12); ctx.lineTo(-2, 10); ctx.closePath(); ctx.fill();
      }
      // Back flowing female hair + swaying ponytail
      var sway = Math.sin(now * 0.005 + player.walkPhase) * 2;
      ctx.fillStyle = '#1E1B4B';
      ctx.beginPath(); ctx.moveTo(-10, -24); ctx.quadraticCurveTo(-15 + sway, -6, -11 + sway, 6); ctx.lineTo(9, 6); ctx.quadraticCurveTo(12, -8, 9, -24); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#E2E8F0'; ctx.lineWidth = 3.2; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-4, 7); ctx.lineTo(-4 + leg, 16); ctx.moveTo(4, 7); ctx.lineTo(4 - leg, 16); ctx.stroke();
      var outfitObj = getEquippedOutfit();
      // Flared A-line tunic/skirt
      ctx.fillStyle = outfitObj.color;
      ctx.beginPath(); ctx.moveTo(-7, -11); ctx.lineTo(7, -11); ctx.lineTo(11, 10); ctx.lineTo(-11, 10); ctx.closePath(); ctx.fill();
      ctx.fillStyle = outfitObj.trim; ctx.fillRect(-7, -11, 14, 3.5);
      ctx.strokeStyle = '#FDE68A'; ctx.lineWidth = 2.8;
      ctx.beginPath(); ctx.moveTo(-8, -7); ctx.lineTo(-13 + arm * 0.6, 3); ctx.moveTo(8, -7); ctx.lineTo(13 - arm * 0.6, 3); ctx.stroke();
      // Face + twin eyes + sakura blush
      ctx.fillStyle = '#FDE68A'; ctx.beginPath(); ctx.arc(0, -21, 9.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(244,114,182,0.45)'; ctx.beginPath(); ctx.arc(-2, -18.5, 1.8, 0, Math.PI * 2); ctx.arc(6.5, -18.5, 1.8, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#0F172A'; ctx.beginPath(); ctx.arc(-0.5, -21, 1.3, 0, Math.PI * 2); ctx.arc(5, -21, 1.3, 0, Math.PI * 2); ctx.fill();
      // Parted front bangs + side-locks
      ctx.fillStyle = '#1E1B4B';
      ctx.beginPath(); ctx.arc(0, -23.5, 10, Math.PI * 0.95, Math.PI * 2.05); ctx.lineTo(6, -21); ctx.lineTo(1, -24); ctx.lineTo(-4, -20.5); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.roundRect(-10.5, -23, 3.5, 13, 1.5); ctx.fill();
      if (isCosmeticActive('ribbon')) {
        ctx.fillStyle = '#F472B6'; ctx.beginPath(); ctx.arc(-8, -28, 3.8, 0, Math.PI * 2); ctx.fill();
      }
      if (isCosmeticActive('crown')) {
        ctx.fillStyle = '#FBBF24'; ctx.beginPath(); ctx.moveTo(-7, -30); ctx.lineTo(-5, -36); ctx.lineTo(0, -32); ctx.lineTo(5, -36); ctx.lineTo(7, -30); ctx.closePath(); ctx.fill();
      }
      if (isCosmeticActive('kitsune')) {
        ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(5, -24, 4.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#EF4444'; ctx.beginPath(); ctx.arc(6.5, -24, 1.2, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();

      // Orbiting Companion Spirit Entity on Courtyard Canvas
      var spObj = getEquippedSpirit();
      if (spObj) {
        var spX = px - player.facing * 42 + Math.cos(now * 0.003) * 6;
        var spY = py - 24 + Math.sin(now * 0.0045) * 8;
        ctx.save(); ctx.translate(spX, spY);
        ctx.fillStyle = spObj.glow; ctx.beginPath(); ctx.arc(0, 0, 15, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = spObj.color; ctx.beginPath(); ctx.arc(0, 0, 8, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#0F172A'; ctx.beginPath(); ctx.arc(2.5, -1, 1.4, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
    }
    requestAnimationFrame(loop);
  }

  function drawLiveGate(st, sx, sy, now, active) {
    var pulse = 1 + Math.sin(now * 0.004 + st.x * 5) * 0.08;
    ctx.beginPath(); ctx.ellipse(sx, sy + 16, 34 * pulse, 13 * pulse, 0, 0, Math.PI * 2);
    ctx.fillStyle = active ? st.accent + '38' : st.accent + '18'; ctx.fill();
    ctx.lineWidth = active ? 2.4 : 1.3; ctx.strokeStyle = active ? st.accent : st.accent + '88'; ctx.stroke();

    // Bespoke live animation per gate
    ctx.save(); ctx.translate(sx, sy - 42);
    if (st.id === 'tenses') {
      ctx.rotate(Math.sin(now * 0.002) * 0.35);
      ctx.strokeStyle = st.accent; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(-9, -12); ctx.lineTo(9, -12); ctx.lineTo(-9, 12); ctx.lineTo(9, 12); ctx.closePath(); ctx.stroke();
    } else if (st.id === 'stories') {
      var lBob = Math.sin(now * 0.004) * 4;
      ctx.fillStyle = 'rgba(244,114,182,0.28)'; ctx.beginPath(); ctx.arc(0, lBob, 15, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = st.accent; ctx.beginPath(); ctx.roundRect(-7, -10 + lBob, 14, 18, 5); ctx.fill();
    } else if (st.id === 'listening') {
      for (var b = 0; b < 5; b++) {
        var bh = 6 + Math.abs(Math.sin(now * 0.008 + b)) * 12;
        ctx.fillStyle = st.accent; ctx.fillRect(-13 + b * 6, 8 - bh, 4, bh);
      }
    } else if (st.id === 'medical') {
      ctx.strokeStyle = st.accent; ctx.lineWidth = 2.2;
      var beat = Math.sin(now * 0.007) * 5;
      ctx.beginPath(); ctx.moveTo(-14, 2); ctx.lineTo(-6, 2); ctx.lineTo(-2, -8 - beat); ctx.lineTo(3, 8 + beat); ctx.lineTo(7, 2); ctx.lineTo(14, 2); ctx.stroke();
    } else if (st.id === 'reading') {
      var bBob = Math.sin(now * 0.0035) * 3;
      ctx.fillStyle = '#FEF3C7'; ctx.fillRect(-13, -7 + bBob, 12, 14); ctx.fillRect(1, -7 + bBob, 12, 14);
    } else if (st.id === 'sentence') {
      ctx.strokeStyle = st.accent; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(-16, 4); ctx.quadraticCurveTo(0, -10, 16, 4); ctx.stroke();
      ctx.fillStyle = '#FBBF24'; ctx.beginPath(); ctx.arc(Math.sin(now * 0.004) * 10, -3, 3, 0, Math.PI * 2); ctx.fill();
    } else if (st.id === 'speaking') {
      ctx.fillStyle = 'rgba(244,114,182,0.22)'; ctx.beginPath(); ctx.moveTo(0, -14); ctx.lineTo(-14, 10); ctx.lineTo(14, 10); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#E2E8F0'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(0, -6); ctx.lineTo(0, 10); ctx.stroke();
    } else if (st.id === 'writing') {
      ctx.save(); ctx.rotate(Math.sin(now * 0.006) * 0.25);
      ctx.strokeStyle = '#FBBF24'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(-6, 8); ctx.lineTo(8, -10); ctx.stroke(); ctx.restore();
    } else if (st.id === 'tools') {
      ctx.rotate(now * 0.0015); ctx.strokeStyle = st.accent; ctx.lineWidth = 2; ctx.strokeRect(-9, -9, 18, 18);
    } else if (st.id === 'portal') {
      ctx.rotate(now * 0.002); ctx.strokeStyle = '#F472B6'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(0, 0, 13, 0, Math.PI * 1.5); ctx.stroke();
      ctx.strokeStyle = '#FBBF24'; ctx.beginPath(); ctx.arc(0, 0, 8, Math.PI, Math.PI * 2.4); ctx.stroke();
    }
    ctx.restore();

    ctx.fillStyle = st.id === 'portal' ? '#1E1035' : '#0D1224';
    ctx.strokeStyle = active ? st.accent : '#1E293B';
    ctx.lineWidth = active ? 2 : 1;
    ctx.beginPath(); ctx.roundRect(sx - 58, sy - 24, 116, 34, 9); ctx.fill(); ctx.stroke();
    ctx.font = 'bold 11.5px Inter, sans-serif'; ctx.fillStyle = '#F8FAFC'; ctx.textAlign = 'center';
    ctx.fillText(appLang === 'vi' ? st.viLabel : st.label, sx, sy - 9);
    ctx.font = '10px ui-monospace, monospace'; ctx.fillStyle = st.accent;
    ctx.fillText(nearStation && nearStation.id === st.id ? '[E] ENTER' : st.sub, sx, sy + 4);
  }

  // ==================== EXP SHOP (OUTFITS x COURTYARD x SPIRITS) & RESET ====================
  var SHOP_KEY = 'kokoro_shop_state_v2';
  var DEFAULT_SHOP = { owned: ['outfit_sakura'], outfit: 'outfit_sakura', equipped: [], spirit: null, propsOn: [] };
  var shopState = JSON.parse(JSON.stringify(DEFAULT_SHOP));
  try {
    var savedShop = JSON.parse(localStorage.getItem(SHOP_KEY) || 'null');
    if (savedShop && Array.isArray(savedShop.owned)) shopState = savedShop;
  } catch (_) {}
  function saveShop() { try { localStorage.setItem(SHOP_KEY, JSON.stringify(shopState)); } catch (_) {} }
  function isCosmeticActive(id) { return shopState.equipped.indexOf(id) !== -1; }
  function isPropActive(id) { return shopState.propsOn.indexOf(id) !== -1; }

  var SHOP_OUTFITS = [
    { id: 'outfit_sakura', name: 'Sakura Dojo Haori', vi: 'Áo Haori Hoa Anh Đào', cost: 0, color: '#F472B6', trim: '#FBBF24', desc: 'Default signature sakura tunic with gold obi sash.' },
    { id: 'outfit_scholar', name: 'Midnight Scholar Coat', vi: 'Áo Choàng Học Giả', cost: 80, color: '#38BDF8', trim: '#E2E8F0', desc: 'Cerulean academy coat tailored for top grammar strategists.' },
    { id: 'outfit_royal', name: 'Imperial Gold Kimono', vi: 'Kimono Hoàng Kim', cost: 160, color: '#FBBF24', trim: '#78350F', desc: '24K golden festival kimono with shimmering trim.' },
    { id: 'outfit_cyber', name: 'Neon Tokyo Jacket', vi: 'Áo Khoác Neon Tokyo', cost: 220, color: '#A855F7', trim: '#38BDF8', desc: 'Futuristic glowing synth-violet jacket.' },
  ];
  var SHOP_COSMETICS = [
    { id: 'ribbon', name: 'Sakura Silk Ribbon', vi: 'Nơ Lụa Anh Đào', cost: 50, color: '#F472B6', desc: 'Double-looped silk bow with flowing ribbon tails and soft glow.' },
    { id: 'crown', name: 'Imperial Scholar Crown', vi: 'Vương Miện Hoàng Kim', cost: 120, color: '#FBBF24', desc: '3-peak filigree gold crown inlaid with crimson & cyan gems.' },
    { id: 'cape', name: 'Emerald Wind Mantle', vi: 'Áo Choàng Lục Bảo', cost: 150, color: '#10B981', desc: 'Layered emerald-and-gold mantle billowing in the twilight breeze.' },
    { id: 'kitsune', name: 'Crimson Kitsune Mask', vi: 'Mặt Nạ Kitsune Đỏ', cost: 180, color: '#FB7185', desc: 'Sculpted festival fox mask with pointed ears and crimson markings.' },
    { id: 'wings', name: 'Seraphic Sakura Wings', vi: 'Đôi Cánh Anh Đào', cost: 200, color: '#F9A8D4', desc: 'Translucent layered petal wings shimmering behind Kokoro.' },
    { id: 'fan', name: 'Gilded Sensu Fan', vi: 'Quạt Xếp Hoàng Gia', cost: 130, color: '#FDE047', desc: 'Ornate pleated gold-and-sakura folding fan held gracefully.' },
    { id: 'halo', name: 'Celestial Torii Halo', vi: 'Vòng Sáng Thần Đạo', cost: 230, color: '#38BDF8', desc: 'Luminous solar ring orbiting behind Kokoro with light motes.' },
    { id: 'aura', name: 'Starlight Constellation Aura', vi: 'Hào Quang Tinh Tú', cost: 250, color: '#A855F7', desc: 'Dual counter-rotating rune rings with orbiting star sparkles.' },
  ];
  var SHOP_SPIRITS = [
    { id: 'spirit_wisp', name: 'Lantern Wisp', vi: 'Tinh Linh Đèn Lồng', cost: 90, color: '#FBBF24', glow: 'rgba(251,191,36,0.28)', perk: '+10% Bonus XP', desc: 'Warm floating flame spirit that lights your courtyard path.' },
    { id: 'spirit_crane', name: 'Origami Sakura Crane', vi: 'Hạc Giấy Anh Đào', cost: 110, color: '#F472B6', glow: 'rgba(244,114,182,0.28)', perk: '+10% Bonus XP', desc: 'Graceful paper crane gliding beside your hero.' },
    { id: 'spirit_fox', name: 'Nine-Tail Kitsune Spirit', vi: 'Hồ Ly Chín Đuôi', cost: 150, color: '#F8FAFC', glow: 'rgba(248,250,252,0.28)', perk: '+15% Bonus XP', desc: 'Mythic white fox guardian of the shrine.' },
    { id: 'spirit_dragon', name: 'Azure Mini Dragon', vi: 'Thanh Long Tí Hon', cost: 220, color: '#38BDF8', glow: 'rgba(56,189,248,0.32)', perk: '+20% Bonus XP', desc: 'Radiant cyan sky dragon orbiting your character.' },
  ];
  var SHOP_PROPS = [
    { id: 'flowers', name: 'Sakura & Lotus Blossoms', vi: 'Hoa Anh Đào & Sen Nở', cost: 60, color: '#F472B6', desc: '5-petal layered blossoms with golden stamens across the meadow.' },
    { id: 'fireflies', name: 'Twilight Spirit Fireflies', vi: 'Đom Đóm Linh Hồn', cost: 80, color: '#BEF264', desc: 'Soft radial-glow fireflies drifting with warm trailing halos.' },
    { id: 'birds', name: 'Soaring Songbirds', vi: 'Chim Én Bay Lượn', cost: 90, color: '#E2E8F0', desc: 'Multi-segment soaring birds gliding across the twilight sky.' },
    { id: 'lanterns', name: 'Gilded Sky Lanterns', vi: 'Đèn Trời Hoàng Kim', cost: 120, color: '#F59E0B', desc: 'Hexagonal paper lanterns with wooden frames and inner flame glow.' },
    { id: 'torii', name: 'Luminous Torii Shrine Arch', vi: 'Cổng Torii Linh Thiêng', cost: 160, color: '#EF4444', desc: 'Vermilion layered Torii gate framing the courtyard horizon.' },
    { id: 'sakura_storm', name: 'Swirling Petal Vortex', vi: 'Bão Cánh Hoa Anh Đào', cost: 170, color: '#F9A8D4', desc: 'Dense swirling sakura petals sweeping across the courtyard.' },
    { id: 'aurora', name: 'Twilight Aurora Ribbon', vi: 'Dải Cực Quang Hoàng Hôn', cost: 190, color: '#34D399', desc: 'Undulating emerald-and-magenta aurora ribbon across the night sky.' },
    { id: 'fireworks', name: 'Chrysanthemum Fireworks', vi: 'Pháo Hoa Cúc Vàng', cost: 200, color: '#FBBF24', desc: 'Multi-ring starburst fireworks with cascading golden spark trails.' },
  ];

  function getEquippedOutfit() {
    return SHOP_OUTFITS.find(function (o) { return o.id === shopState.outfit; }) || SHOP_OUTFITS[0];
  }
  function getEquippedSpirit() {
    return SHOP_SPIRITS.find(function (s) { return s.id === shopState.spirit; }) || null;
  }

  function renderPropEmblemSvg(item, tab) {
    var col = item.color || '#F472B6';
    var shape = '';
    if (tab === 'outfits') {
      shape = '<polygon points="24,14 40,14 46,48 18,48" fill="url(#emG)" stroke="' + (item.trim || '#FBBF24') + '" stroke-width="1.8"/><rect x="25" y="14" width="14" height="5" fill="' + (item.trim || '#FBBF24') + '"/>';
    } else if (tab === 'spirits') {
      shape = '<circle cx="32" cy="32" r="18" fill="' + (item.glow || 'rgba(244,114,182,0.25)') + '"/><circle cx="32" cy="32" r="10" fill="url(#emG)"/><path d="M24,24 Q32,14 40,24" stroke="#FFF" stroke-width="1.5" fill="none"/>';
    } else if (item.id === 'crown') {
      shape = '<polygon points="14,42 18,22 26,30 32,16 38,30 46,22 50,42" fill="url(#emG)" stroke="#FEF08A" stroke-width="1.5"/><circle cx="32" cy="33" r="3" fill="#EF4444"/><circle cx="22" cy="35" r="2.2" fill="#38BDF8"/><circle cx="42" cy="35" r="2.2" fill="#38BDF8"/>';
    } else if (item.id === 'wings') {
      shape = '<path d="M32,36 Q12,14 10,28 Q16,38 30,38 Z" fill="url(#emG)" opacity="0.9"/><path d="M32,36 Q52,14 54,28 Q48,38 34,38 Z" fill="url(#emG)" opacity="0.9"/>';
    } else if (item.id === 'fan') {
      shape = '<path d="M32,46 L14,22 A24,24 0 0,1 50,22 Z" fill="url(#emG)" stroke="#FEF08A" stroke-width="1.5"/><line x1="32" y1="46" x2="24" y2="20" stroke="#78350F" stroke-width="1.2"/><line x1="32" y1="46" x2="40" y2="20" stroke="#78350F" stroke-width="1.2"/>';
    } else if (item.id === 'lanterns') {
      shape = '<polygon points="24,18 40,18 44,32 40,46 24,46 20,32" fill="url(#emG)" stroke="#FEF08A" stroke-width="1.5"/><line x1="32" y1="46" x2="32" y2="54" stroke="#F472B6" stroke-width="2"/>';
    } else if (item.id === 'torii') {
      shape = '<rect x="14" y="16" width="36" height="5" rx="2" fill="#EF4444"/><rect x="18" y="24" width="28" height="4" fill="#DC2626"/><rect x="21" y="20" width="4" height="28" fill="#DC2626"/><rect x="39" y="20" width="4" height="28" fill="#DC2626"/>';
    } else if (item.id === 'flowers') {
      shape = '<g transform="translate(32,32)"><circle cx="0" cy="-10" r="6" fill="url(#emG)"/><circle cx="9.5" cy="-3" r="6" fill="url(#emG)"/><circle cx="6" cy="8" r="6" fill="url(#emG)"/><circle cx="-6" cy="8" r="6" fill="url(#emG)"/><circle cx="-9.5" cy="-3" r="6" fill="url(#emG)"/><circle cx="0" cy="0" r="4.5" fill="#FDE047"/></g>';
    } else {
      shape = '<circle cx="32" cy="32" r="18" fill="none" stroke="url(#emG)" stroke-width="2.5" stroke-dasharray="6 4" class="scene-spin"/><polygon points="32,16 36,28 48,32 36,36 32,48 28,36 16,32 28,28" fill="url(#emG)"/>';
    }
    return '<svg width="64" height="64" viewBox="0 0 64 64" style="flex-shrink:0;border-radius:12px;background:#070A14;border:1px solid #1E293B;"><defs><linearGradient id="emG" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="' + col + '"/><stop offset="100%" stop-color="#F8FAFC"/></linearGradient></defs>' + shape + '</svg>';
  }

  function renderShopPreviewSvg(ov) {
    var outfit = SHOP_OUTFITS.find(function (o) { return o.id === (ov.outfit || shopState.outfit); }) || SHOP_OUTFITS[0];
    var eq = ov.equipped || shopState.equipped;
    var sp = SHOP_SPIRITS.find(function (s) { return s.id === (ov.spirit !== undefined ? ov.spirit : shopState.spirit); }) || null;
    var pr = ov.propsOn || shopState.propsOn;
    var has = function (arr, id) { return arr.indexOf(id) !== -1; };

    var bgProps = '';
    if (has(pr, 'aurora')) bgProps += '<path d="M0,26 Q110,6 220,28 T360,18" fill="none" stroke="url(#aurGrad)" stroke-width="14" opacity="0.55"/>';
    if (has(pr, 'torii')) bgProps += '<g opacity="0.72"><rect x="242" y="42" width="7" height="66" fill="#B91C1C"/><rect x="305" y="42" width="7" height="66" fill="#B91C1C"/><path d="M228,40 Q277,32 326,40 L322,46 Q277,40 232,46 Z" fill="#EF4444"/><rect x="236" y="54" width="82" height="5" fill="#DC2626"/></g>';
    if (has(pr, 'lanterns')) bgProps += '<g class="scene-float"><polygon points="62,18 76,18 80,32 76,44 62,44 58,32" fill="url(#lanGrad)" stroke="#FEF08A" stroke-width="1"/><line x1="69" y1="44" x2="69" y2="52" stroke="#F472B6" stroke-width="1.5"/><polygon points="292,14 306,14 310,28 306,40 292,40 288,28" fill="url(#lanGrad)" stroke="#FEF08A" stroke-width="1"/><line x1="299" y1="40" x2="299" y2="48" stroke="#F472B6" stroke-width="1.5"/></g>';
    if (has(pr, 'birds')) bgProps += '<g class="scene-cloud"><path d="M108,28 Q116,20 124,28 Q132,20 140,28" stroke="#E2E8F0" stroke-width="2" fill="none"/><path d="M132,38 Q138,32 144,38 Q150,32 156,38" stroke="#CBD5E1" stroke-width="1.6" fill="none"/></g>';
    if (has(pr, 'fireworks')) bgProps += '<g transform="translate(268,36)"><g class="scene-spin"><circle cx="0" cy="0" r="18" fill="none" stroke="#F472B6" stroke-width="2" stroke-dasharray="3 4"/><circle cx="0" cy="0" r="10" fill="none" stroke="#FBBF24" stroke-width="1.8" stroke-dasharray="2 3"/></g></g>';
    if (has(pr, 'flowers')) bgProps += '<g transform="translate(76,115)"><circle cx="0" cy="-4" r="3" fill="#F472B6"/><circle cx="4" cy="0" r="3" fill="#F472B6"/><circle cx="-4" cy="0" r="3" fill="#F472B6"/><circle cx="0" cy="0" r="2" fill="#FDE047"/></g><g transform="translate(274,116)"><circle cx="0" cy="-4" r="3" fill="#38BDF8"/><circle cx="4" cy="0" r="3" fill="#38BDF8"/><circle cx="-4" cy="0" r="3" fill="#38BDF8"/><circle cx="0" cy="0" r="2" fill="#FDE047"/></g>';
    if (has(pr, 'fireflies')) bgProps += '<g class="scene-float"><circle cx="96" cy="70" r="5" fill="#BEF264" opacity="0.25"/><circle cx="96" cy="70" r="2" fill="#ECFCCB"/><circle cx="255" cy="58" r="5" fill="#BEF264" opacity="0.25"/><circle cx="255" cy="58" r="2" fill="#ECFCCB"/></g>';
    if (has(pr, 'sakura_storm')) bgProps += '<g class="scene-cloud"><ellipse cx="88" cy="48" rx="4" ry="2" fill="#F9A8D4" transform="rotate(25 88 48)"/><ellipse cx="145" cy="64" rx="4" ry="2" fill="#F472B6" transform="rotate(-20 145 64)"/><ellipse cx="240" cy="46" rx="4" ry="2" fill="#F9A8D4" transform="rotate(35 240 46)"/></g>';

    var acc = '';
    if (has(eq, 'aura')) acc += '<circle cx="0" cy="4" r="32" fill="none" stroke="#A855F7" stroke-width="1.8" stroke-dasharray="6 4" class="scene-spin"/><circle cx="0" cy="4" r="26" fill="none" stroke="#FBBF24" stroke-width="1.2" stroke-dasharray="3 5"/>';
    if (has(eq, 'halo')) acc += '<circle cx="0" cy="-19" r="17" fill="none" stroke="#38BDF8" stroke-width="2" opacity="0.75"/>';
    if (has(eq, 'wings')) acc += '<path d="M-6,-4 Q-28,-22 -24,-2 Q-18,10 -5,8 Z" fill="#F9A8D4" opacity="0.75"/><path d="M6,-4 Q28,-22 24,-2 Q18,10 5,8 Z" fill="#F9A8D4" opacity="0.75"/>';
    if (has(eq, 'cape')) acc += '<path d="M-7,-8 L-24,22 Q-12,26 -2,18 Z" fill="#10B981"/><path d="M7,-8 L22,20 Q12,24 2,18 Z" fill="#059669"/>';
    if (has(eq, 'ribbon')) acc += '<polygon points="-10,-26 -17,-30 -15,-22" fill="#F472B6"/><polygon points="-10,-26 -5,-31 -4,-23" fill="#F9A8D4"/><circle cx="-10" cy="-26" r="2.2" fill="#FDE047"/>';
    if (has(eq, 'crown')) acc += '<polygon points="-9,-27 -7,-37 -2,-31 0,-39 2,-31 7,-37 9,-27" fill="#FBBF24" stroke="#FEF08A" stroke-width="0.8"/><circle cx="0" cy="-31" r="1.5" fill="#EF4444"/>';
    if (has(eq, 'kitsune')) acc += '<polygon points="2,-24 9,-26 11,-17 3,-15" fill="#FFF"/><circle cx="7" cy="-20" r="1.3" fill="#EF4444"/><line x1="4" y1="-17" x2="9" y2="-16" stroke="#EF4444" stroke-width="1"/>';
    if (has(eq, 'fan')) acc += '<path d="M14,4 L6,-8 A14,14 0 0,1 24,-4 Z" fill="#FDE047" stroke="#F472B6" stroke-width="1.2"/>';

    var spiritSvg = sp
      ? '<g transform="translate(96,66)"><g class="scene-float"><circle cx="0" cy="0" r="20" fill="' + sp.glow + '"/><circle cx="0" cy="0" r="10" fill="' + sp.color + '"/><circle cx="3" cy="-1" r="1.6" fill="#0F172A"/></g></g>'
      : '';

    var sleeveHtml = '';
    if (outfit.id === 'outfit_royal') {
      sleeveHtml = '<polygon points="-10,-8 -20,10 -10,12" fill="' + outfit.color + '"/><polygon points="10,-8 20,10 10,12" fill="' + outfit.color + '"/><line x1="-10" y1="2" x2="10" y2="2" stroke="' + outfit.trim + '" stroke-width="3"/>';
    } else if (outfit.id === 'outfit_scholar') {
      sleeveHtml = '<polygon points="-10,-10 -14,18 14,18 10,-10" fill="' + outfit.color + '" opacity="0.9"/><line x1="0" y1="-10" x2="0" y2="18" stroke="' + outfit.trim + '" stroke-width="2"/>';
    } else if (outfit.id === 'outfit_cyber') {
      sleeveHtml = '<line x1="-10" y1="-6" x2="-15" y2="6" stroke="#38BDF8" stroke-width="3.5" stroke-linecap="round"/><line x1="10" y1="-6" x2="15" y2="6" stroke="#38BDF8" stroke-width="3.5" stroke-linecap="round"/><rect x="-7" y="-2" width="14" height="3" fill="#38BDF8"/>';
    }

    var inner =
      '<defs>' +
      '  <linearGradient id="shpG" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#090D16"/><stop offset="100%" stop-color="#1E1B4B"/></linearGradient>' +
      '  <linearGradient id="aurGrad" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#34D399"/><stop offset="50%" stop-color="#38BDF8"/><stop offset="100%" stop-color="#F472B6"/></linearGradient>' +
      '  <linearGradient id="lanGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#FEF08A"/><stop offset="100%" stop-color="#EA580C"/></linearGradient>' +
      '</defs>' +
      '<rect width="360" height="140" fill="url(#shpG)"/>' +
      bgProps +
      '<rect x="0" y="108" width="360" height="32" fill="#070A14"/>' +
      spiritSvg +
      '<g transform="translate(185,72) scale(1.32)">' +
      '  <g class="scene-actor">' +
      acc +
      '    <ellipse cx="0" cy="28" rx="13" ry="3.5" fill="rgba(0,0,0,0.55)"/>' +
      '    <circle cx="0" cy="-21" r="11" fill="#1E1B4B"/>' +
      '    <path d="M-11,-22 Q-16,-5 -13,11 Q-7,15 -4,8 L4,8 Q7,15 13,11 Q16,-5 11,-22 Z" fill="#1E1B4B"/>' +
      '    <path d="M-11,-19 Q-17,-9 -14,4" stroke="#4338CA" stroke-width="2" fill="none" stroke-linecap="round"/>' +
      '    <line x1="-5" y1="12" x2="-6.5" y2="27" stroke="#E2E8F0" stroke-width="3.2" stroke-linecap="round"/>' +
      '    <line x1="5" y1="12" x2="6.5" y2="27" stroke="#E2E8F0" stroke-width="3.2" stroke-linecap="round"/>' +
      '    <polygon points="-9,-10 9,-10 13,15 -13,15" fill="' + outfit.color + '"/>' +
      '    <rect x="-8" y="-10" width="16" height="4.5" rx="1.5" fill="' + outfit.trim + '"/>' +
      sleeveHtml +
      '    <line x1="-9" y1="-6" x2="-15" y2="5" stroke="#FDE68A" stroke-width="2.8" stroke-linecap="round"/>' +
      '    <line x1="9" y1="-6" x2="15" y2="5" stroke="#FDE68A" stroke-width="2.8" stroke-linecap="round"/>' +
      '    <circle cx="0" cy="-19" r="9.5" fill="#FDE68A"/>' +
      '    <circle cx="-4.5" cy="-16.5" r="1.7" fill="#F472B6" opacity="0.45"/><circle cx="4.5" cy="-16.5" r="1.7" fill="#F472B6" opacity="0.45"/>' +
      '    <circle cx="-3" cy="-19" r="1.4" fill="#0F172A"/><circle cx="3" cy="-19" r="1.4" fill="#0F172A"/>' +
      '    <path d="M-10.4,-20.5 Q-10.4,-30.5 0,-30.5 Q10.4,-30.5 10.4,-20.5 Q5,-24.5 0,-21 Q-5,-24.5 -10.4,-20.5 Z" fill="#1E1B4B"/>' +
      '    <path d="M-9.5,-20 Q-12,-10 -9.5,-1 M9.5,-20 Q12,-10 9.5,-1" stroke="#1E1B4B" stroke-width="3" fill="none" stroke-linecap="round"/>' +
      '  </g>' +
      '</g>';
    return wrapScene(360, 140, inner, { fill: true, badge: 'LIVE PREVIEW · ' + outfit.name.toUpperCase(), badgeColor: outfit.color });
  }

  function openShopModal() {
    var tab = 'outfits';
    var idx = 0;
    function renderShop() {
      var isVi = appLang === 'vi';
      var list = tab === 'outfits' ? SHOP_OUTFITS : (tab === 'cosmetics' ? SHOP_COSMETICS : (tab === 'spirits' ? SHOP_SPIRITS : SHOP_PROPS));
      idx = ((idx % list.length) + list.length) % list.length;
      var it = list[idx];

      var ov = {};
      if (tab === 'outfits') ov.outfit = it.id;
      else if (tab === 'spirits') ov.spirit = it.id;
      else if (tab === 'cosmetics') ov.equipped = shopState.equipped.indexOf(it.id) !== -1 ? shopState.equipped : shopState.equipped.concat([it.id]);
      else ov.propsOn = shopState.propsOn.indexOf(it.id) !== -1 ? shopState.propsOn : shopState.propsOn.concat([it.id]);

      var owned = shopState.owned.indexOf(it.id) !== -1;
      var active = tab === 'outfits'
        ? shopState.outfit === it.id
        : (tab === 'spirits' ? shopState.spirit === it.id : (tab === 'cosmetics' ? isCosmeticActive(it.id) : isPropActive(it.id)));

      var btnHtml = !owned
        ? '<button class="hud-btn hud-btn-primary" id="sh-act" style="padding:10px 20px;font-size:14px;">Buy · ' + it.cost + ' XP</button>'
        : '<button class="hud-btn ' + (active ? 'hud-btn-portal' : 'hud-btn-primary') + '" id="sh-act" style="padding:10px 20px;font-size:14px;">' + (active ? (isVi ? 'Đang Dùng / Bật (Nhấn để Tắt)' : 'Equipped / On (Click to Toggle)') : (isVi ? 'Trang Bị / Bật Ngay' : 'Equip / Turn On')) + '</button>';

      var dots = list.map(function (_, dIdx) {
        var cur = dIdx === idx;
        return '<button type="button" class="sh-dot" data-idx="' + dIdx + '" style="width:' + (cur ? '22px' : '9px') + ';height:9px;border-radius:9999px;border:none;cursor:pointer;transition:all 0.16s;background:' + (cur ? '#F472B6' : '#334155') + ';"></button>';
      }).join('');

      openModal(
        '<div style="display:flex;justify-content:space-between;align-items:center;">' +
        '  <div><span class="bento-label">HYPERFRAMES OUTFITS × COURTYARD × SPIRIT CAROUSEL</span><h2 class="bento-title">★ ' + xp + ' XP Available</h2></div>' +
        '  <button class="hud-btn" id="sh-close">' + (isVi ? 'Đóng [ESC]' : 'Close [ESC]') + '</button>' +
        '</div>' +
        '<div class="tab-row">' +
        '  <button class="tab-btn ' + (tab === 'outfits' ? 'active' : '') + '" id="sh-t0">1. Outfits (' + SHOP_OUTFITS.length + ')</button>' +
        '  <button class="tab-btn ' + (tab === 'cosmetics' ? 'active' : '') + '" id="sh-t1">2. Gear &amp; Props (' + SHOP_COSMETICS.length + ')</button>' +
        '  <button class="tab-btn ' + (tab === 'spirits' ? 'active' : '') + '" id="sh-t2">3. Spirit Entities (' + SHOP_SPIRITS.length + ')</button>' +
        '  <button class="tab-btn ' + (tab === 'props' ? 'active' : '') + '" id="sh-t3">4. Courtyard Scenery (' + SHOP_PROPS.length + ')</button>' +
        '</div>' +
        '<div class="bento-2col">' +
        '  <div class="bento-card" style="padding:10px;">' + renderShopPreviewSvg(ov) + '<p class="bento-text" style="font-size:12.5px;text-align:center;">Carousel Live Preview: <strong style="color:#FBBF24;">' + esc(isVi ? it.vi : it.name) + '</strong></p></div>' +
        '  <div class="bento-card" style="justify-content:space-between;gap:12px;">' +
        '    <div class="bento-box-inner" style="flex:1;justify-content:center;gap:12px;padding:18px;">' +
        '      <div style="display:flex;align-items:center;gap:14px;">' +
        renderPropEmblemSvg(it, tab) +
        '        <div>' +
        '          <span class="bento-label">ITEM ' + (idx + 1) + ' OF ' + list.length + (it.perk ? ' · ' + esc(it.perk) : '') + '</span>' +
        '          <h3 class="bento-title" style="font-size:20px;margin-top:2px;">' + esc(isVi ? it.vi : it.name) + '</h3>' +
        '        </div>' +
        '      </div>' +
        '      <p class="bento-text" style="font-size:14.5px;line-height:1.55;">' + esc(it.desc) + '</p>' +
        '      <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:4px;">' +
        '        <span class="signal-pill">' + (owned ? (isVi ? 'ĐÃ SỞ HỮU' : 'OWNED') : (it.cost + ' XP')) + '</span>' +
        '        ' + btnHtml +
        '      </div>' +
        '    </div>' +
        '    <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">' +
        '      <button class="hud-btn" id="sh-prev">&lt; Prev</button>' +
        '      <div style="display:flex;align-items:center;gap:6px;">' + dots + '</div>' +
        '      <button class="hud-btn" id="sh-next">Next &gt;</button>' +
        '    </div>' +
        '  </div>' +
        '</div>'
      );

      document.getElementById('sh-close').onclick = closeModal;
      document.getElementById('sh-t0').onclick = function () { tab = 'outfits'; idx = 0; renderShop(); };
      document.getElementById('sh-t1').onclick = function () { tab = 'cosmetics'; idx = 0; renderShop(); };
      document.getElementById('sh-t2').onclick = function () { tab = 'spirits'; idx = 0; renderShop(); };
      document.getElementById('sh-t3').onclick = function () { tab = 'props'; idx = 0; renderShop(); };
      document.getElementById('sh-prev').onclick = function () { idx--; renderShop(); };
      document.getElementById('sh-next').onclick = function () { idx++; renderShop(); };
      infoCard.querySelectorAll('.sh-dot').forEach(function (d) {
        d.onclick = function () { idx = Number(d.getAttribute('data-idx') || 0); renderShop(); };
      });
      document.getElementById('sh-act').onclick = function () {
        if (!owned) {
          if (xp < it.cost) { alert(isVi ? 'Bạn chưa đủ XP! Hãy hoàn thành thêm mini-game.' : 'Not enough XP! Complete more mini-games to earn XP.'); return; }
          xp -= it.cost; try { localStorage.setItem(XP_KEY, String(xp)); } catch (_) {} renderXp();
          shopState.owned.push(it.id);
          if (tab === 'outfits') shopState.outfit = it.id;
          else if (tab === 'spirits') shopState.spirit = it.id;
          else if (tab === 'cosmetics') shopState.equipped.push(it.id);
          else shopState.propsOn.push(it.id);
        } else {
          if (tab === 'outfits') shopState.outfit = it.id;
          else if (tab === 'spirits') shopState.spirit = shopState.spirit === it.id ? null : it.id;
          else {
            var arr = tab === 'cosmetics' ? shopState.equipped : shopState.propsOn;
            var pos = arr.indexOf(it.id);
            if (pos !== -1) arr.splice(pos, 1); else arr.push(it.id);
          }
        }
        saveShop();
        renderShop();
      };
    }
    renderShop();
  }

  function openResetModal() {
    var isVi = appLang === 'vi';
    openModal(
      '<div style="display:flex;justify-content:space-between;align-items:center;">' +
      '  <div><span class="bento-label" style="color:#FB7185;">RESET PROGRESS</span><h2 class="bento-title">' + (isVi ? 'Đặt Lại Toàn Bộ Tiến Trình?' : 'Reset All XP & Shop Progress?') + '</h2></div>' +
      '  <button class="hud-btn" id="rs-cancel">' + (isVi ? 'Hủy [ESC]' : 'Cancel [ESC]') + '</button>' +
      '</div>' +
      '<div class="bento-box-inner"><p class="bento-text">' + (isVi ? 'Thao tác này sẽ đưa điểm XP về 0 và đặt lại toàn bộ trang phục, tinh linh và vật phẩm sân chơi về mặc định.' : 'This will reset your XP to 0 and restore all outfits, spirit entities, and Courtyard props to their defaults.') + '</p></div>' +
      '<div style="display:flex;justify-content:flex-end;gap:10px;">' +
      '  <button class="hud-btn" id="rs-no">' + (isVi ? 'Giữ Lại' : 'Keep Progress') + '</button>' +
      '  <button class="hud-btn hud-btn-primary" id="rs-yes">' + (isVi ? 'Xác Nhận Đặt Lại' : 'Confirm Reset') + '</button>' +
      '</div>'
    );
    document.getElementById('rs-cancel').onclick = closeModal;
    document.getElementById('rs-no').onclick = closeModal;
    document.getElementById('rs-yes').onclick = function () {
      xp = 0;
      shopState = JSON.parse(JSON.stringify(DEFAULT_SHOP));
      try { localStorage.setItem(XP_KEY, '0'); } catch (_) {}
      saveShop();
      renderXp();
      closeModal();
    };
  }

  var btnShop = document.getElementById('btn-shop');
  if (btnShop) btnShop.onclick = openShopModal;
  var btnReset = document.getElementById('btn-reset-progress');
  if (btnReset) btnReset.onclick = openResetModal;

  requestAnimationFrame(loop);
})();
