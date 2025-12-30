/* =========================
   INIT
========================= */
console.log("Game loaded");
const bgm = document.getElementById("bgm");
const sfxJump = document.getElementById("sfx-jump");
const sfxCollect = document.getElementById("sfx-collect");

const startBtn = document.getElementById("start-btn");
const title = document.getElementById("title");
const mario = document.getElementById("mario");

const jumpFrame = "img/mario_jum.png";
let isJumping = false;

const clouds = document.querySelectorAll(".cloud");
const bushes = document.querySelectorAll(".bush");

const box = document.getElementById("box");

const gift = document.getElementById("gift");
const USED_BOX_SRC = "img/box_used.png";

let giftSpawned = false;

const house = document.getElementById("house");

const HOUSE_START_X = 2000;
const HOUSE_STOP_X = 780; // vị trí cửa nhà trên màn hình

let sceneEnding = false;

const MARIO_ENTER_OFFSET = 10; // khoảng chạm nhà
const MARIO_X = 620;
const MARIO_WIDTH = 46;

const BOX_START_X = 1300;
const BOX_WIDTH = 48;

/* =========================
   CONFIG
========================= */
// sprite chạy của Mario
const runFrames = ["img/mario_stand.png", "img/mario_run2.png"];

// tốc độ nền
const CLOUD_SPEED = 0.3;
const BUSH_SPEED = 1.2;

/* =========================
   STATE
========================= */
let frameIndex = 0;
let runInterval = null;
let worldInterval = null;

let cloudOffset = 0;
let bushOffset = 0;

let boxTriggered = false;

let giftCollected = false;

/* =========================
   MARIO RUN (SPRITE ONLY)
========================= */
function startMarioRun() {
  if (runInterval) return;

  runInterval = setInterval(() => {
    mario.src = runFrames[frameIndex];
    frameIndex = (frameIndex + 1) % runFrames.length;
  }, 150);
}

/* =========================
    MARIO JUMP
========================= */
function marioJump() {
  if (isJumping) return;
  isJumping = true;

  sfxJump.currentTime = 0;
  sfxJump.volume = 0.5;
  sfxJump.play();

  // ⛔ dừng sprite chạy
  clearInterval(runInterval);
  runInterval = null;

  mario.src = jumpFrame;

  /* =================
     ⬆️ NHẢY LÊN
  ================= */
  mario.style.transition = "bottom 0.22s cubic-bezier(0.4, 0, 1, 1)";
  mario.style.bottom = "130px";

  /* =================
     💥 CHẠM BOX (ĐỈNH)
  ================= */
  setTimeout(() => {
    box.src = USED_BOX_SRC;
    spawnGift();
  }, 180); // 👈 CHỈ xử lý box + gift

  /* =================
     ⬇️ RƠI XUỐNG
  ================= */
  setTimeout(() => {
    mario.style.transition = "bottom 0.3s cubic-bezier(0, 0, 0.2, 1)";
    mario.style.bottom = "55px";
  }, 220);

  /* =================
     🏃 CHẠY LẠI (SAU KHI CHẠM ĐẤT)
  ================= */
  setTimeout(() => {
    isJumping = false;
    startMarioRun();
  }, 550); // 👈 SAU KHI ĐÃ RƠI XONG
}

/* =========================
   WORLD MOVE
========================= */
function startWorldMove() {
  if (worldInterval) return;

  worldInterval = setInterval(() => {
    // ☁️ mây trôi chậm
    cloudOffset -= CLOUD_SPEED;
    clouds.forEach((cloud) => {
      cloud.style.transform = `translateX(${cloudOffset}px)`;
    });

    // 🌿 bụi cỏ trôi nhanh hơn
    bushOffset -= BUSH_SPEED;
    bushes.forEach((bush) => {
      bush.style.transform = `translateX(${bushOffset}px)`;
    });

    // 📦 box chạy cùng bushes
    box.style.transform = `translateX(${bushOffset}px)`;

    // 📐 vị trí logic của box
    const boxCenter = BOX_START_X + bushOffset + BOX_WIDTH / 2;

    const marioCenter = MARIO_X + MARIO_WIDTH / 2;

    // 🎯 khi box tới dưới mario → nhảy
    // khoảng nhảy hợp lý (pixel)
    const TRIGGER_DISTANCE = 10;

    if (
      !isJumping &&
      !boxTriggered &&
      boxCenter <= marioCenter + TRIGGER_DISTANCE &&
      boxCenter >= marioCenter - TRIGGER_DISTANCE
    ) {
      boxTriggered = true;

      // ⬆️ Mario nhảy
      marioJump();
    }

    // 🏠 KẾT THÚC CẢNH
    house.style.transform = `translateX(${bushOffset}px)`;
    const houseX = HOUSE_START_X + bushOffset;

    // khi nhà đã vào vùng nhìn thấy
    if (!sceneEnding && houseX <= HOUSE_STOP_X) {
      sceneEnding = true;
      startEndingScene();
    }
  }, 16); // ~60fps
}

