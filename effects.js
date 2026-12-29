(() => {
  "use strict";

  const CORRECT_PHRASES = [
    "完璧！エンジンが手に馴染んできてる！",
    "ナイス！その知識、実装でそのまま使える！",
    "正解！構造をしっかり把握できています！",
    "お見事！コンポーネント並みにスムーズ！",
    "バッチリ！ビルド一発通過レベル！",
  ];

  const COMBO_PHRASES = [
    "連続正解中！ゾーンに入ってきた！🔥",
    "止まらない！エンジンの構造が見えてきた！⚡",
    "すごい勢い！この調子で無双しよう！✨",
  ];

  const WRONG_PHRASES = [
    "ドンマイ！こういう引っかかりポイントほど覚えるチャンス！",
    "おしい！参照コードの役割を確認して次へ進もう！",
    "ここは覚えどころ！解説を見れば一発で定着するよ！",
  ];

  function pickRandom(list) {
    return list[Math.floor(Math.random() * list.length)];
  }

  // かわいいDX12エンジン・フクロウマスコットのSVGを生成
  function getMascotSvg(mood = "idle") {
    const isHappy = mood === "happy" || mood === "combo";
    const isCombo = mood === "combo";
    const isSad = mood === "wrong";

    const bodyColor = isCombo ? "#f59e0b" : isSad ? "#64748b" : "#22c55e";
    const bellyColor = isCombo ? "#fef3c7" : isSad ? "#cbd5e1" : "#dcfce7";

    let eyesHtml = `
      <circle cx="29" cy="30" r="6.5" fill="#fff" />
      <circle cx="51" cy="30" r="6.5" fill="#fff" />
      <circle cx="30" cy="30" r="3.4" fill="#0f172a" />
      <circle cx="50" cy="30" r="3.4" fill="#0f172a" />
      <circle cx="31.5" cy="28.5" r="1.3" fill="#fff" />
      <circle cx="51.5" cy="28.5" r="1.3" fill="#fff" />
    `;

    if (isHappy) {
      eyesHtml = `
        <path d="M23 31 Q29 24 35 31" fill="none" stroke="#0f172a" stroke-width="3.2" stroke-linecap="round"/>
        <path d="M45 31 Q51 24 57 31" fill="none" stroke="#0f172a" stroke-width="3.2" stroke-linecap="round"/>
      `;
    } else if (isSad) {
      eyesHtml = `
        <circle cx="29" cy="31" r="6" fill="#fff" />
        <circle cx="51" cy="31" r="6" fill="#fff" />
        <circle cx="29" cy="32.5" r="2.8" fill="#0f172a" />
        <circle cx="51" cy="32.5" r="2.8" fill="#0f172a" />
        <path d="M23 24 L33 27" stroke="#0f172a" stroke-width="2.2" stroke-linecap="round"/>
        <path d="M57 24 L47 27" stroke="#0f172a" stroke-width="2.2" stroke-linecap="round"/>
      `;
    }

    const sparkle = isCombo
      ? `<text x="64" y="18" font-size="14">✨</text><text x="2" y="20" font-size="13">🔥</text>`
      : isHappy
      ? `<text x="64" y="18" font-size="14">✨</text>`
      : "";

    return `
      <svg viewBox="0 0 80 80" width="60" height="60" aria-hidden="true">
        ${sparkle}
        <!-- 耳羽 -->
        <path d="M18 22 L12 10 L27 16 Z" fill="${bodyColor}"/>
        <path d="M62 22 L68 10 L53 16 Z" fill="${bodyColor}"/>
        <!-- 体 -->
        <rect x="14" y="14" width="52" height="54" rx="24" fill="${bodyColor}"/>
        <!-- お腹 -->
        <ellipse cx="40" cy="52" rx="17" ry="13" fill="${bellyColor}"/>
        <!-- 目の周り -->
        <ellipse cx="29" cy="30" rx="10" ry="9.5" fill="rgba(255,255,255,0.28)"/>
        <ellipse cx="51" cy="30" rx="10" ry="9.5" fill="rgba(255,255,255,0.28)"/>
        ${eyesHtml}
        <!-- くちばし -->
        <polygon points="36,36 44,36 40,43" fill="#fb923c"/>
        <!-- 翼 -->
        <path d="M14 40 Q7 50 15 58" fill="none" stroke="${bodyColor}" stroke-width="6" stroke-linecap="round"/>
        <path d="M66 40 Q73 50 65 58" fill="none" stroke="${bodyColor}" stroke-width="6" stroke-linecap="round"/>
        <!-- 足 -->
        <path d="M29 67 L26 73 M29 67 L32 73" stroke="#fb923c" stroke-width="3" stroke-linecap="round"/>
        <path d="M51 67 L48 73 M51 67 L54 73" stroke="#fb923c" stroke-width="3" stroke-linecap="round"/>
      </svg>
    `;
  }

  // フローティング +XP ポップアップ
  function showFloatingXp(anchorEl, amount, isComboBonus = false) {
    if (!anchorEl) return;
    const rect = anchorEl.getBoundingClientRect();
    const badge = document.createElement("div");
    badge.className = `xp-float ${isComboBonus ? "is-combo" : ""}`;
    badge.textContent = `+${amount} XP${isComboBonus ? " 🔥" : ""}`;
    badge.style.left = `${rect.left + rect.width * 0.5}px`;
    badge.style.top = `${Math.max(40, rect.top + 8)}px`;
    document.body.appendChild(badge);
    setTimeout(() => {
      badge.remove();
    }, 1050);
  }

  // Canvas 紙吹雪エフェクト
  class ConfettiLauncher {
    constructor() {
      this.rafId = null;
      this.particles = [];
    }

    launch(durationMs = 3200) {
      const canvas = document.getElementById("confetti-canvas");
      if (!canvas) return;

      const ctx = canvas.getContext("2d");
      const resize = () => {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
      };
      resize();
      canvas.hidden = false;

      const colors = ["#58cc02", "#38bdf8", "#f59e0b", "#ec4899", "#a855f7", "#fde047"];
      this.particles = Array.from({ length: 120 }, () => ({
        x: Math.random() * canvas.width,
        y: -20 - Math.random() * canvas.height * 0.4,
        w: 7 + Math.random() * 6,
        h: 5 + Math.random() * 6,
        vx: (Math.random() - 0.5) * 4.5,
        vy: 2.8 + Math.random() * 4.2,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.2,
        color: colors[Math.floor(Math.random() * colors.length)],
        alpha: 1,
      }));

      if (this.rafId) cancelAnimationFrame(this.rafId);
      const startTime = performance.now();

      const tick = (now) => {
        const elapsed = now - startTime;
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        const fadeStart = durationMs * 0.65;
        let alive = 0;

        for (const p of this.particles) {
          p.x += p.vx;
          p.y += p.vy;
          p.vy += 0.06; // gravity
          p.vx *= 0.992;
          p.rot += p.vRot;
          if (elapsed > fadeStart) {
            p.alpha = Math.max(0, 1 - (elapsed - fadeStart) / (durationMs - fadeStart));
          }
          if (p.y < canvas.height + 30 && p.alpha > 0.01) {
            alive++;
            ctx.save();
            ctx.globalAlpha = p.alpha;
            ctx.translate(p.x, p.y);
            ctx.rotate(p.rot);
            ctx.fillStyle = p.color;
            ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
            ctx.restore();
          }
        }

        if (elapsed < durationMs && alive > 0) {
          this.rafId = requestAnimationFrame(tick);
        } else {
          this.stop();
        }
      };

      this.rafId = requestAnimationFrame(tick);
    }

    stop() {
      if (this.rafId) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
      const canvas = document.getElementById("confetti-canvas");
      if (canvas) {
        const ctx = canvas.getContext("2d");
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        canvas.hidden = true;
      }
    }
  }

  window.QuizEffects = {
    getMascotSvg,
    showFloatingXp,
    confetti: new ConfettiLauncher(),
    getReactionMessage(isCorrect, combo) {
      if (!isCorrect) return pickRandom(WRONG_PHRASES);
      if (combo >= 3) return `${combo}連続！ ${pickRandom(COMBO_PHRASES)}`;
      return pickRandom(CORRECT_PHRASES);
    },
  };
})();
