(function () {
  if (window.parent !== window) {
    document.body.classList.add('kokoro-embedded');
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

  // Auto-paginate card grids (> 6 items) into a zero-scrollbar 3x2 carousel
  function initCarouselPagination() {
    var grid = document.getElementById('tenses-grid') || document.querySelector('.tense-grid, .skills-container');
    if (!grid) return;
    var cards = Array.prototype.slice.call(grid.children).filter(function (el) {
      return el.tagName !== 'SCRIPT' && el.tagName !== 'STYLE';
    });
    var PER_PAGE = 6;
    if (cards.length <= PER_PAGE) return;

    var page = 0;
    var total = Math.ceil(cards.length / PER_PAGE);
    var pager = document.createElement('div');
    pager.className = 'kokoro-pager';
    pager.innerHTML =
      '<button type="button" class="kokoro-pager-btn" id="kokoro-prev-page" data-guide="Show the previous 6 cards in this lesson.">&lt; Prev</button>' +
      '<span class="kokoro-pager-status" id="kokoro-page-label">1 / ' + total + '</span>' +
      '<button type="button" class="kokoro-pager-btn" id="kokoro-next-page" data-guide="Show the next 6 cards in this lesson.">Next &gt;</button>';

    grid.parentElement.insertBefore(pager, grid.nextSibling);
    var prevBtn = document.getElementById('kokoro-prev-page');
    var nextBtn = document.getElementById('kokoro-next-page');
    var labelEl = document.getElementById('kokoro-page-label');

    function renderPage() {
      var start = page * PER_PAGE;
      var end = start + PER_PAGE;
      cards.forEach(function (card, idx) {
        card.style.display = idx >= start && idx < end ? '' : 'none';
      });
      labelEl.textContent = (page + 1) + ' / ' + total;
      prevBtn.disabled = page <= 0;
      nextBtn.disabled = page >= total - 1;
    }

    prevBtn.onclick = function () { if (page > 0) { page--; renderPage(); } };
    nextBtn.onclick = function () { if (page < total - 1) { page++; renderPage(); } };
    renderPage();
  }

  // Inject Context-Driven Smart AI Coach into every mini-game
  function initSmartAiCoach() {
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
          'Keep your response concise, practical, and easy to read (no markdown clutter).';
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

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      initCarouselPagination();
      initSmartAiCoach();
    });
  } else {
    initCarouselPagination();
    initSmartAiCoach();
  }
})();
