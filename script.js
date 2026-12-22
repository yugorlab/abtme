const texts = [...document.querySelectorAll("[data-en]")].map(el => [el, el.textContent, el.dataset.en]);
let en = false;
const setLang = v => {
  en = v;
  texts.forEach(([el, ru, t]) => el.textContent = en ? t : ru);
  document.getElementById("lang").innerHTML = en ? "<b>EN</b> / RU" : "EN / <b>RU</b>";
  document.documentElement.lang = en ? "en" : "ru";
  document.title = en ? "Yugor — about me" : "Yugor — обо мне";
};
document.getElementById("lang").onclick = () => setLang(!en);
setLang(true);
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
  musicToggle.setAttribute(
    "aria-pressed",
    String(playing)
  );

  musicToggle.setAttribute(
    "aria-label",
    playing ? "Turn music off" : "Turn music on"
  );

  document.body.classList.toggle(
    "music-playing",
    playing
  );
}

function fadeMusic(targetVolume, duration, pauseAfter = false) {
  clearInterval(musicFadeTimer);

  const startVolume = music.volume;
  const startTime = Date.now();

  if (targetVolume > 0) {
    music.play().then(() => {
      updateMusicButton(true);
    }).catch(() => {
      updateMusicButton(false);
    });
  }

  musicFadeTimer = setInterval(() => {
    const progress = Math.min(
      (Date.now() - startTime) / duration,
      1
    );

    music.volume =
      startVolume +
      (targetVolume - startVolume) * progress;

    if (progress >= 1) {
      clearInterval(musicFadeTimer);

      if (pauseAfter) {
        music.pause();
        music.currentTime = 0;
        updateMusicButton(false);
      }
    }
  }, 40);
}

function startMusic() {
  if (!music.paused) {
    fadeMusic(0.35, 1200);
    return;
  }

  music.volume = 0;

  music.play().then(() => {
    updateMusicButton(true);
    fadeMusic(0.35, 1600);
  }).catch(() => {
    updateMusicButton(false);
  });
}

function stopMusic() {
  fadeMusic(0, 700, true);
}

musicToggle.addEventListener("click", () => {
  if (music.paused) {
    startMusic();
  } else {
    stopMusic();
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
    ...document.querySelectorAll("main section")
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
