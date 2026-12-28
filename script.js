/* ========== Helpers and app root ========== */

const $ = (s) => document.querySelector(s),
  app = $("#app");

/* ========== Letter options and artwork ========== */

const O = {
  paper: {
    Lined: "repeating-linear-gradient(#fffdf8 0 31px,#cfdbe4 31px 32px)",
  },

  font: {
    Classic: "20px 'Crimson Pro',serif",
    "Soft italic": "italic 18px Newsreader,serif",
    Handwritten: "400 21px Gaegu,cursive",
    Typewriter: "16px 'Courier Prime',monospace",
  },
  music: {
    None: [],
    "Music box": [72, 76, 79, 84, 79, 76, 74, 77, 81, 77],
    Lullaby: [64, 64, 67, 0, 64, 64, 67, 0, 64, 67, 72, 71, 69, 69, 67],
    Sunny: [60, 64, 67, 69, 67, 64, 62, 65, 69, 71, 72],
  },
};

const blank = () => ({
  when: "",
  to: "",
  from: "",
  body: "",
  paper: "Lined",
  font: "Classic",
  env: "Starry",
  seal: 0,
  stars: [],
  title: "",
  artist: "",
  chunks: 0,
  songIv: "",
  music: "None",
  stickers: [],
  photo: "",
});
const STARS = [
    "star-01.png",
    "star-02.png",
    "star-03.png",
    "star-04.png",
    "star-05.png",
    "star-06.png",
    "star-07.png",
    "star-08.png",
    "star-09.png",
    "star-10.png",
    "star-11.png",
    "star-12.png",
    "star-13.png",
    "star-14.png",
    "star-15.png",
    "star-16.png",
    "star-17.png",
    "star-18.png",
    "star-19.png",
    "star-20.png",
    "star-21.png",
    "star-22.png",
    "star-23.png",
    "star-24.png",
    "star-25.png",
    "star-26.png",
    "star-27.png",
    "star-28.png",
    "star-29.png",
    "star-30.png",
    "star-31.png",
    "star-32.png",
  ],
  SEALS = [
    "seal-01.png",
    "seal-02.png",
    "seal-03.png",
    "seal-04.png",
    "seal-05.png",
    "seal-06.png",
    "seal-07.png",
    "seal-08.png",
    "seal-09.png",
    "seal-10.png",
    "seal-11.png",
    "seal-12.png",
    "seal-13.png",
    "seal-14.png",
    "seal-15.png",
    "seal-16.png",
    "seal-17.png",
    "seal-18.png",
  ],
  
  SHUT = "envelope-closed.png",
  OPEN = "envelope-open.png";

/* ========== App state and storage ========== */

let SONG = null,
  au = null,
  vin = null,
  busy = false;
let L = blank(),
  db = null,
  ac,
  timer;
const dbReady = (async () => {
  try {
    db = await window.claude?.use("db");
  } catch (e) {}
})();

/* ========== Small building blocks ========== */

function el(tag, props = {}, ...kids) {
  const e = Object.assign(document.createElement(tag), props);
  e.append(...kids);
  return e;
}
const btn = (t, f, c = "") => el("button", { textContent: t, onclick: f, className: c });

/* ========== Music and vinyl player ========== */

function stop() {
  clearInterval(timer);
  ac?.close();
  ac = null;
  if (au) {
    au.pause();
    URL.revokeObjectURL(au.src);
    au = null;
  }
  vin?.remove();
  vin = null;
}
function vinyl(blob) {
  au = new Audio(URL.createObjectURL(blob));
  au.loop = true;
  const b = el(
    "button",
    {
      className: "vinyl",
      ariaLabel: "Play or pause the song",
      onclick: () => (au.paused ? au.play() : au.pause()),
    },
    el("span", { className: "disc" }),
    el(
      "span",
      {},
      el("strong", { textContent: L.title || "Untitled song" }),
      el("br"),
      L.artist || "",
    ),
  );
  au.onplay = () => b.classList.add("on");
  au.onpause = () => b.classList.remove("on");
  document.body.append(b);
  vin = b;
}
function play(name) {
  stop();
  const n = O.music[name];
  if (!n?.length) return;
  ac = new AudioContext();
  let i = 0;
  timer = setInterval(() => {
    const m = n[i++ % n.length];
    if (!m) return;
    const o = ac.createOscillator(),
      g = ac.createGain(),
      t = ac.currentTime;
    o.type = "triangle";
    o.frequency.value = 440 * 2 ** ((m - 69) / 12);
    g.gain.setValueAtTime(0.12, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 1);
    o.connect(g).connect(ac.destination);
    o.start();
    o.stop(t + 1);
  }, 420);
}

/* ========== Letter paper and stickers ========== */