/* =========================
   SPAWN GIFT
========================= */
function spawnGift() {
  if (giftSpawned) return;
  giftSpawned = true;

  //   🎵 sound effect
  sfxCollect.currentTime = 0;
  sfxCollect.volume = 0.5;
  sfxCollect.play();

  const boxRect = box.getBoundingClientRect();

  gift.style.display = "block";
  gift.style.transition = "none";
  gift.style.left = boxRect.left + "px";
  gift.style.bottom = "170px";
  gift.style.opacity = "1";
  gift.style.transform = "scale(1)";

  /* ⬆️ + ➡️ BẬT LÊN + NHÍCH NHẸ */
  setTimeout(() => {
    gift.style.transition =
      "bottom 0.18s cubic-bezier(0.4, 0, 1, 1), left 0.18s ease-out";
    gift.style.bottom = "230px";
    gift.style.left = boxRect.left + 14 + "px";
  }, 20);

  /* ⬇️ RƠI XUỐNG NHẸ */
  setTimeout(() => {
    gift.style.transition = "bottom 0.65s cubic-bezier(0.2, 0, 0, 1)";
    gift.style.bottom = "55px";
  }, 160);

  /* ✨ CHẠM ĐẤT → BIẾN MẤT */
  setTimeout(() => {
    gift.style.transition = "opacity 0.35s ease, transform 0.35s ease";
    gift.style.opacity = "0";
    gift.style.transform = "scale(0.6)";
  }, 900); // 👈 sau khi rơi xong

  setTimeout(() => {
    gift.style.display = "none";
  }, 1250);
}

/* =========================
   START GAME
========================= */
startBtn.addEventListener("click", () => {
  // ẩn UI
  title.style.display = "none";
  startBtn.style.display = "none";

  // phát nhạc nền
  try {
    bgm.volume = 0.5;
    bgm.play();
  } catch (e) {
    console.warn("BGM error:", e);
  }

  // bắt đầu chạy
  startMarioRun();
  startWorldMove();
});

/* =========================
   FADE OUT BGM
========================= */
function fadeOutBGM(duration = 800) {
  if (!bgm) return;

  const step = bgm.volume / (duration / 50);

  const fade = setInterval(() => {
    if (bgm.volume > step) {
      bgm.volume -= step;
    } else {
      bgm.volume = 0;
      bgm.pause();
      bgm.currentTime = 0;
      clearInterval(fade);
    }
  }, 50);
}

/* =========================
   MARIO ENTER HOUSE
========================= */
function marioEnterHouse() {
  // ⛔ dừng nhạc
  if (bgm) {
    bgm.pause();
    bgm.currentTime = 0;
  }

  // Mario biến mất
  mario.style.transition = "opacity 0.4s ease, transform 0.4s ease";
  mario.style.opacity = "0";
  mario.style.transform = "scale(0.6)";

  // 🌑 FADE MÀN HÌNH
  const fade = document.getElementById("fade");

  setTimeout(() => {
    fade.style.opacity = "1";
  }, 200); // fade bắt đầu khi Mario đang biến mất

  // 👉 CHUYỂN TRANG HPBD
  setTimeout(() => {
    window.location.href = "hpbd.html";
  }, 1200); // đợi fade xong
}

/* =========================
   ENDING SCENE
========================= */
function startEndingScene() {
  // ⛔ dừng world
  clearInterval(worldInterval);
  worldInterval = null;

  // Mario tiếp tục chạy sprite
  startMarioRun();

  // 📐 lấy vị trí THẬT của nhà
  const houseRect = house.getBoundingClientRect();
  const marioRect = mario.getBoundingClientRect();

  // 🎯 vị trí cửa (giữa nhà)
  const DOOR_OFFSET = 18; // 👈 chỉnh 12–25 cho khớp sprite

  const doorX =
    houseRect.left + houseRect.width / 2 - marioRect.width / 2 - DOOR_OFFSET;

  // ➡️ Mario đi tới CỬA
  mario.style.transition = "left 2s linear";
  mario.style.left = doorX + "px";

  // ⏱️ tới cửa xong → đi vào trong
  setTimeout(() => {
    marioEnterHouse();
  }, 2000);
}
