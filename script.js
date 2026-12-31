/* =========================================================
   НАСТРОЙКИ ПОЗДРАВЛЕНИЯ — РЕДАКТИРУЙТЕ ТОЛЬКО ЭТОТ БЛОК
   ========================================================= */
const CONFIG = {
  girlfriendName: "Любимая",
  introTitle: "С Новым годом!",
  introSubtitle: "Говорят, в Новый год принято загадывать желания. Но прежде чем куранты пробьют полночь, открой наши моменты — там есть кое-что важное.",
  introButtonText: "Открыть поздравление",
  musicPath: "music.mp3",

  // Можно добавлять или убирать карточки — прогресс-бар и замок подстроятся сами
  cards: [
    {
      image: "images/photo1.jpg",
      caption: "Моё самое тёплое объятие",
      wish: "Рядом с тобой не нужно ничего загадывать — достаточно просто обнять тебя и понять, что всё настоящее уже со мной.",
      stickers: ["🤍", "✨"]
    },
    {
      image: "images/photo2.jpg",
      caption: "Спокойствие в одном кадре",
      wish: "Когда ты рядом, даже тишина становится особенной. С тобой хочется смотреть в одну сторону и никуда не спешить.",
      stickers: ["🌊", "❄️"]
    },
    {
      image: "images/photo3.jpg",
      caption: "Твоя улыбка — мой свет",
      wish: "В любой дороге и в любой день ты умеешь сделать момент ярче. Спасибо за твою нежность, смех и тепло.",
      stickers: ["💋", "🌟"]
    },
    {
      image: "images/photo4.jpg",
      caption: "Снежный вечер только для нас",
      wish: "Пусть за окном кружит зима, а у нас всегда будет так же тепло и близко. Этот год подарил мне главное — тебя.",
      stickers: ["🎄", "❤️"]
    }
  ],

  finalLetterTitle: "С Новым годом, любимая",
  finalLetter: [
    "Обычно под бой курантов люди спешат загадать что-то заветное, надеясь на чудо в новом году. А я смотрю на уходящий год, на наши кадры, на тебя — и улыбаюсь.",
    "Потому что мне больше нечего просить у судьбы: все тёплые вечера, твоя улыбка и чувство, что мы рядом, уже стали моей реальностью.",
    "Впереди у нас целый новый год, и я хочу беречь нас, радовать тебя и быть рядом в каждом мгновении. Я буду думать о тебе этой новогодней ночью и понимать, что самое главное желание уже сбылось."
  ],
  signature: "С любовью, твой ❤️"
};

/* =========================================================
   ОСНОВНАЯ ЛОГИКА ПРИЛОЖЕНИЯ
   ========================================================= */
