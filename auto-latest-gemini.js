(function (global) {
  var FALLBACK_MODELS = [
    'gemini-flash-latest',
    'gemini-3.8-flash',
    'gemini-3.7-flash',
    'gemini-3.6-flash',
    'gemini-3.5-flash',
    'gemini-2.5-flash',
  ];
  var CACHE_KEY = 'mrluke_latest_gemini_model';
  var KEY_STORAGE = 'kokoro_gemini_api_key';

  function getApiKey() {
    try {
      return (
        localStorage.getItem(KEY_STORAGE) ||
        localStorage.getItem('mrluke_gemini_api_key') ||
        localStorage.getItem('gemini_api_key') ||
        ''
      ).trim();
    } catch (_) {
      return '';
    }
  }

  function setApiKey(key) {
    try {
      var clean = (key || '').trim();
      if (clean) {
        localStorage.setItem(KEY_STORAGE, clean);
        localStorage.setItem('mrluke_gemini_api_key', clean);
      } else {
        localStorage.removeItem(KEY_STORAGE);
        localStorage.removeItem('mrluke_gemini_api_key');
      }
      sessionStorage.removeItem(CACHE_KEY);
    } catch (_) {}
  }

  function scoreFlash(name) {
    var clean = String(name || '').replace(/^models\//, '');
    if (clean === 'gemini-flash-latest') return 10000;
    var m = clean.match(/^gemini-(\d+)\.(\d+)-flash(?:-preview.*)?$/);
    if (m) return Number(m[1]) * 100 + Number(m[2]) * 10 + (clean.includes('preview') ? 0 : 1);
    return clean.includes('flash') ? 1 : 0;
  }

  async function resolveLatestModel(apiKey) {
    try {
      var cached = sessionStorage.getItem(CACHE_KEY);
      if (cached) return cached;
    } catch (_) {}

    var key = (apiKey || getApiKey()).trim();
    if (!key) return FALLBACK_MODELS[0];

    try {
      var res = await fetch(
        'https://generativelanguage.googleapis.com/v1beta/models?key=' + encodeURIComponent(key)
      );
      if (!res.ok) return FALLBACK_MODELS[0];
      var data = await res.json();
      var candidates = (data.models || [])
        .filter(function (m) {
          return (m.supportedGenerationMethods || []).includes('generateContent');
        })
        .map(function (m) {
          return (m.name || '').replace(/^models\//, '');
        })
        .filter(function (n) {
          return n.includes('flash') && !n.includes('tts') && !n.includes('image');
        });

      var best = FALLBACK_MODELS[0];
      for (var i = 0; i < FALLBACK_MODELS.length; i++) {
        if (candidates.includes(FALLBACK_MODELS[i])) {
          best = FALLBACK_MODELS[i];
          break;
        }
      }
      var top = scoreFlash(best);
      for (var j = 0; j < candidates.length; j++) {
        var c = candidates[j];
        var s = scoreFlash(c);
        if (s > top && !c.includes('lite')) {
          top = s;
          best = c;
        }
      }
      try {
        sessionStorage.setItem(CACHE_KEY, best);
      } catch (_) {}
      return best;
    } catch (_) {
      return FALLBACK_MODELS[0];
    }
  }

  async function generateText(prompt, opts) {
    opts = opts || {};
    var key = (opts.apiKey || getApiKey()).trim();
    if (!key) {
      throw new Error('Add your Gemini API key in the Kokoro Courtyard HUD to unlock live AI.');
    }

    var resolved = await resolveLatestModel(key);
    var chain = [resolved].concat(FALLBACK_MODELS.filter(function (m) { return m !== resolved; }));

    var lastErr = null;
    for (var i = 0; i < chain.length; i++) {
      var model = chain[i];
      var url =
        'https://generativelanguage.googleapis.com/v1beta/models/' +
        encodeURIComponent(model) +
        ':generateContent?key=' +
        encodeURIComponent(key);

      var body = {
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: Object.assign(
          { temperature: typeof opts.temperature === 'number' ? opts.temperature : 0.85 },
          opts.generationConfig || {}
        ),
      };
      if (opts.systemInstruction) {
        body.systemInstruction = { parts: [{ text: opts.systemInstruction }] };
      }

      try {
        var resp = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
        });
        if (resp.status === 404 || resp.status === 429) {
          lastErr = new Error('Model ' + model + ' returned HTTP ' + resp.status);
          continue;
        }
        if (!resp.ok) {
          throw new Error('Gemini API error ' + resp.status);
        }
        var json = await resp.json();
        var text =
          json &&
          json.candidates &&
          json.candidates[0] &&
          json.candidates[0].content &&
          json.candidates[0].content.parts
            ? json.candidates[0].content.parts.map(function (p) { return p.text || ''; }).join('')
            : '';
        if (!text) {
          lastErr = new Error('Empty response from ' + model);
          continue;
        }
        try {
          sessionStorage.setItem(CACHE_KEY, model);
        } catch (_) {}
        return { text: text, model: model };
      } catch (err) {
        lastErr = err;
      }
    }
    throw lastErr || new Error('All Gemini models failed.');
  }

  var subTimer = null;
  var subWatchdog = null;

  function clearSubtitleBar() {
    if (subTimer) { clearInterval(subTimer); subTimer = null; }
    if (subWatchdog) { clearTimeout(subWatchdog); subWatchdog = null; }
    var bar = document.getElementById('kokoro-subtitle-bar');
    if (bar) { bar.style.display = 'none'; bar.innerHTML = ''; }
  }

  function speakText(text, lang, rate) {
    if (!('speechSynthesis' in global)) return false;
    try {
      global.speechSynthesis.cancel();
      clearSubtitleBar();
      var clean = String(text || '').replace(/[\u2013\u2014-]/g, ' ').replace(/\s+/g, ' ').trim();
      if (!clean) return false;

      function buildBalancedPages(allWords) {
        var pages = [];
        var maxCharsPerPage = 128;
        var cur = [];
        var curChars = 0;
        for (var p = 0; p < allWords.length; p++) {
          var w = allWords[p];
          if (cur.length > 0 && curChars + w.length + 1 > maxCharsPerPage) {
            pages.push(cur);
            cur = [];
            curChars = 0;
          }
          cur.push({ text: w, globalIdx: p });
          curChars += w.length + 1;
        }
        if (cur.length > 0) pages.push(cur);

        return pages.map(function (pageWords) {
          if (pageWords.length < 2) return [pageWords, []];
          var totalChars = pageWords.reduce(function (s, item) { return s + item.text.length + 1; }, 0);
          var bestSplit = Math.ceil(pageWords.length / 2);
          var bestScore = Infinity;
          var leftChars = 0;
          for (var k = 1; k < pageWords.length; k++) {
            leftChars += pageWords[k - 1].text.length + 1;
            var rightChars = totalChars - leftChars;
            var diff = Math.abs(leftChars - rightChars);
            if (/[.!?,;:]$/.test(pageWords[k - 1].text)) diff -= 8;
            if (diff < bestScore) {
              bestScore = diff;
              bestSplit = k;
            }
          }
          return [pageWords.slice(0, bestSplit), pageWords.slice(bestSplit)];
        });
      }

      var words = clean.split(' ');
      var bar = document.getElementById('kokoro-subtitle-bar');
      var pages = buildBalancedPages(words);
      var wordEls = new Array(words.length);
      var pageContainers = [];
      var activePageIdx = -1;

      function showPage(pIdx) {
        if (!bar || pIdx === activePageIdx) return;
        activePageIdx = pIdx;
        for (var j = 0; j < pageContainers.length; j++) {
          pageContainers[j].style.display = j === pIdx ? 'flex' : 'none';
        }
      }

      if (bar) {
        bar.innerHTML = '';
        pages.forEach(function (lines, pIdx) {
          var pageWrap = document.createElement('div');
          pageWrap.style.cssText = 'display:' + (pIdx === 0 ? 'flex' : 'none') + ';flex-direction:column;align-items:center;gap:4px;width:100%;';
          lines.forEach(function (lineWords) {
            if (!lineWords.length) return;
            var row = document.createElement('div');
            row.className = 'sub-line';
            lineWords.forEach(function (item) {
              var sp = document.createElement('span');
              sp.className = 'sub-word' + (item.globalIdx === 0 ? ' active' : '');
              sp.textContent = item.text;
              row.appendChild(sp);
              wordEls[item.globalIdx] = sp;
            });
            pageWrap.appendChild(row);
          });
          bar.appendChild(pageWrap);
          pageContainers.push(pageWrap);
        });
        activePageIdx = 0;
        bar.style.display = 'flex';
      }

      function highlightWord(idx) {
        for (var i = 0; i < wordEls.length; i++) {
          if (!wordEls[i]) continue;
          if (i === idx) wordEls[i].classList.add('active');
          else wordEls[i].classList.remove('active');
        }
        for (var pIdx = 0; pIdx < pages.length; pIdx++) {
          var l1 = pages[pIdx][0], l2 = pages[pIdx][1];
          var first = l1[0] ? l1[0].globalIdx : -1;
          var last = l2.length ? l2[l2.length - 1].globalIdx : (l1.length ? l1[l1.length - 1].globalIdx : -1);
          if (idx >= first && idx <= last) { showPage(pIdx); break; }
        }
      }

      var wordOffsets = [];
      var pos = 0;
      for (var i = 0; i < words.length; i++) {
        wordOffsets.push(pos);
        pos += words[i].length + 1;
      }

      var utter = new SpeechSynthesisUtterance(clean);
      var targetLang = lang || 'en-US';
      utter.lang = targetLang;
      utter.rate = typeof rate === 'number' ? rate : 0.95;

      var voices = global.speechSynthesis.getVoices ? global.speechSynthesis.getVoices() : [];
      var langPrefix = targetLang.slice(0, 2).toLowerCase();
      var matchedVoice = voices.find(function (v) { return (v.lang || '').toLowerCase().startsWith(langPrefix); });
      if (matchedVoice) utter.voice = matchedVoice;

      var boundaryFired = false;
      utter.onboundary = function (ev) {
        if (typeof ev.charIndex !== 'number') return;
        boundaryFired = true;
        var wIdx = 0;
        for (var k = 0; k < wordOffsets.length; k++) {
          if (ev.charIndex >= wordOffsets[k]) wIdx = k;
        }
        highlightWord(wIdx);
      };

      var fallbackIdx = 0;
      var stepMs = Math.max(210, Math.round(350 / utter.rate));
      subTimer = setInterval(function () {
        if (boundaryFired) return;
        fallbackIdx = Math.min(words.length - 1, fallbackIdx + 1);
        highlightWord(fallbackIdx);
      }, stepMs);

      utter.onend = clearSubtitleBar;
      utter.onerror = clearSubtitleBar;
      subWatchdog = setTimeout(clearSubtitleBar, Math.max(4000, words.length * stepMs + 2500));

      global.speechSynthesis.speak(utter);
      return true;
    } catch (_) {
      clearSubtitleBar();
      return false;
    }
  }

  global.KokoroGemini = {
    FALLBACK_MODELS: FALLBACK_MODELS,
    getApiKey: getApiKey,
    setApiKey: setApiKey,
    resolveLatestModel: resolveLatestModel,
    generateText: generateText,
    speakText: speakText,
  };
})(window);
