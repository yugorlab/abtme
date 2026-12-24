let lang = "en";
const dicts = {};
const t = key => key.split(".").reduce((node, part) => node?.[part], dicts[lang]);

const masonryMain = document.querySelector("main");

function layoutCards() {
  const cards = [
    ...masonryMain.querySelectorAll("section")
  ];

  if (!matchMedia("(min-width: 900px)").matches) {
    cards.forEach(card => {
      card.style.gridRowEnd = "";
    });
    return;
  }

  const styles = getComputedStyle(masonryMain);
  const rowHeight = parseFloat(styles.gridAutoRows);
  const rowGap = parseFloat(styles.rowGap);

  cards.forEach(card => {
    const height = card.offsetHeight;

    const span = Math.ceil(
      (height + rowGap) / (rowHeight + rowGap)
    );

    card.style.gridRowEnd = `span ${span}`;
  });
}

const masonryObserver = new ResizeObserver(() => {
  layoutCards();
});

masonryMain.querySelectorAll("section").forEach(card => {
  masonryObserver.observe(card);
});

window.addEventListener("resize", layoutCards);

function translateAttr(el, attr, key) {
  const value = t(key);
  if (value !== undefined) el.setAttribute(attr, value);
}

function translate(el) {
  const value = t(el.dataset.i18n);
  if (value === undefined) return;
  if (!Array.isArray(value)) {
    el.textContent = value;
    return;
  }
  el.replaceChildren(...value.map(text => {
    const li = document.createElement("li");
    li.textContent = text;
    return li;
  }));
}

async function setLang(next) {
  try {
    if (!dicts[next]) {
      const response = await fetch(`languages/${next}.json`);
      if (!response.ok) throw new Error(response.status);
      dicts[next] = await response.json();
    }
  } catch (error) {
    console.error("Language file failed:", error);
    return;
  }
  lang = next;
  localStorage.setItem("site-language", lang);
  document.querySelectorAll("[data-i18n]").forEach(translate);
  document.querySelectorAll("[data-i18n-label]").forEach(el => translateAttr(el, "aria-label", el.dataset.i18nLabel));
  document.querySelectorAll("[data-i18n-alt]").forEach(el => translateAttr(el, "alt", el.dataset.i18nAlt));
  document.querySelectorAll("[data-i18n-title]").forEach(el => translateAttr(el, "title", el.dataset.i18nTitle));
  document.getElementById("lang").innerHTML = lang === "en" ? "<b>EN</b> / RU" : "EN / <b>RU</b>";
  document.documentElement.lang = lang;
  document.title = t("title");
  requestAnimationFrame(layoutCards);
}

document.getElementById("lang").onclick = () => setLang(lang === "en" ? "ru" : "en");
setLang(localStorage.getItem("site-language") || "en");
const clock = () => document.getElementById("time").textContent = new Date(Date.now() + 5 * 36e5).toISOString().slice(11, 16);
clock(); setInterval(clock, 10000);
const page = document.querySelector(".page");
const enterButton = document.getElementById("enter");
const closeButton = document.getElementById("close");

const music = document.getElementById("site-music");
const musicToggle = document.getElementById("music-toggle");

let musicFadeTimer = null;

music.volume = 0;
music.loop = true;

function updateMusicButton(playing) {
  musicToggle.setAttribute("aria-pressed", String(playing));
  musicToggle.dataset.i18nLabel = playing ? "music_off" : "music_on";
  translateAttr(musicToggle, "aria-label", musicToggle.dataset.i18nLabel);

  document.body.classList.toggle("music-playing", playing);
}

function fadeMusic(targetVolume, duration, onComplete) {
  clearInterval(musicFadeTimer);

  const startVolume = music.volume;
  const startTime = Date.now();

  musicFadeTimer = setInterval(() => {
    const progress = Math.min(
      (Date.now() - startTime) / duration,
      1
    );

    music.volume =
      startVolume + (targetVolume - startVolume) * progress;

    if (progress >= 1) {
      clearInterval(musicFadeTimer);
      musicFadeTimer = null;

      if (onComplete) onComplete();
    }
  }, 40);
}

