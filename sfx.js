// Trash Panda 4 • original swung score and one-shot cartoon Foley.
// Only unlock() may open an audio device. The clock and scheduled notes are
// discarded at every scene cut or interruption, including background tabs.
(() => {
  "use strict";
  let ctx, output, noise, enabled = true, musicOn = true, sceneName = "home";
  let clock = null, nextBeat = 0, pulse = 0, away = false;
  const fx = new Set(), band = new Set();
  const hidden = () => away || document.hidden;
  function silence(parts) {
    for (const node of parts) {
      try { node.stop(); } catch (_) {}
      node.disconnect();
    }
    parts.clear();
  }
  function stopScore() {
    if (clock !== null) clearTimeout(clock);
    clock = null;
    silence(band);
  }
  function hush() { stopScore(); silence(fx); }
  function unlock() {
    if (!enabled || hidden()) return;
    try {
      if (!ctx || ctx.state === "closed") {
        const Audio = window.AudioContext || window.webkitAudioContext;
        if (!Audio) return;
        hush();
        const device = ctx = new Audio();
        output = ctx.createGain();
        output.gain.value = .52;
        output.connect(ctx.destination);
        noise = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * .65), ctx.sampleRate);
        const data = noise.getChannelData(0);
        for (let i = 0; i < data.length; i++) data[i] = 2 * Math.random() - 1;
        ctx.onstatechange = () => {
          if (ctx !== device) return;
          if (ctx.state !== "running") hush();
          else startScore();
        };
      }
      if (ctx.state !== "running") ctx.resume().then(startScore).catch(() => {});
      else startScore();
    } catch (_) { hush(); }
  }
  function setEnabled(value) {
    enabled = !!value;
    if (!enabled) hush();
    else startScore();
  }
  function music(value) {
    musicOn = !!value;
    if (!musicOn) stopScore();
    else startScore();
  }
  function scene(name) {
    if (name === sceneName || !Object.hasOwn(tempi, name)) return;
    stopScore();
    if (name === "pause") silence(fx);
    sceneName = name;
    startScore();
  }
  document.addEventListener("visibilitychange", () => hidden() ? hush() : startScore());
  window.addEventListener("pagehide", () => { away = true; hush(); });
  window.addEventListener("pageshow", () => { away = false; startScore(); });

  // Filtered noise, plucked notes and glissandi all share one disposable envelope.
  function voice(parts, t, kind, from, to, length, level, attack = .003) {
    const air = kind === "noise";
    const source = air ? ctx.createBufferSource() : ctx.createOscillator();
    const shape = air ? ctx.createBiquadFilter() : source;
    if (air) {
      source.buffer = noise;
      shape.type = "bandpass";
      shape.Q.value = .8;
      source.connect(shape);
    } else source.type = kind;
    shape.frequency.setValueAtTime(from, t);
    shape.frequency.exponentialRampToValueAtTime(to, t + length);
    const env = ctx.createGain();
    env.gain.setValueAtTime(0, t);
    env.gain.linearRampToValueAtTime(level, t + attack);
    if (parts === band && !air) env.gain.exponentialRampToValueAtTime(level * .34, t + length * .47);
    env.gain.exponentialRampToValueAtTime(.0001, t + length);
    shape.connect(env);
    env.connect(output);
    parts.add(source);
    source.onended = () => {
      parts.delete(source);
      source.disconnect();
      if (air) shape.disconnect();
      env.disconnect();
    };
    if (air) source.start(t, Math.random() * .14);
    else source.start(t);
    source.stop(t + length + .005);
  }
  const hit = (kind, a, b, len, vol, delay = 0, atk) =>
    voice(fx, ctx.currentTime + delay, kind, a, b, len, vol, atk);
  const hz = pitch => 440 * 2 ** ((pitch - 69) / 12);
  function chime(notes, spacing = .055, gain = .18) {
    notes.forEach((n, i) => {
      const f = hz(n);
      hit("sine", f * 1.015, f, .30, gain, i * spacing, .006);
      hit("sine", f * 2.98, f * 3, .12, gain * .26, i * spacing);
    });
  }

  // Eight bars of D minor in swung eighths. The upright walks chromatically
  // into each chord change; a second pizzicato phrase answers the first.
  const tempi = {home: 122, play: 112, sprint: 172, pause: 0, result: 104};
  const walking = [
    [38,45,50,39], [40,47,45,49], [38,45,50,44], [43,50,53,47],
    [46,53,50,44], [45,52,49,45], [38,45,50,41], [40,47,45,37]
  ];
  const melody = [
    [0,0,0,69,72,74,0,0], [0,71,0,67,0,64,61,0],
    [62,0,0,65,69,0,0,72], [71,0,0,0,0,0,0,69],
    [70,0,74,0,77,74,0,0], [0,76,0,73,69,0,67,0],
    [65,0,0,64,62,0,0,0], [0,0,0,67,0,64,61,0]
  ];
  const answer = [
    [0,0,0,65,69,72,0,74], [76,0,74,0,73,0,0,69],
    [0,0,0,62,65,0,0,69], [67,0,0,71,74,0,0,0],
    [0,0,0,74,77,0,0,74], [76,0,0,73,69,0,0,0],
    [0,65,0,64,62,0,0,0], [0,0,0,0,57,0,61,0]
  ];
  function beat(t, i, quarter) {
    const bar = (i >> 3) % 8, step = i % 8;
    const chase = sceneName === "sprint", quiet = sceneName === "play";
    const level = quiet ? .72 : sceneName === "result" ? .58 : 1;
    const note = (n, type, vol, length, bend = 1) => {
      const f = hz(n);
      voice(band, t, type, f * bend, f, length * quarter, vol * level, .005);
    };
    const bass = walking[bar][step >> 1];
    if (!(step % 2) && (chase || step !== 2 || bar % 2 === 1)) {
      note(bass, "triangle", .145, .73, 1.023);
      note(bass + 12, "sine", .073, .47);
    } else if (chase && step % 2) {
      note(bass + 12, "triangle", .091, .34);
    }
    const pitch = (i < 64 ? melody : answer)[bar][step];
    if (pitch) {
      note(pitch, "triangle", chase ? .107 : .09, step % 2 ? .47 : .69, 1.007);
      note(pitch + 12, "sine", .031, .29);
    }
    if (step === 2 || step === 6) {
      voice(band, t, "triangle", 720, 315, .065, .07 * level);
      voice(band, t, "noise", 3600, 720, .096, .13 * level);
    } else if (step % 2 && (!quiet || step === 3)) {
      voice(band, t, "noise", 6500, 3800, .075, .085 * level, .008);
    } else if (chase && step % 4 === 0) {
      voice(band, t, "sine", 155, 52, .17, .16);
    }
  }
  function canPlay() {
    return enabled && musicOn && !hidden() && tempi[sceneName] && ctx?.state === "running";
  }
  function schedule() {
    clock = null;
    if (!canPlay()) return;
    const quarter = 60 / tempi[sceneName];
    // A small audio-clock lookahead keeps the syncopation on time on slow
    // screens. Never cram missed notes together after a long frame.
    const now = ctx.currentTime;
    if (nextBeat < now) nextBeat = now + .012;
    try {
      while (nextBeat < now + .13) {
        beat(nextBeat, pulse, quarter);
        const swing = sceneName === "sprint" ? .545 : .59;
        nextBeat += quarter * (pulse % 2 ? 1 - swing : swing);
        pulse = (pulse + 1) % 128;
      }
      clock = setTimeout(schedule, 54);
    } catch (_) { stopScore(); }
  }
  function startScore() {
    if (clock !== null || !canPlay()) return;
    nextBeat = ctx.currentTime + .012;
    pulse = 0;
    schedule();
  }

  const sounds = {
    go() { chime([74, 81, 86], .052); hit("noise", 220, 2200, .28, .39, 0, .05); },
    dodge() { hit("noise", 360, 3850, .17, .34, 0, .026); hit("sine", 520, 990, .095, .14); },
    slide() { hit("noise", 2700, 320, .45, .43, 0, .05); hit("triangle", 470, 140, .28, .17, 0, .038); },
    snack() { chime([79, 86], .045, .17); hit("noise", 3400, 450, .12, .2); },
    hit() { sounds.thud(); hit("triangle", 380, 45, .29, .32); hit("noise", 5100, 990, .14, .22, .05); },
    dive() { hit("noise", 2400, 180, .42, .41, 0, .038); chime([74, 77, 81, 86], .072); },
    thud() { hit("sine", 165, 51, .22, .5); hit("noise", 1100, 280, .19, .41); },
    slidewhistle() { hit("sine", 430, 1460, .38, .29, 0, .20); hit("sine", 1450, 205, .44, .26, .33, .026); },
    bark() { sounds.dog(); },
    siren() { for (const t of [0, .29]) { hit("triangle", 450, 920, .17, .18, t, .09); hit("triangle", 920, 450, .17, .17, t + .14, .062); } },
    bonk() { hit("triangle", 730, 175, .18, .38); hit("sine", 1540, 430, .37, .22, .018); },
    flash() { hit("noise", 6200, 1000, .13, .38); chime([86, 93], .03, .115); },
    spin() { for (const t of [0, .092]) hit("noise", 410, 3250, .2, .28, t, .042); },
    roll() { for (let k=0; k<6; k++) hit("triangle", 245 + 22*k, 89, .091, .17 + .02*k, k*(.065-.003*k)); },
    trap() { hit("noise", 3300, 730, .065, .51); hit("triangle", 1310, 450, .14, .23, .024); },
    lights() { hit("noise", 5800, 710, .065, .45); hit("triangle", 390, 55, .35, .30, .028); },
    mischief() { chime([69, 72, 74, 73], .082, .15); },
    grill() { hit("noise", 4700, 1200, .46, .46, 0, .05); hit("noise", 7100, 760, .25, .36, .08); },
    dog() { for (const t of [0, .18]) { hit("triangle", 340, 135, .13, .29, t, .023); hit("noise", 740, 330, .15, .33, t); } },
    phone() { for (const t of [0, .16]) { hit("triangle", 1650, 1610, .12, .13, t, .009); hit("sine", 1681, 1640, .12, .12, t, .008); } },
    tap() {
      hit("sine", 480, 132, .09, .36);
      hit("noise", 4500, 950, .05, .20);
    },
    start() {
      hit("noise", 280, 3250, .27, .52, 0, .065);
      hit("sine", 530, 90, .16, .44, .095);
    },
    reach() {
      hit("noise", 410, 2250, .24, .30, 0, .046);
    },
    pickup() {
      hit("sine", 390 + Math.random() * 100, 1480, .105, .30, 0, .012);
      hit("noise", 3700, 980, .07, .17);
    },
    swipe() {
      hit("noise", 3300, 250, .22, .48, 0, .035);
    },
    bank() {
      chime([74, 81], .05, .14);
      hit("sine", 335, 65, .17, .49, 0, .006);
      hit("noise", 1850, 440, .115, .42);
      hit("noise", 3850, 1120, .085, .25, .045);
    },
    warn() {
      hit("triangle", 320, 1140, .215, .31, 0, .033);
      hit("noise", 950, 2700, .17, .22, 0, .021);
    },
    peek() {
      hit("noise", 630, 3640, .12, .31, 0, .022);
      hit("sine", 620, 170, .073, .30, .038);
    },
    caught() {
      hit("triangle", 310, 43, .46, .55, 0, .02);
      hit("noise", 2300, 145, .37, .70);
      hit("sine", 150, 54, .30, .42);
    },
    camera() {
      hit("noise", 5300, 1400, .067, .55);
      hit("triangle", 360, 95, .058, .25, .01);
      hit("noise", 1200, 4050, .15, .25, .026, .03);
      hit("noise", 3600, 550, .09, .48, .10);
      hit("sine", 295, 105, .065, .31, .106);
    },
    unlock() {
      chime([74, 77, 81, 86], .064, .16);
      hit("noise", 850, 4750, .30, .35, 0, .1);
      hit("triangle", 620, 130, .092, .36, .105);
      hit("noise", 4200, 690, .15, .45, .11);
    },
    perfect() {
      chime([81, 86], .058, .19);
      hit("noise", 1200, 7100, .28, .42, 0, .06);
      hit("sine", 530, 2210, .17, .30, 0, .014);
    }
  };

  function play(name) {
    // A suspended clock freezes at a single timestamp. Dropping sounds while
    // interrupted avoids a pile-up of missed cues on the next user gesture.
    if (!enabled || hidden() || ctx?.state !== "running" || fx.size >= 32) return;
    try {
      if (Object.hasOwn(sounds, name) && typeof sounds[name] === "function") sounds[name]();
    } catch (_) { /* Keep the game playable with blocked audio. */ }
  }
  window.SFX = { unlock, setEnabled, play, music, scene };
})();
