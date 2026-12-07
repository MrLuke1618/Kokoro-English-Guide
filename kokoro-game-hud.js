(function () {
  if (window.parent !== window) {
    document.body.classList.add('kokoro-embedded');
  }
  var path = window.location.pathname || '';
  if (path.indexOf('game-7') !== -1) document.body.classList.add('kokoro-game-7');
  if (path.indexOf('game-8') !== -1) document.body.classList.add('kokoro-game-8');

  // Hide any legacy Home buttons by text/class when inside Courtyard
  function hideLegacyHomeButtons() {
    if (window.parent === window) return;
    var els = document.querySelectorAll('a, button');
    for (var i = 0; i < els.length; i++) {
      var txt = (els[i].textContent || '').replace(/\s+/g, ' ').trim();
      if (txt === 'Home' || els[i].classList.contains('home-btn') || els[i].classList.contains('home-button')) {
        els[i].style.display = 'none';
      }
    }
    // Hide debug console blocks in game-6
    var headings = document.querySelectorAll('h2, h3, div');
    for (var j = 0; j < headings.length; j++) {
      if ((headings[j].textContent || '').trim().indexOf('Debug Console') === 0 && headings[j].parentElement && headings[j].parentElement.children.length <= 3) {
        var box = headings[j].closest('div[class*="debug"], div[id*="debug"]');
        if (box) box.style.display = 'none';
      }
    }
  }

  // Forward hover hints to the parent Courtyard Guide Zone
  document.addEventListener('pointerover', function (e) {
    if (window.parent === window) return;
    var el = e.target && e.target.closest ? e.target.closest('[data-guide], button, a, select, input, textarea') : null;
    if (!el) return;
    var guide = el.getAttribute('data-guide');
    if (!guide) {
      var label = (el.getAttribute('aria-label') || el.getAttribute('title') || el.textContent || '').trim();
      if (!label) return;
      guide = 'Activate "' + label.slice(0, 55) + '" inside this Kokoro mini-game.';
    }
    window.parent.postMessage({ type: 'KOKORO_GUIDE', text: guide, key: el.getAttribute('data-guide-key') || null }, '*');
  });

  // Paginate dynamic or static grids/lists into clean zero-scrollbar pages
  function paginateContainer(container, perPage) {
    if (!container || container.dataset.kokoroPaginated === '1') return false;
    var items = Array.prototype.slice.call(container.children).filter(function (el) {
      return el.tagName !== 'SCRIPT' && el.tagName !== 'STYLE' && !el.classList.contains('kokoro-pager');
    });
    if (items.length <= perPage) return false;

    container.dataset.kokoroPaginated = '1';
    var page = 0;
    var total = Math.ceil(items.length / perPage);

    var pager = document.createElement('div');
    pager.className = 'kokoro-pager';
    pager.innerHTML =
      '<button type="button" class="kokoro-pager-btn" data-guide="Show the previous page of items.">&lt; Prev</button>' +
      '<span class="kokoro-pager-status">1 / ' + total + '</span>' +
      '<button type="button" class="kokoro-pager-btn" data-guide="Show the next page of items.">Next &gt;</button>';

    container.parentElement.insertBefore(pager, container.nextSibling);
    var prevBtn = pager.children[0];
    var labelEl = pager.children[1];
    var nextBtn = pager.children[2];

    function render() {
      var allItems = Array.prototype.slice.call(container.children).filter(function (el) {
        return el.tagName !== 'SCRIPT' && el.tagName !== 'STYLE';
      });
      var start = page * perPage;
      var end = start + perPage;
      allItems.forEach(function (card, idx) {
        card.style.display = idx >= start && idx < end ? '' : 'none';
      });
      var totalNow = Math.max(1, Math.ceil(allItems.length / perPage));
      labelEl.textContent = (page + 1) + ' / ' + totalNow;
      prevBtn.disabled = page <= 0;
      nextBtn.disabled = page >= totalNow - 1;
    }

    prevBtn.onclick = function () { if (page > 0) { page--; render(); } };
    nextBtn.onclick = function () {
      var allItems = Array.prototype.slice.call(container.children).filter(function (el) {
        return el.tagName !== 'SCRIPT' && el.tagName !== 'STYLE';
      });
      if (page < Math.ceil(allItems.length / perPage) - 1) { page++; render(); }
    };
    render();
    return true;
  }

  function scanAndPaginate() {
    hideLegacyHomeButtons();
    paginateContainer(document.getElementById('tenses-grid') || document.querySelector('.tense-grid'), 6);
    paginateContainer(document.getElementById('cardGrid') || document.querySelector('.card-grid'), 12);
    paginateContainer(document.getElementById('story-list') || document.querySelector('.story-list, #stories-list'), 5);
    paginateContainer(document.querySelector('.skills-container'), 6);
  }

  function initSmartAiCoach() {
    if (document.querySelector('.kokoro-ai-fab')) return;
    var fab = document.createElement('button');
    fab.type = 'button';
    fab.className = 'kokoro-ai-fab';
    fab.textContent = '✨ Smart AI Coach';
    fab.setAttribute('data-guide', 'Open the Context-Driven AI Coach powered by the latest Gemini Flash model.');

    var drawer = document.createElement('aside');
    drawer.className = 'kokoro-ai-drawer';
    drawer.innerHTML =
      '<div style="display:flex;align-items:center;justify-content:space-between;">' +
      '  <span style="font-family:ui-monospace,monospace;font-size:11px;font-weight:700;color:#F472B6;">✨ CONTEXT-SMART AI COACH</span>' +
      '  <button type="button" id="kokoro-ai-close" class="kokoro-pager-btn" style="padding:4px 10px;">Close</button>' +
      '</div>' +
      '<div style="display:flex;gap:6px;flex-wrap:wrap;">' +
      '  <button type="button" class="kokoro-pager-btn" id="kokoro-ai-drill" data-guide="Generate a brand-new practice question based on what is on screen right now.">Fresh Drill</button>' +
      '  <button type="button" class="kokoro-pager-btn" id="kokoro-ai-explain" data-guide="Get a clear, friendly explanation and real-life example for the current topic.">Explain Simply</button>' +
      '</div>' +
      '<input id="kokoro-ai-ask" type="text" placeholder="Ask Kokoro AI about this lesson..." style="width:100%;padding:8px 10px;border-radius:8px;border:1px solid #1E293B;background:#070A14;color:#FFF;font-size:12.5px;" />' +
      '<button type="button" id="kokoro-ai-send" class="kokoro-pager-btn" style="background:#F472B6;color:#070A14;border-color:#F472B6;">Ask Latest Gemini</button>' +
      '<div id="kokoro-ai-out" class="kokoro-ai-output">Click "Fresh Drill" or "Explain Simply" to get live, context-driven coaching based on this screen.</div>';

    document.body.appendChild(fab);
    document.body.appendChild(drawer);

    var out = document.getElementById('kokoro-ai-out');
    var askInput = document.getElementById('kokoro-ai-ask');
    fab.onclick = function () { drawer.classList.toggle('open'); };
    document.getElementById('kokoro-ai-close').onclick = function () { drawer.classList.remove('open'); };

    function getScreenContext() {
      var title = document.title || 'Kokoro English';
      var heading = (document.querySelector('h1, h2') || {}).textContent || '';
      var sampleText = (document.body.innerText || '').replace(/\s+/g, ' ').slice(0, 600);
      return 'Module: ' + title + ' | Heading: ' + heading + ' | Visible Context: ' + sampleText;
    }

    async function runAi(userTask) {
      if (!window.KokoroGemini) {
        out.textContent = 'Auto-Latest Gemini helper is not loaded on this page.';
        return;
      }
      var key = window.KokoroGemini.getApiKey();
      if (!key) {
        out.textContent = 'Add your Gemini API key in the top Courtyard HUD ("🔑 Gemini Key") to unlock live context-driven AI drills!';
        return;
      }
      out.textContent = 'Thinking with latest Gemini Flash...';
      try {
        var seed = Math.floor(Math.random() * 9000) + 1000;
        var prompt =
          'You are Kokoro, a warm, encouraging English tutor.\n' +
          'Current screen context: ' + getScreenContext() + '\n' +
          'Variation seed: #' + seed + '\n' +
          'Task: ' + userTask + '\n' +
          'Keep your response concise, practical, and easy to read.';
        var res = await window.KokoroGemini.generateText(prompt, { temperature: 0.9 });
        out.textContent = '[' + res.model + ']\n\n' + res.text;
      } catch (err) {
        out.textContent = 'AI error: ' + (err && err.message ? err.message : String(err));
      }
    }

    document.getElementById('kokoro-ai-drill').onclick = function () {
      runAi('Create 1 fresh mini-challenge or fill-in-the-blank drill tailored to the active lesson on screen, then provide the answer and a 1-sentence tip.');
    };
    document.getElementById('kokoro-ai-explain').onclick = function () {
      runAi('Explain the main English concept shown on screen in 2 simple sentences plus 2 natural everyday example sentences.');
    };
    document.getElementById('kokoro-ai-send').onclick = function () {
      var q = (askInput.value || '').trim();
      if (!q) return;
      runAi('Answer the student question clearly using the current lesson context: ' + q);
    };
  }

  function boot() {
    scanAndPaginate();
    initSmartAiCoach();
    var obs = new MutationObserver(function () {
      scanAndPaginate();
    });
    obs.observe(document.body, { childList: true, subtree: true });
    setTimeout(scanAndPaginate, 350);
    setTimeout(scanAndPaginate, 900);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