function paper(edit) {
  const p = el("div", { className: "paper" });
  p.style.background = O.paper.Lined;
  p.style.font = O.font[L.font] || O.font.Handwritten;
  p.append(
    el("p", { textContent: L.to ? "Dear " + L.to + "," : "Dear you," }),
    el("p", { textContent: L.body || "your words will appear here…" }),
    el("p", { textContent: "Yours truly,\n" + (L.from || "") }),
  );
  if (/^data:image\/jpeg;base64,/.test(L.photo))
    p.append(el("img", { className: "pol", src: L.photo, alt: "Photo in the letter" }));
  (Array.isArray(L.stars) ? L.stars : []).slice(0, 30).forEach((s, n) => {
    if (!STARS[s.i]) return;
    const t = el("img", {
      className: "stk",
      src: STARS[s.i],
      alt: "Star sticker",
      draggable: false,
    });
    const at = () => {
      t.style.left = +s.x + "%";
      t.style.top = +s.y + "%";
    };
    at();
    p.append(t);
    if (edit) {
      t.style.cursor = "grab";
      t.onpointerdown = (ev) => {
        ev.preventDefault();
        t.setPointerCapture(ev.pointerId);
        t.onpointermove = (m) => {
          const r = p.getBoundingClientRect();
          s.x = Math.max(4, Math.min(96, ((m.clientX - r.left) / r.width) * 100));
          s.y = Math.max(3, Math.min(97, ((m.clientY - r.top) / r.height) * 100));
          at();
        };
      };
      t.onpointerup = t.onpointercancel = () => (t.onpointermove = null);
      t.ondblclick = () => {
        L.stars.splice(n, 1);
        draw();
      };
    }
  });
  return p;
}

/* ========== Envelope ========== */

function envelope(f, open) {
  const e = el("button", { className: "env", onclick: f || null, ariaLabel: "Envelope" });
  const base = el("img", { src: open ? OPEN : SHUT, alt: "" });
  e.append(base);
  if (!open) e.append(el("img", { className: "seal", alt: "", src: SEALS[L.seal] || SEALS[0] }));
  return e;
}
let draw = () => {};

/* ========== Home screen ========== */

function home() {
  stop();
  draw = () => {};
  const code = el("input", { placeholder: "Enter your letter code", ariaLabel: "Letter code" }),
    msg = el("p", { role: "status" });
  app.replaceChildren(
    el(
      "div",
      { className: "center" },
      el("h1", { textContent: "open when…" }),
      el("p", { textContent: "Letters for the moments you can’t be there for, sent with love." }),
      el(
        "div",
        { className: "row", style: "justify-content:center" },
        code,
        btn("Open letter", () => open(code.value.trim(), msg), "go"),
      ),
      msg,
      envelope(studio),
      btn("Write a letter", studio),
    ),
  );
}

/* ========== Writing studio ========== */