async function startMusic() {
  try {
    music.volume = 0;
    await music.play();

    updateMusicButton(true);
    fadeMusic(0.35, 1600);
  } catch (error) {
    console.error("Music playback failed:", error);
    updateMusicButton(false);
  }
}

function stopMusic() {
  if (music.paused) {
    updateMusicButton(false);
    return;
  }

  fadeMusic(0, 700, () => {
    music.pause();
    music.currentTime = 0;
    updateMusicButton(false);
  });
}

musicToggle.addEventListener("click", () => {
  if (music.paused) {
    startMusic();
  } else {
    stopMusic();
  }
});

const fortuneDie = document.getElementById("fortune-die");
const dieCube = fortuneDie.querySelector(".die-cube");
const fortuneResult = document.getElementById("fortune-result");

function showFortune(key) {
  fortuneResult.dataset.i18n = key;
  translate(fortuneResult);
}

let rolling = false;

fortuneDie.addEventListener("click", () => {
  if (rolling) return;

  rolling = true;

  const result = Math.floor(Math.random() * 6) + 1;

  dieCube.className = "die-cube rolling";

  showFortune("fortune_rolling");

  const finishRoll = () => {
    dieCube.className = `die-cube face-${result}`;

    showFortune(`fortunes.${result - 1}`);

    rolling = false;
  };

  if (reducedMotion.matches) {
    finishRoll();
  } else {
    dieCube.addEventListener("animationend", finishRoll, {
      once: true
    });
  }
});

const reducedMotion = matchMedia(
  "(prefers-reduced-motion: reduce)"
);

let curtainTimer;
function openCurtain() {
  clearTimeout(curtainTimer);

  document.body.classList.remove(
    "closing",
    "clover-return"
  );

  document.body.classList.add("open");
  page.inert = false;
  startMusic();

  if (reducedMotion.matches) return;

  const cards = [
  ...document.querySelectorAll(
    "main section:not(.fortune-section)")
  ];

  const firstCard = cards[0];
  cards.forEach((card, i) => {
    card.animate(
      [
        {
          transform: `
            translate(
              ${firstCard.offsetLeft - card.offsetLeft}px,
              ${firstCard.offsetTop - card.offsetTop}px
            )
            rotate(${(i - 3) * 3}deg)
          `
        },
        {
          transform: getComputedStyle(card).transform
        }
      ],
      {
        duration: 900,
        delay: 900 + i * 130,
        easing: "cubic-bezier(.2,.9,.3,1.15)",
        fill: "backwards"
      }
    );
  });

  const fortuneCard = document.querySelector(".fortune-section");
  fortuneCard.animate(
    [
      {
        opacity: 0,
        transform: "translateY(35px) scale(.97)"
      },
      {
        opacity: 1,
        transform: "translateY(0) scale(1)"
      }
    ],
    {
      duration: 850,
      delay: 1750,
      easing: "cubic-bezier(.2,.8,.3,1)",
      fill: "backwards"
    }
  );
}

function closeCurtain() {
  stopMusic();
  document.body.classList.add("closing");
  document.body.classList.remove("open");

  page.inert = true;
  const revealClover = () => {
    document.body.classList.remove("closing");
    document.body.classList.add("clover-return");
    if (reducedMotion.matches) {
      document.body.classList.remove("clover-return");
      return;
    }

    const clover = enterButton.querySelector("i");
    clover.addEventListener(
      "animationend",
      () => {
        document.body.classList.remove("clover-return");
      },
      { once: true }
    );
  };

  if (reducedMotion.matches) {
    revealClover();
  } else {
    curtainTimer = setTimeout(revealClover, 1850);
  }
}

enterButton.addEventListener("click", openCurtain);
closeButton.addEventListener("click", closeCurtain);
