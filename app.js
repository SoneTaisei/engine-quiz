(() => {
  "use strict";

  const STORAGE_KEY = "mydreamgame_engine_quiz_v1";

  const DIFFICULTY_LABELS = {
    basic: "入門",
    practical: "実践",
    advanced: "応用・設計",
  };

  const TYPE_LABELS = {
    reverse: "用途逆引き",
    code: "コード / API",
    pitfall: "落とし穴・規約",
    design: "設計・挙動",
  };

  const data = window.ENGINE_QUIZ_DATA || { categories: [], questions: [] };
  const categories = data.categories || [];
  const questions = data.questions || [];
  const categoryMap = Object.fromEntries(categories.map((c) => [c.id, c]));
  const questionMap = Object.fromEntries(questions.map((q) => [q.id, q]));

  // ---------------- State ----------------
  const state = {
    theme: "dark",
    soundEnabled: true,
    progress: {}, // { [id]: { correct, wrong, bookmarked, lastAnsweredAt } }
    meta: {
      totalXp: 0,
      streak: 0,
      lastStudyDate: "",
    },
    selectedCount: 10,
    selectedDifficulty: "all",
    shuffleChoices: true,
    session: null, // { modeName, retryFn, items, index, answered, combo, maxCombo, xpEarned, startLevel }
  };

  // ---------------- DOM Helpers ----------------
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  let toastTimer = null;
  function showToast(msg) {
    const el = $("#toast");
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.hidden = true;
    }, 2200);
  }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(
        () => showToast(`コピーしました: ${text}`),
        () => fallbackCopy(text)
      );
    } else {
      fallbackCopy(text);
    }
  }

  function fallbackCopy(text) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
      showToast(`コピーしました: ${text}`);
    } catch {
      showToast("コピーに失敗しました");
    }
    document.body.removeChild(ta);
  }

  // ---------------- Storage & Gamification ----------------
  function getLocalDateKey(offsetDays = 0) {
    const d = new Date();
    d.setDate(d.getDate() + offsetDays);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }

  function getLevelInfo(totalXp) {
    const level = Math.floor((totalXp || 0) / 100) + 1;
    return { level, xpInLevel: (totalXp || 0) % 100 };
  }

  function getDisplayStreak() {
    const today = getLocalDateKey(0);
    const yesterday = getLocalDateKey(-1);
    if (state.meta.lastStudyDate === today || state.meta.lastStudyDate === yesterday) {
      return state.meta.streak || 0;
    }
    return 0;
  }

  function recordStudyActivity() {
    const today = getLocalDateKey(0);
    const yesterday = getLocalDateKey(-1);
    if (state.meta.lastStudyDate === today) return;
    if (state.meta.lastStudyDate === yesterday) {
      state.meta.streak = (state.meta.streak || 0) + 1;
    } else {
      state.meta.streak = 1;
    }
    state.meta.lastStudyDate = today;
  }

  function applySoundSetting(enabled) {
    state.soundEnabled = Boolean(enabled);
    if (window.QuizSound) window.QuizSound.setEnabled(state.soundEnabled);
    const icon = $("#sound-icon");
    if (icon) icon.textContent = state.soundEnabled ? "🔊" : "🔇";
  }

  function renderHeaderHud() {
    const streakEl = $("#header-streak");
    const xpEl = $("#header-xp");
    if (streakEl) streakEl.textContent = `${getDisplayStreak()}日`;
    if (xpEl) xpEl.textContent = `${state.meta.totalXp || 0} XP`;
  }

  function loadStorage() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed.theme === "light" || parsed.theme === "dark") {
          state.theme = parsed.theme;
        }
        if (typeof parsed.soundEnabled === "boolean") {
          state.soundEnabled = parsed.soundEnabled;
        }
        if (parsed.progress && typeof parsed.progress === "object") {
          state.progress = parsed.progress;
        }
        if (parsed.meta && typeof parsed.meta === "object") {
          state.meta = {
            totalXp: Number(parsed.meta.totalXp) || 0,
            streak: Number(parsed.meta.streak) || 0,
            lastStudyDate: String(parsed.meta.lastStudyDate || ""),
          };
        }
      }
    } catch {
      // ignore corrupted storage
    }
    applyTheme(state.theme);
    applySoundSetting(state.soundEnabled);
    renderHeaderHud();
  }

  function saveStorage() {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          theme: state.theme,
          soundEnabled: state.soundEnabled,
          progress: state.progress,
          meta: state.meta,
        })
      );
    } catch {
      // ignore storage quota errors
    }
    renderHeaderHud();
  }

  function getRecord(id) {
    if (!state.progress[id]) {
      state.progress[id] = {
        correct: 0,
        wrong: 0,
        bookmarked: false,
        lastAnsweredAt: 0,
      };
    }
    return state.progress[id];
  }

  function applyTheme(theme) {
    state.theme = theme;
    document.documentElement.setAttribute("data-theme", theme);
    $("#theme-icon").textContent = theme === "dark" ? "☀️" : "🌙";
  }

  // ---------------- Navigation ----------------
  function switchView(viewName) {
    if (viewName !== "result" && window.QuizEffects && window.QuizEffects.confetti) {
      window.QuizEffects.confetti.stop();
    }
    $$(".view").forEach((v) => v.classList.remove("is-active"));
    const target = $(`#view-${viewName}`);
    if (target) target.classList.add("is-active");

    $$(".nav-tab").forEach((tab) => {
      tab.classList.toggle("is-active", tab.dataset.view === viewName);
    });

    if (viewName === "home") renderHome();
    if (viewName === "guide") renderGuideView();
    if (viewName === "catalog") renderCatalog();
    if (viewName === "stats") renderStats();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // ---------------- Guide Helpers ----------------
  let activeGuideCategory = null;

  function buildGuideInnerHtml(cat) {
    const g = cat.guide || {};
    const stepsHtml = (g.flowSteps || [])
      .map(
        (st) => `
        <div class="flow-step">
          <div class="flow-step-title">${escapeHtml(st.title)}</div>
          <div class="flow-step-detail">${escapeHtml(st.detail)}</div>
        </div>
      `
      )
      .join("");

    const tipsHtml = (g.interviewTips || [])
      .map((tip) => `<li>${escapeHtml(tip)}</li>`)
      .join("");

    return `
      <p class="guide-summary">${escapeHtml(g.summary || cat.description || "")}</p>
      <div class="flow-title">📌 ${escapeHtml(g.flowTitle || "仕組みの流れ")}</div>
      <div class="flow-steps">${stepsHtml}</div>
      <div class="interview-tips-box">
        <h4>🎤 面接でこう聞かれたらこう答える！</h4>
        <ul>${tipsHtml}</ul>
      </div>
    `;
  }

  function openGuideModal(cat) {
    activeGuideCategory = cat;
    $("#modal-guide-title").textContent = `${cat.icon || "📘"} ${cat.name}`;
    $("#modal-guide-body").innerHTML = buildGuideInnerHtml(cat);
    $("#guide-modal").hidden = false;
    if (window.QuizSound) window.QuizSound.playClick();
  }

  function closeGuideModal() {
    $("#guide-modal").hidden = true;
    activeGuideCategory = null;
  }

  function renderGuideView() {
    const listEl = $("#guide-list");
    listEl.innerHTML = "";
    categories.forEach((cat) => {
      const card = document.createElement("article");
      card.className = "guide-card";
      card.innerHTML = `
        <div class="guide-card-head">
          <h3 class="guide-card-title">${escapeHtml(cat.icon || "📘")} ${escapeHtml(cat.name)}</h3>
          <button type="button" class="btn btn-primary btn-sm" data-start-unit="${escapeHtml(cat.id)}">
            ▶ このUnitのクイズを解く
          </button>
        </div>
        ${buildGuideInnerHtml(cat)}
      `;
      card.querySelector("[data-start-unit]").addEventListener("click", () => {
        const pool = filterByDifficulty(questions.filter((q) => q.category === cat.id));
        startQuiz(pool, cat.name, () => {
          startQuiz(filterByDifficulty(questions.filter((q) => q.category === cat.id)), cat.name, null);
        });
      });
      listEl.appendChild(card);
    });
  }

  // ---------------- Filtering & Sampling ----------------
  function shuffleArray(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function filterByDifficulty(list) {
    if (state.selectedDifficulty === "all") return list;
    return list.filter((q) => q.difficulty === state.selectedDifficulty);
  }

  function getReviewPool() {
    return questions.filter((q) => {
      const r = state.progress[q.id];
      if (!r) return false;
      return r.bookmarked || r.wrong > r.correct || (r.wrong > 0 && r.correct === 0);
    });
  }

  function pickSmartQuestions(pool, count) {
    if (pool.length <= count) return shuffleArray(pool);

    const scored = pool.map((q) => {
      const r = state.progress[q.id];
      let priority = Math.random() * 15;
      if (!r || (r.correct === 0 && r.wrong === 0)) {
        priority += 100; // 未出題最優先
      } else {
        if (r.wrong > r.correct) priority += 70 + (r.wrong - r.correct) * 12;
        else if (r.wrong > 0) priority += 25;
        if (r.bookmarked) priority += 30;
      }
      return { q, priority };
    });

    scored.sort((a, b) => b.priority - a.priority);
    // 上位候補からカテゴリ多様性を軽く保ちつつ選出
    return shuffleArray(scored.slice(0, count).map((s) => s.q));
  }

  function buildSessionItem(q) {
    const indexed = q.choices.map((text, idx) => ({
      text,
      isCorrect: idx === q.answerIndex,
    }));
    const choices = state.shuffleChoices ? shuffleArray(indexed) : indexed;
    return {
      q,
      choices,
      selectedIdx: null,
      isCorrect: null,
      hintOpened: false,
    };
  }

  function startQuizWithItems(items, modeName, retryFn) {
    if (window.QuizEffects && window.QuizEffects.confetti) {
      window.QuizEffects.confetti.stop();
    }
    state.session = {
      modeName,
      retryFn,
      items: items.map(buildSessionItem),
      index: 0,
      answered: false,
      combo: 0,
      maxCombo: 0,
      xpEarned: 0,
      startLevel: getLevelInfo(state.meta.totalXp).level,
    };
    if (window.QuizSound) window.QuizSound.playStart();
    switchView("quiz");
    renderCurrentQuestion();
  }

  function startQuiz(pool, modeName, retryFn) {
    if (!pool || pool.length === 0) {
      showToast("該当する問題がありません。条件を変更してください。");
      return;
    }

    const limit = state.selectedCount >= 999 ? pool.length : Math.min(state.selectedCount, pool.length);
    const selected = pickSmartQuestions(pool, limit);
    startQuizWithItems(selected, modeName, retryFn);
  }

  // ---------------- Render Home ----------------
  function renderHome() {
    const total = questions.length;
    let totalCorrect = 0;
    let totalWrong = 0;
    let mastered = 0;
    let bookmarks = 0;

    for (const q of questions) {
      const r = state.progress[q.id];
      if (!r) continue;
      totalCorrect += r.correct;
      totalWrong += r.wrong;
      if (r.correct > 0 && r.correct >= r.wrong) mastered++;
      if (r.bookmarked) bookmarks++;
    }

    const totalAnswered = totalCorrect + totalWrong;
    const accuracy = totalAnswered > 0 ? `${Math.round((totalCorrect / totalAnswered) * 100)}%` : "-";
    const masteredPct = total > 0 ? `${Math.round((mastered / total) * 100)}%` : "0%";
    const reviewCount = getReviewPool().length;

    $("#stat-total-questions").textContent = `${total}問`;
    $("#stat-mastered").textContent = masteredPct;
    $("#stat-accuracy").textContent = accuracy;
    $("#stat-bookmarks").textContent = `${bookmarks}問`;
    $("#review-count-label").textContent = `${reviewCount}問`;
    $("#btn-start-review").disabled = reviewCount === 0;

    const grid = $("#category-grid");
    grid.innerHTML = "";

    for (const cat of categories) {
      const catQuestions = questions.filter((q) => q.category === cat.id);
      const filteredCount = filterByDifficulty(catQuestions).length;
      let catMastered = 0;
      for (const q of catQuestions) {
        const r = state.progress[q.id];
        if (r && r.correct > 0 && r.correct >= r.wrong) catMastered++;
      }
      const pct = catQuestions.length > 0 ? Math.round((catMastered / catQuestions.length) * 100) : 0;

      const card = document.createElement("div");
      card.className = "unit-card";
      card.innerHTML = `
        <div class="cat-card-head">
          <span class="cat-icon">${escapeHtml(cat.icon || "📘")}</span>
          <span class="cat-count">${filteredCount}問対象</span>
        </div>
        <h3 class="cat-name">${escapeHtml(cat.name)}</h3>
        <p class="cat-desc">${escapeHtml(cat.description || "")}</p>
        <div class="cat-progress-bar">
          <div class="cat-progress-fill" style="width: ${pct}%"></div>
        </div>
        <div class="cat-foot">
          <span>習得: ${catMastered} / ${catQuestions.length}</span>
          <span>${pct}%</span>
        </div>
        <div class="unit-actions">
          <button type="button" class="btn btn-secondary" data-action="guide">📖 1分図解</button>
          <button type="button" class="btn btn-primary" data-action="start">▶ クイズ (${filteredCount}問)</button>
        </div>
      `;
      card.querySelector('[data-action="guide"]').addEventListener("click", () => openGuideModal(cat));
      card.querySelector('[data-action="start"]').addEventListener("click", () => {
        const pool = filterByDifficulty(catQuestions);
        startQuiz(pool, cat.name, () => {
          startQuiz(filterByDifficulty(catQuestions), cat.name, null);
        });
      });
      grid.appendChild(card);
    }
  }

  // ---------------- Render Quiz ----------------
  function renderCurrentQuestion() {
    const s = state.session;
    if (!s) return;

    const item = s.items[s.index];
    const q = item.q;
    const cat = categoryMap[q.category];
    const rec = getRecord(q.id);

    const correctSoFar = s.items.filter((it) => it.isCorrect === true).length;
    $("#quiz-mode-pill").textContent = s.modeName;
    $("#quiz-progress-text").textContent = `${s.index + 1} / ${s.items.length}`;
    $("#quiz-score-live").textContent = `正解: ${correctSoFar}`;
    $("#quiz-xp-live").textContent = `⚡ +${s.xpEarned} XP`;

    const comboBadge = $("#quiz-combo-badge");
    if (s.combo >= 2) {
      comboBadge.hidden = false;
      comboBadge.textContent = `🔥 ${s.combo}連続!`;
    } else {
      comboBadge.hidden = true;
    }

    const progressPct = ((s.index + (s.answered ? 1 : 0)) / s.items.length) * 100;
    $("#quiz-progress-bar").style.width = `${progressPct}%`;

    $("#q-category").textContent = cat ? `${cat.icon} ${cat.name}` : q.category;
    $("#q-difficulty").textContent = DIFFICULTY_LABELS[q.difficulty] || q.difficulty;
    $("#q-type").textContent = TYPE_LABELS[q.type] || q.type;

    updateBookmarkBtn(rec.bookmarked);

    $("#q-question").textContent = q.question;

    const codeWrap = $("#q-code-wrap");
    if (q.code && q.code.trim()) {
      codeWrap.hidden = false;
      $("#q-code").textContent = q.code;
    } else {
      codeWrap.hidden = true;
      $("#q-code").textContent = "";
    }

    const hintArea = $("#q-hint-area");
    const hintWrap = $("#q-hint-wrap");
    const hintBtn = $("#btn-toggle-hint");
    if (q.codeHint && q.codeHint.trim()) {
      hintArea.hidden = false;
      $("#q-hint-code").textContent = q.codeHint;
      $("#q-hint-file").textContent = q.hintFile || (q.refs && q.refs[0]) || "Engine C++";
      hintWrap.hidden = !item.hintOpened;
      hintBtn.innerHTML = item.hintOpened
        ? `💡 コードヒントを隠す <span class="kbd-hint">(H)</span>`
        : `💡 コードヒントを見る（実際のC++実装） <span class="kbd-hint">(H)</span>`;
    } else {
      hintArea.hidden = true;
      hintWrap.hidden = true;
      $("#q-hint-code").textContent = "";
    }

    const choicesEl = $("#q-choices");
    choicesEl.innerHTML = "";
    item.choices.forEach((choice, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "choice-btn";
      btn.dataset.idx = String(idx);
      btn.innerHTML = `
        <span class="choice-key">${idx + 1}</span>
        <span class="choice-text">${escapeHtml(choice.text)}</span>
      `;
      if (s.answered) {
        btn.disabled = true;
        if (choice.isCorrect) btn.classList.add("is-correct");
        else if (idx === item.selectedIdx) btn.classList.add("is-wrong");
      } else {
        btn.addEventListener("click", () => selectAnswer(idx));
      }
      choicesEl.appendChild(btn);
    });

    const expBox = $("#q-explanation-box");
    if (s.answered) {
      expBox.hidden = false;
      expBox.className = `explanation-box ${item.isCorrect ? "is-ok" : "is-ng"}`;
      const banner = $("#q-result-banner");
      banner.className = `explanation-header ${item.isCorrect ? "is-ok" : "is-ng"}`;
      banner.textContent = item.isCorrect ? "✅ 正解！" : "❌ 不正解…";

      const mood = !item.isCorrect ? "wrong" : s.combo >= 3 ? "combo" : "happy";
      if (window.QuizEffects) {
        $("#q-mascot").innerHTML = window.QuizEffects.getMascotSvg(mood);
        $("#q-reaction-bubble").textContent =
          item.reactionMessage || window.QuizEffects.getReactionMessage(item.isCorrect, s.combo);
      }
      $("#q-exp-summary").textContent = q.explanationSummary || q.explanation || "";
      $("#q-exp-detail").textContent = q.explanationDetail || "";
      const expCodeWrap = $("#q-exp-code-wrap");
      if (q.codeExample && q.codeExample.trim()) {
        expCodeWrap.hidden = false;
        $("#q-exp-code").textContent = q.codeExample;
      } else {
        expCodeWrap.hidden = true;
        $("#q-exp-code").textContent = "";
      }
      $("#q-exp-interview").textContent = q.interviewAnswer || "";

      const refsWrap = $("#q-refs-wrap");
      const refsList = $("#q-refs-list");
      refsList.innerHTML = "";
      if (q.refs && q.refs.length > 0) {
        refsWrap.hidden = false;
        q.refs.forEach((ref) => {
          const chip = document.createElement("button");
          chip.type = "button";
          chip.className = "ref-chip";
          chip.title = "クリックでパスをコピー";
          chip.textContent = ref;
          chip.addEventListener("click", () => copyText(ref));
          refsList.appendChild(chip);
        });
      } else {
        refsWrap.hidden = true;
      }

      const isLast = s.index >= s.items.length - 1;
      $("#btn-next-question").innerHTML = isLast
        ? `結果を見る 🎉 <span class="kbd-hint">(Enter)</span>`
        : `次の問題へ → <span class="kbd-hint">(Enter)</span>`;
    } else {
      expBox.hidden = true;
    }
  }

  function updateBookmarkBtn(isBookmarked) {
    const btn = $("#btn-bookmark");
    btn.classList.toggle("is-active", isBookmarked);
    $("#bookmark-icon").textContent = isBookmarked ? "★" : "☆";
  }

  function selectAnswer(idx) {
    const s = state.session;
    if (!s || s.answered) return;

    const item = s.items[s.index];
    if (idx < 0 || idx >= item.choices.length) return;

    s.answered = true;
    item.selectedIdx = idx;
    item.isCorrect = item.choices[idx].isCorrect;

    let gainedXp = 0;
    let isComboBonus = false;
    if (item.isCorrect) {
      s.combo += 1;
      s.maxCombo = Math.max(s.maxCombo, s.combo);
      isComboBonus = s.combo >= 3;
      gainedXp = 10 + (isComboBonus ? 5 : 0);
      s.xpEarned += gainedXp;
      state.meta.totalXp = (state.meta.totalXp || 0) + gainedXp;
      recordStudyActivity();

      if (window.QuizSound) {
        window.QuizSound.playCorrect(s.combo);
        if (s.combo === 3 || s.combo === 5 || s.combo === 10) {
          window.QuizSound.playComboMilestone();
        }
      }
    } else {
      s.combo = 0;
      recordStudyActivity();
      if (window.QuizSound) window.QuizSound.playWrong();
    }

    if (window.QuizEffects) {
      item.reactionMessage = window.QuizEffects.getReactionMessage(item.isCorrect, s.combo);
    }

    const rec = getRecord(item.q.id);
    if (item.isCorrect) rec.correct += 1;
    else rec.wrong += 1;
    rec.lastAnsweredAt = Date.now();
    saveStorage();

    renderCurrentQuestion();

    if (item.isCorrect && window.QuizEffects) {
      const targetBtn = document.querySelector(`#q-choices .choice-btn[data-idx="${idx}"]`);
      window.QuizEffects.showFloatingXp(targetBtn, gainedXp, isComboBonus);
    }
  }

  function nextQuestion() {
    const s = state.session;
    if (!s || !s.answered) return;
    if (window.QuizSound) window.QuizSound.playClick();

    if (s.index < s.items.length - 1) {
      s.index += 1;
      s.answered = false;
      renderCurrentQuestion();
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      renderResult();
      switchView("result");
    }
  }

  // ---------------- Render Result ----------------
  function renderResult() {
    const s = state.session;
    if (!s) return;

    const total = s.items.length;
    const correct = s.items.filter((it) => it.isCorrect).length;
    const pct = total > 0 ? Math.round((correct / total) * 100) : 0;
    const wrongItems = s.items.filter((it) => !it.isCorrect);

    $("#res-score").textContent = `${correct} / ${total}`;
    $("#res-pct").textContent = `${pct}%`;
    $("#res-mode-name").textContent = s.modeName;

    let title = "いい調子です！";
    let msg = "間違えた箇所は実際のソースパスを開いて一度確認しておくと一気に定着します。";
    if (pct === 100) {
      title = "パーフェクト！全問正解！";
      msg = "素晴らしい理解度です。この調子で他カテゴリや応用問題にも挑戦してみましょう。";
    } else if (pct >= 80) {
      title = "高得点！しっかり身についています";
      msg = "あと一歩で満点です。間違えた問題だけ復習しておきましょう。";
    } else if (pct < 50) {
      title = "ここから定着させていきましょう！";
      msg = "最初はクラス名や用途の把握からでOKです。間違えた問題だけをすぐに再挑戦できます。";
    }
    $("#res-title").textContent = title;
    $("#res-message").textContent = msg;

    const currentLevel = getLevelInfo(state.meta.totalXp).level;
    const leveledUp = currentLevel > (s.startLevel || currentLevel);
    $("#res-xp-earned").textContent = `⚡ +${s.xpEarned} XP`;
    $("#res-max-combo").textContent = `🔥 最大 ${s.maxCombo}連続`;
    $("#res-level-badge").textContent = leveledUp
      ? `🎉 Lv.${currentLevel} にアップ！`
      : `🎖️ Lv.${currentLevel}`;

    if (window.QuizSound) {
      window.QuizSound.playResult(pct);
      if (leveledUp) window.QuizSound.playLevelUp();
    }
    if (pct >= 80 && window.QuizEffects && window.QuizEffects.confetti) {
      window.QuizEffects.confetti.launch();
    }

    const retryWrongBtn = $("#btn-retry-wrong");
    if (wrongItems.length > 0) {
      retryWrongBtn.hidden = false;
      $("#res-wrong-count").textContent = String(wrongItems.length);
    } else {
      retryWrongBtn.hidden = true;
    }

    const listEl = $("#res-list");
    listEl.innerHTML = "";
    s.items.forEach((it, idx) => {
      const q = it.q;
      const correctChoice = it.choices.find((c) => c.isCorrect);
      const userChoice = it.choices[it.selectedIdx];
      const div = document.createElement("div");
      div.className = `review-item ${it.isCorrect ? "is-ok" : "is-ng"}`;
      div.innerHTML = `
        <div class="review-item-head">
          <span>Q${idx + 1}・${escapeHtml((categoryMap[q.category] || {}).name || q.category)}</span>
          <strong>${it.isCorrect ? "✅ 正解" : "❌ 不正解"}</strong>
        </div>
        <p class="review-q">${escapeHtml(q.question)}</p>
        <div class="review-answers">
          <div>あなたの回答: <strong>${escapeHtml(userChoice ? userChoice.text : "-")}</strong></div>
          ${
            it.isCorrect
              ? ""
              : `<div>正解: <strong style="color:var(--success)">${escapeHtml(correctChoice ? correctChoice.text : "-")}</strong></div>`
          }
        </div>
        <p class="review-exp"><strong>💡 要点:</strong> ${escapeHtml(q.explanationSummary || q.explanation || "")}</p>
        ${
          q.interviewAnswer
            ? `<p class="review-exp" style="color:#c084fc"><strong>🎤 面接での答え方:</strong> ${escapeHtml(q.interviewAnswer)}</p>`
            : ""
        }
        <div class="refs-list"></div>
      `;
      const refsContainer = div.querySelector(".refs-list");
      (q.refs || []).forEach((ref) => {
        const chip = document.createElement("button");
        chip.type = "button";
        chip.className = "ref-chip";
        chip.textContent = ref;
        chip.addEventListener("click", () => copyText(ref));
        refsContainer.appendChild(chip);
      });
      listEl.appendChild(div);
    });
  }

  // ---------------- Render Catalog ----------------
  function initCatalogFilters() {
    const catSelect = $("#catalog-cat-filter");
    categories.forEach((c) => {
      const opt = document.createElement("option");
      opt.value = c.id;
      opt.textContent = `${c.icon} ${c.name}`;
      catSelect.appendChild(opt);
    });
  }

  function getFilteredCatalogQuestions() {
    const keyword = $("#catalog-search").value.trim().toLowerCase();
    const catFilter = $("#catalog-cat-filter").value;
    const diffFilter = $("#catalog-diff-filter").value;
    const statusFilter = $("#catalog-status-filter").value;

    return questions.filter((q) => {
      if (catFilter !== "all" && q.category !== catFilter) return false;
      if (diffFilter !== "all" && q.difficulty !== diffFilter) return false;

      const r = state.progress[q.id];
      if (statusFilter === "bookmarked" && !(r && r.bookmarked)) return false;
      if (statusFilter === "wrong" && !(r && r.wrong > 0)) return false;
      if (statusFilter === "unseen" && r && (r.correct > 0 || r.wrong > 0)) return false;

      if (keyword) {
        const haystack = [
          q.id,
          q.question,
          q.code || "",
          q.explanationSummary || "",
          q.explanationDetail || "",
          q.interviewAnswer || "",
          q.explanation || "",
          ...(q.choices || []),
          ...(q.refs || []),
        ]
          .join("\n")
          .toLowerCase();
        if (!haystack.includes(keyword)) return false;
      }
      return true;
    });
  }

  function renderCatalog() {
    const filtered = getFilteredCatalogQuestions();
    $("#catalog-count-info").textContent = `${filtered.length}件 / 全${questions.length}問`;
    $("#btn-start-filtered").disabled = filtered.length === 0;

    const listEl = $("#catalog-list");
    listEl.innerHTML = "";

    filtered.forEach((q) => {
      const cat = categoryMap[q.category];
      const rec = state.progress[q.id] || { correct: 0, wrong: 0, bookmarked: false };
      const card = document.createElement("article");
      card.className = "catalog-item";

      const codeHtml = q.code
        ? `<div class="code-block-wrap"><pre class="code-block"><code>${escapeHtml(q.code)}</code></pre></div>`
        : "";

      card.innerHTML = `
        <div class="catalog-item-head">
          <div class="quiz-badges">
            <span class="badge badge-cat">${escapeHtml(cat ? `${cat.icon} ${cat.name}` : q.category)}</span>
            <span class="badge badge-diff">${escapeHtml(DIFFICULTY_LABELS[q.difficulty] || q.difficulty)}</span>
            <span class="badge badge-type">${escapeHtml(TYPE_LABELS[q.type] || q.type)}</span>
          </div>
          <div style="display:flex;align-items:center;gap:8px;font-size:12px;color:var(--text-muted)">
            <span>正:${rec.correct} / 誤:${rec.wrong}</span>
            <button type="button" class="bookmark-btn ${rec.bookmarked ? "is-active" : ""}" data-bm="${escapeHtml(q.id)}">
              ${rec.bookmarked ? "★" : "☆"}
            </button>
          </div>
        </div>
        <p class="catalog-q">${escapeHtml(q.question)}</p>
        ${codeHtml}
        <details class="catalog-details">
          <summary>正解・仕組み・面接回答を見る</summary>
          <div class="catalog-answer-body">
            <p><strong>正解:</strong> <span style="color:var(--success)">${escapeHtml(q.choices[q.answerIndex])}</span></p>
            <p><strong>💡 ひとことで言うと:</strong> ${escapeHtml(q.explanationSummary || q.explanation || "")}</p>
            ${
              q.explanationDetail
                ? `<p style="white-space:pre-line"><strong>⚙️ 仕組みと理由:</strong> ${escapeHtml(q.explanationDetail)}</p>`
                : ""
            }
            ${
              q.interviewAnswer
                ? `<p style="color:#c084fc"><strong>🎤 面接での答え方例:</strong> ${escapeHtml(q.interviewAnswer)}</p>`
                : ""
            }
            <div class="refs-list"></div>
          </div>
        </details>
      `;

      const bmBtn = card.querySelector(`[data-bm]`);
      bmBtn.addEventListener("click", () => {
        const r = getRecord(q.id);
        r.bookmarked = !r.bookmarked;
        saveStorage();
        renderCatalog();
      });

      const refsContainer = card.querySelector(".refs-list");
      (q.refs || []).forEach((ref) => {
        const chip = document.createElement("button");
        chip.type = "button";
        chip.className = "ref-chip";
        chip.textContent = ref;
        chip.addEventListener("click", () => copyText(ref));
        refsContainer.appendChild(chip);
      });

      listEl.appendChild(card);
    });
  }

  // ---------------- Render Stats ----------------
  function renderStats() {
    const barsEl = $("#stats-category-bars");
    barsEl.innerHTML = "";

    categories.forEach((cat) => {
      const list = questions.filter((q) => q.category === cat.id);
      let c = 0;
      let w = 0;
      let mastered = 0;
      list.forEach((q) => {
        const r = state.progress[q.id];
        if (!r) return;
        c += r.correct;
        w += r.wrong;
        if (r.correct > 0 && r.correct >= r.wrong) mastered++;
      });
      const pct = list.length > 0 ? Math.round((mastered / list.length) * 100) : 0;
      const acc = c + w > 0 ? `${Math.round((c / (c + w)) * 100)}%` : "-";

      const row = document.createElement("div");
      row.innerHTML = `
        <div class="bar-row-head">
          <span>${escapeHtml(cat.icon)} ${escapeHtml(cat.name)}</span>
          <span>習得 ${mastered}/${list.length} (${pct}%) / 正答率 ${acc}</span>
        </div>
        <div class="bar-track">
          <div class="bar-fill" style="width:${pct}%"></div>
        </div>
      `;
      barsEl.appendChild(row);
    });

    const weakEl = $("#stats-weak-list");
    weakEl.innerHTML = "";
    const weakQuestions = questions
      .map((q) => ({ q, r: state.progress[q.id] }))
      .filter((x) => x.r && x.r.wrong > 0)
      .sort((a, b) => b.r.wrong - b.r.correct - (a.r.wrong - a.r.correct) || b.r.wrong - a.r.wrong)
      .slice(0, 10);

    if (weakQuestions.length === 0) {
      weakEl.innerHTML = `<p style="color:var(--text-muted);font-size:13.5px;margin:0">まだ間違えた問題はありません。</p>`;
    } else {
      weakQuestions.forEach(({ q, r }) => {
        const item = document.createElement("div");
        item.className = "weak-item";
        item.innerHTML = `
          <span>${escapeHtml(q.question.slice(0, 64))}${q.question.length > 64 ? "…" : ""}</span>
          <span style="white-space:nowrap;color:var(--danger);font-weight:700">誤 ${r.wrong} / 正 ${r.correct}</span>
        `;
        weakEl.appendChild(item);
      });
    }
  }

  // ---------------- Event Bindings ----------------
  function bindEvents() {
    $("#btn-home-logo").addEventListener("click", () => switchView("home"));
    $$(".nav-tab").forEach((tab) => {
      tab.addEventListener("click", () => switchView(tab.dataset.view));
    });

    $("#btn-sound-toggle").addEventListener("click", () => {
      applySoundSetting(!state.soundEnabled);
      saveStorage();
      if (state.soundEnabled && window.QuizSound) window.QuizSound.playClick();
      showToast(state.soundEnabled ? "効果音: ON" : "効果音: OFF");
    });

    $("#btn-theme-toggle").addEventListener("click", () => {
      applyTheme(state.theme === "dark" ? "light" : "dark");
      saveStorage();
      if (window.QuizSound) window.QuizSound.playClick();
    });

    // Option selectors
    $$("#count-selector .seg-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        $$("#count-selector .seg-btn").forEach((b) => b.classList.remove("is-active"));
        btn.classList.add("is-active");
        state.selectedCount = Number(btn.dataset.count);
      });
    });

    $$("#difficulty-selector .seg-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        $$("#difficulty-selector .seg-btn").forEach((b) => b.classList.remove("is-active"));
        btn.classList.add("is-active");
        state.selectedDifficulty = btn.dataset.difficulty;
        renderHome();
      });
    });

    $("#chk-shuffle-choices").addEventListener("change", (e) => {
      state.shuffleChoices = e.target.checked;
    });

    // Quick starts
    $("#btn-start-smart").addEventListener("click", () => {
      const pool = filterByDifficulty(questions);
      startQuiz(pool, "おすすめ（未出題・苦手優先）", () => {
        startQuiz(filterByDifficulty(questions), "おすすめ（未出題・苦手優先）", null);
      });
    });

    $("#btn-start-random").addEventListener("click", () => {
      const pool = shuffleArray(filterByDifficulty(questions));
      const limit = state.selectedCount >= 999 ? pool.length : Math.min(state.selectedCount, pool.length);
      if (pool.length === 0) {
        showToast("対象の問題がありません。");
        return;
      }
      startQuizWithItems(pool.slice(0, limit), "総合ランダム", () => $("#btn-start-random").click());
    });

    $("#btn-start-review").addEventListener("click", () => {
      const pool = filterByDifficulty(getReviewPool());
      startQuiz(pool, "苦手・ブックマーク復習", () => $("#btn-start-review").click());
    });

    // Quiz controls
    $("#btn-quit-quiz").addEventListener("click", () => {
      state.session = null;
      switchView("home");
    });

    $("#btn-bookmark").addEventListener("click", () => {
      if (!state.session) return;
      const q = state.session.items[state.session.index].q;
      const rec = getRecord(q.id);
      rec.bookmarked = !rec.bookmarked;
      saveStorage();
      updateBookmarkBtn(rec.bookmarked);
      if (window.QuizSound) window.QuizSound.playBookmark(rec.bookmarked);
    });

    $("#btn-next-question").addEventListener("click", nextQuestion);

    $("#btn-toggle-hint").addEventListener("click", () => {
      if (!state.session) return;
      const item = state.session.items[state.session.index];
      if (!item.q.codeHint) return;
      item.hintOpened = !item.hintOpened;
      $("#q-hint-wrap").hidden = !item.hintOpened;
      $("#btn-toggle-hint").innerHTML = item.hintOpened
        ? `💡 コードヒントを隠す <span class="kbd-hint">(H)</span>`
        : `💡 コードヒントを見る（実際のC++実装） <span class="kbd-hint">(H)</span>`;
      if (window.QuizSound) window.QuizSound.playClick();
    });

    $("#btn-copy-interview").addEventListener("click", () => {
      const text = $("#q-exp-interview").textContent;
      if (text) copyText(text);
    });

    // Guide modal controls
    $("#btn-close-guide").addEventListener("click", closeGuideModal);
    $("#btn-close-guide-foot").addEventListener("click", closeGuideModal);
    $("#guide-modal").addEventListener("click", (e) => {
      if (e.target === $("#guide-modal")) closeGuideModal();
    });
    $("#btn-start-from-guide").addEventListener("click", () => {
      if (!activeGuideCategory) return;
      const cat = activeGuideCategory;
      closeGuideModal();
      const pool = filterByDifficulty(questions.filter((q) => q.category === cat.id));
      startQuiz(pool, cat.name, () => {
        startQuiz(filterByDifficulty(questions.filter((q) => q.category === cat.id)), cat.name, null);
      });
    });

    // Result controls
    $("#btn-retry-wrong").addEventListener("click", () => {
      if (!state.session) return;
      const wrongQs = state.session.items.filter((it) => !it.isCorrect).map((it) => it.q);
      if (wrongQs.length === 0) return;
      startQuizWithItems(shuffleArray(wrongQs), "間違えた問題の復習", null);
    });

    $("#btn-retry-same").addEventListener("click", () => {
      if (state.session && state.session.retryFn) {
        state.session.retryFn();
      } else {
        $("#btn-start-smart").click();
      }
    });

    $("#btn-result-home").addEventListener("click", () => {
      if (window.QuizEffects && window.QuizEffects.confetti) {
        window.QuizEffects.confetti.stop();
      }
      state.session = null;
      switchView("home");
    });

    // Catalog filters
    $("#catalog-search").addEventListener("input", renderCatalog);
    $("#catalog-cat-filter").addEventListener("change", renderCatalog);
    $("#catalog-diff-filter").addEventListener("change", renderCatalog);
    $("#catalog-status-filter").addEventListener("change", renderCatalog);
    $("#btn-start-filtered").addEventListener("click", () => {
      const pool = getFilteredCatalogQuestions();
      startQuiz(pool, "検索・絞り込み問題", () => startQuiz(getFilteredCatalogQuestions(), "検索・絞り込み問題", null));
    });

    // Progress Export / Import / Reset
    $("#btn-export-progress").addEventListener("click", () => {
      const payload = JSON.stringify(
        {
          exportedAt: new Date().toISOString(),
          progress: state.progress,
          meta: state.meta,
        },
        null,
        2
      );
      const blob = new Blob([payload], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "mydreamgame_quiz_progress.json";
      a.click();
      URL.revokeObjectURL(url);
      showToast("学習履歴を保存しました");
    });

    $("#input-import-progress").addEventListener("change", (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result));
          if (parsed && parsed.progress && typeof parsed.progress === "object") {
            state.progress = parsed.progress;
            if (parsed.meta && typeof parsed.meta === "object") {
              state.meta = {
                totalXp: Number(parsed.meta.totalXp) || 0,
                streak: Number(parsed.meta.streak) || 0,
                lastStudyDate: String(parsed.meta.lastStudyDate || ""),
              };
            }
            saveStorage();
            renderStats();
            renderHome();
            showToast("学習履歴を読み込みました");
          } else {
            showToast("JSONの形式が正しくありません");
          }
        } catch {
          showToast("JSONの読み込みに失敗しました");
        }
      };
      reader.readAsText(file);
      e.target.value = "";
    });

    $("#btn-reset-progress").addEventListener("click", () => {
      if (confirm("学習履歴・正答率・ブックマーク・XP/ストリークをすべてリセットしますか？")) {
        state.progress = {};
        state.meta = { totalXp: 0, streak: 0, lastStudyDate: "" };
        saveStorage();
        renderStats();
        renderHome();
        showToast("学習履歴をリセットしました");
      }
    });

    // Keyboard shortcuts
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !$("#guide-modal").hidden) {
        closeGuideModal();
        return;
      }
      if (!$("#view-quiz").classList.contains("is-active") || !state.session) return;
      const tag = (e.target && e.target.tagName) || "";
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;

      if (!state.session.answered && ["1", "2", "3", "4"].includes(e.key)) {
        const idx = Number(e.key) - 1;
        if (idx < state.session.items[state.session.index].choices.length) {
          e.preventDefault();
          selectAnswer(idx);
        }
      } else if (state.session.answered && (e.key === "Enter" || e.key === " ")) {
        e.preventDefault();
        nextQuestion();
      } else if (e.key === "b" || e.key === "B") {
        e.preventDefault();
        $("#btn-bookmark").click();
      } else if (e.key === "h" || e.key === "H") {
        if (!$("#q-hint-area").hidden) {
          e.preventDefault();
          $("#btn-toggle-hint").click();
        }
      }
    });
  }

  // ---------------- Boot ----------------
  loadStorage();
  initCatalogFilters();
  bindEvents();
  renderHome();
})();