function studio() {
  stop();
  const view = el("div"),
    panel = el("div", { className: "panel" }),
    msg = el("p", { role: "status" });
  const field = (t, c) => panel.append(el("label", {}, t, c));
  [
    ["when", "Open when…", "you miss home"],
    ["to", "To", "their name"],
    ["from", "From", "your name"],
    ["body", "Your letter", ""],
  ].forEach(([k, t, ph]) => {
    const i = el(k == "body" ? "textarea" : "input", {
      value: L[k],
      placeholder: ph,
      maxLength: k == "body" ? 4000 : 60,
      oninput: () => {
        L[k] = i.value;
        draw();
      },
    });
    if (k == "body") i.rows = 6;
    field(t, i);
  });
  [
    ["font", "Handwriting"],
    ["music", "Built-in tune"],
  ].forEach(([k, t]) => {
    const s = el("select", {
      onchange: () => {
        L[k] = s.value;
        k == "music" ? play(L[k]) : draw();
      },
    });
    (Array.isArray(O[k]) ? O[k] : Object.keys(O[k])).forEach((v) => s.add(new Option(v, v)));
    s.value = L[k];
    field(t, s);
  });
  [["seal", "Wax seal", SEALS]].forEach(([k, t, set]) => {
    const row = el("div", { className: "pick" });
    set.forEach((src, i) => {
      const b = el(
        "button",
        {
          ariaLabel: t + " " + (i + 1),
          ariaPressed: String(L[k] === i),
          onclick: () => {
            L[k] = i;
            [...row.children].forEach((c, j) => (c.ariaPressed = String(i === j)));
            draw();
          },
        },
        el("img", { src, alt: "" }),
      );
      row.append(b);
    });
    panel.append(el("strong", { textContent: t }), row);
  });
  const mp3 = el("input", {
    type: "file",
    accept: ".mp3,audio/mpeg",
    onchange: () => {
      const f = mp3.files[0];
      if (!f) return;
      if (f.size > 5 * 1048576) {
        msg.textContent = "That song is over 5 MB. Choose a smaller MP3.";
        mp3.value = "";
        return;
      }
      SONG = f;
      preview();
    },
  });
  field("Song (MP3, up to 5 MB)", mp3);
  [
    ["title", "Song title"],
    ["artist", "Artist"],
  ].forEach(([k, t]) => {
    const i = el("input", {
      value: L[k],
      maxLength: 80,
      oninput: () => {
        L[k] = i.value;
        if (SONG) preview();
      },
    });
    field(t, i);
  });
  const preview = () => {
    const was = au && !au.paused;
    stop();
    vinyl(SONG);
    if (was) au.play();
  };
  const file = el("input", {
    type: "file",
    accept: "image/*",
    onchange: async () => {
      try {
        const b = await createImageBitmap(file.files[0]),
          r = Math.min(1, 360 / Math.max(b.width, b.height)),
          c = el("canvas", { width: b.width * r, height: b.height * r });
        c.getContext("2d").drawImage(b, 0, 0, c.width, c.height);
        L.photo = c.toDataURL("image/jpeg", 0.7);
        draw();
      } catch (e) {
        msg.textContent = "That picture couldn’t be read. Try a JPG or PNG.";
      }
    },
  });
  field("Photo", file);
  const tray = el(
    "div",
    { className: "pick" },
    ...STARS.map((src, i) =>
      el(
        "button",
        {
          ariaLabel: "Add star " + (i + 1),
          onclick: () => {
            if (L.stars.length < 30) {
              L.stars.push({ i, x: 15 + Math.random() * 70, y: 60 + Math.random() * 30 });
              draw();
            }
          },
        },
        el("img", { src, alt: "" }),
      ),
    ),
  );
  panel.append(
    el("strong", { textContent: "Star stickers" }),
    el("small", { textContent: "Tap to add, drag on the letter to move, double-tap to remove." }),
    tray,
    btn("Remove last sticker", () => {
      L.stars.pop();
      draw();
    }),
  );
  panel.append(
    btn("Seal the letter", () => seal(msg), "go"),
    msg,
    btn("Back", home),
  );
  draw = () => view.replaceChildren(envelope(), paper(true));
  draw();
  app.replaceChildren(el("div", { className: "studio" }, panel, view));
  if (SONG) preview();
}

/* ========== Codes and encryption ========== */

const enc = new TextEncoder();
const b64 = (u) => {
  let s = "";
  u.forEach((c) => (s += String.fromCharCode(c)));
  return btoa(s);
};
const unb = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
async function keys(code) {
  const h = new Uint8Array(await crypto.subtle.digest("SHA-256", enc.encode("id:" + code)));
  return {
    id: [...h.slice(0, 16)].map((x) => x.toString(16).padStart(2, "0")).join(""),
    key: await crypto.subtle.importKey(
      "raw",
      await crypto.subtle.digest("SHA-256", enc.encode("key:" + code)),
      "AES-GCM",
      false,
      ["encrypt", "decrypt"],
    ),
  };
}

/* ========== Sealing a letter ========== */

async function seal(msg) {
  if (busy) return;
  if (!L.body.trim()) {
    msg.textContent = "Write something in your letter first.";
    return;
  }
  busy = true;
  msg.textContent = SONG ? "Sealing and saving your song. Keep this page open…" : "Sealing…";
  L.chunks = 0;
  await dbReady;
  const abc = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  let code = [...crypto.getRandomValues(new Uint8Array(10))].map((n) => abc[n % 31]).join(""),
    long = false;
  try {
    if (!db) throw 0;
    const k = await keys(code);
    if (SONG) {
      const v = crypto.getRandomValues(new Uint8Array(12)),
        x = new Uint8Array(
          await crypto.subtle.encrypt({ name: "AES-GCM", iv: v }, k.key, await SONG.arrayBuffer()),
        );
      L.songIv = b64(v);
      L.chunks = Math.ceil(x.length / 150000);
      for (let n = 0; n < L.chunks; n++)
        await db
          .doc("songs/" + k.id + "-" + n)
          .set({ d: b64(x.subarray(n * 150000, (n + 1) * 150000)) });
    }
    const iv = crypto.getRandomValues(new Uint8Array(12)),
      data = await crypto.subtle.encrypt(
        { name: "AES-GCM", iv },
        k.key,
        enc.encode(JSON.stringify(L)),
      );
    await db.doc("letters/" + k.id).set({ iv: b64(iv), data: b64(new Uint8Array(data)) });
  } catch (e) {
    if (e?.code == "quota_exceeded") {
      busy = false;
      msg.textContent = "Song storage is full. Seal this letter without a song.";
      return;
    }
    long = true;
    code = "L." + b64(enc.encode(JSON.stringify({ ...L, photo: "", chunks: 0 })));
  }
  busy = false;
  stop();
  draw = () => {};
  const out = long
    ? el("textarea", { className: "code", rows: 6, readOnly: true, value: code })
    : el("p", { className: "code", textContent: code });
  app.replaceChildren(
    el(
      "div",
      { className: "center" },
      el("h1", { textContent: "sealed" }),
      envelope(),
      el("p", {
        textContent: long
          ? "A short code couldn’t be saved here, so this long code holds the letter itself (without the photo or MP3). Send all of it."
          : "Send this code and the link to this page to your person. Save it now, because it isn’t shown again.",
      }),
      out,
      btn(
        "Copy code",
        (e) =>
          navigator.clipboard.writeText(code).then(
            () => (e.target.textContent = "Copied"),
            () => (e.target.textContent = "Select the code to copy it"),
          ),
        "go",
      ),
      " ",
      btn("Write another", () => {
        L = blank();
        SONG = null;
        studio();
      }),
    ),
  );
}

