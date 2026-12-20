// Short, gesture-unlocked Foley and cartoon effects. All sounds are disposable.
(() => {
  "use strict";
  let ctx, output, noise, enabled = true;
  const live = new Set();

  function unlock() {
    if (!enabled) return;
    try {
      if (!ctx || ctx.state === "closed") {
        const Audio = window.AudioContext || window.webkitAudioContext;
        if (!Audio) return;
        ctx = new Audio();
        output = ctx.createGain();
        output.gain.value = .52;
        output.connect(ctx.destination);
        noise = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * .65), ctx.sampleRate);
        const data = noise.getChannelData(0);
        for (let i = 0; i < data.length; i++) data[i] = 2 * Math.random() - 1;
      }
      if (ctx.state !== "running") ctx.resume().catch(() => {});
    } catch (_) { ctx = null; }
  }

  function setEnabled(value) {
    enabled = !!value;
    if (!enabled) {
      for (const node of live) {
        try { node.stop(); } catch (_) {}
      }
      live.clear();
    }
  }

  // A filtered puff or a rapidly bending impact, with a soft attack and tail.
  function hit(kind, from, to, length, level, delay = 0, attack = .003) {
    const t = ctx.currentTime + delay;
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
    env.gain.exponentialRampToValueAtTime(.0001, t + length);
    shape.connect(env);
    env.connect(output);
    live.add(source);
    source.onended = () => {
      live.delete(source);
      source.disconnect();
      if (air) shape.disconnect();
      env.disconnect();
    };
    if (air) source.start(t, Math.random() * .15);
    else source.start(t);
    source.stop(t + length + .005);
  }

  const sounds = {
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
      hit("noise", 850, 4750, .30, .35, 0, .1);
      hit("triangle", 620, 130, .092, .36, .105);
      hit("noise", 4200, 690, .15, .45, .11);
    },
    perfect() {
      hit("noise", 1200, 7100, .28, .42, 0, .06);
      hit("sine", 530, 2210, .17, .30, 0, .014);
    }
  };

  function play(name) {
    if (!enabled || !ctx || ctx.state === "closed" || live.size >= 24) return;
    try {
      if (Object.prototype.hasOwnProperty.call(sounds, name)) sounds[name]();
    } catch (_) { /* A blocked audio device should never interrupt a run. */ }
  }

  window.SFX = { unlock, setEnabled, play };
})();