(() => {
  const introScreen = document.getElementById("intro-screen");
  const introTitle = document.getElementById("intro-title");
  const introSubtitle = document.getElementById("intro-subtitle");
  const startBtn = document.getElementById("start-btn");
  const startBtnText = document.getElementById("start-btn-text");

  const topBar = document.getElementById("top-bar");
  const mainContent = document.getElementById("main-content");
  const cardsFeed = document.getElementById("cards-feed");
  const progressText = document.getElementById("progress-text");
  const progressFill = document.getElementById("progress-fill");

  const soundBtn = document.getElementById("sound-btn");
  const iconSoundOn = document.getElementById("icon-sound-on");
  const iconSoundOff = document.getElementById("icon-sound-off");
  const bgMusic = document.getElementById("bg-music");

  const envelopeCard = document.getElementById("envelope-card");
  const envelopeStatus = document.getElementById("envelope-status");
  const letterModal = document.getElementById("letter-modal");
  const letterBackdrop = document.getElementById("letter-backdrop");
  const closeLetterBtn = document.getElementById("close-letter-btn");
  const letterHeading = document.getElementById("letter-heading");
  const letterBody = document.getElementById("letter-body");
  const letterSignature = document.getElementById("letter-signature");

  const totalCards = CONFIG.cards.length;
  const openedCards = new Set();
  let isPlaying = false;
  let isUnlocked = totalCards === 0;
  let animationsStarted = false;

  // Заполняем тексты из CONFIG
  introTitle.textContent = CONFIG.girlfriendName
    ? `${CONFIG.introTitle} ${CONFIG.girlfriendName}`
    : CONFIG.introTitle;
  introSubtitle.textContent = CONFIG.introSubtitle;
  startBtnText.textContent = CONFIG.introButtonText;
  bgMusic.src = CONFIG.musicPath;

  letterHeading.textContent = CONFIG.finalLetterTitle;
  letterBody.innerHTML = "";
  CONFIG.finalLetter.forEach((paragraph) => {
    const p = document.createElement("p");
    p.textContent = paragraph;
    letterBody.appendChild(p);
  });
  letterSignature.textContent = CONFIG.signature;

  // Генерация Polaroid-карточек
  function renderCards() {
    cardsFeed.innerHTML = "";

    CONFIG.cards.forEach((item, index) => {
      const slot = document.createElement("div");
      slot.className = "polaroid-slot";
      const tilt = index % 2 === 0 ? "-2deg" : "2deg";
      slot.style.setProperty("--tilt", tilt);

      const card = document.createElement("div");
      card.className = "polaroid-card";
      card.setAttribute("role", "button");
      card.setAttribute("tabindex", "0");
      card.setAttribute("aria-pressed", "false");
      card.setAttribute("aria-label", `Воспоминание ${index + 1}: ${item.caption}`);

      // Лицевая сторона
      const front = document.createElement("div");
      front.className = "card-face card-front";

      const photoFrame = document.createElement("div");
      photoFrame.className = "photo-frame";

      const img = document.createElement("img");
      img.className = "photo-img";
      img.src = item.image;
      img.alt = item.caption;
      img.loading = "lazy";
      img.onerror = () => {
        photoFrame.classList.add("is-fallback");
      };

      const fallback = document.createElement("div");
      fallback.className = "photo-fallback";
      fallback.innerHTML = `
        <span class="photo-fallback-icon">📸</span>
        <span class="photo-fallback-label">Добавь фото ${index + 1}<br>(${item.image})</span>
      `;

      photoFrame.appendChild(img);
      photoFrame.appendChild(fallback);

      const captionWrap = document.createElement("div");
      captionWrap.className = "card-caption-wrap";
      captionWrap.innerHTML = `
        <p class="card-caption"></p>
        <p class="tap-hint">нажми на фото</p>
      `;
      captionWrap.querySelector(".card-caption").textContent = item.caption;

      front.appendChild(photoFrame);
      front.appendChild(captionWrap);

      // Обратная сторона
      const back = document.createElement("div");
      back.className = "card-face card-back";

      const wish = document.createElement("p");
      wish.className = "card-wish";
      wish.textContent = item.wish;
      back.appendChild(wish);

      const stickersWrap = document.createElement("div");
      stickersWrap.className = "card-stickers";
      const stickers = Array.isArray(item.stickers) && item.stickers.length > 0
        ? item.stickers.slice(0, 2)
        : ["❄️", "✨"];
      stickers.forEach((symbol) => {
        const st = document.createElement("span");
        st.className = "sticker";
        st.textContent = symbol;
        stickersWrap.appendChild(st);
      });
      back.appendChild(stickersWrap);

      card.appendChild(front);
      card.appendChild(back);
      slot.appendChild(card);
      cardsFeed.appendChild(slot);

      const toggleCard = () => {
        const flipped = card.classList.toggle("is-flipped");
        card.setAttribute("aria-pressed", String(flipped));

        if (!openedCards.has(index)) {
          openedCards.add(index);
          updateProgress();
        }
      };

      card.addEventListener("click", toggleCard);
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          toggleCard();
        }
      });
    });
  }

  function updateProgress() {
    const count = openedCards.size;
    progressText.textContent = `Открыто ${count} из ${totalCards} воспоминаний`;
    const percent = totalCards > 0 ? Math.round((count / totalCards) * 100) : 100;
    progressFill.style.width = `${percent}%`;

    if (count >= totalCards) {
      unlockEnvelope();
    }
  }

  function unlockEnvelope() {
    if (isUnlocked && envelopeCard.classList.contains("is-unlocked")) return;
    isUnlocked = true;
    envelopeCard.classList.remove("is-locked");
    envelopeCard.classList.add("is-unlocked");
    envelopeCard.setAttribute("aria-disabled", "false");
    envelopeStatus.textContent = "Готово! Нажми, чтобы открыть письмо";
  }

  // Управление музыкой
  function syncSoundUI() {
    soundBtn.setAttribute("aria-pressed", String(isPlaying));
    iconSoundOn.classList.toggle("is-hidden", !isPlaying);
    iconSoundOff.classList.toggle("is-hidden", isPlaying);
  }

  async function playMusic() {
    try {
      await bgMusic.play();
      isPlaying = true;
    } catch {
      isPlaying = false;
    }
    syncSoundUI();
  }

  function toggleMusic() {
    if (isPlaying) {
      bgMusic.pause();
      isPlaying = false;
      syncSoundUI();
    } else {
      playMusic();
    }
  }

  soundBtn.addEventListener("click", toggleMusic);

  // Пытаемся включить музыку сразу при загрузке страницы;
  // если браузер (например, iOS Safari) блокирует автоплей без жеста,
  // подхватываем на первое касание или нажатие кнопки.
  playMusic();

  const startOnFirstGesture = () => {
    if (!isPlaying) {
      playMusic();
    }
    document.removeEventListener("pointerdown", startOnFirstGesture);
    document.removeEventListener("touchstart", startOnFirstGesture);
  };
  document.addEventListener("pointerdown", startOnFirstGesture, { once: true });
  document.addEventListener("touchstart", startOnFirstGesture, { once: true });

  // Старт приложения с экрана Intro
  startBtn.addEventListener("click", () => {
    introScreen.classList.add("is-leaving");
    topBar.classList.remove("is-hidden");
    mainContent.classList.remove("is-hidden");

    if (!isPlaying) {
      playMusic();
    }
    if (!animationsStarted) {
      animationsStarted = true;
      startCanvasEffects();
    }
  });

  // Конверт и финальное письмо
  function handleEnvelopeTap() {
    if (!isUnlocked) {
      envelopeCard.classList.remove("is-shaking");
      void envelopeCard.offsetWidth;
      envelopeCard.classList.add("is-shaking");
      return;
    }

    envelopeCard.classList.add("is-open");
    launchFireworks();
    setTimeout(() => {
      letterModal.hidden = false;
    }, 350);
  }

  envelopeCard.addEventListener("click", handleEnvelopeTap);
  envelopeCard.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      handleEnvelopeTap();
    }
  });

  function closeLetter() {
    letterModal.hidden = true;
  }

  closeLetterBtn.addEventListener("click", closeLetter);
  letterBackdrop.addEventListener("click", closeLetter);

  /* =========================================================
     CANVAS: Снег, тёплые огоньки и салют/конфетти
     ========================================================= */
  const canvas = document.getElementById("fx-canvas");
  const ctx = canvas.getContext("2d");
  let width = 0;
  let height = 0;
  const snowflakes = [];
  const sparkles = [];
  const confetti = [];

  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function initParticles() {
    snowflakes.length = 0;
    sparkles.length = 0;

    const snowCount = Math.min(60, Math.floor(width / 7));
    for (let i = 0; i < snowCount; i++) {
      snowflakes.push({
        x: Math.random() * width,
        y: Math.random() * height,
        r: 1.2 + Math.random() * 2.6,
        vy: 0.4 + Math.random() * 1.1,
        vx: (Math.random() - 0.5) * 0.5,
        alpha: 0.35 + Math.random() * 0.55
      });
    }

    for (let i = 0; i < 18; i++) {
      sparkles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        r: 1 + Math.random() * 2,
        phase: Math.random() * Math.PI * 2,
        speed: 0.02 + Math.random() * 0.03
      });
    }
  }

  function launchFireworks() {
    const colors = ["#f5d380", "#ff8fab", "#ffd166", "#a8dadc", "#ffffff"];
    const bursts = [
      { x: width * 0.5, y: height * 0.45 },
      { x: width * 0.25, y: height * 0.32 },
      { x: width * 0.75, y: height * 0.32 }
    ];

    bursts.forEach((origin) => {
      for (let i = 0; i < 42; i++) {
        const angle = (Math.PI * 2 * i) / 42 + (Math.random() - 0.5) * 0.25;
        const speed = 2.2 + Math.random() * 5.2;
        confetti.push({
          x: origin.x,
          y: origin.y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 1.5,
          size: 3 + Math.random() * 4,
          color: colors[Math.floor(Math.random() * colors.length)],
          alpha: 1,
          gravity: 0.09
        });
      }
    });
  }

  function animateCanvas() {
    ctx.clearRect(0, 0, width, height);

    // Снежинки
    for (const f of snowflakes) {
      f.y += f.vy;
      f.x += f.vx + Math.sin(f.y * 0.015) * 0.25;

      if (f.y > height + 5) {
        f.y = -5;
        f.x = Math.random() * width;
      }
      if (f.x > width + 5) f.x = -5;
      if (f.x < -5) f.x = width + 5;

      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 255, 255, ${f.alpha})`;
      ctx.fill();
    }

    // Мерцающие золотые огоньки
    for (const s of sparkles) {
      s.phase += s.speed;
      const alpha = 0.2 + 0.65 * (0.5 + 0.5 * Math.sin(s.phase));
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(245, 211, 128, ${alpha})`;
      ctx.fill();
    }

    // Салют / конфетти
    for (let i = confetti.length - 1; i >= 0; i--) {
      const c = confetti[i];
      c.x += c.vx;
      c.y += c.vy;
      c.vy += c.gravity;
      c.vx *= 0.99;
      c.alpha -= 0.012;

      if (c.alpha <= 0) {
        confetti.splice(i, 1);
        continue;
      }

      ctx.save();
      ctx.globalAlpha = c.alpha;
      ctx.fillStyle = c.color;
      ctx.fillRect(c.x, c.y, c.size, c.size * 0.65);
      ctx.restore();
    }

    requestAnimationFrame(animateCanvas);
  }

  function startCanvasEffects() {
    resizeCanvas();
    initParticles();
    window.addEventListener("resize", resizeCanvas);
    animateCanvas();
  }

  // Инициализация
  renderCards();
  updateProgress();
})();