/* ========== Opening a letter ========== */

async function open(code, msg) {
  if (!code) {
    msg.textContent = "Enter a code first.";
    return;
  }
  msg.textContent = "Looking for your letter…";
  try {
    let j,
      k,
      track = null;
    SONG = null;
    if (code.startsWith("L.")) j = new TextDecoder().decode(unb(code.slice(2)));
    else {
      await dbReady;
      if (!db) {
        msg.textContent = "Letters can’t be loaded in this view. Sign in to Claude and reload.";
        return;
      }
      k = await keys(code.toUpperCase().replace(/[^A-Z0-9]/g, ""));
      const s = await db.doc("letters/" + k.id).get();
      if (!s.exists) throw 0;
      const d = s.data();
      j = new TextDecoder().decode(
        await crypto.subtle.decrypt({ name: "AES-GCM", iv: unb(d.iv) }, k.key, unb(d.data)),
      );
    }
    L = { ...blank(), ...JSON.parse(j) };
    if (k && L.chunks > 0 && L.chunks <= 40) {
      msg.textContent = "Fetching your song…";
      try {
        let all = "";
        for (let n = 0; n < L.chunks; n++) {
          const c = await db.doc("songs/" + k.id + "-" + n).get();
          all += atob(c.data().d);
        }
        track = new Blob(
          [
            await crypto.subtle.decrypt(
              { name: "AES-GCM", iv: unb(L.songIv) },
              k.key,
              Uint8Array.from(all, (c) => c.charCodeAt(0)),
            ),
          ],
          { type: "audio/mpeg" },
        );
      } catch (e) {}
    }
    showSealed(track);
  } catch (e) {
    msg.textContent = "No letter opened with that code. Check it and try again.";
  }
}

/* ========== Receiving a letter: the scrapbook opening ========== */

function showSealed(track) {
  app.replaceChildren(
    el(
      "div",
      { className: "center" },
      el("h1", { textContent: "open when " + L.when }),
      el("p", { textContent: "Tap the envelope to break the seal." }),
      envelope(() => unfold(track)),
    ),
  );
}

// The letter rises out of the open envelope
function unfold(track) {
  if (track) {
    stop();
    vinyl(track);
    au.play().catch(() => {});
  } else play(L.music);
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return spread();

  const peek = el("div", { className: "peek" }, L.to ? "Dear " + L.to + "," : "Dear you,");
  const stage = el(
    "div",
    { className: "stage" },
    el("img", { src: OPEN, alt: "Your letter sliding out of its envelope" }),
    peek,
    el("img", { src: OPEN, alt: "", className: "pocket" }),
  );
  app.replaceChildren(stage);
  setTimeout(() => stage.classList.add("leaving"), 4000);
  setTimeout(() => stage.isConnected && spread(), 4800);
}

// The finished scrapbook page: pieces settle into place one by one
function spread() {
  const sheet = paper(false);
  const photo = sheet.querySelector(".pol");
  sheet
    .querySelectorAll("p")
    .forEach((p, i) => (p.style.animationDelay = [1.2, 2.2, 3.6][i] + "s"));
  sheet.querySelectorAll(".stk").forEach((s, i) => (s.style.animationDelay = 4.8 + i * 0.25 + "s"));

  const page = el(
    "div",
    { className: "spread" + (photo ? " has-photo" : "") },
    el("img", { className: "behind", src: SHUT, alt: "" }),
    sheet,
    el("span", { className: "tape" }),
    el("img", { className: "dropped-seal", src: SEALS[L.seal] || SEALS[0], alt: "" }),
  );
  if (photo) page.append(photo);

  const close = btn("Close letter", () => {
    L = blank();
    home();
  });
  const music = btn("Stop music", () => (au ? au.pause() : stop()));
  app.replaceChildren(page, el("p", { className: "row after" }, music, close));
}

/* ========== Start ========== */

home();
