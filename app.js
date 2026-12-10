/* Voz: laboratorio de pronunciación con reconocimiento en el dispositivo. */
(function () {
  "use strict";
  const D = window.VOZ_DATA, C = window.VOZ_CONF || { words: {}, pairRule: {} };
  const M = window.VozMouth, CV = window.VOZ_CONVOS;
  const X = window.VOZ_EXTRA || { TRICKS: {}, EAR: {}, HARD: [] };
  const PL = window.VOZ_PLUS || { MISSIONS: [], QHELP: [], QFIX: [], KINDS: [], genScene: () => null, STRESS: [], INTO: [], CS: [], EARX: {}, TWIST: [], PATH: [] };
  const SND = window.VOZ_SOUNDS || { GUIDES: {}, GROUPS: [], BY_ISSUE: {}, BY_RULE: {}, HINT: {} };
  /* diccionario de pronunciación (se baja la primera vez que hace falta) */
  let DICT = null, dictP = null;
  function loadDict() { if (DICT) return Promise.resolve(DICT); if (!dictP) dictP = fetch("dict.json").then((r) => (r.ok ? r.json() : {})).then((d) => (DICT = d)).catch(() => (DICT = {})); return dictP; }
  const cleanW = (w) => String(w || "").toLowerCase().replace(/[’`]/g, "'").replace(/[^a-z']/g, "").replace(/^'+|'+$/g, "");
  function pronOf(w) { w = cleanW(w); return (DICT && DICT[w]) || (C.prons && C.prons[w] ? C.prons[w] : null); }
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const app = $("#app");
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const pick = (a) => a[Math.floor(Math.random() * a.length)];

  /* ---------- íconos ---------- */
  const sv = (p) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  const I = {
    mic: sv('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>'),
    stop: sv('<rect x="7" y="7" width="10" height="10" rx="2" fill="currentColor"/>'),
    play: sv('<path d="M7 5l12 7-12 7z" fill="currentColor" stroke="none"/>'),
    speaker: sv('<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16 9a3.5 3.5 0 0 1 0 6M18.5 6.5a7 7 0 0 1 0 11"/>'),
    me: sv('<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>'),
    back: sv('<path d="M15 5l-7 7 7 7"/>'),
    gear: sv('<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>'),
    home: sv('<path d="M4 11l8-7 8 7v9a1 1 0 0 1-1 1h-5v-6h-4v6H5a1 1 0 0 1-1-1z"/>'),
    pairs: sv('<circle cx="9" cy="12" r="6"/><circle cx="15" cy="12" r="6"/>'),
    text: sv('<path d="M4 6h16M4 12h16M4 18h10"/>'),
    repeat: sv('<path d="M17 2l3 3-3 3"/><path d="M4 11V9a4 4 0 0 1 4-4h12M7 22l-3-3 3-3"/><path d="M20 13v2a4 4 0 0 1-4 4H4"/>'),
    chat: sv('<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1.1-4.6A8 8 0 1 1 21 12z"/>'),
    flame: sv('<path d="M12 22c4 0 7-2.7 7-7 0-4-3-6-4-9-1 2-2 3-4 3 0-2-1-4-3-6 0 4-3 6-3 11 0 4.3 3 8 7 8z"/>'),
    check: sv('<path d="M5 12l5 5 9-10"/>'),
    retry: sv('<path d="M4 4v6h6"/><path d="M20 12a8 8 0 0 1-14.9 4M4.6 10A8 8 0 0 1 20 12"/>'),
    next: sv('<path d="M9 5l7 7-7 7"/>'),
    copy: sv('<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>'),
    down: sv('<path d="M12 4v12M6 11l6 6 6-6M5 20h14"/>'),
    shield: sv('<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/>'),
    mouth: sv('<path d="M3 12c2.5-3.5 5.5-5 9-3 3.5-2 6.5-.5 9 3-2.5 4-5.5 6-9 6s-6.5-2-9-6z"/><path d="M3 12h18"/>'),
    camera: sv('<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>'),
    close: sv('<path d="M6 6l12 12M18 6L6 18"/>'),
    bulb: sv('<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V17h5v-1.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z"/>'),
    eye: sv('<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'),
    spark: sv('<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>'),
    key: sv('<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M17 6l3 3M14 9l2 2"/>'),
    ear: sv('<path d="M6.5 9a5.5 5.5 0 1 1 11 0c0 2.6-1.6 3.7-2.8 5.1-.9 1-1.1 2.2-1.5 3.3A2.6 2.6 0 0 1 8.4 18"/><path d="M9.5 9.3a2.5 2.5 0 0 1 5 0c0 1.3-1.2 1.7-1.7 2.7"/>'),
    search: sv('<circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5"/>'),
    chart: sv('<path d="M4 19V5M4 19h16"/><path d="M7 15l4-4 3 3 5-6"/>'),
    book: sv('<path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z"/><path d="M5 17a3 3 0 0 1 3-3h11"/>'),
    target: sv('<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/>'),
    wave: sv('<path d="M3 15c3 0 3-8 6-8s3 10 6 10 3-6 6-6"/>'),
    route: sv('<circle cx="6" cy="19" r="2"/><circle cx="18" cy="5" r="2"/><path d="M6 17V9a4 4 0 0 1 4-4h6"/>'),
    link: sv('<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>'),
    stress: sv('<circle cx="5" cy="14" r="2"/><circle cx="12" cy="11" r="4"/><circle cx="19" cy="14" r="2"/>'),
    ext: sv('<path d="M14 4h6v6M20 4l-9 9M18 14v6H4V6h6"/>')
  };

  /* ---------- progreso guardado ---------- */
  const KEY = "voz-v1";
  const DEF = { settings: { model: "whisper-base", accent: "US", rate: 0.9 }, contrasts: {}, series: {}, rules: {}, days: {}, hist: [], free: 0, tipSeen: false };
  function load() {
    try { const s = JSON.parse(localStorage.getItem(KEY) || "null"); if (!s) return JSON.parse(JSON.stringify(DEF)); const o = Object.assign(JSON.parse(JSON.stringify(DEF)), s); o.settings = Object.assign({}, DEF.settings, s.settings || {}); return o; }
    catch (e) { return JSON.parse(JSON.stringify(DEF)); }
  }
  let ST = load();
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(ST)); } catch (e) { try { ST.hist = ST.hist.slice(0, 120); ST.diags = (ST.diags || []).slice(0, 12); ST.book = (ST.book || []).slice(0, 150); localStorage.setItem(KEY, JSON.stringify(ST)); } catch (e2) {} } };
  const dkey = (d) => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  const markDay = (cat) => { const k = dkey(new Date()); ST.days[k] = (ST.days[k] || 0) + 1; ST.xp = (ST.xp || 0) + 2; const t = today(), c = cat || "pron"; t[c] = (t[c] || 0) + 1; cntInc(c); if (c !== "conv") wkInc(c); medalCheck(); chalCheck(); };
  function streak() { let n = 0; const d = new Date(); if (!ST.days[dkey(d)]) d.setDate(d.getDate() - 1); while (ST.days[dkey(d)]) { n++; d.setDate(d.getDate() - 1); } return n; }
  function logHist(k, s, extra) { ST.hist.unshift(Object.assign({ t: Date.now(), k, s }, extra || {})); ST.hist = ST.hist.slice(0, 300); ST.xp = (ST.xp || 0) + (XPK[k] || 0); if (k === "conv" || k === "ai") wkInc("conv"); else if (k === "gramset" && s >= 50) wkInc("gramset"); else if (k === "voc" && s >= 60) wkInc("voc"); markDay(CATK[k] || "pron"); save(); }
  const RULE_C = { IH_IY: "ih_iy", IY_IH: "ih_iy", V_B: "v_b", B_V: "v_b", HH_0: "h", HH_ADD: "h", Y_JH: "y", Y_SH: "y", JH_Y: "y", SH_Y: "y", SH_CH: "sh_ch", CH_SH: "sh_ch", TH_T: "th", TH_S: "th", TH_F: "th", T_TH: "th", S_TH: "th", F_TH: "th", DH_D: "dh", D_DH: "dh", AE_EH: "ae", AE_AH: "ae", AH_AE: "ae", EH_AE: "ae", AH_AA: "ae", AA_AH: "ae", UH_UW: "uh_uw", UW_UH: "uh_uw", Z_S: "z_s", S_Z: "z_s", S_0: "z_s", ED_0: "ed", ED_ADD: "ed" };
  function cStat(id) { return ST.contrasts[id] || (ST.contrasts[id] = { n: 0, ok: 0, recent: [] }); }
  function acc(id) { const s = ST.contrasts[id]; if (!s || !s.recent.length) return null; return Math.round(100 * s.recent.reduce((a, b) => a + b, 0) / s.recent.length); }
  function likelyIssue(word) {
    const w = String(word).toLowerCase().replace(/[^a-z']/g, ""), raw = pronOf(w), pr = raw ? raw.replace(/\d/g, "").split(" ") : null;
    if (!pr) return "GENERIC";
    const has = (x) => pr.includes(x), n = pr.length;
    if (pr[0] === "S" && /^(P|T|K|M|N|L|W)$/.test(pr[1] || "") && w[0] === "s") return "S_CLUSTER";
    if (has("TH")) return "TH";
    if (has("DH")) return "DH";
    if (has("V")) return "V";
    if (pr[0] === "HH") return "H";
    if (pr[0] === "Y") return "Y";
    if (has("IH")) return "IH";
    if (has("AE")) return "AE";
    if (pr[n - 1] === "Z" && /s$/.test(w)) return "Z";
    if (/ed$/.test(w) && /^(T|D)$/.test(pr[n - 1])) return "ED";
    if (has("SH")) return "SH";
    if (has("CH")) return "CH";
    if (has("NG")) return "NG";
    if (has("ER")) return "ER";
    if (has("R")) return "R";
    if (has("W")) return "W";
    if (has("AH")) return "AH";
    if (has("IY")) return "IY";
    return "GENERIC";
  }
  function tipFor(rule, word, alt) { const t = D.TIPS[rule] || D.TIPS.ANY; return t.replace(/\{word\}/g, word).replace(/\{alt\}/g, alt); }
  const MODELS = { "whisper-tiny": { name: "Rápido", mb: 70, desc: "Más liviano y más rápido, pero se equivoca más con los acentos." }, "whisper-base": { name: "Preciso", mb: 105, desc: "Entiende mejor los acentos. Tarda unos segundos más en analizar." } };

  /* ---------- voz modelo ---------- */
  const TTS = {
    voices: [],
    init() {
      if (!("speechSynthesis" in window)) return;
      const f = () => { try { this.voices = speechSynthesis.getVoices().filter((v) => /^en/i.test(v.lang)); } catch (e) {} };
      f(); try { speechSynthesis.addEventListener("voiceschanged", f); } catch (e) {}
    },
    pick(o) {
      o = o || {};
      if (ST.settings.voice && !o.tone && !(o.accent && o.accent !== ST.settings.accent)) { const mine = this.voices.find((v) => v.name === ST.settings.voice); if (mine) return mine; }
      const want = (o.accent || ST.settings.accent) === "UK" ? /en[-_]GB/i : /en[-_]US/i;
      const loc = this.voices.filter((v) => v.localService !== false), base = loc.length ? loc : this.voices;
      const pool = base.filter((v) => want.test(v.lang)), p = pool.length ? pool : base;
      const good = /premium|enhanced|natural|neural|siri|google/i;
      if (o.tone) {
        const g = o.tone === "f" ? /samantha|ava|allison|susan|victoria|karen|moira|serena|jenny|aria|libby|sonia|kate|zira|\bfemale\b|emma|olivia|joanna|salli|kimberly|amy|fiona|tessa|nicky|martha|catherine/i : /daniel|alex|fred|\btom\b|aaron|arthur|\bguy\b|ryan|\bmale\b|david|mark|james|oliver|george|brian|matthew|justin|eric|evan|nathan|reed|rocko/i;
        const c = p.filter((v) => g.test(v.name));
        if (c.length) return c.find((v) => good.test(v.name)) || c[0];
      }
      return p.find((v) => /premium|enhanced|natural|neural|siri|google|samantha|ava|allison|serena|daniel|jenny|aria|libby/i.test(v.name)) || p[0] || null;
    },
    /* Algunos navegadores se tragan el audio si se cancela y se habla al toque, si la voz elegida
       falla o si el sintetizador quedó en pausa. Por eso: pausa corta tras cancelar, resume() y un
       reintento con la voz por defecto si a los 1,6 s no arrancó. «Lento» es lento de verdad:
       velocidad 0,5 y, en frases largas, de a grupos de palabras con un respiro entre medio. */
    seq: 0, cur: null,
    say(text, rate, o) {
      if (!("speechSynthesis" in window)) { toast("Este navegador no tiene voces en inglés."); return Promise.resolve(); }
      const ss = speechSynthesis, token = ++this.seq;
      if (!this.voices.length) this.init();
      const slow = rate != null && rate < 0.85;
      const r = slow ? 0.5 : rate || ST.settings.rate;
      const words = String(text).trim().split(/\s+/);
      let parts = [String(text)];
      if (slow && words.length > 3 && !(o && o.whole)) {
        parts = [];
        String(text).split(/(?<=[,.!?;:])\s+/).forEach((seg) => { const w = seg.split(/\s+/); for (let i = 0; i < w.length; i += 3) parts.push(w.slice(i, i + 3).join(" ")); });
      }
      const run = async () => {
        for (let i = 0; i < parts.length; i++) {
          if (token !== this.seq) return;
          await this.one(parts[i], r, o, false);
          if (slow && i < parts.length - 1) await new Promise((z) => setTimeout(z, 260));
        }
      };
      const busy = ss.speaking || ss.pending;
      if (busy) { try { ss.cancel(); } catch (e) {} }
      try { ss.resume(); } catch (e) {}
      return busy ? new Promise((res) => setTimeout(() => run().then(res), 120)) : run();
    },
    one(text, r, o, retry) {
      return new Promise((res) => {
        const ss = speechSynthesis, u = new SpeechSynthesisUtterance(text), v = retry ? null : this.pick(o);
        if (v) { u.voice = v; u.lang = v.lang; } else u.lang = ((o && o.accent) || ST.settings.accent) === "UK" ? "en-GB" : "en-US";
        if (o && o.pitch) u.pitch = o.pitch;
        u.rate = r; this.cur = u;
        let started = false, done = false, t1 = 0, t2 = 0;
        const fin = () => { if (done) return; done = true; clearTimeout(t1); clearTimeout(t2); document.documentElement.classList.remove("tts-on"); res(); };
        const again = () => { if (done) return; done = true; clearTimeout(t1); clearTimeout(t2); try { ss.cancel(); } catch (e) {} setTimeout(() => this.one(text, r, o, true).then(res), 120); };
        u.onstart = () => { started = true; document.documentElement.classList.add("tts-on"); };
        u.onend = fin;
        u.onerror = (e) => { if (!started && !retry && e && e.error !== "interrupted" && e.error !== "canceled") again(); else fin(); };
        ss.speak(u);
        t1 = setTimeout(() => { if (!started && !ss.speaking && !retry) again(); }, 1600);
        t2 = setTimeout(fin, Math.max(4000, String(text).length * 140 / r + 1500));
      });
    },
    stop() { try { speechSynthesis.cancel(); } catch (e) {} document.documentElement.classList.remove("tts-on"); }
  };

  /* ---------- micrófono ---------- */
  function concat(chunks) { let n = 0; chunks.forEach((c) => (n += c.length)); const o = new Float32Array(n); let k = 0; chunks.forEach((c) => { o.set(c, k); k += c.length; }); return o; }
  function resample(a, from, to) {
    if (from === to) return a;
    const r = from / to, n = Math.floor(a.length / r), out = new Float32Array(n), h = Math.max(0, Math.floor(r / 2));
    for (let i = 0; i < n; i++) { const c = Math.floor(i * r); let s = 0, k = 0; for (let j = c - h; j <= c + h; j++) if (j >= 0 && j < a.length) { s += a[j]; k++; } out[i] = k ? s / k : 0; }
    return out;
  }
  const Mic = {
    ctx: null, stream: null, src: null, node: null, sink: null, wl: null, state: "idle", level: 0, finish: null, onChunk: null,
    audioCtx() { const AC = window.AudioContext || window.webkitAudioContext; if (!this.ctx) this.ctx = new AC(); return this.ctx; },
    async open() {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw { code: "nomic" };
      const ctx = this.audioCtx();
      if (ctx.state !== "running") { try { await ctx.resume(); } catch (e) {} }
      this.stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1 } });
      this.src = ctx.createMediaStreamSource(this.stream);
      this.sink = ctx.createGain(); this.sink.gain.value = 0; this.sink.connect(ctx.destination);
      if (this.wl === null) {
        this.wl = false;
        if (ctx.audioWorklet && window.AudioWorkletNode) {
          try {
            const code = 'class R extends AudioWorkletProcessor{constructor(){super();this.b=new Float32Array(1024);this.n=0}process(i){const c=i[0]&&i[0][0];if(c){for(let k=0;k<c.length;k++){this.b[this.n++]=c[k];if(this.n===1024){this.port.postMessage(this.b.slice(0));this.n=0}}}return true}}registerProcessor("voz-rec",R);';
            await ctx.audioWorklet.addModule(URL.createObjectURL(new Blob([code], { type: "application/javascript" })));
            this.wl = true;
          } catch (e) { this.wl = false; }
        }
      }
      if (this.wl) { this.node = new AudioWorkletNode(ctx, "voz-rec"); this.node.port.onmessage = (e) => this.onChunk && this.onChunk(e.data); }
      else { this.node = ctx.createScriptProcessor(4096, 1, 1); this.node.onaudioprocess = (e) => this.onChunk && this.onChunk(new Float32Array(e.inputBuffer.getChannelData(0))); }
      this.src.connect(this.node); this.node.connect(this.sink);
    },
    close() {
      try { this.src && this.src.disconnect(); } catch (e) {}
      try { this.node && this.node.disconnect(); } catch (e) {}
      try { this.sink && this.sink.disconnect(); } catch (e) {}
      if (this.node && this.node.port) this.node.port.onmessage = null;
      this.node = null; this.src = null; this.onChunk = null;
      if (this.stream) this.stream.getTracks().forEach((t) => t.stop());
      this.stream = null;
    },
    /* Graba hasta que hay silencio después de hablar, o hasta el máximo. */
    async record(o) {
      await this.open();
      if (o.onStart) o.onStart();
      const rate = this.ctx.sampleRate, buf = [];
      let t = 0, speech = false, lastVoice = 0, floor = 0.003; const early = [];
      this.state = "rec";
      return new Promise((resolve) => {
        this.finish = (reason) => {
          if (this.state !== "rec") return;
          this.state = "idle"; this.level = 0;
          const a = concat(buf); this.close();
          resolve({ audio: resample(a, rate, 16000), reason, speech });
        };
        this.onChunk = (c) => {
          if (this.state !== "rec") return;
          buf.push(c); t += c.length / rate;
          let s = 0; for (let i = 0; i < c.length; i++) s += c[i] * c[i];
          const rms = Math.sqrt(s / c.length); this.level = rms;
          if (t < 0.25) { early.push(rms); const so = early.slice().sort((x, y) => x - y); floor = Math.max(0.002, so[Math.floor(so.length / 2)]); }
          const th = Math.max(0.008, floor * 3);
          if (t > 0.25 && rms > th) { speech = true; lastVoice = t; }
          if (speech && t - lastVoice > o.silence) this.finish("silence");
          else if (!speech && t > o.wait) this.finish("nospeech");
          else if (t > o.max) this.finish("max");
        };
      });
    },
    stop() { if (this.finish) this.finish("manual"); },
    chime(good) {
      try { if (ST.settings.haptics !== false && navigator.vibrate) navigator.vibrate(good ? 18 : [35, 50, 35]); } catch (e) {}
      try {
        const ctx = this.audioCtx(); ctx.resume();
        const t = ctx.currentTime, g = ctx.createGain(); g.connect(ctx.destination);
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.12, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + (good ? 0.42 : 0.3));
        const notes = good ? [659.25, 987.77] : [329.63];
        notes.forEach((f, i) => { const o = ctx.createOscillator(); o.type = "sine"; o.frequency.value = f; o.connect(g); o.start(t + i * 0.09); o.stop(t + 0.45); });
      } catch (e) {}
    },
    play(a) {
      const ctx = this.audioCtx(); try { ctx.resume(); } catch (e) {}
      const b = ctx.createBuffer(1, a.length, 16000); b.getChannelData(0).set(a);
      const s = ctx.createBufferSource(); s.buffer = b; s.connect(ctx.destination); s.start();
      return new Promise((r) => { s.onended = r; });
    }
  };

  /* ---------- reconocedor (en un worker) ---------- */
  const Eng = {
    w: null, main: null, mainChain: Promise.resolve(), mainTried: false, status: "idle", loaded: 0, total: 0, err: null, seq: 0, pend: new Map(), subs: new Set(), ready: null, res: null, rej: null, model: null,
    sub(f) { this.subs.add(f); return () => this.subs.delete(f); },
    emit() { this.subs.forEach((f) => { try { f(); } catch (e) {} }); },
    start() {
      if (this.ready && (this.status === "loading" || this.status === "ready") && this.model === ST.settings.model) return this.ready;
      if (this.model !== ST.settings.model) { if (this.w) { this.w.terminate(); this.w = null; } this.main = null; this.mainTried = false; }
      this.model = ST.settings.model; this.status = "loading"; this.err = null; this.loaded = 0; this.total = 0; this.emit();
      this.ready = new Promise((res, rej) => {
        this.res = res; this.rej = rej;
        try {
          if (!this.w) {
            this.w = new Worker("worker.js", { type: "module" });
            this.w.onmessage = (e) => this.onmsg(e.data);
            this.w.onerror = (e) => { e.preventDefault && e.preventDefault(); this.fail((e && e.message) || "El reconocedor no pudo arrancar."); };
          }
          this.w.postMessage({ type: "load", model: this.model });
        } catch (e) { this.fail("Este navegador no puede correr el reconocedor de voz."); }
      });
      this.ready.catch(() => {});
      return this.ready;
    },
    onmsg(m) {
      if (m.type === "progress") { if (m.total) { this.loaded = m.loaded; this.total = m.total; } this.emit(); }
      else if (m.type === "ready") { this.status = "ready"; this.emit(); this.res && this.res(); try { navigator.storage && navigator.storage.persist && navigator.storage.persist(); } catch (e) {} }
      else if (m.type === "result" || m.type === "error") {
        const p = this.pend.get(m.id);
        if (p) { this.pend.delete(m.id); if (m.type === "result") p.res(m.result); else p.rej(new Error(m.message)); }
        else if (m.type === "error" && this.status === "loading") this.fail(m.message);
      }
    },
    fail(msg) {
      if (this.w) { this.w.terminate(); this.w = null; }
      if (!this.mainTried && this.status === "loading") { this.mainTried = true; this.startMain(); return; }
      this.status = "error"; this.err = msg; this.emit(); if (this.rej) this.rej(new Error(msg)); this.ready = null;
    },
    /* Plan B: si el worker no arranca, el reconocedor corre en la página. */
    async startMain() {
      try {
        const T = await import(new URL("vendor/transformers.min.js", location.href).href);
        const env = T.env; env.allowRemoteModels = false; env.allowLocalModels = true; env.localModelPath = "models/"; env.useBrowserCache = "caches" in window;
        const o = env.backends.onnx; o.wasm.numThreads = 1; o.wasm.proxy = false;
        o.wasm.wasmPaths = { mjs: new URL("vendor/ort-wasm-simd-threaded.asyncify.mjs", location.href).href, wasm: new URL("vendor/ort-wasm-simd-threaded.asyncify.wasm", location.href).href };
        const e = await window.VozEngine.create({ T, modelId: this.model, dtype: "q8", priors: window.VOZ_PRIORS, sizes: window.VOZ_SIZES, onProgress: (p) => { if (p.total) { this.loaded = p.loaded; this.total = p.total; } this.emit(); } });
        await e.warm();
        this.main = e; this.status = "ready"; this.emit(); this.res && this.res();
      } catch (err) { this.status = "error"; this.err = String((err && err.message) || err); this.emit(); if (this.rej) this.rej(new Error(this.err)); this.ready = null; }
    },
    async run(type, payload) {
      await this.start();
      if (this.main) {
        const job = this.mainChain.then(() => this.runMain(type, payload));
        this.mainChain = job.catch(() => {});
        return job;
      }
      const id = ++this.seq;
      return new Promise((res, rej) => { this.pend.set(id, { res, rej }); this.w.postMessage(Object.assign({ type, id }, payload), payload.audio ? [payload.audio.buffer] : []); });
    },
    async runMain(type, payload) {
      {
        const conf = (C && C.words) || {};
        if (type === "pair") return this.main.pair(payload.audio, payload.target, payload.others, payload.lam);
        if (type === "sentence") return this.main.sentence(payload.audio, payload.target, conf, { flagThreshold: payload.flagThreshold, strongThreshold: payload.strongThreshold, lam: payload.lam, skipHeard: true });
        if (type === "heard") return this.main.heardLast();
        if (type === "es") return this.main.spanish(payload.audio);
        if (type === "tr") return this.main.translateLast();
        return this.main.free(payload.audio);
      }
    },
    async cached() {
      try {
        if (!("caches" in window)) return false;
        const c = await caches.open("transformers-cache"); const keys = await c.keys();
        return keys.some((k) => k.url.includes("models/" + ST.settings.model + "/onnx/decoder"));
      } catch (e) { return false; }
    }
  };

  /* ---------- utilidades de interfaz ---------- */
  let toastT = null;
  function toast(msg) { const t = $("#toast"); t.textContent = msg; t.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => (t.hidden = true), 2600); }
  const mb = (b) => Math.round(b / 1e6);
  function engineCard() {
    const m = MODELS[ST.settings.model];
    if (Eng.status === "ready") return "";
    if (Eng.status === "loading") {
      const pct = Eng.total ? Math.round(100 * Eng.loaded / Eng.total) : 3;
      return `<section class="card" id="engcard"><div class="row" style="justify-content:space-between"><h3>Preparando el reconocedor</h3><span class="spin" style="color:var(--accent)"></span></div>
        <div class="progress"><i style="width:${pct}%"></i></div>
        <p class="small muted">${Eng.total ? mb(Eng.loaded) + " de " + mb(Eng.total) + " MB" : "Arrancando…"} · se baja una sola vez y queda en tu teléfono.</p></section>`;
    }
    if (Eng.status === "error") return `<section class="card" id="engcard"><h3>No arrancó el reconocedor</h3><p class="err">${esc(Eng.err)}</p><button class="btn primary" data-act="engine">${I.retry} Reintentar</button></section>`;
    return `<section class="card" id="engcard"><h3>Bajá el reconocedor de voz</h3>
      <p class="muted small">Es lo que escucha tu pronunciación. Se baja una vez, unos ${m.mb} MB, y después funciona sin internet. Conviene hacerlo con wifi.</p>
      <button class="btn primary" data-act="engine">${I.down} Descargar ahora</button>
      ${ST.settings.model === "whisper-base" ? `<button class="btn sm ghost" data-act="engine-fast">Prefiero el rápido, unos ${MODELS["whisper-tiny"].mb} MB</button>` : ""}</section>`;
  }
  function wordClass(s) { return s >= 70 ? "g" : s >= 40 ? "o" : "r"; }

  /* ---------- grabador reutilizable ---------- */
  const MODES = { pitch: { silence: 1.0, max: 8, wait: 7 }, conv: { silence: 1.5, max: 20, wait: 9 }, pair: { silence: 0.75, max: 4, wait: 7 }, sentence: { silence: 1.3, max: 15, wait: 7 }, shadow: { silence: 1.1, max: 10, wait: 7 }, free: { silence: 2.6, max: 30, wait: 8 } };
  let raf = 0, lastAudio = null;
  function stageHTML(label) {
    return `<div class="stage"><canvas class="wave" id="wave" width="680" height="96" aria-hidden="true"></canvas>
      <div class="micwrap"><div class="micring" id="ring"></div><button class="mic" id="mic" aria-label="Grabar">${I.mic}</button></div>
      <div class="miclabel" id="miclabel">${esc(label || "Tocá y hablá")}</div></div>`;
  }
  function drawWave(history) {
    const cv = $("#wave"); if (!cv) return;
    const g = cv.getContext("2d"), W = cv.width, H = cv.height;
    g.clearRect(0, 0, W, H);
    const col = getComputedStyle(document.documentElement).getPropertyValue("--accent").trim() || "#0E6A68";
    g.fillStyle = col; const n = 48, bw = W / n;
    for (let i = 0; i < n; i++) { const v = history[history.length - n + i] || 0; const h = Math.max(4, Math.min(H, v * H * 9)); g.globalAlpha = 0.35 + 0.65 * (i / n); g.fillRect(i * bw + bw * 0.2, (H - h) / 2, bw * 0.6, h); }
    g.globalAlpha = 1;
  }
  /* bind: conecta el botón de micrófono; onAudio recibe el audio a 16 kHz */
  function bindStage(mode, onAudio, label) {
    const mic = $("#mic"), lab = $("#miclabel"), ring = $("#ring");
    if (!mic) return;
    let busy = false; const hist = [];
    drawWave(hist);
    mic.onclick = async () => {
      if (Mic.state === "rec") { Mic.stop(); return; }
      if (busy) return;
      try { speechSynthesis && speechSynthesis.cancel(); } catch (e) {}
      if (mode !== "pitch") Eng.start();
      busy = true; mic.classList.add("rec"); mic.innerHTML = I.stop; mic.setAttribute("aria-label", "Terminar"); lab.textContent = "Abriendo el micrófono…";
      if (navigator.vibrate) navigator.vibrate(12);
      const loop = () => { hist.push(Mic.level); if (hist.length > 200) hist.shift(); drawWave(hist); ring.style.setProperty("--lv", String(1 + Math.min(0.45, Mic.level * 6))); raf = requestAnimationFrame(loop); };
      let rec;
      try {
        rec = await Mic.record(Object.assign({}, MODES[mode], { onStart: () => { lab.textContent = mode === "free" ? "Te escucho. Tocá para terminar." : "Te escucho…"; raf = requestAnimationFrame(loop); } }));
      } catch (e) {
        cancelAnimationFrame(raf); Mic.close(); busy = false;
        mic.classList.remove("rec"); mic.innerHTML = I.mic; ring.style.setProperty("--lv", "1");
        lab.textContent = (e && (e.name === "NotAllowedError" || e.name === "SecurityError")) ? "Sin permiso para el micrófono. Habilitalo para este sitio en los ajustes del navegador." : (e && e.code === "nomic") ? "Este navegador no da acceso al micrófono." : "No se pudo abrir el micrófono.";
        return;
      }
      cancelAnimationFrame(raf); ring.style.setProperty("--lv", "1");
      if (navigator.vibrate) navigator.vibrate(8);
      mic.classList.remove("rec"); mic.classList.add("busy"); mic.innerHTML = '<span class="spin"></span>'; mic.setAttribute("aria-label", "Analizando");
      if (!rec.speech && rec.reason === "nospeech") { lab.textContent = "No te escuché. Probá de nuevo, más cerca del teléfono."; mic.classList.remove("busy"); mic.innerHTML = I.mic; busy = false; return; }
      lastAudio = rec.audio.slice(0);
      lab.textContent = Eng.status === "ready" || mode === "pitch" ? "Analizando tu voz…" : "Analizando… la primera vez tarda más";
      const t0 = performance.now();
      try { await onAudio(rec.audio); perfNote(performance.now() - t0); }
      catch (e) { const r = $("#result"); if (r) r.innerHTML = `<p class="err">${esc(e && e.message ? e.message : "No se pudo analizar. Probá de nuevo.")}</p>`; }
      mic.classList.remove("busy"); mic.innerHTML = I.mic; mic.setAttribute("aria-label", "Grabar de nuevo"); lab.textContent = label || "Tocá para grabar de nuevo"; busy = false;
    };
  }
  let slowCount = 0;
  function perfNote(ms) {
    if (Eng.status !== "ready") return;
    slowCount = ms > 9000 ? slowCount + 1 : 0;
    if (slowCount === 2 && ST.settings.model === "whisper-base") toast("Si el análisis te resulta lento, probá el reconocedor Rápido en Ajustes.");
  }
  function bindCommon(root) {
    $$("[data-say]", root).forEach((b) => (b.onclick = () => TTS.say(b.getAttribute("data-say"), b.hasAttribute("data-slow") ? 0.65 : undefined, b.dataset.tone ? { tone: b.dataset.tone, accent: b.dataset.accent } : undefined)));
    $$("[data-me]", root).forEach((b) => (b.onclick = () => { if (lastAudio) Mic.play(lastAudio); }));
    $$("[data-cmp]", root).forEach((b) => (b.onclick = async () => { if (!lastAudio) return; b.disabled = true; try { await Mic.play(lastAudio); await sleep(300); await TTS.say(b.getAttribute("data-cmp"), null, { whole: true }); } finally { b.disabled = false; } }));
    $$("[data-book]", root).forEach((b) => (b.onclick = () => { const ok = bookAdd(b.getAttribute("data-book"), b.getAttribute("data-bookp") || b.getAttribute("data-book"), "key"); save(); b.setAttribute("aria-pressed", "true"); toast(ok ? "Guardada en tu cuaderno. Vuelve en el repaso." : "Ya estaba en tu cuaderno."); }));
    $$("[data-clase]", root).forEach((b) => (b.onclick = () => go({ name: "clase", id: +b.getAttribute("data-clase"), from: view.name === "clase" ? view.from : { name: view.name } })));
    $$("[data-dialogo]", root).forEach((b) => (b.onclick = () => go({ name: "dialogo", id: b.getAttribute("data-dialogo"), from: { name: "conv", id: b.getAttribute("data-dialogo") } })));
    $$("[data-hf]", root).forEach((b) => (b.onclick = () => { ST.settings.handsfree = !ST.settings.handsfree; save(); b.setAttribute("aria-pressed", String(!!ST.settings.handsfree)); toast(ST.settings.handsfree ? "Manos libres activado. El micrófono se abre solo cuando te toca." : "Manos libres desactivado."); }));
    $$("[data-word]", root).forEach((b) => (b.onclick = () => openWord(b.getAttribute("data-word"))));
    $$("[data-guide]", root).forEach((b) => (b.onclick = () => { closeSheet(); go({ name: "guia", id: b.getAttribute("data-guide"), word: b.getAttribute("data-gword") || null, from: Object.assign({}, view) }); }));
    $$("[data-es]", root).forEach((b) => (b.onclick = () => { const es = b.closest(".bub").querySelector(".es"); if (es) { es.hidden = !es.hidden; b.setAttribute("aria-pressed", String(!es.hidden)); } }));
    $$("[data-oido]", root).forEach((b) => (b.onclick = () => { closeSheet(); go({ name: "oido", id: b.getAttribute("data-oido"), from: Object.assign({}, view, { round: undefined }) }); }));
    $$("[data-decir]", root).forEach((b) => (b.onclick = () => { closeSheet(); go({ name: "decir", text: b.getAttribute("data-decir"), label: b.getAttribute("data-dlabel") || "", keep: b.getAttribute("data-keep") ? b.getAttribute("data-keep").split(":") : null, from: Object.assign({}, view) }); }));
    $$("[data-reveal]", root).forEach((b) => (b.onclick = () => { if (CONV && b.closest("#log")) { CONV.reveals = (CONV.reveals || 0) + 1; CONV.help = Math.max(CONV.help || 0, 1); } b.classList.remove("veil"); b.removeAttribute("data-reveal"); b.removeAttribute("role"); }));
  }

  /* ---------- análisis y resultados ---------- */
  async function analyzePair(audio, target, other) {
    const r = await Eng.run("pair", { audio, target, others: [other], lam: 0.6 });
    if (r.silent) return { silent: true };
    const p = r.p, verdict = (r.fit != null && r.fit < 0.05) ? "unclear" : p >= 0.65 ? "good" : p >= 0.35 ? "mid" : "bad";
    return Object.assign(r, { verdict });
  }
  function pairResultHTML(r, target, other) {
    if (r.silent) return `<p class="err">No te escuché. Probá de nuevo.</p>`;
    const rule = C.pairRule[target + "|" + other] || "ANY";
    const gid = SND.BY_RULE[rule];
    const mouthBtn = gid ? `<button class="btn sm ghost" data-guide="${gid}" data-gword="${esc(target)}">${I.mouth} Cómo poner la boca</button>` : "";
    const pct = Math.round(r.p * 100);
    let head;
    if (r.verdict === "unclear") return `<div class="verdict mid"><strong>No se entendió la palabra</strong><span>El reconocedor no escuchó «${esc(target)}» ni «${esc(other)}». Decí solo la palabra, clara y separada.</span></div>
      <div class="row"><button class="btn sm" data-me>${I.me} Escucharte</button><button class="btn sm" data-cmp="${esc(target)}">${I.repeat} Comparar</button><button class="btn sm" data-say="${esc(target)}">${I.speaker} Modelo</button>${mouthBtn}</div>`;
    if (r.verdict === "good") head = `<div class="verdict good"><strong>Bien, sonó «${esc(target)}»</strong><span>Se distingue de «${esc(other)}».</span></div>`;
    else if (r.verdict === "mid") head = `<div class="verdict mid"><strong>Quedó entre «${esc(target)}» y «${esc(other)}»</strong><span>${esc(tipFor(rule, target, other))}</span></div>`;
    else head = `<div class="verdict bad"><strong>Sonó «${esc(other)}»</strong><span>${esc(tipFor(rule, target, other))}</span></div>`;
    return `${head}
      <div class="split" role="img" aria-label="${pct}% ${esc(target)}"><div class="a" style="flex:${Math.max(pct, 1)} 1 0">${esc(target)} ${pct}%</div><div class="b" style="flex:${Math.max(100 - pct, 1)} 1 0">${esc(other)}</div></div>
      <div class="row"><button class="btn sm" data-me>${I.me} Escucharte</button><button class="btn sm" data-cmp="${esc(target)}">${I.repeat} Comparar</button><button class="btn sm" data-say="${esc(target)}">${I.speaker} Modelo</button><button class="btn sm" data-say="${esc(target)}" data-slow>Lento</button>${r.verdict === "good" ? "" : mouthBtn}</div>`;
  }
  async function analyzeSentence(audio, text) {
    const tiny = ST.settings.model === "whisper-tiny";
    const r = await Eng.run("sentence", { audio, target: text, lam: 0.6, flagThreshold: tiny ? 1.0 : 0.5, strongThreshold: tiny ? 3.0 : 2.5 });
    return r;
  }
  function sentenceResultHTML(r) {
    if (r.silent) return `<p class="err">No te escuché. Probá de nuevo.</p>`;
    const chips = r.words.map((w) => `<button class="w ${w.like && w.strong ? "r" : w.like && w.s >= 70 ? "o" : wordClass(w.s)}" data-word="${esc(w.w)}">${esc(w.w)}${w.like ? `<small>${w.strong ? "sonó" : "se acerca a"} «${esc(w.like)}»</small>` : ""}</button>`).join("");
    const rules = [], seen = new Set();
    r.flags.forEach((f) => { if (!seen.has(f.rule)) { seen.add(f.rule); rules.push(f); } });
    const weak = r.words.filter((w) => w.s < 40 && !w.like);
    const byIssue = new Map();
    weak.forEach((w) => { const k = likelyIssue(w.w); if (!byIssue.has(k)) byIssue.set(k, []); byIssue.get(k).push(w.w); });
    const issueTips = Array.from(byIssue.entries()).filter(([k]) => k !== "GENERIC").concat(byIssue.has("GENERIC") ? [["GENERIC", byIssue.get("GENERIC")]] : []);
    const tips = rules.slice(0, 3).map((f) => `<div class="tip"><b>«${esc(f.word)}» ${f.strong ? "sonó" : "se acerca a"} «${esc(f.alt)}»</b><span>${esc(tipFor(f.rule, f.word, f.alt))}</span><div class="row"><button class="btn sm" data-say="${esc(f.word)}">${I.speaker} ${esc(f.word)}</button><button class="btn sm" data-say="${esc(f.alt)}">${I.speaker} ${esc(f.alt)}</button>${SND.BY_RULE[f.rule] ? `<button class="btn sm ghost" data-guide="${SND.BY_RULE[f.rule]}" data-gword="${esc(f.word)}">${I.mouth} La boca</button>` : ""}</div></div>`).join("")
      + issueTips.slice(0, Math.max(0, 3 - rules.length)).map(([k, ws]) => `<div class="tip"><b>Poco clara${ws.length > 1 ? "s" : ""}: ${esc(ws.slice(0, 4).join(", "))}</b><span>${esc((D.ISSUE[k] || D.ISSUE.GENERIC).replace(/\{word\}/g, ws[0]))}</span><div class="row"><button class="btn sm" data-say="${esc(ws[0])}">${I.speaker} ${esc(ws[0])}</button><button class="btn sm" data-say="${esc(ws[0])}" data-slow>Lento</button>${SND.BY_ISSUE[k] ? `<button class="btn sm ghost" data-guide="${SND.BY_ISSUE[k]}" data-gword="${esc(ws[0])}">${I.mouth} La boca</button>` : `<button class="btn sm ghost" data-word="${esc(ws[0])}">${I.mouth} La boca</button>`}</div></div>`).join("");
    return `<div><p class="score">${r.overall}<small> /100</small></p><p class="tiny">claridad promedio de tus palabras</p></div>
      <div class="stats"><div class="stat"><b>${r.wpm || 0}</b><span>palabras por minuto</span></div><div class="stat"><b>${r.pauses || 0}</b><span>pausas largas</span></div><div class="stat"><b>${r.flags.length}</b><span>sonidos a corregir</span></div></div>
      <div class="words">${chips}</div><p class="tiny">Tocá una palabra para ver cómo se mueve la boca.</p>
      ${tips ? `<div class="stack">${tips}</div>` : `<div class="verdict good"><strong>Muy bien</strong><span>No apareció ninguna confusión típica en esta frase.</span></div>`}
      <div class="stack"><p class="tiny">Lo que entendió el reconocedor</p><p class="heard" data-heard>${r.heard ? esc(r.heard) : '<span class="muted">Transcribiendo…</span>'}</p></div>
      <div class="row"><button class="btn sm" data-me>${I.me} Escucharte</button><button class="btn sm" data-cmp="${esc(r.target)}">${I.repeat} Comparar</button><button class="btn sm" data-say="${esc(r.target)}">${I.speaker} Modelo</button><button class="btn sm" data-say="${esc(r.target)}" data-slow>Lento</button></div>`;
  }
  function fillHeard() {
    const box = $("[data-heard]"); if (!box) return;
    Eng.run("heard", {}).then((h) => { if (box.isConnected) box.textContent = (h && h.text) || "No se entendió una frase clara."; }).catch(() => { if (box.isConnected) box.textContent = "…"; });
  }
  function recordPair(c, target, other, r) {
    const s = cStat(c); s.n++; const ok = r.verdict === "good" ? 1 : 0; if (ok) s.ok++;
    s.recent.push(r.verdict === "good" ? 1 : r.verdict === "mid" ? 0.5 : 0); s.recent = s.recent.slice(-20);
    logHist("pair", Math.round(r.p * 100), { w: target, c });
  }
  function recordSentence(seriesId, r) {
    if (seriesId) { const s = ST.series[seriesId] || (ST.series[seriesId] = { best: 0, n: 0 }); s.n++; s.best = Math.max(s.best, r.overall); s.last = r.overall; }
    r.flags.forEach((f) => { ST.rules[f.rule] = (ST.rules[f.rule] || 0) + 1; const c = RULE_C[f.rule]; if (c && f.strong) { const st = cStat(c); st.recent.push(0); st.recent = st.recent.slice(-20); } });
    logHist(seriesId ? "sent" : "shadow", r.overall, { id: seriesId || null });
  }

  /* ---------- navegación ---------- */
  let view = { name: "hoy" };
  const TABS = [["hoy", "Hoy", I.home], ["sonidos", "Sonidos", I.mouth], ["frases", "Aprendé", I.book], ["escucha", "Escuchá", I.ear], ["charla", "Charlá", I.chat]];
  function renderTabs() {
    const nm = view.name === "decir" && view.from ? view.from.name : view.name;
    const cur = { gram: "frases", gramt: "frases", voc: "frases", vocd: view.mode === "ear" && view.from && view.from.name === "escucha" ? "escucha" : "frases", curso: "frases", clase: "frases", chequeo: "frases", dialogos: "escucha", dialogo: "escucha", buscar: "hoy", bienvenida: "", escucha: "escucha", eco: "escucha", num: "escucha", spell: "escucha", leer: view.mode === "read" ? "frases" : "escucha", como: "frases", ajustes: "hoy", mision: "charla", gen: "charla", repaso: "charla", cuaderno: "charla", stress: "sonidos", entona: "sonidos", cs: "sonidos", twist: "sonidos", camino: "sonidos", decir: "charla", hoy: "hoy", session: "hoy", progreso: "hoy", pares: "sonidos", sonidos: "sonidos", guia: "sonidos", drill: "sonidos", wdrill: "sonidos", oido: "sonidos", dificiles: "sonidos", diag: "charla", frases: "frases", serie: "frases", repeti: "escucha", habla: "charla", charla: "charla", conv: "charla", ia: "charla", iachat: "charla" }[nm];
    $("#tabs").hidden = view.name === "bienvenida";
    $("#tabs").innerHTML = TABS.map(([id, l, ic]) => `<button class="tab" data-tab="${id}" ${cur === id ? 'aria-current="page"' : ""}>${ic}<span>${l}</span></button>`).join("");
    $$("[data-tab]").forEach((b) => (b.onclick = () => go({ name: b.getAttribute("data-tab") })));
  }
  let cleanups = [];
  const onLeave = (f) => cleanups.push(f);
  function runCleanups() { const c = cleanups; cleanups = []; c.forEach((f) => { try { f(); } catch (e) {} }); }
  function go(v) {
    if (Mic.state === "rec") Mic.stop();
    try { speechSynthesis.cancel(); } catch (e) {}
    closeSheet();
    view = v; render(); window.scrollTo(0, 0);
  }
  function render() {
    runCleanups();
    renderTabs();
    const f = { hoy: vHoy, session: vSession, progreso: vProgreso, pares: vSonidos, sonidos: vSonidos, guia: vGuia, wdrill: vWdrill, drill: vDrill, frases: vFrases, serie: vSerie, repeti: vRepeti, habla: vHabla, charla: vCharla, conv: vConv, ia: vIA, iachat: vIAChat, diag: vDiag, oido: vOido, decir: vDecir, dificiles: vDificiles, mision: vMision, gen: vGen, repaso: vRepaso, cuaderno: vCuaderno, stress: vStress, entona: vEntona, cs: vCS, twist: vTwist, camino: vCamino, escucha: vEscucha, eco: vEco, num: vNum, spell: vSpell, leer: vLeer, como: vComo, ajustes: vAjustes, gram: vGram, gramt: vGramT, voc: vVoc, vocd: vVocD, curso: vCurso, clase: vClase, chequeo: vChequeo, dialogos: vDialogos, dialogo: vDialogo, buscar: vBuscar, bienvenida: vBienvenida }[view.name] || vHoy;
    f();
    bindCommon(app);
    bindEngineButtons();
    wakeSync();
    badgeSync();
  }
  function bindEngineButtons() {
    $$("[data-act=engine]").forEach((b) => (b.onclick = () => { Eng.start(); }));
    $$("[data-act=engine-fast]").forEach((b) => (b.onclick = () => { ST.settings.model = "whisper-tiny"; save(); Eng.start(); }));
  }
  Eng.sub(() => { const c = $("#engcard"); if (c) { const h = engineCard(); if (h) { c.outerHTML = h; bindEngineButtons(); } else c.remove(); } });
  const header = (title, eyebrow, back) => `<header class="top">${back ? `<button class="iconbtn" data-back aria-label="Volver">${I.back}</button>` : ""}<div class="grow">${eyebrow ? `<p class="eyebrow">${esc(eyebrow)}</p>` : ""}<h1 style="${back ? "font-size:24px" : ""}">${esc(title)}</h1></div>${view.name === "hoy" ? `<button class="iconbtn" data-go="buscar" aria-label="Buscar">${I.search}</button><button class="iconbtn" data-go="progreso" aria-label="Progreso">${I.chart}</button><button class="iconbtn" data-go="ajustes" aria-label="Ajustes">${I.gear}</button>` : ""}</header>`;
  function wireNav(backTo) {
    $$("[data-back]").forEach((b) => (b.onclick = () => go(backTo || { name: "hoy" })));
    $$("[data-go]").forEach((b) => (b.onclick = () => go({ name: b.getAttribute("data-go") })));
  }

  /* ---------- HOY ---------- */
  function weakest(n) {
    return D.CONTRASTS.map((c) => ({ c, a: acc(c.id) })).sort((x, y) => (x.a == null ? 60 : x.a) - (y.a == null ? 60 : y.a)).slice(0, n).map((x) => x.c);
  }
  /* ---------- SESIÓN GUIADA ---------- */
  let SES = null;
  function startSession() {
    const weak = weakest(4), tasks = [];
    for (let i = 0; i < 6; i++) { const c = weak[i % weak.length], pr = pick(c.pairs), flip = Math.random() < 0.5; tasks.push({ k: "pair", c: c.id, target: flip ? pr[1] : pr[0], other: flip ? pr[0] : pr[1] }); }
    const ser = shuffle(D.SERIES).slice(0, 2);
    ser.forEach((s) => tasks.push({ k: "sent", id: s.id, text: pick(s.s) }));
    tasks.push({ k: "shadow", text: pick(D.SHADOW) });
    SES = { tasks: shuffle(tasks.slice(0, 6)).concat(tasks.slice(6)), i: 0, res: [] };
    go({ name: "session" });
  }
  function vSession() {
    if (!SES) return go({ name: "hoy" });
    const t = SES.tasks[SES.i];
    const dots = `<div class="dots">${SES.tasks.map((_, i) => `<i class="${i < SES.i ? "done" : i === SES.i ? "on" : ""}"></i>`).join("")}</div>`;
    if (!t) {
      const pairs = SES.res.filter((x) => x.k === "pair"), okp = pairs.filter((x) => x.v === "good").length;
      const sents = SES.res.filter((x) => x.k !== "pair"), avg = sents.length ? Math.round(sents.reduce((a, b) => a + b.s, 0) / sents.length) : 0;
      const misses = pairs.filter((x) => x.v !== "good").map((x) => x.c);
      const worst = misses.length ? D.CONTRASTS.find((c) => c.id === misses.sort((a, b) => misses.filter((v) => v === b).length - misses.filter((v) => v === a).length)[0]) : null;
      app.innerHTML = `<div class="screen stack">${header("Sesión completa", "Hoy", true)}
        <section class="card"><div class="stats"><div class="stat"><b>${okp}/${pairs.length}</b><span>pares bien</span></div><div class="stat"><b>${avg}</b><span>claridad en frases</span></div><div class="stat"><b>${streak()}</b><span>días seguidos</span></div></div>
        ${worst ? `<div class="tip"><b>Lo que más te costó: ${esc(worst.name)}</b><span>${esc(D.ADVICE[worst.id] || "")}</span></div>` : `<div class="verdict good"><strong>Excelente</strong><span>Todos los pares salieron bien.</span></div>`}
        <div class="row">${worst ? `<button class="btn primary" data-drill="${worst.id}">Practicar ${esc(worst.name)}</button>` : ""}<button class="btn" data-back>Volver al inicio</button></div></section></div>`;
      wireNav(); $$("[data-drill]").forEach((b) => (b.onclick = () => go({ name: "drill", id: b.getAttribute("data-drill") })));
      return;
    }
    let body = "";
    if (t.k === "pair") {
      const c = D.CONTRASTS.find((x) => x.id === t.c);
      body = `<section class="card"><p class="eyebrow">${esc(c.name)}</p><p class="hint">Decí</p><p class="target">${esc(t.target)}</p><p class="hint">y no «${esc(t.other)}»</p>
        <div class="row" style="justify-content:center"><button class="btn sm" data-say="${esc(t.target)}">${I.speaker} Escuchar</button><button class="btn sm" data-say="${esc(t.target)}" data-slow>Lento</button></div>${stageHTML()}</section>`;
    } else {
      const hide = t.k === "shadow";
      body = `<section class="card"><p class="eyebrow">${hide ? "Escuchá y repetí" : "Leé en voz alta"}</p>
        ${hide ? `<p class="hint">Escuchá la frase y repetila igual. El texto aparece después.</p>` : `<p class="sentence">${esc(t.text)}</p>`}
        <div class="row" style="justify-content:center"><button class="btn sm" data-say="${esc(t.text)}">${I.speaker} Escuchar</button><button class="btn sm" data-say="${esc(t.text)}" data-slow>Lento</button></div>${stageHTML()}</section>`;
    }
    app.innerHTML = `<div class="screen stack">${header("Sesión de hoy", "Paso " + (SES.i + 1) + " de " + SES.tasks.length, true)}${dots}${engineCard()}${body}<section class="card" id="resultcard" hidden><div class="stack" id="result"></div><button class="btn primary" id="nextbtn">${SES.i === SES.tasks.length - 1 ? "Ver resumen" : "Siguiente"} ${I.next}</button></section></div>`;
    wireNav({ name: "hoy" });
    $("#nextbtn").onclick = () => { SES.i++; const nt = SES.tasks[SES.i]; if (nt && nt.k === "shadow") TTS.say(nt.text); render(); window.scrollTo(0, 0); };
    bindStage(t.k === "pair" ? "pair" : t.k === "shadow" ? "shadow" : "sentence", async (audio) => {
      const res = $("#result"), card = $("#resultcard");
      if (t.k === "pair") {
        const r = await analyzePair(audio, t.target, t.other);
        res.innerHTML = pairResultHTML(r, t.target, t.other);
        if (!r.silent && r.verdict !== "unclear") Mic.chime(r.verdict === "good");
        if (!r.silent && r.verdict !== "unclear") { recordPair(t.c, t.target, t.other, r); SES.res = SES.res.filter((x) => x.i !== SES.i).concat([{ i: SES.i, k: "pair", c: t.c, v: r.verdict }]); }
      } else {
        const r = await analyzeSentence(audio, t.text);
        res.innerHTML = (t.k === "shadow" ? `<p class="sentence" style="text-align:left;font-size:20px">${esc(t.text)}</p>` : "") + sentenceResultHTML(r);
        if (!r.silent) fillHeard();
        if (!r.silent) { recordSentence(t.k === "sent" ? t.id : null, r); SES.res = SES.res.filter((x) => x.i !== SES.i).concat([{ i: SES.i, k: t.k, s: r.overall }]); }
      }
      card.hidden = false; bindCommon(card); card.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }

  /* ---------- PARES ---------- */
  function newRound(c) { const items = []; for (let i = 0; i < 8; i++) { const pr = pick(c.pairs), f = Math.random() < 0.5; items.push({ target: f ? pr[1] : pr[0], other: f ? pr[0] : pr[1] }); } return { items, i: 0, res: [] }; }
  function vDrill() {
    const c = D.CONTRASTS.find((x) => x.id === view.id);
    if (!view.round) view.round = newRound(c);
    const R = view.round, it = R.items[R.i];
    if (!it) {
      const ok = R.res.filter((v) => v === "good").length;
      app.innerHTML = `<div class="screen stack">${header(c.name, "Resultado", true)}<section class="card"><p class="score">${ok}<small> /${R.items.length}</small></p><p class="muted">pares bien diferenciados</p>
        <div class="tip"><b>Cómo se hace</b><span>${esc(D.ADVICE[c.id] || "")}</span></div>
        <div class="row"><button class="btn primary" data-act="again">${I.retry} Otra ronda</button><button class="btn" data-back>Elegir otro sonido</button></div></section></div>`;
      wireNav(SND.GUIDES[c.id] ? { name: "guia", id: c.id } : { name: "sonidos" }); $("[data-act=again]").onclick = () => { view.round = newRound(c); render(); };
      return;
    }
    app.innerHTML = `<div class="screen stack">${header(c.name, (R.i + 1) + " de " + R.items.length, true)}${engineCard()}
      <section class="card"><p class="hint">Decí</p><p class="target">${esc(it.target)}</p><p class="hint">y no «${esc(it.other)}»</p>
      <div class="row" style="justify-content:center"><button class="btn sm" data-say="${esc(it.target)}">${I.speaker} Escuchar</button><button class="btn sm" data-say="${esc(it.target)}" data-slow>Lento</button><button class="btn sm" data-say="${esc(it.target)}. ${esc(it.other)}.">Comparar</button></div>
      ${stageHTML()}</section>
      <section class="card" id="resultcard" hidden><div class="stack" id="result"></div><button class="btn primary" id="nextbtn">Siguiente ${I.next}</button></section>
      ${SND.GUIDES[c.id] ? `<section class="card flat drillmouth"><div class="row" style="justify-content:space-between;flex-wrap:nowrap"><h3>La boca para «${esc(it.target)}»</h3><button class="btn sm ghost" data-guide="${c.id}" data-gword="${esc(it.target)}">Guía ${I.next}</button></div><div class="mouthbox" id="dmouth"></div><p class="small" id="dnote"></p></section>` : `<details class="card flat"><summary class="small" style="cursor:pointer;font-weight:700">Cómo se hace este sonido</summary><p class="small muted" style="margin-top:8px">${esc(D.ADVICE[c.id] || "")}</p></details>`}</div>`;
    wireNav(SND.GUIDES[c.id] ? { name: "guia", id: c.id } : { name: "sonidos" });
    const g = SND.GUIDES[c.id];
    if (g) {
      const side = g.sides[sideForWord(g, it.target)];
      const mo = M.mount($("#dmouth"), { small: true, label: "Boca para " + it.target });
      mo.to(sideState(side), 0); mo.setMarks(marksOf(side));
      $("#dnote").innerHTML = `<b>${esc(side.label)}</b> · ${esc(side.note)}`;
      onLeave(() => mo.stop());
    }
    $("#nextbtn").onclick = () => { R.i++; render(); window.scrollTo(0, 0); };
    bindStage("pair", async (audio) => {
      const r = await analyzePair(audio, it.target, it.other);
      $("#result").innerHTML = pairResultHTML(r, it.target, it.other);
      if (!r.silent && r.verdict !== "unclear") Mic.chime(r.verdict === "good");
      if (!r.silent && r.verdict !== "unclear") { recordPair(c.id, it.target, it.other, r); R.res[R.i] = r.verdict; }
      const card = $("#resultcard"); card.hidden = false; bindCommon(card); card.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });
  }

  /* ---------- FRASES ---------- */
  function vSerie() {
    const s = D.SERIES.find((x) => x.id === view.id), i = view.i || 0, text = s.s[i];
    app.innerHTML = `<div class="screen stack">${header(s.title, "Frase " + (i + 1) + " de " + s.s.length, true)}${engineCard()}
      <section class="card"><p class="sentence">${esc(text)}</p>
      <div class="row" style="justify-content:center"><button class="btn sm" data-say="${esc(text)}">${I.speaker} Escuchar</button><button class="btn sm" data-say="${esc(text)}" data-slow>Lento</button></div>${stageHTML()}</section>
      <section class="card" id="resultcard" hidden><div class="stack" id="result"></div><button class="btn primary" id="nextbtn">${i < s.s.length - 1 ? "Siguiente frase" : "Terminar serie"} ${I.next}</button></section></div>`;
    wireNav({ name: "frases" });
    $("#nextbtn").onclick = () => { if (i < s.s.length - 1) go({ name: "serie", id: s.id, i: i + 1 }); else go({ name: "frases" }); };
    bindStage("sentence", async (audio) => {
      const r = await analyzeSentence(audio, text);
      $("#result").innerHTML = sentenceResultHTML(r);
      if (!r.silent) { recordSentence(s.id, r); fillHeard(); }
      const card = $("#resultcard"); card.hidden = false; bindCommon(card); card.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }

  /* ---------- REPETÍ ---------- */
  function vRepeti() {
    if (view.text == null) view.text = pick(D.SHADOW);
    const text = view.text;
    app.innerHTML = `<div class="screen stack">${header("Repetí", "Escuchá y repetí", true)}${engineCard()}
      <section class="card"><p class="hint">Escuchá la frase sin leerla y repetila con la misma música. El texto aparece después.</p>
      <div class="row" style="justify-content:center"><button class="btn primary" data-say="${esc(text)}">${I.speaker} Escuchar</button><button class="btn" data-say="${esc(text)}" data-slow>Lento</button></div>
      ${stageHTML("Tocá y repetí")}</section>
      <section class="card" id="resultcard" hidden><div class="stack" id="result"></div><button class="btn primary" id="nextbtn">Otra frase ${I.next}</button></section></div>`;
    wireNav(view.from || { name: "escucha" });
    $("#nextbtn").onclick = () => { view.text = pick(D.SHADOW.filter((x) => x !== text)); TTS.say(view.text); render(); window.scrollTo(0, 0); };
    bindStage("shadow", async (audio) => {
      const r = await analyzeSentence(audio, text);
      $("#result").innerHTML = `<p class="sentence" style="text-align:left;font-size:20px">${esc(text)}</p>` + sentenceResultHTML(r);
      if (!r.silent) { recordSentence(null, r); fillHeard(); }
      const card = $("#resultcard"); card.hidden = false; bindCommon(card); card.scrollIntoView({ behavior: "smooth", block: "start" });
    }, "Tocá y repetí");
  }

  /* ---------- HABLÁ ---------- */
  function vHabla() {
    if (view.p == null) view.p = Math.floor(Math.random() * D.PROMPTS.length);
    const p = D.PROMPTS[view.p];
    app.innerHTML = `<div class="screen stack">${header("Respuesta libre", "Hasta 30 segundos", true)}${engineCard()}
      <section class="card"><p class="eyebrow">Respondé en inglés</p><p class="sentence" style="text-align:left">${esc(p.en)}</p><p class="small muted">${esc(p.es)}</p>
      <div class="row"><button class="btn sm" data-say="${esc(p.en)}">${I.speaker} Escuchar</button><button class="btn sm ghost" data-act="otra">${I.retry} Otra pregunta</button></div>
      ${stageHTML("Tocá y hablá. Tocá de nuevo para terminar.")}</section>
      <section class="card" id="resultcard" hidden><div class="stack" id="result"></div></section></div>`;
    wireNav({ name: "charla" });
    $("[data-act=otra]").onclick = () => { view.p = (view.p + 1) % D.PROMPTS.length; render(); };
    bindStage("free", async (audio) => {
      const r = await Eng.run("free", { audio });
      const res = $("#result");
      if (r.silent || !r.text) { res.innerHTML = `<p class="err">No te escuché. Probá de nuevo.</p>`; $("#resultcard").hidden = false; return; }
      const low = r.words.filter((w) => w.s < 40).length;
      res.innerHTML = `<div class="stats"><div class="stat"><b>${r.wpm}</b><span>palabras por minuto</span></div><div class="stat"><b>${r.pauses}</b><span>pausas largas</span></div><div class="stat"><b>${r.seconds}s</b><span>duración</span></div></div>
        <div class="stack"><p class="tiny">Lo que entendió el reconocedor. En rojo, las palabras que le costó entender.</p><div class="words">${r.words.map((w) => `<button class="w ${wordClass(w.s)}" data-word="${esc(w.w)}">${esc(w.w)}</button>`).join("")}</div></div>
        <div class="tip"><b>${r.wpm < 90 ? "Ritmo lento" : r.wpm > 170 ? "Ritmo rápido" : "Buen ritmo"}</b><span>${r.wpm < 90 ? "Hablás con muchas pausas. Probá armar la idea antes de arrancar y decirla de corrido." : r.wpm > 170 ? "Vas rápido. Bajá un cambio para que se entienda cada palabra." : "Tu velocidad es natural para una conversación."}${low ? " Repetí en voz alta las palabras en rojo." : ""}</span></div>
        <div class="row"><button class="btn sm" data-me>${I.me} Escucharte</button><button class="btn sm" data-act="copy">${I.copy} Copiar para Claude</button></div>${r.cut ? '<p class="tiny">Se analizaron los primeros 30 segundos.</p>' : ""}`;
      ST.free++; logHist("free", 100 - Math.round(100 * low / Math.max(1, r.words.length)));
      $("[data-act=copy]").onclick = async () => {
        const msg = `Corregime esto que dije en inglés. Es la transcripción automática de mi voz, así que puede tener errores del reconocedor. La pregunta era: "${p.en}"\n\n"${r.text}"\n\nMarcame los errores de gramática y vocabulario, y decime cómo lo diría un nativo.`;
        try { await navigator.clipboard.writeText(msg); toast("Copiado. Pegalo en Claude."); } catch (e) { toast("No se pudo copiar."); }
      };
      const card = $("#resultcard"); card.hidden = false; bindCommon(card); card.scrollIntoView({ behavior: "smooth", block: "start" });
    }, "Tocá y hablá. Tocá de nuevo para terminar.");
  }

  /* ---------- BOCA: guías, palabra en cámara lenta, espejo ---------- */
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const IPA_BADGE = { ptk: "pʰ", s_cluster: "sp", ed: "-ed" };
  function badgeOf(id) { const g = SND.GUIDES[id]; return IPA_BADGE[id] || g.focus.slice(0, 2).map((p) => M.IPA[p] || p).join(" "); }
  function sideState(side) {
    if (!side) return M.STATES.REST;
    if (side.seq) return M.STATES[side.seq[0]];
    if (typeof side.state === "string") return M.STATES[side.state];
    const o = Object.assign({}, M.STATES[side.state.from], side.state); delete o.from; o.name = side.state.from; return o;
  }
  function sideForWord(g, word) {
    const w = cleanW(word);
    let i = g.sides.findIndex((s) => s.word && cleanW(s.word) === w);
    if (i >= 0) return i;
    const pr = pronOf(word);
    if (pr) {
      for (const p of pr.replace(/\d/g, "").split(" ")) {
        if (!g.focus.includes(p)) continue;
        i = g.sides.findIndex((s) => s.state === p || (s.seq && s.seq.includes(p)));
        if (i >= 0) return i;
      }
    }
    return g.sides.length - 1;
  }
  const marksOf = (side) => side.steps.map((st, i) => (st.at ? { n: i + 1, at: st.at } : null)).filter(Boolean);
  const stepsHTML = (side) => side.steps.map((st, i) => `<li><span class="num">${i + 1}</span><span>${esc(st.t)}</span></li>`).join("");
  function guideForWord(w) { const k = likelyIssue(w); return SND.BY_ISSUE[k] || null; }

  /* espejo con la cámara de adelante (no se graba nada) */
  const Mirror = {
    stream: null,
    async start(video) {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw new Error("nocam");
      this.stop();
      this.stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user", width: { ideal: 480 }, height: { ideal: 480 } }, audio: false });
      video.srcObject = this.stream;
      try { await video.play(); } catch (e) {}
    },
    stop() { if (this.stream) this.stream.getTracks().forEach((t) => t.stop()); this.stream = null; }
  };

  /* palabra → fichas de sonidos */
  function phoneChips(seq) {
    const chips = [], map = [];
    seq.forEach((x) => { if (!x.ph) { map.push(-1); return; } if (x.part === 1) { map.push(chips.length - 1); return; } map.push(chips.length); chips.push(x); });
    return { chips, map };
  }
  const chipStrip = (word, chips) => `<span class="phw">${esc(word)}</span>` + chips.map((x, i) => `<span class="ph" data-i="${i}">${esc(x.label)}</span>`).join("");
  async function playWord(mo, word, strip, hintEl, opts) {
    opts = opts || {};
    await loadDict();
    const pr = pronOf(word);
    if (!pr) { if (hintEl) { hintEl.hidden = false; hintEl.textContent = "No tengo la pronunciación de esa palabra."; } return null; }
    const seq = M.sequence(pr).map((x) => Object.assign({}, x, { dur: x.dur * (opts.slow || 2.4) }));
    const { chips, map } = phoneChips(seq);
    strip.hidden = false;
    strip.innerHTML = chipStrip(word, chips);
    const show = (i) => {
      const ci = i >= 0 ? map[i] : -1;
      $$(".ph", strip).forEach((e) => e.classList.toggle("on", +e.dataset.i === ci));
      if (ci >= 0 && hintEl) { hintEl.hidden = false; hintEl.innerHTML = `<b>${esc(chips[ci].label)}</b> · ${esc(SND.HINT[chips[ci].ph] || "")}`; }
    };
    if (opts.speak !== false) TTS.say(word, 0.7);
    await mo.play(seq, show);
    return chips;
  }

  /* hoja con una palabra en cámara lenta */
  let sheetEl = null;
  function closeSheet() { if (!sheetEl) return; try { sheetEl._mo && sheetEl._mo.stop(); } catch (e) {} sheetEl.remove(); sheetEl = null; document.body.classList.remove("sheet-open"); }
  function openWord(word) {
    closeSheet(); TTS.stop();
    word = String(word).replace(/[^A-Za-z'’ -]/g, "").trim();
    if (!word) return;
    const gid = guideForWord(word), g = gid && SND.GUIDES[gid];
    const el = document.createElement("div");
    el.className = "sheet"; el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true"); el.setAttribute("aria-label", "Cómo se dice " + word);
    el.innerHTML = `<div class="sheet-card"><div class="row" style="justify-content:space-between;flex-wrap:nowrap"><div style="min-width:0"><p class="eyebrow">La boca en cámara lenta</p><h2>${esc(word)}</h2></div><button class="iconbtn" data-close aria-label="Cerrar">${I.close}</button></div>
      <div class="mouthbox" id="wsm"></div>
      <div class="phones" id="wsp" hidden></div>
      <p class="small hintline" id="wsh">Mirá cómo se mueve la boca mientras la escuchás despacio.</p>
      <div class="row"><button class="btn primary" data-act="ws-play">${I.play} Ver y escuchar</button><button class="btn" data-act="ws-step">Paso a paso</button></div>
      ${g ? `<button class="btn sm ghost" data-guide="${gid}" data-gword="${esc(word)}">${I.mouth} Guía completa: ${esc(g.title)}</button>` : ""}</div>`;
    document.body.appendChild(el); sheetEl = el; document.body.classList.add("sheet-open");
    const mo = M.mount($("#wsm", el), { label: "Boca diciendo " + word }); el._mo = mo;
    const strip = $("#wsp", el), hint = $("#wsh", el);
    let stepper = null;
    $("[data-close]", el).onclick = closeSheet;
    el.addEventListener("click", (e) => { if (e.target === el) closeSheet(); });
    $("[data-act=ws-play]", el).onclick = () => { stepper = null; playWord(mo, word, strip, hint); };
    $("[data-act=ws-step]", el).onclick = async () => {
      await loadDict();
      const pr = pronOf(word);
      if (!pr) { hint.textContent = "No tengo la pronunciación de esa palabra."; return; }
      mo.stop();
      if (!stepper) { const pc = phoneChips(M.sequence(pr)); stepper = { pc, k: -1 }; strip.hidden = false; strip.innerHTML = chipStrip(word, pc.chips); }
      stepper.k++;
      if (stepper.k >= stepper.pc.chips.length) {
        stepper.k = -1; mo.to("REST");
        $$(".ph", strip).forEach((e) => e.classList.remove("on"));
        hint.textContent = "Ahora toda junta. Tocá «Paso a paso» para volver a empezar.";
        TTS.say(word, 0.75); return;
      }
      const ch = stepper.pc.chips[stepper.k];
      mo.to(ch.state, 380);
      $$(".ph", strip).forEach((e) => e.classList.toggle("on", +e.dataset.i === stepper.k));
      hint.innerHTML = `<b>${esc(ch.label)}</b> · ${esc(SND.HINT[ch.ph] || "")}`;
    };
    bindCommon(el);
    setTimeout(() => { if (sheetEl === el) playWord(mo, word, strip, hint); }, 300);
  }
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeSheet(); });

  /* ---------- SONIDOS ---------- */
  function vSonidos() {
    const sa = stressAcc(), ia = PL.INTO.reduce((x, G) => x + intoStat(G.id).ok, 0), cd = PL.CS.filter((L) => csDone(L.id) >= 2).length;
    const tool = (go, ic, t, sub, attr) => `<button class="tool" ${attr || `data-go="${go}"`}><span class="ticon">${ic}</span><b>${t}</b><span class="small muted">${sub}</span></button>`;
    app.innerHTML = `<div class="screen stack">${header("Sonidos", "Pronunciación")}
      ${pathCardHTML()}
      <section class="stack"><h3>Talleres</h3><div class="tools">
        ${tool("", I.ear, "Entrená el oído", earAccAll() != null ? `Tu oído: ${earAccAll()}%` : "Escuchá y elegí", 'data-oido="mix"')}
        ${tool("stress", I.stress, "Acento de palabra", sa != null ? `Aciertos: ${sa}%` : "HOtel o hoTEL")}
        ${tool("entona", I.wave, "Entonación", ia ? `${ia} frases logradas` : "La melodía de tu voz")}
        ${tool("cs", I.link, "Habla conectada", cd ? `${cd} de ${PL.CS.length} lecciones` : "Gonna, wanna y más")}
        ${tool("dificiles", I.text, "Palabras difíciles", `${X.HARD.reduce((n, gr) => n + gr.items.length, 0)} palabras`)}
        ${tool("twist", I.repeat, "Trabalenguas", `${PL.TWIST.length} para soltar la boca`)}
      </div></section>
      <section class="stack"><h3>Oído fino</h3><p class="small muted">Diferencias que cuestan mucho y cambian el sentido.</p><div class="wchips">${Object.keys(PL.EARX).map((k) => `<button class="chip" data-oido="x:${k}">${I.ear} ${esc(PL.EARX[k].title)}${earAcc("x:" + k) != null ? ` · ${earAcc("x:" + k)}%` : ""}</button>`).join("")}</div></section>
      <p class="muted">Cada sonido con un dibujo animado de la boca, comparado con lo que hacemos en español.</p>
      ${SND.GROUPS.map((gr) => `<section class="stack"><h3>${esc(gr.name)}</h3><div class="list">${gr.ids.map((id) => {
        const g = SND.GUIDES[id], a = g.drill ? acc(g.drill) : null;
        return `<button class="item" data-guia="${id}"><span class="badge ipa">${esc(badgeOf(id))}</span><span style="min-width:0"><span class="t">${esc(g.title)}</span><br><span class="s">${esc(g.ex)}</span></span>${a == null ? `<span class="pill">${I.next}</span>` : `<span class="pill ${a >= 75 ? "good" : a >= 50 ? "mid" : "bad"}">${a}%</span>`}</button>`;
      }).join("")}</div></section>`).join("")}
    </div>`;
    wireNav();
    bindPath(app);
    $$("[data-guia]").forEach((b) => (b.onclick = () => go({ name: "guia", id: b.getAttribute("data-guia") })));
  }

  function vGuia() {
    const g = SND.GUIDES[view.id];
    if (!g) { view = { name: "sonidos" }; vSonidos(); return; }
    ST.seen = ST.seen || {}; if (!ST.seen[view.id]) { ST.seen[view.id] = Date.now(); save(); }
    const n = g.sides.length;
    if (view.side == null) view.side = view.word ? sideForWord(g, view.word) : n - 1;
    app.innerHTML = `<div class="screen stack">${header(g.title, g.ex, true)}
      <section class="card guide">
        ${n > 1 ? `<div class="seg sides" role="group" aria-label="Elegí qué sonido ver" style="grid-template-columns:repeat(${n},minmax(0,1fr))">${g.sides.map((sd, i) => `<button data-side="${i}" aria-pressed="false">${esc(sd.label)}</button>`).join("")}</div>` : ""}
        <div class="mouthbox" id="gmouth"></div>
        <p class="gnow" id="gnow"></p>
        <div class="phones" id="gphones" hidden></div>
        <p class="small hintline" id="ghint" hidden></p>
        <div class="row" id="gbtns"></div>
      </section>
      <section class="card"><h3 id="gstitle">Cómo se hace</h3><ol class="gsteps" id="gsteps"></ol></section>
      <section class="card flat"><h3>Comprobalo</h3><p>${esc(g.check)}</p></section>
      <section class="card flat warnbox"><h3>Lo que solemos hacer</h3><p>${esc(g.error)}</p></section>
      ${(X.TRICKS[view.id] || []).length ? `<section class="card tricks"><h3>${I.bulb} Trucos para lograrlo</h3>${X.TRICKS[view.id].map((t) => `<div class="trick"><b>${esc(t.t)}</b><p>${esc(t.d)}</p><p class="tw"><button class="mini" data-say="${esc(t.w.replace(/\s*[→·/]\s*/g, ", "))}" aria-label="Escuchar">${I.speaker}</button><button class="mini" data-say="${esc(t.w.replace(/\s*[→·/]\s*/g, ", "))}" data-slow>Lento</button><span>${esc(t.w)}</span></p></div>`).join("")}</section>` : ""}
      <section class="card"><h3>La boca en cámara lenta</h3><p class="small muted">Tocá una palabra: la ves sonido por sonido y la escuchás despacio.</p><div class="wchips">${g.words.map((w) => `<button class="chip" data-slowword="${esc(w)}">${esc(w)}</button>`).join("")}</div></section>
      <section class="card"><h3>Practicá en orden</h3><p class="small muted">Primero el oído, después la boca: de la palabra sola a la frase.</p><div class="stack ladder">
        ${earPairs(view.id) ? `<button class="btn primary" data-oido="${view.id}"><span class="lstep">1</span>${I.ear} Escuchá y elegí${earAcc(view.id) != null ? ` · ${earAcc(view.id)}%` : ""}</button>` : ""}
        ${g.drill ? `<button class="btn${earPairs(view.id) ? "" : " primary"}" data-pdrill="${g.drill}"><span class="lstep">2</span>${I.pairs} Pares de palabras</button>` : ""}
        <button class="btn${earPairs(view.id) || g.drill ? "" : " primary"}" data-act="wdrill"><span class="lstep">3</span>${I.mic} Palabras sueltas</button>
        ${g.series ? `<button class="btn" data-pserie="${g.series}"><span class="lstep">4</span>${I.text} Frases para leer</button>` : ""}
      </div></section></div>`;
    wireNav(view.from || { name: "sonidos" });
    const mo = M.mount($("#gmouth"), { label: "Boca: " + g.title });
    const video = document.createElement("video");
    video.className = "mirror"; video.muted = true; video.playsInline = true; video.setAttribute("playsinline", ""); video.setAttribute("aria-label", "Tu cara en el espejo"); video.hidden = true;
    mo.el.appendChild(video);
    let seqTimer = 0, token = 0;
    onLeave(() => { clearTimeout(seqTimer); token++; mo.stop(); Mirror.stop(); });
    function apply(i, ms) {
      view.side = i; const sd = g.sides[i];
      clearTimeout(seqTimer); mo.stop();
      $$("[data-side]").forEach((b) => b.setAttribute("aria-pressed", String(+b.dataset.side === i)));
      $$("[data-slowword]").forEach((x) => x.classList.remove("on"));
      $("#gnow").innerHTML = `<b>${esc(sd.label)}</b> · ${esc(sd.note)}`;
      $("#gsteps").innerHTML = stepsHTML(sd);
      $("#gstitle").textContent = n > 1 ? "Cómo se hace: " + sd.label : "Cómo se hace";
      $("#gphones").hidden = true; $("#ghint").hidden = true;
      $("#gbtns").innerHTML = (sd.word ? `<button class="btn sm" data-say="${esc(sd.word)}">${I.speaker} ${esc(sd.word)}</button><button class="btn sm" data-say="${esc(sd.word)}" data-slow>Lento</button>` : "")
        + (n > 1 ? `<button class="btn sm" data-act="compare">${I.repeat} Comparar</button>` : "")
        + `<button class="btn sm ghost" data-act="mirror">${I.camera} ${Mirror.stream ? "Cerrar espejo" : "Espejo"}</button>`;
      mo.setMarks(marksOf(sd));
      mo.to(sideState(sd), ms == null ? 450 : ms);
      if (sd.seq) { let k = 0; const tick = () => { k++; mo.to(sd.seq[k % sd.seq.length], 520); seqTimer = setTimeout(tick, k % 2 ? 1000 : 750); }; seqTimer = setTimeout(tick, 900); }
      bindCommon($("#gbtns"));
      const cb = $("[data-act=compare]"); if (cb) cb.onclick = compare;
      $("[data-act=mirror]").onclick = toggleMirror;
    }
    async function compare() {
      const my = ++token;
      for (let round = 0; round < 2; round++) for (let i = 0; i < n; i++) {
        if (my !== token) return;
        apply(i); token = my;
        const w = g.sides[i].word;
        if (w) await TTS.say(w, 0.8); else await sleep(700);
        if (my !== token) return;
        await sleep(650);
      }
    }
    async function toggleMirror() {
      if (Mirror.stream) { Mirror.stop(); video.hidden = true; mo.el.classList.remove("mirroring"); apply(view.side, 0); return; }
      try { await Mirror.start(video); video.hidden = false; mo.el.classList.add("mirroring"); apply(view.side, 0); }
      catch (e) { toast(e && (e.name === "NotAllowedError" || e.name === "SecurityError") ? "Sin permiso para la cámara. Habilitalo en los ajustes del navegador." : "No se pudo abrir la cámara."); }
    }
    $$("[data-side]").forEach((b) => (b.onclick = () => { token++; apply(+b.dataset.side); }));
    $$("[data-slowword]").forEach((b) => (b.onclick = () => {
      token++; clearTimeout(seqTimer);
      $$("[data-slowword]").forEach((x) => x.classList.toggle("on", x === b));
      mo.setMarks([]);
      playWord(mo, b.dataset.slowword, $("#gphones"), $("#ghint"));
    }));
    $$("[data-pdrill]").forEach((b) => (b.onclick = () => go({ name: "drill", id: b.getAttribute("data-pdrill") })));
    $$("[data-pserie]").forEach((b) => (b.onclick = () => go({ name: "serie", id: b.getAttribute("data-pserie"), i: 0 })));
    $("[data-act=wdrill]").onclick = () => go({ name: "wdrill", id: view.id, i: 0 });
    apply(view.side, 0);
  }

  /* palabras sueltas de una guía, con micrófono */
  function vWdrill() {
    const g = SND.GUIDES[view.id];
    if (!g) { view = { name: "sonidos" }; vSonidos(); return; }
    const i = view.i || 0, w = g.words[i % g.words.length];
    app.innerHTML = `<div class="screen stack">${header(g.title, "Palabra " + ((i % g.words.length) + 1) + " de " + g.words.length, true)}${engineCard()}
      <section class="card"><p class="hint">Decí</p><p class="target">${esc(w)}</p>
        <div class="row" style="justify-content:center"><button class="btn sm" data-say="${esc(w)}">${I.speaker} Escuchar</button><button class="btn sm" data-say="${esc(w)}" data-slow>Lento</button><button class="btn sm" data-word="${esc(w)}">${I.mouth} La boca</button></div>
        ${stageHTML()}</section>
      <section class="card" id="resultcard" hidden><div class="stack" id="result"></div><button class="btn primary" id="nextbtn">Siguiente palabra ${I.next}</button></section></div>`;
    wireNav({ name: "guia", id: view.id });
    $("#nextbtn").onclick = () => { view.i = i + 1; render(); window.scrollTo(0, 0); };
    bindStage("pair", async (audio) => {
      const tiny = ST.settings.model === "whisper-tiny";
      const r = await Eng.run("sentence", { audio, target: w, lam: 0.6, flagThreshold: tiny ? 1.0 : 0.5, strongThreshold: tiny ? 3.0 : 2.5 });
      const res = $("#result"), card = $("#resultcard");
      if (!res) return;
      if (r.silent) { res.innerHTML = `<p class="err">No te escuché. Probá de nuevo, más cerca del teléfono.</p>`; card.hidden = false; return; }
      const wd = r.words[0] || { s: 0 }, fl = r.flags && r.flags[0];
      const v = fl && fl.strong ? "bad" : wd.s >= 70 && !fl ? "good" : wd.s >= 40 ? "mid" : "bad";
      const sd = g.sides[sideForWord(g, w)];
      Mic.chime(v === "good");
      res.innerHTML = `<div class="verdict ${v}"><strong>${v === "good" ? "Bien, se entendió «" + esc(w) + "»" : fl ? "Sonó como «" + esc(fl.alt) + "»" : v === "mid" ? "Se entendió a medias" : "No se entendió «" + esc(w) + "»"}</strong><span>${v === "good" ? "Claridad " + wd.s + " de 100." : esc(sd.label) + ": " + esc(sd.note).toLowerCase() + "."}</span></div>
        <div class="row"><button class="btn sm" data-me>${I.me} Escucharte</button><button class="btn sm" data-say="${esc(w)}">${I.speaker} Modelo</button><button class="btn sm" data-word="${esc(w)}">${I.mouth} La boca</button></div>`;
      logHist("word", wd.s, { w, g: view.id });
      card.hidden = false; bindCommon(card); card.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });
  }

  /* ---------- CHARLÁ ---------- */
  const avIdx = (name) => { let h = 0; for (const ch of String(name)) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h % 4; };
  const avatar = (name) => `<span class="av av${avIdx(name)}" aria-hidden="true">${esc(String(name).replace(/^(Officer|Ms\.|Mr\.)\s*/, "").charAt(0))}</span>`;
  const PERSONA_TONE = { Alex: "m", Sarah: "f", Nora: "f", Emma: "f", Liam: "m", "Ms. Carter": "f", Tom: "m" };

  const CATS = ["Escucha activa", "Trabajo", "Viajes", "Ciudad y servicios", "Vida social", "Imprevistos"];
  const CAT_OF = { meet: "Trabajo", meeting: "Trabajo", interview: "Trabajo", pitch: "Trabajo", disagree: "Trabajo", press: "Trabajo", agency: "Trabajo", dinner: "Trabajo", hotel: "Viajes", airport: "Viajes", street: "Viajes", flight: "Viajes", hotelfix: "Viajes", taxi: "Viajes", cafe: "Ciudad y servicios", phone: "Ciudad y servicios", restaurant: "Ciudad y servicios", pharmacy: "Ciudad y servicios", shop: "Ciudad y servicios", weekend: "Vida social", friend: "Vida social" };
  const catOf = (sc) => sc.cat || CAT_OF[sc.id] || "Vida social";
  const LEVELS = ["A2", "A2+", "B1"];
  let convCat = "Todas";

  function vCharla() {
    const best = ST.convs || {};
    const L = (ST.diags || [])[0];
    const list = convCat === "Misiones" ? [] : CV.SCENES.filter((sc) => convCat === "Todas" || catOf(sc) === convCat);
    const lvl = L ? L.level : "A2";
    const sug = list.filter((sc) => !best[sc.id]).sort((a, b) => Math.abs(LEVELS.indexOf(a.level) - LEVELS.indexOf(lvl)) - Math.abs(LEVELS.indexOf(b.level) - LEVELS.indexOf(lvl)))[0];
    const row = (sc) => { const b = best[sc.id]; return `<button class="item" data-conv="${sc.id}">${avatar(sc.who.name)}<span style="min-width:0"><span class="t">${esc(sc.title)}</span><br><span class="s">${esc(sc.who.name)} · ${esc(sc.sub)}</span></span>${b ? `<span class="pill ${b.best >= 75 ? "good" : b.best >= 50 ? "mid" : "bad"}">${b.best}%</span>` : `<span class="pill">${esc(sc.level)}</span>`}</button>`; };
    const groups = (convCat === "Todas" ? CATS : convCat === "Misiones" ? [] : [convCat]).map((c) => [c, list.filter((sc) => catOf(sc) === c)]).filter(([, l]) => l.length);
    app.innerHTML = `<div class="screen stack">${header("Charlá", "Conversación")}
      <p class="muted">Hablás con personas en situaciones reales. Te escuchan, te contestan y, al terminar, te dan un diagnóstico con lo que tenés que mejorar para la próxima.</p>
      ${diagHomeHTML(L)}
      <div class="tools three">
        <button class="tool" data-cat="Misiones"><span class="ticon">${I.target}</span><b>Misiones</b><span class="small muted">Vos preguntás · ${PL.MISSIONS.filter((m) => best[m.id]).length}/${PL.MISSIONS.length}</span></button>
        <button class="tool" data-go="gen"><span class="ticon">${I.spark}</span><b>Armá tu charla</b><span class="small muted">${PL.KINDS.reduce((a, k) => a + k.ctx.length, 0)} combinaciones</span></button>
        <button class="tool" data-go="${bookDue().length ? "repaso" : "cuaderno"}"><span class="ticon">${I.book}</span><b>Cuaderno</b><span class="small muted">${bookDue().length ? bookDue().length + " para repasar" : (ST.book || []).length + " frases"}</span></button>
      </div>
      <div class="cats" role="group" aria-label="Filtrar situaciones">${["Todas", "Misiones"].concat(CATS).map((c) => `<button class="catchip" data-cat="${esc(c)}" aria-pressed="${c === convCat}">${esc(c)}</button>`).join("")}</div>
      ${sug ? `<section class="card sugcard"><p class="eyebrow">Te sugiero</p><div class="list">${row(sug)}</div></section>` : ""}
      ${convCat === "Todas" || convCat === "Misiones" ? `<section class="stack"><h3>Misiones <span class="tiny">${PL.MISSIONS.length}</span></h3><p class="small muted">Acá las preguntas las hacés vos: tenés una lista de cosas para averiguar y la otra persona solo responde. Al final, un mini examen de lo que entendiste.</p><div class="list">${(convCat === "Misiones" ? PL.MISSIONS : PL.MISSIONS.slice(0, 4)).map((m) => { const b = best[m.id]; return `<button class="item" data-mis="${m.id}">${avatar(m.who.name)}<span style="min-width:0"><span class="t">${esc(m.title)}</span><br><span class="s">${esc(m.who.name)} · ${esc(m.sub)}</span></span>${b ? `<span class="pill ${b.best >= 75 ? "good" : b.best >= 50 ? "mid" : "bad"}">${b.best}%</span>` : `<span class="pill">${esc(m.level)}</span>`}</button>`; }).join("")}</div>${convCat === "Todas" ? `<button class="btn sm ghost" data-cat="Misiones">Ver las ${PL.MISSIONS.length} misiones ${I.next}</button>` : ""}</section>` : ""}
      ${groups.map(([c, l]) => `<section class="stack"><h3>${esc(c)} <span class="tiny">${l.length}</span></h3><div class="list">${l.map(row).join("")}</div></section>`).join("")}
      <section class="card aicard"><div class="row" style="gap:12px;flex-wrap:nowrap"><span class="badge spark">${I.spark}</span><div style="min-width:0"><h3>Charla libre con Claude</h3><p class="small muted">Sin guion: hablás de lo que quieras y te contesta en voz alta.</p></div></div><button class="btn primary" data-go="ia">Elegir tema ${I.next}</button></section>
      <section class="card flat"><h3>Respuesta libre</h3><p class="small muted">Respondé una pregunta durante hasta 30 segundos y mirá qué se entendió.</p><button class="btn sm" data-go="habla">${I.chat} Probar</button></section>
    </div>`;
    wireNav();
    $$("[data-conv]").forEach((b) => (b.onclick = () => go({ name: "conv", id: b.getAttribute("data-conv") })));
    $$("[data-cat]").forEach((b) => (b.onclick = () => { convCat = b.getAttribute("data-cat"); render(); if (b.classList.contains("tool") || b.classList.contains("btn")) { const c = $(".cats"); if (c) c.scrollIntoView({ block: "start" }); } }));
    $$("[data-mis]").forEach((b) => (b.onclick = () => go({ name: "mision", id: b.getAttribute("data-mis") })));
    $$("[data-diagopen]").forEach((b) => (b.onclick = () => go({ name: "diag", at: +b.getAttribute("data-diagopen") })));
  }

  /* mensajes de una charla (guiada o con Claude) */
  function msgHTML(m) {
    if (m.k === "them") {
      const show = (!m.listen && ST.settings.showText !== false) || m.reveal;
      return `<div class="msg them">${avatar(m.who)}<div class="bub"><p class="en${show ? "" : " veil"}"${show ? "" : ' data-reveal role="button" tabindex="0" aria-label="Mostrar el texto"'}>${esc(m.text)}</p>${m.es ? `<p class="es" hidden>${esc(m.es)}</p>` : ""}<div class="tools"><button class="mini" data-say="${esc(m.text)}" data-tone="${esc(m.tone || "")}" data-accent="${esc(m.accent || "")}" aria-label="Escuchar de nuevo">${I.speaker}</button><button class="mini" data-say="${esc(m.text)}" data-tone="${esc(m.tone || "")}" data-accent="${esc(m.accent || "")}" data-slow>Lento</button>${m.es ? `<button class="mini" data-es aria-pressed="false">ES</button>` : ""}</div></div></div>`;
    }
    if (m.k === "me") {
      const ws = (m.words || []).filter((w) => w.w && /[a-z]/i.test(w.w));
      const chips = ws.length ? ws.map((w) => `<button class="w ${wordClass(w.s)}" data-word="${esc(w.w)}">${esc(w.w)}</button>`).join("") : `<span>${esc(m.text)}</span>`;
      return `<div class="msg me"><div class="bub"><div class="words">${chips}</div>${m.ok ? "" : `<p class="small notok">${esc(m.note || "Eso no responde a lo que te preguntó.")}</p>`}${(m.fixes || []).map((f) => `<div class="fix"><b>«${esc(f.from)}» → «${esc(f.to)}»</b><span>${esc(f.why)}</span>${f.to.indexOf("…") < 0 ? `<button class="mini" data-say="${esc(f.to)}" aria-label="Escuchar la corrección">${I.speaker}</button>` : ""}</div>`).join("")}${m.aiFix ? `<div class="fix"><span>${esc(m.aiFix)}</span></div>` : ""}${m.up ? `<div class="fix up"><b>Más completa: «${esc(m.up)}»</b><span>Se entendió, pero una frase entera suena más natural.</span><div class="row tight"><button class="mini" data-say="${esc(m.up)}" aria-label="Escuchar">${I.speaker}</button><button class="mini acc" data-decir="${esc(m.up)}">${I.mic} Decila</button></div></div>` : ""}</div></div>`;
    }
    if (m.k === "note") return `<p class="lognote">${esc(m.text)}</p>`;
    if (m.k === "html") return m.html;
    return "";
  }
  function appendMsg(m, scroll) {
    const log = $("#log"); if (!log) return null;
    log.insertAdjacentHTML("beforeend", msgHTML(m));
    const el = log.lastElementChild;
    bindCommon(el);
    if (scroll !== false && el) el.scrollIntoView({ behavior: "smooth", block: "end" });
    return el;
  }
  function refreshMsg(sess, m) {
    const log = $("#log"); if (!log) return;
    const i = sess.log.indexOf(m); const el = log.children[i]; if (!el) return;
    el.outerHTML = msgHTML(m); bindCommon(log.children[i]);
  }

  /* ---- charla guiada ---- */
  let CONV = null;
  const EXPAND = [[/\bi'm\b/g, "i am"], [/\bit's\b/g, "it is"], [/\bdon't\b/g, "do not"], [/\bi'd\b/g, "i would"], [/\bi've\b/g, "i have"], [/\bwe're\b/g, "we are"], [/\bthat's\b/g, "that is"], [/\bwhat's\b/g, "what is"], [/\bcan't\b/g, "cannot"], [/\bi'll\b/g, "i will"], [/\bwe'll\b/g, "we will"], [/\byou're\b/g, "you are"], [/\bthey're\b/g, "they are"], [/\bhere's\b/g, "here is"], [/\bwhere's\b/g, "where is"]];
  const normText = (t) => " " + String(t || "").toLowerCase().replace(/[’`]/g, "'").replace(/[^a-z0-9' ]+/g, " ").replace(/\s+/g, " ").trim() + " ";
  const expandC = (n) => EXPAND.reduce((a, [re, r]) => a.replace(re, r), n);
  const titleCase = (x) => String(x).replace(/\b[a-z]/g, (c) => c.toUpperCase());
  function fillT(text) {
    if (Array.isArray(text) && !CONV) text = text[0];
    if (Array.isArray(text)) { CONV._pick = CONV._pick || new Map(); if (!CONV._pick.has(text)) CONV._pick.set(text, pick(text)); text = CONV._pick.get(text); }
    const raw = (CONV && CONV.slots) || {}, sl = {};
    for (const k in raw) sl[k] = /name|city|country|place/.test(k) ? raw[k] : String(raw[k]).toLowerCase();
    return String(text).replace(/\{(\w+)\|([^}]*)\}/g, (_, k, fb) => sl[k] || fb).replace(/,?\s*\{(\w+)\}/g, (m0, k) => (sl[k] ? m0.replace("{" + k + "}", sl[k]) : ""));
  }
  function findFixes(text) {
    const out = [];
    for (const f of CV.FIXES) { const m = String(text).match(f.re); if (!m) continue; const r = f.fix(m); if (r && !out.some((x) => x.to === r)) out.push({ from: m[0].trim(), to: r, why: f.why }); }
    return out.slice(0, 2);
  }
  function convStart(id) {
    const sc = (/^gen:/.test(id) && PL.genScene(id)) || CV.SCENES.find((x) => x.id === id) || CV.SCENES[0];
    CONV = { sc, turn: sc.start, attempt: 0, slots: {}, scores: [], fixes: [], low: [], started: false, done: false, log: [], turns: [], help: 0, repairs: 0, t0: Date.now() };
  }
  const voiceOf = (sc) => ({ tone: sc.who.tone, accent: sc.who.accent });
  function addC(m) { CONV.log.push(m); appendMsg(m); return m; }
  function vConv() {
    if (!CONV || CONV.sc.id !== view.id) convStart(view.id);
    const my = CONV, sc = my.sc;
    app.innerHTML = `<div class="screen conv">
      <header class="top"><button class="iconbtn" data-back aria-label="Volver">${I.back}</button><div class="who">${avatar(sc.who.name)}<div style="min-width:0"><p class="t">${esc(sc.who.name)}</p><p class="s">${esc(sc.who.role)} · ${esc(sc.title)}</p></div></div><button class="iconbtn" data-act="restart" aria-label="Empezar de nuevo">${I.retry}</button></header>
      ${engineCard()}
      <div class="log" id="log" aria-live="polite"></div>
      <div class="dock" id="dock"></div></div>`;
    wireNav({ name: "charla" });
    $("[data-act=restart]").onclick = () => { convStart(sc.id); render(); };
    my.log.forEach((m) => appendMsg(m, false));
    $$("[data-diag]").forEach((el) => bindDiag(el));
    onLeave(() => { TTS.stop(); if (Mic.state === "rec") Mic.stop(); });
    if (!my.started) dockIntro(); else if (my.done) dockDone(); else dockTurn();
  }
  function dockIntro() {
    const sc = CONV.sc;
    $("#dock").innerHTML = `<p class="small">${esc(sc.intro)}</p>${sc.listen ? `<p class="listenfor">${I.ear} <span><b>Charla de escucha.</b> El texto aparece oculto: escuchá primero. Si no entendés, tocá «Lento» o tocá el texto para verlo (cuenta como ayuda). Antes de cada parte te digo qué dato prestar atención.</span></p>` : ""}${ST.goal ? `<p class="goal">${I.bulb} <span><b>Tu objetivo en esta charla:</b> ${esc(ST.goal.text)}</span></p>` : ""}<p class="tiny">Escuchá a ${esc(sc.who.name)} y respondé con el micrófono. Si no entendés, podés decir «Sorry, can you repeat?».</p><div class="row hfrow">${hfChip()}<span class="tiny grow">El micrófono se abre solo cuando te toca.</span></div><button class="btn primary" data-act="go">${I.play} Empezar la charla</button>`;
    if (!sc.listen) {
      const ph = Object.keys(sc.turns).map((k) => sc.turns[k]).filter((t) => !t.end && t.model && t.model.length).slice(0, 5).map((t) => t.model[0]);
      const goBtn = $("[data-act=go]");
      if (goBtn && CV.SCENES.some((x) => x.id === sc.id)) goBtn.insertAdjacentHTML("beforebegin", `<button class="btn sm ghost demo" data-dialogo="${sc.id}">${I.ear} Escuchá un ejemplo primero</button>`);
      if (ph.length && goBtn) goBtn.insertAdjacentHTML("beforebegin", `<details class="prep"><summary>${I.bulb} Preparate: frases que te van a servir</summary>${ph.map((x) => `<p class="modelline"><button class="mini" data-say="${esc(x)}" aria-label="Escuchar">${I.speaker}</button><span class="grow">${esc(x)}</span><button class="mini acc" data-decir="${esc(x)}" aria-label="Practicarla">${I.mic}</button></p>`).join("")}</details>`);
    }
    bindCommon($("#dock"));
    $("[data-act=go]").onclick = () => { CONV.started = true; Eng.start(); partnerTurn(CONV.turn); };
  }
  function dockListening(sess, name, focus) {
    const d = $("#dock"); if (!d) return;
    d.innerHTML = `${focus ? `<p class="listenfor">${I.ear} <span>Escuchá: <b>${esc(focus)}</b></span></p>` : ""}<div class="dockrow"><span class="spin" style="color:var(--accent)"></span><p class="small muted grow">${esc(name)} está hablando…</p><button class="btn sm ghost" data-act="answer">Responder ya</button></div>`;
    $("[data-act=answer]").onclick = () => { TTS.stop(); sess === CONV ? dockTurn() : aiDock(); };
  }
  const hintHTML = (t) => `<p class="hintline">${I.bulb} ${t.hint.map(esc).join(" · ")}</p>`;
  const modelHTML = (t, voice) => `<div class="model"><p class="tiny">Podés decir:</p>${t.model.map((x) => `<p class="modelline"><button class="mini" data-say="${esc(x)}" aria-label="Escuchar">${I.speaker}</button><span>${esc(x)}</span></p>`).join("")}</div>`;
  function dockTurn() {
    const d = $("#dock"); if (!d || !CONV) return;
    const t = CONV.sc.turns[CONV.turn];
    const a = CONV.attempt;
    d.innerHTML = `<div><p class="eyebrow">Tu turno</p><p class="goal">${esc(t.you)}</p></div>
      <div class="hints" id="hints">${a >= 1 ? hintHTML(t) : ""}${a >= 2 ? modelHTML(t) : ""}</div>
      <div class="dockrow"><div class="micwrap sm"><div class="micring" id="ring"></div><button class="mic sm" id="mic" aria-label="Responder">${I.mic}</button></div>
        <div class="grow"><div class="miclabel left" id="miclabel">Tocá y respondé</div><div class="row tight">${a < 1 ? `<button class="btn sm ghost" data-act="hint">${I.bulb} Pista</button>` : ""}${a < 2 ? `<button class="btn sm ghost" data-act="model">Ejemplo</button>` : ""}${a >= 3 ? `<button class="btn sm" data-act="skip">Seguir ${I.next}</button>` : ""}</div></div></div>`;
    const hb = $("[data-act=hint]"); if (hb) hb.onclick = () => { CONV.help = Math.max(CONV.help || 0, 1); $("#hints").insertAdjacentHTML("afterbegin", hintHTML(t)); hb.remove(); };
    const mb = $("[data-act=model]"); if (mb) mb.onclick = () => { CONV.help = 2; $("#hints").insertAdjacentHTML("beforeend", modelHTML(t)); bindCommon($("#hints")); mb.remove(); };
    const sk = $("[data-act=skip]"); if (sk) sk.onclick = () => { CONV.scores.push(0); CONV.turns.push({ key: CONV.turn, you: t.you, skipped: true, model: t.model || [] }); partnerTurn(t.next, "No worries."); };
    bindCommon(d);
    bindStage("conv", convAudio, "Tocá y respondé");
    autoMic(() => CONV && view.name === "conv" && !CONV.done);
  }
  async function partnerTurn(id, pre) {
    const my = CONV; if (!my) return;
    my.turn = id; my.attempt = 0; my.help = 0;
    const t = my.sc.turns[id];
    const text = ((pre ? pre + " " : "") + fillT(t.say)).trim();
    addC({ k: "them", text, es: t.es, who: my.sc.who.name, tone: my.sc.who.tone, accent: my.sc.who.accent, listen: !!my.sc.listen });
    dockListening(my, my.sc.who.name, t.focus);
    await TTS.say(text, null, voiceOf(my.sc));
    if (CONV !== my || my.turn !== id || !$("#dock")) return;
    if (t.end) { finishConv(); return; }
    dockTurn();
  }
  async function convAudio(audio) {
    const my = CONV;
    const r = await Eng.run("free", { audio });
    if (CONV !== my || !$("#dock")) return;
    if (r.silent || !r.text || !r.text.trim()) { const l = $("#miclabel"); if (l) l.textContent = "No te escuché. Probá de nuevo."; return; }
    await convAnswer(r);
  }
  async function convAnswer(r) {
    const my = CONV, t = my.sc.turns[my.turn];
    const nrm = normText(r.text), both = nrm + "|" + expandC(nrm);
    const words = (r.words || []).filter((w) => /[a-z]/i.test(w.w));
    const avg = words.length ? words.reduce((a, b) => a + b.s, 0) / words.length : 0;
    const nW = nrm.trim().split(" ").filter(Boolean).length;
    const plausible = avg >= 18 || nW >= 3;
    const baseOk = plausible && (t.expect ? t.expect.some((re) => re.test(both)) : nW >= (t.open || 1));
    const needOk = !t.need || t.need.every((re) => re.test(both));
    const ok = baseOk && needOk, needFail = baseOk && !needOk;
    const fixes = findFixes(r.text);
    words.filter((w) => w.s < 40).forEach((w) => { const c = cleanW(w.w); if (c && !my.low.includes(c)) my.low.push(c); });
    fixes.forEach((f) => { if (!my.fixes.some((x) => x.to === f.to)) my.fixes.push(f); });
    const rec = { key: my.turn, you: t.you, text: r.text, words: words.map((w) => ({ w: w.w, s: w.s })), nW, avg, wpm: r.wpm || 0, pauses: r.pauses || 0, secs: r.seconds || 0, ok, attempt: my.attempt, help: my.help || 0, fixes, model: t.model || [], repair: false };
    my.turns.push(rec);
    if (!ok && nW <= 6 && CV.REPAIR.test(r.text)) {
      rec.repair = true; my.repairs++;
      addC({ k: "me", words, text: r.text, ok: true, fixes });
      addC({ k: "note", text: "Le pediste que repita: eso también es conversar." });
      const text = "Sure. " + fillT(t.say);
      addC({ k: "them", text, es: t.es, who: my.sc.who.name, tone: my.sc.who.tone, accent: my.sc.who.accent, listen: !!my.sc.listen });
      dockListening(my, my.sc.who.name, t.focus);
      await TTS.say(text, 0.72, voiceOf(my.sc));
      if (CONV === my && $("#dock")) dockTurn();
      return;
    }
    const upM = ok && nW < 5 && !fixes.length && t.model ? bestModel(r.text, t.model) : "";
    addC({ k: "me", words, text: r.text, ok, fixes, up: upM && normText(upM) !== nrm ? upM : "", note: needFail ? `Te faltó un dato${t.focus ? " (" + t.focus + ")" : ""}. Escuchá de nuevo con atención.` : plausible ? "Eso no responde a lo que te preguntó." : "No se entendió bien. Probá de nuevo, más claro." });
    if (ok) {
      if (t.slot) for (const k in t.slot) { const m = both.match(t.slot[k]); const v = m && (m[1] || m[2]); if (v && !(k === "name" && CV.NOT_NAME.test(v))) my.slots[k] = titleCase(v.trim()); }
      my.scores.push(my.attempt === 0 ? 1 : my.attempt === 1 ? 0.6 : 0.3);
      let next = t.next;
      (t.branch || []).some((b) => (b.if.test(both) ? ((next = b.to), true) : false));
      const reacts = (t.react || []).filter((x) => (x.match(/\{(\w+)\}/g) || []).every((ph) => my.slots[ph.slice(1, -1)]));
      const nextSay = fillT((my.sc.turns[next] && my.sc.turns[next].say) || "");
      const startsAck = /^(sure|great|okay|ok|perfect|nice|thanks|thank you|of course|oh|wow|interesting|exactly|not at all|yes|yum|sounds|that's|let me|no problem|well|impressive)\b/i.test(nextSay);
      const pre = reacts.length ? fillT(pick(reacts)) : !startsAck && Math.random() < 0.35 ? pick(CV.ACK) : "";
      if (t.key && t.key.length) addC({ k: "html", html: keyHTML(t.key) });
      await partnerTurn(next, pre);
      return;
    }
    my.attempt++;
    if (my.attempt >= 3) { dockTurn(); return; }
    const text = (needFail ? pick(["Not quite. Let me say it again.", "Almost. Listen again.", "Hmm, not exactly. Here it is again."]) : pick(CV.SORRY)) + " " + fillT(t.say);
    addC({ k: "them", text, es: t.es, who: my.sc.who.name, tone: my.sc.who.tone, accent: my.sc.who.accent, listen: !!my.sc.listen });
    dockListening(my, my.sc.who.name, t.focus);
    await TTS.say(text, 0.85, voiceOf(my.sc));
    if (CONV === my && $("#dock")) dockTurn();
  }
  function summaryHTML(title, score, first, total, fixes, low) {
    const guides = [];
    low.forEach((w) => { const g = guideForWord(w); if (g && !guides.includes(g)) guides.push(g); });
    return `<section class="card summary"><p class="eyebrow">${esc(title)}</p>
      ${score != null ? `<div class="stats"><div class="stat"><b>${score}%</b><span>puntaje</span></div><div class="stat"><b>${first}/${total}</b><span>entendidas de una</span></div><div class="stat"><b>${fixes.length}</b><span>correcciones</span></div></div>` : ""}
      ${fixes.length ? `<div class="stack"><h3>Para decirlo mejor</h3>${fixes.map((f) => `<div class="fix"><b>«${esc(f.from)}» → «${esc(f.to)}»</b><span>${esc(f.why)}</span></div>`).join("")}</div>` : ""}
      ${low.length ? `<div class="stack"><h3>Palabras que costó entender</h3><div class="wchips">${low.slice(0, 10).map((w) => `<button class="chip" data-word="${esc(w)}">${I.mouth} ${esc(w)}</button>`).join("")}</div><p class="tiny">Tocá una para ver cómo se mueve la boca.</p></div>` : `<p class="small muted">Se entendieron bien todas tus palabras.</p>`}
      ${guides.length ? `<div class="row">${guides.slice(0, 3).map((g) => `<button class="btn sm ghost" data-guide="${g}">${I.mouth} ${esc(SND.GUIDES[g].title)}</button>`).join("")}</div>` : ""}
    </section>`;
  }
  function finishConv() {
    const my = CONV; my.done = true;
    const sc = my.sc, n = my.scores.length;
    const score = n ? Math.round(100 * my.scores.reduce((a, b) => a + b, 0) / n) : 0;
    const first = my.scores.filter((x) => x === 1).length;
    const all = (ST.convs = ST.convs || {}); const cs = all[sc.id] || (all[sc.id] = { best: 0, n: 0 }); cs.n++; cs.best = Math.max(cs.best, score); cs.last = score;
    logHist("conv", score, { id: sc.id });
    if (sc.lesson) addC({ k: "html", html: lessonHTML(sc.lesson) });
    const prev = (ST.diags || [])[0] || null;
    const d = diagnose(my);
    ST.diags = [d].concat(ST.diags || []).slice(0, 40);
    if (d.focus[0]) ST.goal = { key: d.focus[0].key, text: d.focus[0].goal, from: d.m[d.focus[0].key === "gram" ? "errRate" : METRIC_OF[d.focus[0].key]], at: d.at };
    save();
    my.diagAt = d.at;
    addC({ k: "html", html: diagHTML(d, prev) });
    const el = $("#log") && $("#log").lastElementChild; if (el) bindDiag(el);
    const nb = bookFromConv(my, d); if (nb) { save(); addC({ k: "html", html: bookNote(nb) }); }
    dockDone();
  }
  function dockDone() {
    const d = $("#dock"); if (!d) return;
    d.innerHTML = `<div class="row"><button class="btn primary" data-act="again">${I.retry} Otra vez</button><button class="btn" data-act="other">Otra charla</button>${bookDue().length ? `<button class="btn" data-act="rep">Repasar ${bookDue().length}</button>` : ""}</div>`;
    { const rb = $("[data-act=rep]"); if (rb) rb.onclick = () => go({ name: "repaso", fresh: true }); }
    $("[data-act=again]").onclick = () => { const id = CONV.sc.id; convStart(id); render(); };
    $("[data-act=other]").onclick = () => go(CONV && CONV.sc.gen ? { name: "gen" } : { name: "charla" });
  }

  /* ---------- DIAGNÓSTICO DE LA CHARLA ---------- */
  const DIMS = [["compr", "Comprensión"], ["flu", "Fluidez"], ["gram", "Gramática"], ["pron", "Pronunciación"], ["des", "Respuestas"]];
  const METRIC_OF = { compr: "compr", flu: "wpm", gram: "errRate", pron: "clarity", des: "avgLen" };
  const clamp = (x) => Math.max(0, Math.min(100, Math.round(x)));
  const CONNECT = /\b(and|but|because|so|also|then|actually|maybe|i think|well|however|although|for example|that'?s why|by the way|anyway)\b/g;
  const STOPW = new Set("a an the i you it is am are to of and or for in on at please thanks thank yes no my your me".split(" "));
  function bestModel(text, models) {
    const mine = new Set(normText(text).trim().split(" ").filter((w) => w && !STOPW.has(w)));
    let best = "", bs = -1;
    (models || []).forEach((m) => { const ws = normText(m).trim().split(" "); const hit = ws.filter((w) => mine.has(w)).length; const sc = hit * 100 + Math.min(m.length, 90); if (sc > bs) { bs = sc; best = m; } });
    return best;
  }
  function applyFixes(text, fixes) {
    let t = String(text);
    (fixes || []).forEach((f) => { if (f.to.indexOf("…") < 0) { const i = t.toLowerCase().indexOf(String(f.from).toLowerCase()); if (i >= 0) t = t.slice(0, i) + f.to + t.slice(i + f.from.length); } });
    return t.charAt(0).toUpperCase() + t.slice(1);
  }
  function diagnose(my) {
    const sc = my.sc, all = my.turns || [];
    const ans = all.filter((x) => !x.repair && !x.skipped);
    const finals = ans.filter((x, i) => x.ok || !ans.slice(i + 1).some((y) => y.key === x.key));
    const skips = all.filter((x) => x.skipped).length;
    // comprensión: respondió lo pedido, a la primera y sin ayuda
    let cs = 0; finals.forEach((x) => { const base = x.ok ? (x.attempt === 0 ? 1 : x.attempt === 1 ? 0.6 : 0.3) : 0; cs += base * (x.help >= 2 ? 0.75 : x.help === 1 ? 0.9 : 1); });
    const nT = finals.length + skips;
    let compr = nT ? clamp((100 * cs) / nT) : 0;
    if (my.quizPct != null) compr = clamp(0.6 * compr + 0.4 * my.quizPct);
    // palabras y claridad
    const words = [].concat(...ans.map((x) => x.words || []));
    const W = ans.reduce((a, x) => a + (x.nW || 0), 0);
    const clarity = words.length ? words.reduce((a, w) => a + (w.s || 0), 0) / words.length : 0;
    const lowShare = words.length ? words.filter((w) => w.s < 40).length / words.length : 0;
    const pron = words.length ? clamp(((clarity - 40) / 48) * 100 - lowShare * 40) : 0;
    // fluidez: velocidad al hablar y pausas largas
    const sp = ans.filter((x) => x.secs >= 1 && x.wpm > 0).map((x) => x.wpm).sort((a, b) => a - b);
    const wpm = sp.length ? sp[Math.floor(sp.length / 2)] : 0;
    const pz = ans.length ? ans.reduce((a, x) => a + (x.pauses || 0), 0) / ans.length : 0;
    const flu = sp.length ? clamp(((wpm - 45) / 70) * 100 - Math.max(0, pz - 0.5) * 14) : 40;
    // gramática: errores típicos cada 100 palabras
    const nFix = (my.fixes || []).length;
    const errRate = W ? (nFix / W) * 100 : 0;
    const gram = W < 8 ? (nFix ? 55 : 72) : clamp(Math.max(nFix === 1 ? 45 : 20, 100 - errRate * 9));
    // respuestas completas: largo promedio y conectores
    const okF = finals.filter((x) => x.ok);
    const avgLen = okF.length ? okF.reduce((a, x) => a + x.nW, 0) / okF.length : 0;
    const txt = ans.map((x) => " " + String(x.text || "").toLowerCase() + " ").join(" ");
    const conns = Array.from(new Set((txt.match(CONNECT) || []).map((c) => c.trim())));
    const des = clamp(((avgLen - 2) / 8) * 100 + Math.min(15, conns.length * 5));
    const dims = { compr, flu, gram, pron, des };
    const overall = Math.round(0.22 * compr + 0.18 * flu + 0.2 * gram + 0.2 * pron + 0.2 * des);
    const LV = ["A2", "A2+", "B1", "B1+", "B2"];
    let li = overall < 35 ? 0 : overall < 50 ? 1 : overall < 65 ? 2 : overall < 80 ? 3 : 4;
    if (avgLen < 4) li = Math.min(li, 1); else if (avgLen < 6) li = Math.min(li, 2);
    const level = LV[li];
    const m = { compr, wpm, pz: +pz.toFixed(1), clarity: Math.round(clarity), errRate: +errRate.toFixed(1), avgLen: +avgLen.toFixed(1), W, nFix, conns, helps: finals.filter((x) => x.help).length, retries: finals.filter((x) => x.attempt > 0).length, repairs: my.repairs || 0, skips, reveals: my.reveals || 0 };
    // lo que salió bien
    const GOOD = { compr: "Entendiste lo que te preguntaban y respondiste a eso.", flu: "Hablaste con buen ritmo, sin cortarte.", gram: "Casi no hubo errores de gramática.", pron: "Tus palabras se entendieron con claridad.", des: "Diste respuestas completas, con detalles." };
    const strengths = DIMS.map(([k]) => k).filter((k) => dims[k] >= 72).sort((a, b) => dims[b] - dims[a]).slice(0, 2).map((k) => GOOD[k]);
    if (m.repairs) strengths.push("Cuando no entendiste, pediste que te repitan en inglés. Eso es conversar de verdad.");
    if (!strengths.length) strengths.push("Terminaste la charla entera. Eso ya es practicar en serio.");
    // para la próxima
    const names = new Set(Object.values(my.slots || {}).map((v) => cleanW(v)).concat(["maxi", "defranchi"]));
    const lowW = Array.from(new Set(words.filter((w) => w.s < 45).map((w) => cleanW(w.w)).filter((w) => w.length > 1 && !names.has(w) && !/\d/.test(w)))).slice(0, 8);
    const guides = []; lowW.forEach((w) => { const g = guideForWord(w); if (g && !guides.includes(g)) guides.push(g); });
    const shortOne = okF.filter((x) => x.nW < 6 && x.model && x.model.length).sort((a, b) => a.nW - b.nW)[0];
    const longest = (arr) => (arr || []).slice().sort((a, b) => b.length - a.length)[0] || "";
    const F = {
      des: { key: "des", title: "Respuestas más completas", goal: "respuestas de 8 palabras o más", text: `Tus respuestas tuvieron ${m.avgLen} palabras en promedio. Apuntá a 8 o más: respondé, sumá un detalle y, si podés, devolvé una pregunta («And you?»).${conns.length < 2 ? " Usá conectores: and, but, because, so." : ""}`, ex: shortOne ? { said: shortOne.text, better: bestModel(shortOne.text, shortOne.model) } : null },
      flu: { key: "flu", title: "Más fluidez", goal: "hablar sin cortarte, ganando tiempo con «Well…»", text: `${wpm ? `Hablaste a ${wpm} palabras por minuto` : "Hablaste poco"}${pz >= 0.8 ? ` y hiciste ${m.pz} pausas largas por respuesta` : ""}. Para no quedarte en silencio, usá frases para ganar tiempo: «Well…», «Let me think…», «That's a good question». Repetí frases en voz alta para soltar el ritmo.`, act: `<button class="btn sm" data-go="repeti">${I.repeat} Practicar en Repetí</button>` },
      gram: { key: "gram", title: "Gramática", goal: (my.fixes[0] ? `decir bien «${my.fixes[0].to}»` : "cuidar la gramática"), text: my.fixes.length ? "Estos errores aparecieron en la charla. Decí la versión correcta en voz alta tres veces." : "No apareció ningún error típico, pero el reconocedor a veces corrige solo. Para una revisión a fondo, llevá la charla a Claude.", fixes: my.fixes.slice(0, 3) },
      pron: { key: "pron", title: "Pronunciación", goal: guides[0] ? `cuidar el sonido de ${SND.GUIDES[guides[0]].title}` : "pronunciar claro cada palabra", text: lowW.length ? `Al reconocedor le costó entender: ${lowW.slice(0, 6).join(", ")}. Tocá cada palabra para ver la boca en cámara lenta${guides.length ? " y practicá el sonido que más se repite" : ""}.` : "Tus palabras se entendieron bien. Seguí cuidando los finales de palabra.", words: lowW, guides: guides.slice(0, 2) },
      compr: { key: "compr", title: "Comprensión", goal: "entender a la primera, sin pistas", text: `${m.retries ? `En ${m.retries} ${m.retries === 1 ? "pregunta" : "preguntas"} necesitaste más de un intento` : "Respondiste casi todo a la primera"}${m.helps ? ` y usaste pistas en ${m.helps}` : ""}${m.reveals ? `; destapaste el texto ${m.reveals} ${m.reveals === 1 ? "vez" : "veces"}` : ""}. Entrená el oído y probá la próxima charla con «Solo escuchar» (en Ajustes). Si no entendés, pedí: «Sorry, could you say that again?».`, act: `<button class="btn sm" data-oido="mix">${I.ear} Entrenar el oído</button>` }
    };
    let focus = DIMS.map(([k]) => k).filter((k) => dims[k] < 80).sort((a, b) => dims[a] - dims[b]).slice(0, 3).map((k) => F[k]);
    if (!focus.length) focus = [{ key: "des", title: "Subí la dificultad", goal: "probar una charla de nivel B1", text: "Esta charla te quedó cómoda. Probá una de nivel B1 o la charla libre con Claude." }];
    const better = finals.filter((x) => !x.ok || (x.fixes && x.fixes.length) || x.nW < 5).slice(0, 4).map((x) => ({ said: x.text, better: x.fixes && x.fixes.length && x.ok ? applyFixes(x.text, x.fixes) : bestModel(x.text, x.model), why: !x.ok ? "No respondía a la pregunta" : x.fixes && x.fixes.length ? "Corregida" : "Más completa" })).filter((b) => b.better && normText(b.better) !== normText(b.said));
    // ¿cumplió el objetivo anterior?
    let goalCheck = null;
    if (ST.goal && ST.goal.key && ST.goal.from != null) {
      const k = ST.goal.key, mk = METRIC_OF[k], now = k === "gram" ? m.errRate : m[mk], before = ST.goal.from;
      const better2 = k === "gram" ? now <= before : now > before;
      const fmt = (v) => (k === "flu" ? v + " palabras/min" : k === "des" ? v + " palabras" : k === "gram" ? v + " errores c/100 palabras" : k === "pron" ? v + " de claridad" : v + " %");
      goalCheck = { text: ST.goal.text, before: fmt(before), now: fmt(now), ok: better2 };
    }
    return { at: Date.now(), id: sc.id, title: sc.title, who: sc.who.name, overall, level, dims, m, strengths, focus, better, low: lowW, goalCheck, mins: Math.max(1, Math.round((Date.now() - (my.t0 || Date.now())) / 60000)) };
  }
  function keyHTML(keys) {
    return `<div class="keys"><p class="eyebrow">${I.bulb} Lo que dijo, explicado</p>${keys.map((k) => `<div class="keyrow"><button class="mini" data-say="${esc(k.en.replace(/…/g, ""))}" aria-label="Escuchar">${I.speaker}</button><span><b>${esc(k.en)}</b><span class="kes">${esc(k.es)}</span></span></div>`).join("")}</div>`;
  }
  function lessonHTML(L) {
    return `<section class="card lesson"><p class="eyebrow">Lo que aprendiste</p><h3>${esc(L.title)}</h3><div class="stack" style="gap:8px">${L.points.map((k) => `<div class="keyrow"><button class="mini" data-say="${esc(k.en.replace(/…/g, ""))}" aria-label="Escuchar">${I.speaker}</button><span><b>${esc(k.en)}</b><span class="kes">${esc(k.es)}</span></span></div>`).join("")}</div>${L.tip ? `<p class="goal">${I.bulb} <span>${esc(L.tip)}</span></p>` : ""}</section>`;
  }
  function sparkSVG(vals) {
    if (vals.length < 2) return "";
    const w = 280, h = 64, n = vals.length, x = (i) => 8 + (i * (w - 16)) / (n - 1), y = (v) => h - 8 - (v / 100) * (h - 16);
    const pts = vals.map((v, i) => `${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(" ");
    return `<svg class="sparkline" viewBox="0 0 ${w} ${h}" role="img" aria-label="Evolución de tus puntajes"><line x1="8" x2="${w - 8}" y1="${y(50)}" y2="${y(50)}" class="sgrid"/><polyline points="${pts}" class="sline"/>${vals.map((v, i) => `<circle cx="${x(i).toFixed(1)}" cy="${y(v).toFixed(1)}" r="${i === n - 1 ? 4.5 : 2.5}" class="${i === n - 1 ? "slast" : "sdot"}"/>`).join("")}<text x="${(x(n - 1) - 8).toFixed(1)}" y="${Math.max(13, y(vals[n - 1]) - 8).toFixed(1)}" text-anchor="end" class="stxt">${vals[n - 1]}</text></svg>`;
  }
  const dimCls = (v) => (v >= 75 ? "good" : v >= 50 ? "mid" : "bad");
  function deltaHTML(a, b) { if (b == null) return ""; const d = a - b; return d ? `<span class="dd ${d > 0 ? "up" : "down"}">${d > 0 ? "▲" : "▼"} ${Math.abs(d)}</span>` : `<span class="dd">=</span>`; }
  function diagHTML(d, prev) {
    const hist = (ST.diags || []).slice(0, 10).map((x) => x.overall).reverse();
    return `<section class="card diag" data-diag="${d.at}">
      <p class="eyebrow">Diagnóstico · ${esc(d.title)}</p>
      <div class="dtop"><div class="dscore ${dimCls(d.overall)}"><b>${d.overall}</b><span>de 100</span></div>
        <div class="grow"><p class="dlevel">Nivel estimado en esta charla: <b>${esc(d.level)}</b></p><p class="small muted">${prev ? `Charla anterior: ${prev.overall} ${deltaHTML(d.overall, prev.overall)}` : "Es tu primer diagnóstico: la próxima charla la comparo con esta."}</p></div></div>
      ${d.goalCheck ? `<div class="goalchk ${d.goalCheck.ok ? "good" : "mid"}"><b>${d.goalCheck.ok ? "Objetivo cumplido" : "Objetivo en camino"}</b><span>${esc(d.goalCheck.text)}: antes ${esc(String(d.goalCheck.before))}, ahora ${esc(String(d.goalCheck.now))}.</span></div>` : ""}
      <div class="dims">${DIMS.map(([k, l]) => `<div class="dim"><span class="dl">${l}</span><div class="meter"><i class="${dimCls(d.dims[k])}" style="width:${Math.max(3, d.dims[k])}%"></i></div><b>${d.dims[k]}</b>${deltaHTML(d.dims[k], prev && prev.dims ? prev.dims[k] : null)}</div>`).join("")}</div>
      <div class="dnums"><span><b>${d.m.wpm || "–"}</b> palabras/min</span><span><b>${d.m.avgLen}</b> palabras por respuesta</span><span><b>${d.m.nFix}</b> errores típicos</span><span><b>${d.m.clarity}</b> de claridad</span></div>
      <div class="stack"><h3>Lo que salió bien</h3><ul class="dlist good">${d.strengths.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div>
      <div class="stack"><h3>Para la próxima charla</h3><ol class="focus">${d.focus.map((f) => `<li><b>${esc(f.title)}</b><span>${esc(f.text)}</span>
        ${f.ex ? `<div class="better"><p class="said">Dijiste: «${esc(f.ex.said)}»</p><p class="bt">Mejor: «${esc(f.ex.better)}»</p><div class="row tight"><button class="mini" data-say="${esc(f.ex.better)}">${I.speaker}</button><button class="mini" data-say="${esc(f.ex.better)}" data-slow>Lento</button><button class="mini acc" data-decir="${esc(f.ex.better)}">${I.mic} Decilo</button></div></div>` : ""}
        ${(f.fixes || []).map((x) => `<div class="fix"><b>«${esc(x.from)}» → «${esc(x.to)}»</b><span>${esc(x.why)}</span>${x.to.indexOf("…") < 0 ? `<div class="row tight"><button class="mini" data-say="${esc(x.to)}">${I.speaker}</button><button class="mini acc" data-decir="${esc(x.to)}">${I.mic} Decilo</button></div>` : ""}</div>`).join("")}
        ${(f.words || []).length ? `<div class="wchips">${f.words.slice(0, 6).map((w) => `<button class="chip" data-word="${esc(w)}">${I.mouth} ${esc(w)}</button>`).join("")}</div>` : ""}
        ${(f.guides || []).length ? `<div class="row tight">${f.guides.map((g) => `<button class="btn sm" data-guide="${g}">${I.mouth} ${esc(SND.GUIDES[g].title)}</button>${earPairs(g) ? `<button class="btn sm ghost" data-oido="${g}">${I.ear} Oído</button>` : ""}`).join("")}</div>` : ""}
        ${f.act ? `<div class="row tight">${f.act}</div>` : ""}</li>`).join("")}</ol>
        ${d.focus[0] ? `<p class="goal">${I.bulb} <span><b>Tu objetivo para la próxima:</b> ${esc(d.focus[0].goal)}. Te lo recuerdo al empezar.</span></p>` : ""}</div>
      ${d.better.length ? `<div class="stack"><h3>Tus respuestas, mejoradas</h3>${d.better.map((b) => `<div class="better"><p class="said">Dijiste: «${esc(b.said)}»</p><p class="bt">${esc(b.why)}: «${esc(b.better)}»</p><div class="row tight"><button class="mini" data-say="${esc(b.better)}">${I.speaker}</button><button class="mini" data-say="${esc(b.better)}" data-slow>Lento</button><button class="mini acc" data-decir="${esc(b.better)}">${I.mic} Decilo</button></div></div>`).join("")}</div>` : ""}
      ${hist.length > 1 ? `<div class="stack"><h3>Tu evolución</h3>${sparkSVG(hist)}<p class="tiny">Puntaje de tus últimas ${hist.length} charlas.</p></div>` : ""}
      <div class="row"><button class="btn sm" data-act="copydiag">${I.copy} Llevar la charla a Claude</button></div>
    </section>`;
  }
  function diagHomeHTML(L) {
    if (!L) return `<section class="card diaghome"><div class="row" style="gap:12px;flex-wrap:nowrap"><span class="badge spark">${I.chart}</span><div style="min-width:0"><h3>Tu diagnóstico</h3><p class="small muted">Al terminar cada charla te muestro cómo te fue en comprensión, fluidez, gramática, pronunciación y respuestas completas, con un objetivo concreto para la siguiente.</p></div></div></section>`;
    const hist = (ST.diags || []).slice(0, 10).map((x) => x.overall).reverse();
    return `<section class="card diaghome">
      <div class="dtop"><div class="dscore sm ${dimCls(L.overall)}"><b>${L.overall}</b></div><div class="grow"><p class="small"><b>Última charla:</b> ${esc(L.title)}</p><p class="tiny">Nivel estimado ${esc(L.level)} · ${(ST.diags || []).length} ${(ST.diags || []).length === 1 ? "charla" : "charlas"} con diagnóstico</p></div><button class="btn sm" data-diagopen="${L.at}">Ver</button></div>
      <div class="dims mini">${DIMS.map(([k, l]) => `<div class="dim"><span class="dl">${l}</span><div class="meter"><i class="${dimCls(L.dims[k])}" style="width:${Math.max(3, L.dims[k])}%"></i></div><b>${L.dims[k]}</b></div>`).join("")}</div>
      ${ST.goal ? `<p class="goal">${I.bulb} <span><b>Objetivo para la próxima:</b> ${esc(ST.goal.text)}</span></p>` : ""}
      ${hist.length > 1 ? sparkSVG(hist) : ""}
    </section>`;
  }
  function diagPrompt(d) {
    const my = [CONV, MIS].find((x) => x && x.diagAt === d.at) || null;
    const lines = my ? my.log.filter((x) => x.k === "them" || x.k === "me").map((x) => (x.k === "them" ? `${my.sc.who.name}: ${x.text}` : `Yo: ${x.text}`)).join("\n") : "";
    return `Practiqué una conversación en inglés por voz (situación: ${d.title}). Soy hispanohablante, nivel A2+/B1. Mis frases son una transcripción automática de mi voz, así que puede haber errores del reconocedor.\n\n${lines ? lines + "\n\n" : ""}Mi diagnóstico automático: ${d.overall}/100 (comprensión ${d.dims.compr}, fluidez ${d.dims.flu}, gramática ${d.dims.gram}, pronunciación ${d.dims.pron}, respuestas completas ${d.dims.des}).\n\nRevisá mis respuestas una por una: marcame los errores de gramática y vocabulario, decime cómo lo diría un nativo y dame 3 consejos concretos para mi próxima conversación.`;
  }
  function bindDiag(el) {
    if (!el) return;
    bindCommon(el);
    const at = +el.getAttribute("data-diag") || (el.querySelector("[data-diag]") && +el.querySelector("[data-diag]").getAttribute("data-diag"));
    const d = (ST.diags || []).find((x) => x.at === at);
    $$("[data-go]", el).forEach((b) => (b.onclick = () => go({ name: b.getAttribute("data-go") })));
    const cb = el.querySelector("[data-act=copydiag]");
    if (cb && d) cb.onclick = async () => { try { await navigator.clipboard.writeText(diagPrompt(d)); toast("Copiado. Pegalo en Claude."); } catch (e) { toast("No se pudo copiar."); } };
  }
  function vDiag() {
    const ds = ST.diags || [];
    const i = Math.max(0, ds.findIndex((x) => x.at === view.at));
    const d = ds[i];
    if (!d) { go({ name: "charla" }); return; }
    app.innerHTML = `<div class="screen stack">${header("Diagnóstico", new Date(d.at).toLocaleDateString("es-AR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }), true)}
      ${diagHTML(d, ds[i + 1] || null)}
      <div class="row"><button class="btn primary" data-conv="${d.id}">${I.retry} Repetir esta charla</button></div>
      ${ds.length > 1 ? `<section class="stack"><h3>Historial</h3><div class="list">${ds.slice(0, 15).map((x) => `<button class="item" data-diagopen="${x.at}"><span class="badge">${x.overall}</span><span style="min-width:0"><span class="t">${esc(x.title)}</span><br><span class="s">${new Date(x.at).toLocaleDateString("es-AR", { day: "numeric", month: "short" })} · nivel ${esc(x.level)}</span></span>${I.next}</button>`).join("")}</div></section>` : ""}
    </div>`;
    wireNav({ name: "charla" });
    bindDiag($("[data-diag]"));
    $$("[data-conv]").forEach((b) => (b.onclick = () => { const id = b.getAttribute("data-conv"); if (/^m_/.test(id)) { misStart(id); go({ name: "mision", id }); } else { convStart(id); go({ name: "conv", id }); } }));
    $$("[data-diagopen]").forEach((b) => (b.onclick = () => go({ name: "diag", at: +b.getAttribute("data-diagopen") })));
  }

  /* ---------- ENTRENAR EL OÍDO ---------- */
  function earPairs(gid) {
    if (/^x:/.test(String(gid))) { const x = PL.EARX[String(gid).slice(2)]; return x ? x.pairs : null; }
    const g = SND.GUIDES[gid];
    if (g && g.drill) { const c = D.CONTRASTS.find((x) => x.id === g.drill); if (c && c.pairs.length) return c.pairs; }
    return X.EAR[gid] || null;
  }
  function earAcc(k) { const s = ST.ear && ST.ear[k]; if (!s || !s.recent.length) return null; return Math.round((100 * s.recent.reduce((a, b) => a + b, 0)) / s.recent.length); }
  function earAccAll() { const ks = Object.keys(ST.ear || {}).filter((k) => earAcc(k) != null); if (!ks.length) return null; return Math.round(ks.reduce((a, k) => a + earAcc(k), 0) / ks.length); }
  const earMeta = (id) => (/^x:/.test(String(id)) ? PL.EARX[String(id).slice(2)] : SND.GUIDES[id]) || { title: "Oído", error: "" };
  const EAR_IDS = () => Object.keys(SND.GUIDES).filter((id) => earPairs(id));
  function newEarRound(gid) {
    const ids = gid === "mix" ? EAR_IDS().sort((a, b) => (earAcc(a) == null ? 55 : earAcc(a)) - (earAcc(b) == null ? 55 : earAcc(b))).slice(0, 5) : [gid];
    const items = [];
    for (let i = 0; i < 10; i++) {
      const id = ids[i % ids.length], pr = pick(earPairs(id)), t = Math.random() < 0.5 ? 0 : 1;
      items.push({ id, a: pr[0], b: pr[1], target: pr[t], other: pr[1 - t], order: Math.random() < 0.5, voice: { tone: Math.random() < 0.5 ? "f" : "m", accent: Math.random() < 0.6 ? "US" : "UK" } });
    }
    return { gid, items: shuffle(items), i: 0, res: [], picked: null };
  }
  function vOido() {
    if (!view.round || view.round.gid !== view.id) view.round = newEarRound(view.id);
    const R = view.round, it = R.items[R.i], g = SND.GUIDES[view.id];
    const title = view.id === "mix" ? "Entrená el oído" : earMeta(view.id).title;
    const back = view.from && view.from.name !== "oido" ? view.from : { name: "sonidos" };
    if (!it) {
      const ok = R.res.filter(Boolean).length;
      const per = {}; R.items.forEach((x, i) => { (per[x.id] = per[x.id] || [0, 0]); per[x.id][1]++; if (R.res[i]) per[x.id][0]++; });
      const misses = R.items.filter((x, i) => !R.res[i]);
      app.innerHTML = `<div class="screen stack">${header(title, "Resultado", true)}
        <section class="card"><p class="score">${ok}<small> /${R.items.length}</small></p><p class="muted">palabras reconocidas de oído</p>
        <div class="bars">${Object.keys(per).map((k) => `<div class="bar"><div class="stack" style="gap:4px"><div class="lbl"><span>${esc(earMeta(k).title)}</span><span class="muted">${per[k][0]}/${per[k][1]}</span></div><div class="meter"><i class="${dimCls((100 * per[k][0]) / per[k][1])}" style="width:${Math.max(4, (100 * per[k][0]) / per[k][1])}%"></i></div></div><b style="text-align:right">${earAcc(k) == null ? "–" : earAcc(k) + "%"}</b></div>`).join("")}</div>
        ${misses.length ? `<div class="stack"><h3>Las que confundiste</h3><div class="wchips">${misses.map((x) => `<button class="chip" data-say="${esc(x.target)}. ${esc(x.other)}." data-slow>${I.speaker} ${esc(x.target)} / ${esc(x.other)}</button>`).join("")}</div><p class="tiny">Tocá un par para escucharlo despacio, primero la que sonó.</p></div>` : `<div class="verdict good"><strong>Oído afinado</strong><span>No confundiste ninguna.</span></div>`}
        <div class="row"><button class="btn primary" data-act="again">${I.retry} Otra ronda</button>${g ? `<button class="btn" data-guide="${view.id}">${I.mouth} Cómo se hace</button>` : `<button class="btn" data-go="sonidos">Sonidos</button>`}</div></section></div>`;
      wireNav(back);
      $("[data-act=again]").onclick = () => { view.round = newEarRound(view.id); render(); };
      return;
    }
    const opts = it.order ? [it.a, it.b] : [it.b, it.a];
    const gg = earMeta(it.id), longOpt = opts.some((w) => w.length > 12);
    app.innerHTML = `<div class="screen stack">${header(title, (R.i + 1) + " de " + R.items.length, true)}
      <div class="dots">${R.items.map((_, i) => `<i class="${i < R.i ? (R.res[i] ? "done" : "miss") : i === R.i ? "on" : ""}"></i>`).join("")}</div>
      <section class="card ear"><p class="eyebrow">${esc(gg.title)}</p><p class="hint">${longOpt ? "¿Qué frase escuchaste?" : "¿Qué palabra escuchaste?"}</p>
        <div class="row" style="justify-content:center"><button class="btn primary" data-act="play">${I.speaker} Escuchar</button><button class="btn" data-act="slow">Más lento</button></div>
        <div class="earopts${longOpt ? " long" : ""}">${opts.map((w) => `<button class="earbtn" data-pickw="${esc(w)}">${esc(w)}</button>`).join("")}</div>
        <div id="earres" class="stack" hidden></div></section>
      <details class="card flat"><summary class="small" style="cursor:pointer;font-weight:700">Cómo se distinguen</summary><p class="small muted" style="margin-top:8px">${esc(gg.error)}</p>${SND.GUIDES[it.id] ? `<button class="btn sm ghost" data-guide="${it.id}" style="margin-top:8px">${I.mouth} Ver la boca</button>` : ""}</details></div>`;
    wireNav(back);
    const play = (slow) => TTS.say(it.target, slow ? 0.6 : null, Object.assign({ whole: true }, it.voice));
    $("[data-act=play]").onclick = () => play(false);
    $("[data-act=slow]").onclick = () => play(true);
    $$("[data-pickw]").forEach((b) => (b.onclick = () => {
      if (R.picked != null) return;
      const ok = b.getAttribute("data-pickw") === it.target; R.picked = ok; R.res[R.i] = ok;
      ST.ear = ST.ear || {}; const st = ST.ear[it.id] || (ST.ear[it.id] = { n: 0, ok: 0, recent: [] }); st.n++; if (ok) st.ok++; st.recent.push(ok ? 1 : 0); st.recent = st.recent.slice(-20); markDay("ear"); save();
      $$("[data-pickw]").forEach((x) => { x.disabled = true; x.classList.add(x.getAttribute("data-pickw") === it.target ? "right" : x === b ? "wrong" : "off"); });
      Mic.chime(ok);
      const res = $("#earres"); res.hidden = false;
      res.innerHTML = `<div class="verdict ${ok ? "good" : "bad"}"><strong>${ok ? "¡Bien!" : "Era «" + esc(it.target) + "»"}</strong><span>${ok ? "Sonó «" + esc(it.target) + "», no «" + esc(it.other) + "»." : "Lo confundiste con «" + esc(it.other) + "». Escuchá las dos seguidas."}</span></div>
        <div class="row"><button class="btn sm" data-act="both">${I.repeat} Escuchar las dos</button><button class="btn primary" data-act="next">${R.i < R.items.length - 1 ? "Siguiente" : "Ver resultado"} ${I.next}</button></div>`;
      $("[data-act=both]").onclick = async () => { const vo = Object.assign({ whole: true }, it.voice); await TTS.say(it.target, 0.6, vo); await sleep(450); await TTS.say(it.other, 0.6, vo); };
      $("[data-act=next]").onclick = () => { R.i++; R.picked = null; render(); };
      res.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }));
    setTimeout(() => { if (view.round === R && R.items[R.i] === it && R.picked == null) play(false); }, 350);
  }

  /* ---------- DECILO VOS: cualquier frase o palabra con evaluación ---------- */
  function vDecir() {
    const text = view.text || "";
    const back = view.from || { name: "charla" };
    app.innerHTML = `<div class="screen stack">${header("Decilo vos", view.label || "Practicá esta frase", true)}${engineCard()}
      <section class="card"><p class="sentence">${esc(text)}</p>${view.label ? `<p class="hint">Se dice: <b>${esc(view.label)}</b></p>` : ""}
      <div class="row" style="justify-content:center"><button class="btn sm" data-say="${esc(text)}">${I.speaker} Escuchar</button><button class="btn sm" data-say="${esc(text)}" data-slow>Lento</button>${text.trim().split(/\s+/).length === 1 ? `<button class="btn sm" data-word="${esc(text)}">${I.mouth} Boca</button>` : ""}</div>${stageHTML("Tocá y decilo")}</section>
      <section class="card" id="resultcard" hidden><div class="stack" id="result"></div><button class="btn primary" id="nextbtn">Listo ${I.next}</button></section></div>`;
    wireNav(back);
    $("#nextbtn").onclick = () => go(back);
    bindStage("sentence", async (audio) => {
      const r = await analyzeSentence(audio, text);
      $("#result").innerHTML = sentenceResultHTML(r);
      if (!r.silent && view.keep) { const bk = (ST[view.keep[0]] = ST[view.keep[0]] || {}); const sub = (bk[view.keep[1]] = bk[view.keep[1]] || {}); sub[text] = Math.max(sub[text] || 0, r.overall); markDay(); save(); }
      if (!r.silent) { fillHeard(); if (view.hard) { ST.hard = ST.hard || {}; ST.hard[view.hard] = Math.max(ST.hard[view.hard] || 0, r.overall); markDay(); save(); } }
      const card = $("#resultcard"); card.hidden = false; bindCommon(card); card.scrollIntoView({ behavior: "smooth", block: "start" });
    }, "Tocá y decilo");
  }

  /* ---------- PALABRAS DIFÍCILES ---------- */
  function vDificiles() {
    const hs = ST.hard || {};
    app.innerHTML = `<div class="screen stack">${header("Palabras difíciles", "Las que más se pronuncian mal", true)}
      <p class="muted">Al lado de cada palabra está cómo suena. La sílaba en mayúscula es la que lleva la fuerza. Escuchala, mirá la boca y decila para que te evalúe.</p>
      ${X.HARD.map((gr) => `<section class="stack"><h3>${esc(gr.g)}</h3><div class="list hard">${gr.items.map((it) => `<div class="hitem"><div class="grow"><p class="hw">${esc(it.w)} <span class="hr">${esc(it.r)}</span>${hs[it.w] != null ? ` <span class="pill ${dimCls(hs[it.w])}">${hs[it.w]}</span>` : ""}</p><p class="small muted">${esc(it.t)}</p></div><div class="hbtns"><button class="mini" data-say="${esc(it.w)}" aria-label="Escuchar ${esc(it.w)}">${I.speaker}</button><button class="mini" data-say="${esc(it.w)}" data-slow>Lento</button><button class="mini" data-word="${esc(it.w)}" aria-label="Ver la boca">${I.mouth}</button><button class="mini acc" data-hard="${esc(it.w)}" data-hr="${esc(it.r)}" aria-label="Decila">${I.mic}</button></div></div>`).join("")}</div></section>`).join("")}
    </div>`;
    wireNav({ name: "sonidos" });
    $$("[data-hard]").forEach((b) => (b.onclick = () => go({ name: "decir", text: b.getAttribute("data-hard"), hard: b.getAttribute("data-hard"), label: b.getAttribute("data-hr"), from: { name: "dificiles" } })));
  }

  /* =====================================================================
     NIVEL 2: misiones, generador, cuaderno y repaso, acento de palabra,
     entonación, habla conectada, trabalenguas y camino de pronunciación
     ===================================================================== */
  const DAYMS = 864e5;

  /* ---------- CUADERNO Y REPASO ESPACIADO ---------- */
  const BOOK_INT = [1, 3, 7, 16, 35];
  const BOOK_KIND = { fix: "Corrección", up: "Respuesta mejorada", key: "Expresión", q: "Pregunta" };
  function bookAdd(en, prompt, kind) {
    en = String(en || "").trim();
    if (!en || !prompt || en.indexOf("…") >= 0 || en.split(/\s+/).length > 16) return false;
    ST.book = ST.book || [];
    const key = normText(en);
    if (ST.book.some((c) => normText(c.en) === key)) return false;
    ST.book.unshift({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), en, p: String(prompt), k: kind, lv: 0, due: Date.now(), n: 0, at: Date.now() });
    if (ST.book.length > 200) ST.book.length = 200;
    return true;
  }
  const bookDue = () => (ST.book || []).filter((c) => c.due <= Date.now());
  function bookFromConv(my, d) {
    let n = 0;
    (my.fixes || []).forEach((f) => { if (bookAdd(f.to, `Corregí: «${f.from}»`, "fix")) n++; });
    ((d && d.better) || []).slice(0, 3).forEach((b) => { if (bookAdd(b.better, `Decilo mejor que «${b.said}»`, "up")) n++; });
    const sc = my.sc; let k = 0;
    if (sc.turns) Object.keys(sc.turns).forEach((id) => (sc.turns[id].key || []).forEach((x) => { if (k < 4 && bookAdd(x.en, x.es, "key")) { n++; k++; } }));
    ((sc.lesson && sc.lesson.points) || []).slice(0, 4).forEach((x) => { if (bookAdd(x.en, x.es, "key")) n++; });
    return n;
  }
  function bookNote(n) { return n ? `<p class="lognote booknote">${I.check} Guardé ${n} ${n === 1 ? "frase" : "frases"} en tu cuaderno para repasar.</p>` : ""; }
  let REP = null;
  function repStart() { REP = { q: bookDue().sort((a, b) => a.due - b.due).slice(0, 8), i: 0, res: [], peek: false, last: null }; }
  function vRepaso() {
    if (!REP || view.fresh) { repStart(); view.fresh = false; }
    const R = REP, c = R.q[R.i];
    const back = { name: "cuaderno" };
    if (!R.q.length) {
      app.innerHTML = `<div class="screen stack">${header("Repaso", "Tu cuaderno", true)}<section class="card"><h3>No hay nada para repasar hoy</h3><p class="muted">Las frases aparecen acá cuando les toca. Cada charla que terminás suma frases nuevas: tus correcciones, tus respuestas mejoradas y las expresiones que aprendiste.</p><div class="row"><button class="btn primary" data-go="charla">${I.chat} Ir a charlar</button><button class="btn" data-go="cuaderno">Ver el cuaderno</button></div></section></div>`;
      wireNav(back); return;
    }
    if (!c) {
      const ok = R.res.filter((x) => x.ok).length;
      app.innerHTML = `<div class="screen stack">${header("Repaso", "Resultado", true)}
        <section class="card"><p class="score">${ok}<small> /${R.res.length}</small></p><p class="muted">frases que dijiste bien de memoria</p>
        <div class="list">${R.res.map((x) => `<div class="hitem"><div class="grow"><p class="bt">${esc(x.c.en)}</p><p class="small muted">${x.ok ? "La volvés a ver en " + BOOK_INT[Math.max(0, x.c.lv - 1)] + (BOOK_INT[Math.max(0, x.c.lv - 1)] === 1 ? " día" : " días") : "Vuelve mañana"}</p></div><span class="pill ${x.ok ? "good" : "mid"}">${x.ok ? "Bien" : "A repasar"}</span></div>`).join("")}</div>
        <div class="row">${bookDue().length ? `<button class="btn primary" data-act="more">${I.retry} Seguir repasando</button>` : ""}<button class="btn" data-go="cuaderno">Ver el cuaderno</button></div></section></div>`;
      wireNav({ name: "charla" });
      const mo = $("[data-act=more]"); if (mo) mo.onclick = () => { repStart(); render(); };
      return;
    }
    app.innerHTML = `<div class="screen stack">${header("Repaso", (R.i + 1) + " de " + R.q.length, true)}${engineCard()}
      <div class="dots">${R.q.map((_, i) => `<i class="${i < R.i ? (R.res[i] && R.res[i].ok ? "done" : "miss") : i === R.i ? "on" : ""}"></i>`).join("")}</div>
      <section class="card"><p class="eyebrow">${esc(BOOK_KIND[c.k] || "Frase")}</p><p class="sentence" style="text-align:left">${esc(c.p)}</p><p class="hint" style="text-align:left">Decilo en inglés, de memoria.</p>
        <p class="repans" id="repans" ${R.peek ? "" : "hidden"}>${esc(c.en)}</p>
        <div class="row tight">${R.peek ? `<button class="btn sm" data-say="${esc(c.en)}">${I.speaker} Escuchar</button><button class="btn sm" data-say="${esc(c.en)}" data-slow>Lento</button>` : `<button class="btn sm ghost" data-act="peek">${I.eye} No me acuerdo, mostrar</button>`}</div>
        ${stageHTML("Tocá y decilo")}</section>
      <section class="card" id="resultcard" hidden><div class="stack" id="result"></div><div class="row"><button class="btn primary" id="nextbtn">Siguiente ${I.next}</button></div></section></div>`;
    wireNav(back);
    const pk = $("[data-act=peek]"); if (pk) pk.onclick = () => { R.peek = true; render(); };
    const finish = () => {
      const pass = !!(R.last && R.last.pass) && !R.peek;
      c.n = (c.n || 0) + 1;
      if (pass) { c.lv = Math.min(BOOK_INT.length, (c.lv || 0) + 1); c.due = Date.now() + BOOK_INT[c.lv - 1] * DAYMS; }
      else { c.lv = Math.max(0, (c.lv || 0) - 1); c.due = Date.now() + 0.5 * DAYMS; }
      R.res[R.i] = { c, ok: pass }; R.i++; R.peek = false; R.last = null; markDay("rep"); if (!bookDue().length) today().rep = 1; save(); render(); window.scrollTo(0, 0);
    };
    $("#nextbtn").onclick = finish;
    bindStage("sentence", async (audio) => {
      const r = await analyzeSentence(audio, c.en);
      const pass = !r.silent && r.overall >= 60;
      R.last = { pass };
      const a = $("#repans"); if (a) a.hidden = false;
      $("#result").innerHTML = r.silent ? `<p class="err">No te escuché. Probá de nuevo.</p>` : `<div class="verdict ${pass ? "good" : "mid"}"><strong>${pass ? (R.peek ? "Bien dicho" : "¡La sabías!") : "Todavía no"}</strong><span>${pass ? (R.peek ? "La leíste, así que te la vuelvo a preguntar mañana." : "Coincide con la frase.") : "No coincidió con la frase. Escuchala, repetila y probá otra vez."}</span></div>
        <div class="words">${r.words.map((w) => `<button class="w ${wordClass(w.s)}" data-word="${esc(w.w)}">${esc(w.w)}</button>`).join("")}</div>
        <div class="row tight"><button class="btn sm" data-say="${esc(c.en)}">${I.speaker} Escuchar</button><button class="btn sm" data-say="${esc(c.en)}" data-slow>Lento</button><button class="btn sm" data-me>${I.me} Escucharte</button></div>`;
      const card = $("#resultcard"); card.hidden = false; bindCommon(card); card.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }, "Tocá y decilo");
  }
  function vCuaderno() {
    const all = ST.book || [], due = bookDue();
    const grp = [["Para repasar hoy", all.filter((c) => c.due <= Date.now())], ["Aprendiendo", all.filter((c) => c.due > Date.now() && c.lv < 4)], ["Dominadas", all.filter((c) => c.due > Date.now() && c.lv >= 4)]];
    const when = (c) => { const d = Math.ceil((c.due - Date.now()) / DAYMS); return c.due <= Date.now() ? "hoy" : d <= 1 ? "mañana" : "en " + d + " días"; };
    app.innerHTML = `<div class="screen stack">${header("Tu cuaderno", "Frases para no olvidar", true)}
      <p class="muted">Acá se guardan solas tus correcciones, tus respuestas mejoradas y las expresiones de cada charla. El repaso te las vuelve a preguntar justo antes de que las olvides: al día siguiente, a los 3 días, a la semana y así.</p>
      <section class="card"><div class="stats"><div class="stat"><b>${all.length}</b><span>frases guardadas</span></div><div class="stat"><b>${due.length}</b><span>para hoy</span></div><div class="stat"><b>${grp[2][1].length}</b><span>dominadas</span></div></div>
        <button class="btn primary" data-act="rep" ${due.length ? "" : "disabled"}>${I.play} ${due.length ? "Repasar " + Math.min(8, due.length) + " ahora" : "Nada para hoy"}</button></section>
      ${all.length ? grp.filter(([, l]) => l.length).map(([t, l]) => `<section class="stack"><h3>${t} <span class="tiny">${l.length}</span></h3><div class="list hard">${l.slice(0, 60).map((c) => `<div class="hitem"><div class="grow"><p class="bt">${esc(c.en)}</p><p class="small muted">${esc(c.p)} · ${when(c)}</p></div><div class="hbtns one"><button class="mini" data-say="${esc(c.en)}" aria-label="Escuchar">${I.speaker}</button><button class="mini" data-del="${c.id}" aria-label="Quitar del cuaderno">${I.close}</button></div></div>`).join("")}</div></section>`).join("") : `<section class="card flat"><p class="muted">Todavía está vacío. Terminá una charla y vas a ver aparecer las primeras frases.</p></section>`}
    </div>`;
    wireNav({ name: "charla" });
    const rb = $("[data-act=rep]"); if (rb) rb.onclick = () => go({ name: "repaso", fresh: true });
    $$("[data-del]").forEach((b) => (b.onclick = () => { ST.book = (ST.book || []).filter((c) => c.id !== b.getAttribute("data-del")); save(); render(); }));
  }

  /* ---------- GENERADOR DE CHARLAS ---------- */
  function vGen() {
    const best = ST.convs || {};
    const total = PL.KINDS.reduce((a, k) => a + k.ctx.length, 0);
    app.innerHTML = `<div class="screen stack">${header("Armá tu charla", "Generador", true)}
      <p class="muted">Elegí qué querés practicar y dónde. Hay ${total} combinaciones, y cada vez cambian la persona, el acento, los precios y la forma de preguntar, así no te las aprendés de memoria.</p>
      <button class="btn primary" data-act="rand">${I.spark} Sorprendeme</button>
      ${PL.KINDS.map((k) => `<section class="card flat genk"><div class="row" style="justify-content:space-between;flex-wrap:nowrap"><h3>${esc(k.name)}</h3><span class="pill">${esc(k.level)}</span></div><p class="small muted">${esc(k.sub)}</p><div class="wchips">${k.ctx.map((c) => { const id = `gen:${k.id}:${c.id}`, b = best[id]; return `<button class="chip${b ? " did" : ""}" data-gen="${id}">${esc(c.t)}${b ? ` · ${b.best}%` : ""}</button>`; }).join("")}</div></section>`).join("")}
    </div>`;
    wireNav({ name: "charla" });
    const start = (id) => { convStart(id); go({ name: "conv", id: CONV.sc.id }); };
    $("[data-act=rand]").onclick = () => { const k = pick(PL.KINDS), c = pick(k.ctx); start(`gen:${k.id}:${c.id}`); };
    $$("[data-gen]").forEach((b) => (b.onclick = () => start(b.getAttribute("data-gen"))));
  }

  /* ---------- MISIONES: vos hacés las preguntas ---------- */
  let MIS = null;
  function misStart(id) {
    const m = PL.MISSIONS.find((x) => x.id === id) || PL.MISSIONS[0];
    MIS = { m, sc: { id: m.id, title: m.title, who: m.who, turns: {} }, done: {}, helpG: {}, log: [], turns: [], fixes: [], low: [], slots: {}, scores: [], started: false, finished: false, quiz: null, attempt: 0, repairs: 0, t0: Date.now(), last: m.open, lastEs: m.openEs };
  }
  const addM = (x) => { MIS.log.push(x); appendMsg(x); return x; };
  const themM = (text, es) => ({ k: "them", text, es, who: MIS.m.who.name, tone: MIS.m.who.tone, accent: MIS.m.who.accent });
  function qFixes(text) {
    const out = [];
    for (const f of PL.QFIX) { const m = String(text).match(f.re); if (m) { out.push({ from: m[0].replace(/^\W+/, "").trim(), to: f.fix(m), why: f.why }); break; } }
    return out;
  }
  function vMision() {
    if (!MIS || MIS.m.id !== view.id) misStart(view.id);
    const my = MIS, m = my.m;
    app.innerHTML = `<div class="screen conv">
      <header class="top"><button class="iconbtn" data-back aria-label="Volver">${I.back}</button><div class="who">${avatar(m.who.name)}<div style="min-width:0"><p class="t">${esc(m.who.name)}</p><p class="s">${esc(m.who.role)} · ${esc(m.title)}</p></div></div><button class="iconbtn" data-act="restart" aria-label="Empezar de nuevo">${I.retry}</button></header>
      ${engineCard()}
      <div class="log" id="log" aria-live="polite"></div>
      <div class="dock" id="dock"></div></div>`;
    wireNav({ name: "charla" });
    $("[data-act=restart]").onclick = () => { misStart(m.id); render(); };
    my.log.forEach((x) => appendMsg(x, false));
    $$("[data-diag]").forEach((el) => bindDiag(el));
    onLeave(() => { TTS.stop(); if (Mic.state === "rec") Mic.stop(); });
    if (!my.started) misIntro(); else if (my.finished) misDone(); else if (my.quiz) misQuiz(); else misDock();
  }
  const goalsHTML = (my, ex) => `<ul class="goals">${my.m.goals.map((x) => `<li class="${my.done[x.id] ? "done" : ""}"><span class="gtick">${my.done[x.id] ? I.check : ""}</span><span class="grow">${esc(x.es)}</span>${ex && !my.done[x.id] ? `<button class="mini" data-gex="${x.id}">Ejemplo</button>` : ""}</li>`).join("")}</ul>`;
  function misIntro() {
    const my = MIS, d = $("#dock");
    d.innerHTML = `<p class="small">${esc(my.m.intro)}</p><p class="eyebrow">Tu misión</p>${goalsHTML(my, false)}
      <details class="prep"><summary>${I.bulb} Cómo se pregunta en inglés</summary><p class="small muted">La pregunta invierte el orden («Is it included?», «Can I pay?») y con otros verbos usa do o does («How much does it cost?»).</p>${PL.QHELP.map((k) => `<div class="keyrow"><button class="mini" data-say="${esc(k.en)}" aria-label="Escuchar">${I.speaker}</button><span><b>${esc(k.en)}</b><span class="kes">${esc(k.es)}</span></span></div>`).join("")}</details>
      <div class="row hfrow">${hfChip()}<span class="tiny grow">El micrófono se abre solo cuando te toca.</span></div><button class="btn primary" data-act="go">${I.play} Empezar</button>`;
    bindCommon(d);
    $("[data-act=go]").onclick = async () => { my.started = true; Eng.start(); await misSay(my.m.open, my.m.openEs); };
  }
  async function misSay(text, es, rate) {
    const my = MIS;
    my.last = text; my.lastEs = es;
    addM(themM(text, es));
    const d = $("#dock");
    if (d) { d.innerHTML = `<div class="dockrow"><span class="spin" style="color:var(--accent)"></span><p class="small muted grow">${esc(my.m.who.name)} está hablando…</p><button class="btn sm ghost" data-act="answer">Preguntar ya</button></div>`; $("[data-act=answer]").onclick = () => { TTS.stop(); misDock(); }; }
    await TTS.say(text, rate || null, voiceOf(my.m));
    if (MIS === my && $("#dock") && view.name === "mision" && !my.finished && !my.quiz) misDock();
  }
  function misDock() {
    const my = MIS, d = $("#dock"); if (!d || !my) return;
    const nd = my.m.goals.filter((x) => my.done[x.id]).length;
    d.innerHTML = `<div><p class="eyebrow">Tu misión · ${nd} de ${my.m.goals.length}</p>${goalsHTML(my, true)}<div class="hints" id="hints"></div></div>
      <div class="dockrow"><div class="micwrap sm"><div class="micring" id="ring"></div><button class="mic sm" id="mic" aria-label="Preguntar">${I.mic}</button></div><div class="grow"><div class="miclabel left" id="miclabel">Tocá y preguntá</div></div></div>`;
    const showEx = (id) => { const x = my.m.goals.find((q) => q.id === id); if (!x) return; my.helpG[id] = true; const h = $("#hints"); h.innerHTML = `<div class="model"><p class="tiny">Podés preguntar:</p><p class="modelline"><button class="mini" data-say="${esc(x.model)}" aria-label="Escuchar">${I.speaker}</button><span>${esc(x.model)}</span></p></div>`; bindCommon(h); };
    $$("[data-gex]").forEach((b) => (b.onclick = () => showEx(b.getAttribute("data-gex"))));
    if (my.attempt >= 2) { const p = my.m.goals.find((x) => !my.done[x.id]); if (p) showEx(p.id); }
    bindStage("conv", misAudio, "Tocá y preguntá");
    autoMic(() => MIS && view.name === "mision" && !MIS.finished);
  }
  async function misAudio(audio) {
    const my = MIS;
    const r = await Eng.run("free", { audio });
    if (MIS !== my || !$("#dock")) return;
    if (r.silent || !r.text || !r.text.trim()) { const l = $("#miclabel"); if (l) l.textContent = "No te escuché. Probá de nuevo."; return; }
    await misAnswer(r);
  }
  async function misAnswer(r) {
    const my = MIS, m = my.m;
    const nrm = normText(r.text), both = nrm + "|" + expandC(nrm);
    const words = (r.words || []).filter((w) => /[a-z]/i.test(w.w));
    const avg = words.length ? words.reduce((a, b) => a + b.s, 0) / words.length : 0;
    const nW = nrm.trim().split(" ").filter(Boolean).length;
    const fixes = findFixes(r.text).concat(qFixes(r.text)).slice(0, 2);
    words.filter((w) => w.s < 40).forEach((w) => { const c = cleanW(w.w); if (c && !my.low.includes(c)) my.low.push(c); });
    fixes.forEach((f) => { if (!my.fixes.some((x) => x.to === f.to)) my.fixes.push(f); });
    const pending = m.goals.filter((x) => !my.done[x.id]);
    const hits = pending.filter((x) => x.match.test(both)).slice(0, 2);
    const rec = { key: hits.length ? hits.map((x) => x.id).join("+") : "x" + my.turns.length, you: hits.length ? hits[0].es : "Hacé una pregunta", text: r.text, words: words.map((w) => ({ w: w.w, s: w.s })), nW, avg, wpm: r.wpm || 0, pauses: r.pauses || 0, secs: r.seconds || 0, ok: hits.length > 0, attempt: my.attempt, help: hits.some((x) => my.helpG[x.id]) ? 2 : 0, fixes, model: hits.length ? [hits[0].model] : pending[0] ? [pending[0].model] : [], repair: false };
    my.turns.push(rec);
    if (!hits.length && nW <= 6 && CV.REPAIR.test(r.text)) {
      rec.repair = true; my.repairs++;
      addM({ k: "me", words, text: r.text, ok: true, fixes });
      addM({ k: "note", text: "Le pediste que repita: eso también es conversar." });
      await misSay("Sure. " + my.last, my.lastEs, 0.72);
      return;
    }
    if (!hits.length && (/^\W*(hi|hello|hey|good (morning|afternoon|evening))\b/i.test(r.text) || /\b(information|a question|some questions|ask you|i'?d like to know|can you help)\b/i.test(r.text)) && nW <= 12) {
      rec.repair = true;
      addM({ k: "me", words, text: r.text, ok: true, fixes });
      await misSay(pick(["Of course. What would you like to know?", "Sure. Go ahead, what do you need?"]), "Por supuesto. ¿Qué quiere saber?");
      return;
    }
    const blunt = hits.length && nW < 4 && !fixes.length;
    addM({ k: "me", words, text: r.text, ok: hits.length > 0, fixes, up: blunt && normText(hits[0].model) !== nrm ? hits[0].model : "", note: avg >= 18 || nW >= 3 ? "Eso no apunta a ningún objetivo de la lista. Mirá qué te falta y preguntá de nuevo." : "No se entendió bien. Probá de nuevo, más claro." });
    if (hits.length) {
      hits.forEach((x) => { my.done[x.id] = true; });
      my.scores.push(my.attempt === 0 ? 1 : my.attempt === 1 ? 0.6 : 0.3);
      my.attempt = 0;
      const left = m.goals.filter((x) => !my.done[x.id]).length;
      const tail = left ? " " + pick(["Anything else?", "What else would you like to know?", "Is there anything else?"]) : "";
      await misSay(hits.map((x) => x.reply).join(" ") + tail, hits.map((x) => x.replyEs).join(" "));
      if (MIS !== my || left) return;
      addM(themM(m.close, m.closeEs));
      const qs = shuffle(m.goals.filter((x) => x.opts)).slice(0, 3);
      if (qs.length) { my.quiz = { items: qs.map((x) => ({ g: x, opts: shuffle(x.opts) })), i: 0, ok: 0 }; misQuiz(); }
      TTS.say(m.close, null, voiceOf(m)).then(() => { if (MIS === my && !my.quiz && !my.finished) misFinish(); });
      return;
    }
    my.attempt++;
    await misSay(pick(["Sorry, I'm not sure I understood. Could you ask that another way?", "I didn't quite catch that. What would you like to know?"]), "Perdón, no estoy seguro de haber entendido. ¿Me lo pregunta de otra forma?", 0.9);
  }
  function misQuiz() {
    const my = MIS, d = $("#dock"); if (!d || !my || !my.quiz) return;
    const Q = my.quiz, it = Q.items[Q.i];
    if (!it) { my.quizPct = Math.round((100 * Q.ok) / Q.items.length); my.quiz = null; addM({ k: "note", text: `¿Entendiste las respuestas? ${Q.ok} de ${Q.items.length}.` }); misFinish(); return; }
    d.innerHTML = `<div><p class="eyebrow">¿Entendiste lo que te contestó? · ${Q.i + 1} de ${Q.items.length}</p><p class="goal">${esc(it.g.ask)}</p></div><div class="quizopts">${it.opts.map((o) => `<button class="btn" data-qo="${esc(o)}">${esc(o)}</button>`).join("")}</div>`;
    $$("[data-qo]").forEach((b) => (b.onclick = () => {
      if (Q.lock) return; Q.lock = true;
      const ok = b.getAttribute("data-qo") === it.g.opts[0]; if (ok) Q.ok++;
      $$("[data-qo]").forEach((x) => { x.disabled = true; x.classList.add(x.getAttribute("data-qo") === it.g.opts[0] ? "right" : x === b ? "wrong" : "off"); });
      Mic.chime(ok);
      setTimeout(() => { Q.lock = false; Q.i++; if (MIS === my && $("#dock")) misQuiz(); }, 1100);
    }));
  }
  function misFinish() {
    const my = MIS, m = my.m; if (my.finished) return; my.finished = true;
    const n = my.scores.length, score = n ? Math.round((100 * my.scores.reduce((a, b) => a + b, 0)) / n) : 0;
    const all = (ST.convs = ST.convs || {}); const cs = all[m.id] || (all[m.id] = { best: 0, n: 0 }); cs.n++; cs.best = Math.max(cs.best, score); cs.last = score;
    logHist("conv", score, { id: m.id });
    addM({ k: "html", html: lessonHTML({ title: "Las preguntas de esta misión", points: m.goals.map((x) => ({ en: x.model, es: x.es })), tip: "En inglés la pregunta invierte el orden («Is it included?», «Can I pay by card?»). Con el resto de los verbos se usa do o does: «How much does it cost?», «Do you have…?»." }) });
    const prev = (ST.diags || [])[0] || null;
    const d = diagnose(my);
    d.better = my.turns.filter((x) => x.ok && !x.repair && x.model[0] && ((x.fixes && x.fixes.length) || x.nW < 4) && normText(x.model[0]) !== normText(x.text)).slice(0, 4).map((x) => ({ said: x.text, better: x.model[0], why: x.fixes && x.fixes.length ? "Corregida" : "Más completa" }));
    ST.diags = [d].concat(ST.diags || []).slice(0, 40);
    if (d.focus[0]) ST.goal = { key: d.focus[0].key, text: d.focus[0].goal, from: d.m[d.focus[0].key === "gram" ? "errRate" : METRIC_OF[d.focus[0].key]], at: d.at };
    let nb = bookFromConv(my, d);
    m.goals.forEach((x) => { if (my.helpG[x.id] && bookAdd(x.model, x.es, "q")) nb++; });
    save();
    my.diagAt = d.at;
    addM({ k: "html", html: diagHTML(d, prev) });
    const el = $("#log") && $("#log").lastElementChild; if (el) bindDiag(el);
    if (nb) addM({ k: "html", html: bookNote(nb) });
    misDone();
  }
  function misDone() {
    const d = $("#dock"); if (!d) return;
    d.innerHTML = `<div class="row"><button class="btn primary" data-act="again">${I.retry} Otra vez</button><button class="btn" data-act="other">Otra misión</button>${bookDue().length ? `<button class="btn" data-act="rep">Repasar ${bookDue().length}</button>` : ""}</div>`;
    $("[data-act=again]").onclick = () => { misStart(MIS.m.id); render(); };
    $("[data-act=other]").onclick = () => { convCat = "Misiones"; go({ name: "charla" }); };
    const rb = $("[data-act=rep]"); if (rb) rb.onclick = () => go({ name: "repaso", fresh: true });
  }

  /* ---------- ACENTO DE PALABRA ---------- */
  const stressDots = (it) => `<span class="sdots" aria-hidden="true">${it.syl.map((_, i) => `<i class="${i === it.s ? "big" : ""}"></i>`).join("")}</span>`;
  const stressAcc = () => { const s = ST.stress; return s && s.recent && s.recent.length ? Math.round((100 * s.recent.reduce((a, b) => a + b, 0)) / s.recent.length) : null; };
  function vStress() {
    if (!view.round) { const pool = shuffle([].concat(...PL.STRESS.map((gr) => gr.items.map((it) => Object.assign({ g: gr.g }, it))))); view.round = { items: pool.slice(0, 10), i: 0, res: [], picked: null }; }
    const R = view.round, it = R.items[R.i];
    const back = view.from || { name: "sonidos" };
    if (!it) {
      const ok = R.res.filter(Boolean).length, miss = R.items.filter((_, i) => !R.res[i]);
      app.innerHTML = `<div class="screen stack">${header("Acento de palabra", "Resultado", true)}
        <section class="card"><p class="score">${ok}<small> /${R.items.length}</small></p><p class="muted">sílabas fuertes acertadas</p>
        ${miss.length ? `<div class="stack"><h3>Para repasar</h3><div class="list hard">${miss.map((x) => `<div class="hitem"><div class="grow"><p class="hw">${x.syl.map((sy, i) => (i === x.s ? `<b class="strong">${esc(sy.toUpperCase())}</b>` : esc(sy.toLowerCase()))).join("·")} ${stressDots(x)}</p><p class="small muted">${esc(x.tip)}</p></div><div class="hbtns one"><button class="mini" data-say="${esc(x.say || x.w)}" aria-label="Escuchar">${I.speaker}</button><button class="mini acc" data-decir="${esc(x.say || x.w)}" aria-label="Decila">${I.mic}</button></div></div>`).join("")}</div></div>` : `<div class="verdict good"><strong>Perfecto</strong><span>Acertaste todas.</span></div>`}
        <div class="row"><button class="btn primary" data-act="again">${I.retry} Otra ronda</button><button class="btn" data-back>Volver</button></div></section></div>`;
      wireNav(back);
      $("[data-act=again]").onclick = () => { view.round = null; render(); };
      return;
    }
    app.innerHTML = `<div class="screen stack">${header("Acento de palabra", (R.i + 1) + " de " + R.items.length, true)}
      <div class="dots">${R.items.map((_, i) => `<i class="${i < R.i ? (R.res[i] ? "done" : "miss") : i === R.i ? "on" : ""}"></i>`).join("")}</div>
      <section class="card ear"><p class="eyebrow">${esc(it.g)}</p><p class="hint">Escuchá y tocá la sílaba que suena más fuerte${it.say ? ` en «${esc(it.say)}»` : ""}.</p>
        <div class="row" style="justify-content:center"><button class="btn primary" data-act="play">${I.speaker} Escuchar</button><button class="btn" data-act="slow">Más lento</button></div>
        <div class="sylrow">${it.syl.map((sy, i) => `<button class="syl" data-syl="${i}">${esc(sy)}</button>`).join("")}</div>
        <div id="earres" class="stack" hidden></div></section>
      <details class="card flat"><summary class="small" style="cursor:pointer;font-weight:700">Reglas rápidas</summary><ul class="dlist small" style="margin-top:8px"><li>Sustantivos y adjetivos de dos sílabas: casi siempre la primera (TAble, HAppy).</li><li>Verbos de dos sílabas: casi siempre la segunda (deCIDE, beGIN).</li><li>Con -tion, -sion, -ic, -ity: la sílaba justo antes (inforMAtion, ecoNOmic).</li><li>La sílaba fuerte es más larga, más alta y más clara. Las otras se achican.</li></ul></details></div>`;
    wireNav(back);
    const play = (slow) => TTS.say(it.say || it.w, slow ? 0.6 : null);
    $("[data-act=play]").onclick = () => play(false);
    $("[data-act=slow]").onclick = () => play(true);
    $$("[data-syl]").forEach((b) => (b.onclick = () => {
      if (R.picked != null) return;
      const ok = +b.getAttribute("data-syl") === it.s; R.picked = ok; R.res[R.i] = ok;
      const st = ST.stress || (ST.stress = { n: 0, ok: 0, recent: [] }); st.n++; if (ok) st.ok++; st.recent.push(ok ? 1 : 0); st.recent = st.recent.slice(-30); markDay(); save();
      $$("[data-syl]").forEach((x) => { x.disabled = true; x.classList.add(+x.getAttribute("data-syl") === it.s ? "right" : x === b ? "wrong" : "off"); });
      Mic.chime(ok);
      const res = $("#earres"); res.hidden = false;
      res.innerHTML = `<div class="verdict ${ok ? "good" : "bad"}"><strong>${ok ? "¡Bien!" : "La fuerte es «" + esc(it.syl[it.s].toUpperCase()) + "»"} ${stressDots(it)}</strong><span>${esc(it.tip)}</span></div>
        <div class="row"><button class="btn sm" data-decir="${esc(it.say || it.w)}">${I.mic} Decila</button><button class="btn primary" data-act="next">${R.i < R.items.length - 1 ? "Siguiente" : "Ver resultado"} ${I.next}</button></div>`;
      bindCommon(res);
      $("[data-act=next]").onclick = () => { R.i++; R.picked = null; render(); };
      res.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }));
    setTimeout(() => { if (view.round === R && R.items[R.i] === it && R.picked == null) play(false); }, 350);
  }

  /* ---------- ENTONACIÓN: la melodía de tu voz ---------- */
  function pitchTrack(a) {
    const SRt = 16000, W = 640, H = 160, minL = Math.floor(SRt / 380), maxL = Math.floor(SRt / 70);
    const n = Math.max(0, Math.floor((a.length - W - maxL) / H));
    const f0 = new Float32Array(n), en = new Float32Array(n);
    let peak = 0;
    for (let i = 0; i < n; i++) { let s = 0; const o = i * H; for (let j = 0; j < W; j++) s += a[o + j] * a[o + j]; en[i] = Math.sqrt(s / W); if (en[i] > peak) peak = en[i]; }
    const thr = Math.max(0.004, peak * 0.12), rs = new Float32Array(maxL + 2);
    for (let i = 0; i < n; i++) {
      if (en[i] < thr) continue;
      const o = i * H, e0 = en[i] * en[i] * W;
      let best = 0, bl = 0;
      for (let l = minL; l <= maxL; l++) { let s = 0, e1 = 0; for (let j = 0; j < W; j++) { const y = a[o + j + l]; s += a[o + j] * y; e1 += y * y; } const r = s / Math.sqrt(e0 * e1 + 1e-12); rs[l] = r; if (r > best) { best = r; bl = l; } }
      if (best < 0.55) continue;
      let l = bl;
      for (let k = minL + 1; k < bl; k++) { if (rs[k] >= best * 0.9 && rs[k] >= rs[k - 1] && rs[k] >= rs[k + 1]) { l = k; break; } }
      f0[i] = SRt / l;
    }
    let v = []; for (let i = 0; i < n; i++) if (f0[i] > 0) v.push(f0[i]);
    if (v.length < 12) return { ok: false };
    const med = v.slice().sort((x, y) => x - y)[Math.floor(v.length / 2)];
    const pts = [];
    for (let i = 0; i < n; i++) { if (!(f0[i] > 0)) continue; const st = 12 * Math.log2(f0[i] / med); if (Math.abs(st) <= 11) pts.push({ i, st }); }
    for (let k = 0; k < pts.length; k++) { const w = []; for (let j = Math.max(0, k - 2); j <= Math.min(pts.length - 1, k + 2); j++) if (Math.abs(pts[j].i - pts[k].i) <= 4) w.push(pts[j].st); w.sort((x, y) => x - y); pts[k].sm = w[Math.floor(w.length / 2)]; }
    if (pts.length < 12) return { ok: false };
    const tn = Math.min(pts.length, Math.max(30, Math.min(45, Math.round(pts.length * 0.45)))), tail = pts.slice(-tn), q = Math.max(3, Math.round(tn * 0.3));
    const mean = (arr) => arr.reduce((s, p) => s + p.sm, 0) / arr.length;
    const delta = mean(tail.slice(-q)) - mean(tail.slice(0, q));
    const so = pts.map((p) => p.sm).sort((x, y) => x - y);
    const range = so[Math.floor(so.length * 0.95)] - so[Math.floor(so.length * 0.05)];
    return { ok: true, pts, n, tailFrom: tail[0].i, delta: +delta.toFixed(1), range: +range.toFixed(1), dir: delta >= 1.5 ? "rise" : delta <= -1.5 ? "fall" : "flat", hz: Math.round(med) };
  }
  function pitchSVG(p) {
    const w = 300, h = 110, x = (i) => 8 + (i / Math.max(1, p.n - 1)) * (w - 16), y = (st) => h / 2 - (Math.max(-9, Math.min(9, st)) / 9) * (h / 2 - 10);
    const segs = []; let cur = [];
    p.pts.forEach((pt, k) => { if (k && pt.i - p.pts[k - 1].i > 3) { segs.push(cur); cur = []; } cur.push(pt); }); if (cur.length) segs.push(cur);
    const line = (arr, cls) => (arr.length < 2 ? "" : `<polyline class="${cls}" points="${arr.map((pt) => `${x(pt.i).toFixed(1)},${y(pt.sm).toFixed(1)}`).join(" ")}"/>`);
    return `<svg class="pitch" viewBox="0 0 ${w} ${h}" role="img" aria-label="La melodía de tu voz"><line class="pmid" x1="8" x2="${w - 8}" y1="${h / 2}" y2="${h / 2}"/><rect class="ptail" x="${x(p.tailFrom).toFixed(1)}" y="4" width="${(w - 8 - x(p.tailFrom)).toFixed(1)}" height="${h - 8}" rx="6"/>${segs.map((sg) => line(sg.filter((pt) => pt.i < p.tailFrom), "pl") + line(sg.filter((pt) => pt.i >= p.tailFrom - 1), "pl end")).join("")}<text class="ptxt" x="${w - 12}" y="16" text-anchor="end">final</text></svg>`;
  }
  const patSVG = (pat) => `<svg class="pat" viewBox="0 0 120 44" aria-hidden="true"><path d="${pat === "rise" ? "M6 26 C40 24 70 30 84 30 S108 14 114 6" : "M6 16 C40 14 66 12 82 14 S106 30 114 38"}"/><path class="ah" d="${pat === "rise" ? "M104 6h10v10" : "M104 38h10V28"}"/></svg>`;
  const intoStat = (id) => (ST.into && ST.into[id]) || { n: 0, ok: 0 };
  function vEntona() {
    const G = PL.INTO.find((x) => x.id === view.g);
    if (!G) {
      app.innerHTML = `<div class="screen stack">${header("Entonación", "La melodía de la frase", true)}
        <p class="muted">La misma frase con otra melodía significa otra cosa. Decís la frase, la app dibuja cómo subió y bajó tu voz, y te dice si el final fue para donde tenía que ir. Para esto no hace falta el reconocedor: funciona al instante.</p>
        <div class="list">${PL.INTO.map((x) => { const s = intoStat(x.id); return `<button class="item" data-into="${x.id}"><span class="badge patb">${patSVG(x.pat)}</span><span style="min-width:0"><span class="t">${esc(x.name)}</span><br><span class="s">${x.pat === "rise" ? "La voz sube al final" : "La voz baja al final"} · ${x.items.length} frases</span></span>${s.n ? `<span class="pill ${dimCls((100 * s.ok) / s.n)}">${s.ok}/${s.n}</span>` : `<span class="pill">${I.next}</span>`}</button>`; }).join("")}</div>
        <section class="card flat"><h3>Un consejo</h3><p class="small muted">En inglés la voz se mueve más que en español. Si te parece que estás exagerando, probablemente lo estés haciendo bien.</p></section></div>`;
      wireNav(view.from || { name: "sonidos" });
      $$("[data-into]").forEach((b) => (b.onclick = () => go({ name: "entona", g: b.getAttribute("data-into"), i: 0, from: view.from })));
      return;
    }
    const i = view.i || 0, it = G.items[i % G.items.length], text = it[0];
    app.innerHTML = `<div class="screen stack">${header(G.name, "Frase " + (i + 1) + " de " + G.items.length, true)}
      <section class="card"><div class="rulebox"><span class="patbig">${patSVG(G.pat)}</span><p class="small">${esc(G.rule)}</p></div>
        <p class="sentence">${esc(text)}</p><p class="hint">${esc(it[1])}</p>
        <div class="row" style="justify-content:center"><button class="btn sm" data-say="${esc(text)}">${I.speaker} Escuchar</button><button class="btn sm" data-say="${esc(text)}" data-slow>Lento</button></div>
        ${stageHTML("Tocá y decila")}</section>
      <section class="card" id="resultcard" hidden><div class="stack" id="result"></div><div class="row"><button class="btn primary" id="nextbtn">${i < G.items.length - 1 ? "Siguiente frase" : "Terminar"} ${I.next}</button></div></section></div>`;
    wireNav({ name: "entona", from: view.from });
    $("#nextbtn").onclick = () => (i < G.items.length - 1 ? go({ name: "entona", g: G.id, i: i + 1, from: view.from }) : go({ name: "entona", from: view.from }));
    bindStage("pitch", async (audio) => {
      const p = pitchTrack(audio), res = $("#result");
      if (!p.ok) res.innerHTML = `<p class="err">No pude seguir tu voz. Hablá un poco más fuerte y cerca del teléfono.</p>`;
      else {
        const ok = p.dir === G.pat, up = G.pat === "rise";
        const st = (ST.into = ST.into || {}); const s = st[G.id] || (st[G.id] = { n: 0, ok: 0 }); s.n++; if (ok) s.ok++; markDay(); save();
        Mic.chime(ok);
        res.innerHTML = `<div class="verdict ${ok ? "good" : p.dir === "flat" ? "mid" : "bad"}"><strong>${ok ? (up ? "Subió al final" : "Bajó al final") : p.dir === "flat" ? "Quedó plana al final" : up ? "Bajó, y tenía que subir" : "Subió, y tenía que bajar"}</strong><span>${ok ? "Esa es la melodía de esta frase." : p.dir === "flat" ? `Tu voz casi no se movió en el final. ${up ? "Subila" : "Bajala"} con ganas en la última palabra.` : esc(G.rule)}</span></div>
          ${pitchSVG(p)}<p class="tiny">La línea es tu voz: arriba es agudo, abajo es grave. La zona sombreada es el final de la frase, que es lo que se evalúa.</p>
          <div class="stats"><div class="stat"><b>${p.delta > 0 ? "+" : ""}${p.delta}</b><span>semitonos al final</span></div><div class="stat"><b>${p.range}</b><span>semitonos de rango</span></div><div class="stat"><b>${p.hz}</b><span>Hz, tu tono medio</span></div></div>
          ${p.range < 4 ? `<p class="goal">${I.bulb} <span>Tu melodía se movió poco. En inglés la voz sube y baja más que en español: exagerá.</span></p>` : ""}
          <div class="row tight"><button class="btn sm" data-me>${I.me} Escucharte</button><button class="btn sm" data-say="${esc(text)}">${I.speaker} Modelo</button></div>`;
      }
      const card = $("#resultcard"); card.hidden = false; bindCommon(card); card.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }, "Tocá y decila");
  }

  /* ---------- HABLA CONECTADA ---------- */
  const csDone = (id) => { const L = PL.CS.find((x) => x.id === id), s = (ST.cs && ST.cs[id]) || {}; return L ? L.say.filter((t) => (s[t] || 0) >= 60).length : 0; };
  function vCS() {
    const L = PL.CS.find((x) => x.id === view.id);
    if (!L) {
      app.innerHTML = `<div class="screen stack">${header("Habla conectada", "Cómo suena el inglés de corrido", true)}
        <p class="muted">En los libros las palabras vienen separadas; en la calle, pegadas, recortadas y con un ritmo propio. Estas lecciones te muestran qué pasa de verdad cuando se habla rápido, para que lo entiendas y lo puedas hacer.</p>
        <div class="list">${PL.CS.map((x, i) => { const d = csDone(x.id); return `<button class="item" data-cs="${x.id}"><span class="badge">${i + 1}</span><span style="min-width:0"><span class="t">${esc(x.title)}</span><br><span class="s">${esc(x.sub)}</span></span>${d ? `<span class="pill ${d >= 2 ? "good" : "mid"}">${d}/${x.say.length}</span>` : `<span class="pill">${I.next}</span>`}</button>`; }).join("")}</div></div>`;
      wireNav(view.from || { name: "sonidos" });
      $$("[data-cs]").forEach((b) => (b.onclick = () => go({ name: "cs", id: b.getAttribute("data-cs"), from: view.from })));
      return;
    }
    const sc = (ST.cs && ST.cs[L.id]) || {};
    app.innerHTML = `<div class="screen stack">${header(L.title, L.sub, true)}
      <section class="card"><h3>Qué pasa</h3><p>${esc(L.why)}</p></section>
      <section class="card"><h3>Escuchá cómo suena</h3><div class="stack" style="gap:10px">${L.ex.map((e) => `<div class="exrow"><div class="grow"><p class="bt">${esc(e.en)}</p><p class="small"><span class="hr">${esc(e.how)}</span> <span class="muted">${esc(e.es)}</span></p></div><div class="hbtns one"><button class="mini" data-say="${esc(e.en.split(" → ").pop())}" aria-label="Escuchar">${I.speaker}</button><button class="mini" data-say="${esc(e.en.split(" → ").pop())}" data-slow>Lento</button></div></div>`).join("")}</div>
        <p class="tiny">En turquesa, cómo suena escrito «a la española». Es una ayuda aproximada: confiá en el audio.</p></section>
      <section class="card"><h3>Ahora vos</h3><p class="small muted">Decí cada frase de corrido, sin separar las palabras. Con dos frases bien dichas, la lección queda hecha.</p><div class="stack" style="gap:8px">${L.say.map((t) => `<div class="exrow"><p class="grow bt">${esc(t)}</p>${sc[t] != null ? `<span class="pill ${dimCls(sc[t])}">${sc[t]}</span>` : ""}<div class="hbtns one"><button class="mini" data-say="${esc(t)}" aria-label="Escuchar">${I.speaker}</button><button class="mini acc" data-decir="${esc(t)}" data-keep="cs:${L.id}" aria-label="Decila">${I.mic}</button></div></div>`).join("")}</div>
        ${L.ear ? `<button class="btn" data-oido="x:${L.ear}">${I.ear} Entrená el oído con esto</button>` : ""}</section></div>`;
    wireNav({ name: "cs", from: view.from });
    ST.seenCs = ST.seenCs || {}; if (!ST.seenCs[L.id]) { ST.seenCs[L.id] = Date.now(); save(); }
  }

  /* ---------- TRABALENGUAS ---------- */
  function vTwist() {
    const tw = (ST.tw && ST.tw.all) || {};
    app.innerHTML = `<div class="screen stack">${header("Trabalenguas", "Para soltar la boca", true)}
      <p class="muted">Empezá lento, marcando cada sonido, y recién después acelerá. Sirven para automatizar un sonido que ya sabés hacer.</p>
      <div class="list hard">${PL.TWIST.map((x) => `<div class="hitem"><div class="grow"><p class="bt">${esc(x.t)}</p><p class="small muted">Trabaja: ${esc(x.es)}${tw[x.t] != null ? ` · tu mejor puntaje: ${tw[x.t]}` : ""}</p></div><div class="hbtns"><button class="mini" data-say="${esc(x.t)}" aria-label="Escuchar">${I.speaker}</button><button class="mini" data-say="${esc(x.t)}" data-slow>Lento</button>${SND.GUIDES[x.g] ? `<button class="mini" data-guide="${x.g}" aria-label="Ver la boca">${I.mouth}</button>` : "<span></span>"}<button class="mini acc" data-decir="${esc(x.t)}" data-keep="tw:all" aria-label="Decilo">${I.mic}</button></div></div>`).join("")}</div></div>`;
    wireNav(view.from || { name: "sonidos" });
  }

  /* ---------- CAMINO DE PRONUNCIACIÓN ---------- */
  function stepInfo(st) {
    const kind = st[0], id = st[1];
    if (kind === "guide") {
      const gd = SND.GUIDES[id]; if (!gd) return null;
      const hasEar = !!earPairs(id), e = hasEar ? earAcc(id) : null, p = gd.drill ? acc(gd.drill) : null, seen = !!(ST.seen && ST.seen[id]);
      const done = seen && (!hasEar || (e != null && e >= 70)) && (!gd.drill || (p != null && p >= 60));
      return { title: gd.title, sub: gd.ex, done, started: seen || e != null || p != null, go: { name: "guia", id }, need: !seen ? "Mirá la guía" : hasEar && !(e >= 70) ? "Falta el oído: 70 % o más" : "Faltan los pares: 60 % o más" };
    }
    if (kind === "cs") { const L = PL.CS.find((x) => x.id === id); if (!L) return null; const d = csDone(id); return { title: L.title, sub: L.sub, done: d >= 2, started: !!(ST.seenCs && ST.seenCs[id]), go: { name: "cs", id }, need: "Decí bien dos frases" }; }
    if (kind === "stress") { const a = stressAcc(), n = (ST.stress && ST.stress.n) || 0; return { title: "Acento de palabra", sub: "HOtel o hoTEL", done: n >= 10 && a >= 70, started: n > 0, go: { name: "stress" }, need: "Una ronda con 70 % o más" }; }
    if (kind === "into") { const G = PL.INTO.find((x) => x.id === id); if (!G) return null; const s = intoStat(id); return { title: G.name, sub: "Entonación · " + (G.pat === "rise" ? "la voz sube al final" : "la voz baja al final"), done: s.ok >= 4, started: s.n > 0, go: { name: "entona", g: id, i: 0 }, need: "Cuatro frases con la melodía correcta" }; }
    return null;
  }
  function pathState() {
    const all = []; PL.PATH.forEach((u, ui) => u.steps.forEach((st) => { const inf = stepInfo(st); if (inf) all.push(Object.assign(inf, { ui })); }));
    return { all, done: all.filter((x) => x.done).length, next: all.find((x) => !x.done) || null };
  }
  function pathCardHTML() {
    const P = pathState(), pct = Math.round((100 * P.done) / Math.max(1, P.all.length));
    return `<section class="card pathcard"><div class="row" style="justify-content:space-between;flex-wrap:nowrap"><div style="min-width:0"><p class="eyebrow">Tu camino de pronunciación</p><h3>${P.next ? esc(PL.PATH[P.next.ui].u) : "Camino completo"}</h3></div><b class="pathpct">${P.done}/${P.all.length}</b></div>
      <div class="progress"><i style="width:${Math.max(2, pct)}%"></i></div>
      ${P.next ? `<p class="small muted">Siguiente paso: <b>${esc(P.next.title)}</b> · ${esc(P.next.sub)}</p>` : `<p class="small muted">Completaste todas las lecciones. Podés repasar cualquiera.</p>`}
      <div class="row">${P.next ? `<button class="btn primary" data-pnext>${I.play} ${P.done ? "Seguir" : "Empezar"}</button>` : ""}<button class="btn" data-go="camino">Ver el camino</button></div></section>`;
  }
  function bindPath(root) {
    const b = $("[data-pnext]", root); if (b) b.onclick = () => { const P = pathState(); if (P.next) go(Object.assign({ from: { name: "camino" } }, P.next.go)); };
  }
  function vCamino() {
    const P = pathState(); let k = 0;
    app.innerHTML = `<div class="screen stack">${header("Tu camino", "Pronunciación paso a paso", true)}
      <p class="muted">Un orden pensado para hispanohablantes: primero los sonidos que no tenemos, después cómo se acentúan las palabras, cómo se pegan al hablar y, al final, la melodía. Cada paso se marca solo cuando lo lográs.</p>
      <section class="card"><div class="row" style="justify-content:space-between"><h3>${P.done} de ${P.all.length} pasos</h3><span class="pill ${P.done === P.all.length ? "good" : "acc"}">${Math.round((100 * P.done) / P.all.length)}%</span></div><div class="progress"><i style="width:${Math.max(2, (100 * P.done) / P.all.length)}%"></i></div></section>
      ${PL.PATH.map((u, ui) => { const steps = P.all.filter((x) => x.ui === ui); return `<section class="stack"><h3>${ui + 1}. ${esc(u.u)} <span class="tiny">${steps.filter((x) => x.done).length}/${steps.length}</span></h3><p class="small muted">${esc(u.why)}</p><div class="list">${steps.map((x) => { const idx = k++; return `<button class="item pstep ${x.done ? "done" : P.next === x ? "now" : ""}" data-pstep="${idx}"><span class="badge ${x.done ? "ok" : ""}">${x.done ? I.check : idx + 1}</span><span style="min-width:0"><span class="t">${esc(x.title)}</span><br><span class="s">${x.done ? "Logrado" : x.started ? esc(x.need) : esc(x.sub)}</span></span>${P.next === x ? `<span class="pill acc">Ahora</span>` : `<span class="pill">${I.next}</span>`}</button>`; }).join("")}</div></section>`; }).join("")}</div>`;
    wireNav(view.from || { name: "sonidos" });
    $$("[data-pstep]").forEach((b) => (b.onclick = () => go(Object.assign({ from: { name: "camino" } }, P.all[+b.getAttribute("data-pstep")].go))));
  }

  /* ---- charla libre con Claude ---- */
  const AIK = "voz-ai-key";
  const aiKey = () => { try { return localStorage.getItem(AIK) || ""; } catch (e) { return ""; } };
  const AI_MODELS = { fast: { id: "claude-haiku-5-5", name: "Rápido" }, best: { id: "claude-sonnet-5-5", name: "Mejor" } };
  const aiModel = () => (AI_MODELS[ST.settings.aiModel] || AI_MODELS.fast).id;
  let AI = null;
  function vIA() {
    const key = aiKey(), sel = view.topic || "free";
    const topic = CV.AI_TOPICS.find((x) => x.id === sel) || CV.AI_TOPICS[0];
    app.innerHTML = `<div class="screen stack">${header("Charla libre", "Con Claude", true)}
      <section class="card"><h3>Elegí el tema</h3><div class="wchips" role="group" aria-label="Tema">${CV.AI_TOPICS.map((x) => `<button class="chip${x.id === sel ? " on" : ""}" data-topic="${x.id}" aria-pressed="${x.id === sel}">${esc(x.title)}</button>`).join("")}</div></section>
      <section class="card"><h3>Acá adentro, con tu voz analizada</h3>
        ${key ? `<p class="small muted">Hablás, Voz transcribe tu voz en el teléfono y Claude te contesta en voz alta y te corrige. Tu audio no sale del teléfono: a Claude solo le llega el texto.</p><button class="btn primary" data-act="start">${I.mic} Empezar: ${esc(topic.title)}</button>`
        : `<p class="small muted">Para charlar dentro de Voz hace falta una clave de la API de Claude. Se paga aparte del plan de Claude, según el uso: una charla larga cuesta unos centavos de dólar.</p>
          <ol class="gsteps"><li><span class="num">1</span><span>Entrá a <a href="https://console.anthropic.com/settings/keys" target="_blank" rel="noopener">console.anthropic.com</a>, cargá crédito y creá una clave.</span></li><li><span class="num">2</span><span>Copiala y pegala acá. Queda guardada solo en este teléfono.</span></li></ol>
          <label class="field" for="aikey"><span class="small">Clave de la API</span><input id="aikey" type="password" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="sk-ant-…"></label>
          <button class="btn primary" data-act="savekey">${I.key} Guardar y probar</button><p class="err" id="keyerr" hidden></p>`}
      </section>
      <section class="card flat"><h3>En la app de Claude</h3><p class="small muted">Sin configurar nada: se abre una charla nueva con la consigna lista y la copia por las dudas. Tocá el ícono de voz para hablar. No tiene el análisis de pronunciación de Voz.</p><button class="btn" data-act="handoff">${I.ext} Abrir en Claude</button></section>
    </div>`;
    wireNav({ name: "charla" });
    $$("[data-topic]").forEach((b) => (b.onclick = () => { view.topic = b.dataset.topic; render(); }));
    const st = $("[data-act=start]"); if (st) st.onclick = () => go({ name: "iachat", topic: sel });
    const sk = $("[data-act=savekey]");
    if (sk) sk.onclick = async () => {
      const v = ($("#aikey").value || "").trim(), err = $("#keyerr");
      err.hidden = true;
      if (!/^sk-ant-[A-Za-z0-9_\-]{20,}$/.test(v)) { err.textContent = "Esa no parece una clave de Claude: empieza con «sk-ant-»."; err.hidden = false; return; }
      sk.disabled = true; sk.innerHTML = `<span class="spin"></span> Probando…`;
      try {
        await claudeCall(v, { model: aiModel(), max_tokens: 1, messages: [{ role: "user", content: "Hi" }] });
        try { localStorage.setItem(AIK, v); } catch (e) {}
        toast("Clave guardada."); render();
      } catch (e) { err.textContent = aiError(e); err.hidden = false; sk.disabled = false; sk.innerHTML = `${I.key} Guardar y probar`; }
    };
    $("[data-act=handoff]").onclick = () => {
      const prompt = CV.handoffPrompt(topic.title);
      try { navigator.clipboard && navigator.clipboard.writeText(prompt).catch(() => {}); } catch (e) {}
      window.open("https://claude.ai/new?q=" + encodeURIComponent(prompt), "_blank", "noopener");
      toast("Consigna copiada. Si no aparece, pegala en Claude.");
    };
  }
  function aiError(e) {
    const st = e && e.status, msg = String((e && e.message) || "");
    if (e && e.name === "AbortError") return "Se canceló.";
    if (st === 401) return "La clave no es válida. Revisala y pegala de nuevo.";
    if (st === 403) return "Esa clave no tiene permiso para usar Claude.";
    if (st === 429) return "Demasiados pedidos seguidos. Esperá un minuto y probá de nuevo.";
    if (st === 400 && /credit|balance|billing/i.test(msg)) return "La cuenta de la API no tiene crédito. Cargalo en console.anthropic.com.";
    if (st === 529 || st === 500 || st === 503) return "Claude está saturado en este momento. Probá en un rato.";
    if (!st) return "No hay conexión con Claude. Revisá internet.";
    return "No se pudo hablar con Claude (" + st + "). " + msg.slice(0, 120);
  }
  async function claudeCall(key, body, onText, signal) {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST", signal,
      headers: { "content-type": "application/json", "x-api-key": key, "anthropic-version": "2023-06-01", "anthropic-dangerous-direct-browser-access": "true" },
      body: JSON.stringify(Object.assign({}, body, onText ? { stream: true } : {}))
    });
    if (!res.ok) { let msg = ""; try { const j = await res.json(); msg = (j && j.error && j.error.message) || ""; } catch (e) {} throw { status: res.status, message: msg }; }
    if (!onText) { const j = await res.json(); return (j.content || []).map((c) => c.text || "").join(""); }
    const reader = res.body.getReader(), dec = new TextDecoder();
    let buf = "", text = "";
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      buf += dec.decode(value, { stream: true });
      let i;
      while ((i = buf.indexOf("\n\n")) >= 0) {
        const chunk = buf.slice(0, i); buf = buf.slice(i + 2);
        const line = chunk.split("\n").find((l) => l.startsWith("data:"));
        if (!line) continue;
        let ev; try { ev = JSON.parse(line.slice(5).trim()); } catch (e) { continue; }
        if (ev.type === "content_block_delta" && ev.delta && ev.delta.type === "text_delta") { text += ev.delta.text; onText(text); }
        else if (ev.type === "error") throw { status: 529, message: (ev.error && ev.error.message) || "" };
      }
    }
    return text;
  }
  function parseAI(txt) {
    const r = /<reply>([\s\S]*?)(?:<\/reply>|$)/i.exec(txt), f = /<fix>([\s\S]*?)(?:<\/fix>|$)/i.exec(txt);
    const reply = (r ? r[1] : txt.replace(/<fix>[\s\S]*$/i, "").replace(/<\/?reply>/gi, "")).replace(/<[^>]*$/, "").trim();
    return { reply, fix: f ? f[1].replace(/<[^>]*$/, "").trim() : "" };
  }
  function addA(m) { AI.log.push(m); appendMsg(m); return m; }
  function vIAChat() {
    if (!aiKey()) { view = { name: "ia", topic: view.topic }; vIA(); return; }
    if (!AI || AI.topic !== view.topic) AI = { topic: view.topic || "free", msgs: [], log: [], started: false, done: false, ctrl: null, fixes: [], low: [] };
    const my = AI, topic = CV.AI_TOPICS.find((x) => x.id === my.topic) || CV.AI_TOPICS[0];
    my.persona = CV.AI_PERSONAS[my.topic] || "Alex";
    app.innerHTML = `<div class="screen conv">
      <header class="top"><button class="iconbtn" data-back aria-label="Volver">${I.back}</button><div class="who">${avatar(my.persona)}<div style="min-width:0"><p class="t">${esc(my.persona)}</p><p class="s">Claude · ${esc(topic.title)}</p></div></div><button class="iconbtn" data-act="restart" aria-label="Empezar de nuevo">${I.retry}</button></header>
      ${engineCard()}
      <div class="log" id="log" aria-live="polite"></div>
      <div class="dock" id="dock"></div></div>`;
    wireNav({ name: "ia", topic: my.topic });
    $("[data-act=restart]").onclick = () => { if (my.ctrl) my.ctrl.abort(); AI = null; render(); };
    my.log.forEach((m) => appendMsg(m, false));
    onLeave(() => { TTS.stop(); if (Mic.state === "rec") Mic.stop(); });
    if (!my.started) {
      $("#dock").innerHTML = `<p class="small">Tema: ${esc(topic.title)}. ${esc(my.persona)} arranca la charla y vos respondés con el micrófono.</p><button class="btn primary" data-act="go">${I.play} Empezar</button>`;
      $("[data-act=go]").onclick = () => { my.started = true; Eng.start(); try { speechSynthesis.speak(new SpeechSynthesisUtterance(" ")); } catch (e) {} aiTurn(null); };
    } else if (my.done) aiDone(); else aiDock();
  }
  function aiDock(note) {
    const d = $("#dock"); if (!d || !AI) return;
    d.innerHTML = `${note ? `<p class="err">${esc(note)}</p>` : ""}<div class="dockrow"><div class="micwrap sm"><div class="micring" id="ring"></div><button class="mic sm" id="mic" aria-label="Responder">${I.mic}</button></div>
      <div class="grow"><div class="miclabel left" id="miclabel">Tocá y respondé</div><div class="row tight">${note ? `<button class="btn sm" data-act="retry">${I.retry} Reintentar</button>` : ""}<button class="btn sm ghost" data-act="end">Terminar</button></div></div></div>`;
    const rt = $("[data-act=retry]"); if (rt) rt.onclick = () => aiTurn(AI.pending, true);
    $("[data-act=end]").onclick = () => aiFinish();
    bindStage("conv", aiAudio, "Tocá y respondé");
  }
  async function aiAudio(audio) {
    const my = AI;
    const r = await Eng.run("free", { audio });
    if (AI !== my || !$("#dock")) return;
    if (r.silent || !r.text || !r.text.trim()) { const l = $("#miclabel"); if (l) l.textContent = "No te escuché. Probá de nuevo."; return; }
    const words = (r.words || []).filter((w) => /[a-z]/i.test(w.w));
    words.filter((w) => w.s < 40).forEach((w) => { const c = cleanW(w.w); if (c && !my.low.includes(c)) my.low.push(c); });
    my.lastMe = addA({ k: "me", words, text: r.text, ok: true, fixes: [] });
    await aiTurn(r.text.trim());
  }
  async function aiTurn(userText, retry) {
    const my = AI; if (!my) return;
    const topic = CV.AI_TOPICS.find((x) => x.id === my.topic) || CV.AI_TOPICS[0];
    if (!retry) my.msgs.push({ role: "user", content: userText == null ? "(Start the conversation now: greet Maxi and ask your first question about the topic.)" : userText });
    my.pending = userText;
    const bubble = addA({ k: "them", text: "…", who: my.persona, tone: PERSONA_TONE[my.persona] || "f", accent: "US", reveal: true });
    const d = $("#dock"); if (d) d.innerHTML = `<div class="dockrow"><span class="spin" style="color:var(--accent)"></span><p class="small muted grow">${esc(my.persona)} está pensando…</p></div>`;
    const el = $("#log").lastElementChild, enP = el && el.querySelector(".en");
    let full = "";
    try {
      my.ctrl = new AbortController();
      full = await claudeCall(aiKey(), { model: aiModel(), max_tokens: 300, system: CV.aiSystem(topic.en, my.persona), messages: my.msgs }, (txt) => { if (enP && enP.isConnected) enP.textContent = parseAI(txt).reply || "…"; }, my.ctrl.signal);
    } catch (e) {
      if (AI !== my) return;
      my.log.splice(my.log.indexOf(bubble), 1); if (el) el.remove();
      aiDock(aiError(e));
      return;
    }
    if (AI !== my) return;
    const p = parseAI(full);
    my.msgs.push({ role: "assistant", content: p.reply || full });
    bubble.text = p.reply || "…"; refreshMsg(my, bubble);
    if (p.fix && my.lastMe) { my.lastMe.aiFix = p.fix; my.fixes.push({ from: "", to: "", why: p.fix }); refreshMsg(my, my.lastMe); }
    my.lastMe = null;
    dockListening(my, my.persona);
    await TTS.say(bubble.text, null, { tone: bubble.tone, accent: "US" });
    if (AI === my && $("#dock") && !my.done) aiDock();
  }
  function aiFinish() {
    const my = AI; if (!my) return;
    my.done = true; TTS.stop();
    const fixes = my.log.filter((m) => m.k === "me" && m.aiFix).map((m) => ({ from: m.text.slice(0, 60), to: "", why: m.aiFix }));
    addA({ k: "html", html: `<section class="card summary"><p class="eyebrow">Charla terminada</p>
      ${fixes.length ? `<div class="stack"><h3>Correcciones</h3>${fixes.map((f) => `<div class="fix"><span>${esc(f.why)}</span></div>`).join("")}</div>` : `<p class="small muted">Sin correcciones importantes.</p>`}
      ${my.low.length ? `<div class="stack"><h3>Palabras que costó entender</h3><div class="wchips">${my.low.slice(0, 10).map((w) => `<button class="chip" data-word="${esc(w)}">${I.mouth} ${esc(w)}</button>`).join("")}</div></div>` : ""}</section>` });
    logHist("ai", fixes.length, { topic: my.topic });
    aiDone();
  }
  function aiDone() {
    const d = $("#dock"); if (!d) return;
    d.innerHTML = `<div class="row"><button class="btn primary" data-act="again">${I.retry} Otra charla</button><button class="btn" data-act="topics">Cambiar tema</button></div>`;
    $("[data-act=again]").onclick = () => { const t = AI.topic; AI = null; go({ name: "iachat", topic: t }); };
    $("[data-act=topics]").onclick = () => go({ name: "ia", topic: AI.topic });
  }

  /* =====================================================================
     VOZ 3: plan del día, puntos, medallas y ajustes, más cinco herramientas:
     ¿Cómo se dice?, Eco, Números, Deletreo y Textos para escuchar y leer.
     ===================================================================== */
  const P3 = window.VOZ_P3 || { PHRASES: [], READ: [], LETTERS: {}, LGROUPS: [], CONFUSE: {}, SPELLW: [], CODES: [], EMAILS: [], MISSIONS: [] };
  if (P3.MISSIONS.length && !PL.MISSIONS.some((m) => m.id === P3.MISSIONS[0].id)) PL.MISSIONS = PL.MISSIONS.concat(P3.MISSIONS);
  const tl = (attr, ic, t, sub) => `<button class="tool" ${attr}><span class="ticon">${ic}</span><b>${t}</b><span class="small muted">${sub}</span></button>`;
  const pctOf = (a, b) => (b ? Math.round((100 * a) / b) : null);

  /* ---------- puntos, niveles y meta del día ---------- */
  const XPK = { pair: 2, word: 2, sent: 4, shadow: 4, read: 3, free: 8, conv: 25, ai: 20, eco: 4, num: 1, spell: 1, leer: 6, voc: 2, gram: 3, gramset: 15, check: 40 };
  const CATK = { pair: "pron", word: "pron", sent: "pron", shadow: "pron", read: "pron", free: "conv", conv: "conv", ai: "conv", eco: "ear", num: "ear", spell: "ear", leer: "ear", voc: "pron", gram: "pron", gramset: "pron", check: "pron" };
  const xpNeed = (n) => 25 * n * (n - 1);
  function lvlOf(xp) { let n = 1; while (xpNeed(n + 1) <= xp) n++; const a = xpNeed(n), b = xpNeed(n + 1); return { n, a, b, pct: Math.round((100 * (xp - a)) / (b - a)) }; }
  function today() { const k = dkey(new Date()); if (!ST.today || ST.today.d !== k) ST.today = { d: k, pron: 0, ear: 0, conv: 0, rep: 0 }; return ST.today; }
  const goalN = () => ST.settings.goal || 20;
  function bestStreak() {
    let best = 0, cur = 0, prev = null;
    Object.keys(ST.days).sort().forEach((k) => { const d = new Date(k + "T12:00:00"); cur = prev && Math.round((d - prev) / DAYMS) === 1 ? cur + 1 : 1; best = Math.max(best, cur); prev = d; });
    return best;
  }
  const convTotal = () => Object.values(ST.convs || {}).reduce((a, c) => a + (c.n || 0), 0);
  const misCount = () => Object.keys(ST.convs || {}).filter((k) => /^m_/.test(k)).length;
  function unitsDone() { const P = pathState(); return PL.PATH.filter((u, ui) => { const s = P.all.filter((x) => x.ui === ui); return s.length && s.every((x) => x.done); }).length; }
  const earN = () => Object.values(ST.ear || {}).reduce((a, s) => a + (s.n || 0), 0);
  const MEDALS = [
    ["first", "Primera charla", "Terminaste tu primera charla", () => convTotal() >= 1, "chat"],
    ["conv10", "Conversador", "Diez charlas terminadas", () => convTotal() >= 10, "chat"],
    ["conv50", "Charlatán", "Cincuenta charlas terminadas", () => convTotal() >= 50, "chat"],
    ["mis5", "Detective", "Cinco misiones distintas", () => misCount() >= 5, "route"],
    ["st3", "Constancia", "Tres días seguidos", () => bestStreak() >= 3, "flame"],
    ["st7", "Semana completa", "Siete días seguidos", () => bestStreak() >= 7, "flame"],
    ["st30", "Imparable", "Treinta días seguidos", () => bestStreak() >= 30, "flame"],
    ["xp1k", "Mil puntos", "Sumaste 1.000 puntos", () => (ST.xp || 0) >= 1000, "spark"],
    ["xp5k", "Cinco mil", "Sumaste 5.000 puntos", () => (ST.xp || 0) >= 5000, "spark"],
    ["unit", "Primera unidad", "Completaste una unidad del camino", () => unitsDone() >= 1, "mouth"],
    ["path", "Camino completo", "Los 31 pasos de pronunciación", () => { const P = pathState(); return P.all.length > 0 && P.done === P.all.length; }, "mouth"],
    ["ear", "Oído fino", "80 % de aciertos con 30 respuestas", () => earN() >= 30 && earAccAll() >= 80, "ear"],
    ["book", "Memoria", "25 frases del cuaderno aprendidas", () => (ST.book || []).filter((c) => c.lv >= 3).length >= 25, "book"],
    ["eco", "Eco perfecto", "Llegaste al nivel 4 de Eco", () => ((ST.eco && ST.eco.max) || 1) >= 4, "repeat"],
    ["num", "Calculadora", "50 números bien entendidos", () => ((ST.num && ST.num.ok) || 0) >= 50, "target"],
    ["spell", "Letra por letra", "30 deletreos bien entendidos", () => ((ST.spell && ST.spell.ok) || 0) >= 30, "text"],
    ["read", "Buen oyente", "Cinco textos con todo bien", () => Object.values(ST.leer || {}).filter((x) => x.q === 100).length >= 5, "ear"],
    ["como", "Traductor", "Veinte frases del castellano practicadas", () => Object.keys((ST.como && ST.como.all) || {}).length >= 20, "chat"]
  ];
  function medalCheck(quiet) {
    let got; try { got = MEDALS.filter((m) => m[3]()).map((m) => m[0]); } catch (e) { return; }
    if (!ST.medals) { ST.medals = got; return; }
    const fresh = got.filter((id) => !ST.medals.includes(id));
    if (!fresh.length) return;
    ST.medals = ST.medals.concat(fresh);
    if (!quiet) { const m = MEDALS.find((x) => x[0] === fresh[0]); setTimeout(() => toast("Nueva medalla · " + m[1]), 1200); }
  }
  if (ST.xp == null) {
    const ex = Object.values(ST.days).reduce((a, b) => a + b, 0);
    ST.xp = ex * 2 + convTotal() * 25 + (ST.hist || []).reduce((a, h) => a + (XPK[h.k] || 0), 0);
    save();
  }
  medalCheck(true);

  /* ---------- HOY ---------- */
  const hello = () => { const h = new Date().getHours(); return h < 6 ? "Buenas noches" : h < 13 ? "Buen día" : h < 20 ? "Buenas tardes" : "Buenas noches"; };
  const fecha = () => { try { return new Date().toLocaleDateString("es-AR", { weekday: "long", day: "numeric", month: "long" }); } catch (e) { return ""; } };
  function ringSVG(p, label) {
    const r = 30, c = 2 * Math.PI * r, f = Math.max(0, Math.min(1, p));
    return `<svg class="ring" viewBox="0 0 72 72" aria-hidden="true"><circle cx="36" cy="36" r="${r}" class="rbg"/>${f > 0 ? `<circle cx="36" cy="36" r="${r}" class="rfg" stroke-dasharray="${(c * f).toFixed(1)} ${c.toFixed(1)}" transform="rotate(-90 36 36)"/>` : ""}<text x="36" y="${label.length > 4 ? 40 : 42}" text-anchor="middle" class="rtxt${label.length > 4 ? " sm" : ""}">${label}</text></svg>`;
  }
  function weekSVG() {
    const d = new Date(); d.setDate(d.getDate() - 6); const vals = [];
    for (let i = 0; i < 7; i++) { vals.push({ n: ST.days[dkey(d)] || 0, l: "DLMMJVS"[d.getDay()], t: i === 6 }); d.setDate(d.getDate() + 1); }
    const g = goalN(), mx = Math.max(g, ...vals.map((v) => v.n)), W = 300, H = 84, bw = 28, gap = (W - 7 * bw) / 6, gy = (H - (g / mx) * (H - 6)).toFixed(1);
    return `<svg class="week" viewBox="0 0 ${W} ${H + 20}" role="img" aria-label="Ejercicios de los últimos siete días"><line x1="0" x2="${W}" y1="${gy}" y2="${gy}" class="wgoal"/>${vals.map((v, i) => { const h = v.n ? Math.max(6, (v.n / mx) * (H - 6)) : 4, x = i * (bw + gap); return `<rect x="${x.toFixed(1)}" y="${(H - h).toFixed(1)}" width="${bw}" height="${h.toFixed(1)}" rx="7" class="${v.n >= g ? "wfull" : v.t ? "wtoday" : "wbar"}"/><text x="${(x + bw / 2).toFixed(1)}" y="${H + 16}" text-anchor="middle" class="wlbl${v.t ? " on" : ""}">${v.l}</text>`; }).join("")}</svg>`;
  }
  const LISTEN_TOOLS = [["eco", "Eco", "repetí de memoria"], ["num", "Números", "precios, horas y fechas"], ["leer", "Un texto", "escuchá y respondé"], ["spell", "Deletreo", "letras, nombres y mails"], ["oido", "Pares de sonidos", "ship o sheep"]];
  const doyNow = () => Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0)) / DAYMS);
  function planConv(doy) {
    const k = doy % 3;
    if (k === 0 && PL.MISSIONS.length) { const ms = PL.MISSIONS, m = ms.find((x) => !(ST.convs || {})[x.id]) || ms[doy % ms.length]; return { label: "Misión · " + m.title, go: { name: "mision", id: m.id } }; }
    if (k === 1 || !PL.KINDS.length) { const sc = CV.SCENES[new Date().getDate() % CV.SCENES.length]; return { label: "Charla · " + sc.title, go: { name: "conv", id: sc.id } }; }
    const kd = PL.KINDS[doy % PL.KINDS.length], cx = kd.ctx[Math.floor(doy / PL.KINDS.length) % kd.ctx.length];
    return { label: kd.name + " · " + cx.t, go: { name: "conv", id: "gen:" + kd.id + ":" + cx.id } };
  }
  function planItems() {
    const t = today(), P = pathState(), due = bookDue().length, doy = doyNow(), lt = LISTEN_TOOLS[doy % LISTEN_TOOLS.length], cv = planConv(doy);
    const items = [
      { ic: I.mouth, t: "Pronunciación", s: P.next ? "Paso siguiente · " + P.next.title : "Repasá un sonido", n: t.pron, of: 10, go: P.next ? Object.assign({ from: { name: "hoy" } }, P.next.go) : { name: "sonidos" } },
      { ic: I.ear, t: "Escucha", s: lt[1] + " · " + lt[2], n: t.ear, of: 5, go: lt[0] === "oido" ? { name: "oido", id: "mix", from: { name: "hoy" } } : { name: lt[0], from: { name: "hoy" } } },
      { ic: I.chat, t: "Conversación", s: cv.label, n: t.conv, of: 1, go: cv.go }
    ];
    if (due || t.rep) items.push({ ic: I.book, t: "Repaso", s: due ? due + (due === 1 ? " frase de tu cuaderno" : " frases de tu cuaderno") : "Cuaderno al día", n: due ? 0 : 1, of: 1, go: { name: "repaso", fresh: true } });
    return items;
  }
  /* ---------- PROGRESO ---------- */
  function guideM(id) {
    const g = SND.GUIDES[id]; if (!g) return null;
    const v = [earPairs(id) ? earAcc(id) : null, g.drill ? acc(g.drill) : null].filter((x) => x != null);
    if (!v.length) return ST.seen && ST.seen[id] ? 0 : null;
    return Math.round(v.reduce((a, b) => a + b, 0) / v.length);
  }
  const mCls = (a) => (a == null ? "nil" : a >= 75 ? "good" : a >= 50 ? "mid" : "bad");
  function vProgreso() {
    const L = lvlOf(ST.xp || 0), days = [], d = new Date(); d.setDate(d.getDate() - 27);
    for (let i = 0; i < 28; i++) { days.push(ST.days[dkey(d)] || 0); d.setDate(d.getDate() + 1); }
    const total = Object.values(ST.days).reduce((a, b) => a + b, 0), dg = (ST.diags || []).slice(0, 10).map((x) => x.overall).reverse(), last = (ST.diags || [])[0];
    const rows = D.CONTRASTS.map((c) => ({ c, a: acc(c.id) }));
    const got = ST.medals || [];
    app.innerHTML = `<div class="screen stack">${header("Progreso", "Tu avance", true)}
      <section class="card"><div class="row" style="justify-content:space-between;flex-wrap:nowrap"><div style="min-width:0"><p class="eyebrow">Nivel ${L.n}</p><h2>${(ST.xp || 0).toLocaleString("es-AR")} puntos</h2></div><span class="pill acc">${L.b - (ST.xp || 0)} para el ${L.n + 1}</span></div>
        <div class="progress"><i style="width:${Math.max(2, L.pct)}%"></i></div>
        <div class="stats"><div class="stat"><b>${streak()}</b><span>días seguidos</span></div><div class="stat"><b>${bestStreak()}</b><span>mejor racha</span></div><div class="stat"><b>${total}</b><span>ejercicios</span></div></div>
        <div class="stats"><div class="stat"><b>${convTotal()}</b><span>charlas</span></div><div class="stat"><b>${(ST.book || []).length}</b><span>frases en el cuaderno</span></div><div class="stat"><b>${Object.keys(ST.days).length}</b><span>días practicados</span></div></div>
        <p class="tiny">Últimas cuatro semanas</p><div class="cal">${days.map((n) => `<i class="${n >= goalN() ? "on full" : n ? "on" : ""}"></i>`).join("")}</div></section>
      ${progExtraHTML()}
      <section class="card"><h3>Tu conversación</h3>${last ? `<p class="small muted">Último diagnóstico: <b>${esc(last.level)}</b> en «${esc(last.title)}», ${last.overall} puntos.</p>${sparkSVG(dg)}` : `<p class="small muted">Terminá una charla o una misión y vas a ver acá tu nivel estimado y cómo evoluciona.</p>`}<button class="btn sm" data-go="charla">${I.chat} Charlar</button></section>
      <section class="card"><h3>Mapa de sonidos</h3><p class="small muted">Cada sonido según tu oído y tus pares. Tocá uno para practicarlo.</p>
        <div class="smap">${Object.keys(SND.GUIDES).map((id) => { const a = guideM(id); return `<button class="stile ${mCls(a)}" data-guia="${id}"><b>${esc(badgeOf(id))}</b><span>${a == null ? "Nuevo" : a + "%"}</span></button>`; }).join("")}</div>
        <div class="legend"><span><i class="good"></i>Bien</span><span><i class="mid"></i>En camino</span><span><i class="bad"></i>A trabajar</span><span><i class="nil"></i>Sin datos</span></div></section>
      <section class="card"><div class="row" style="justify-content:space-between"><h3>Medallas</h3><span class="pill acc">${got.length} de ${MEDALS.length}</span></div>
        <div class="medals">${MEDALS.map((m) => { const on = got.includes(m[0]); return `<div class="medal${on ? " on" : ""}"><span class="mic2">${I[m[4]] || I.spark}</span><b>${esc(m[1])}</b><span>${esc(m[2])}</span></div>`; }).join("")}</div></section>
      <section class="card"><h3>Precisión por par de sonidos</h3><div class="bars">${rows.map((r) => `<div class="bar"><div class="stack" style="gap:4px"><div class="lbl"><span>${esc(r.c.name)}</span><span class="muted">${r.c.ex}</span></div><div class="meter"><i style="width:${r.a == null ? 0 : r.a}%;background:${r.a == null ? "var(--line)" : r.a >= 75 ? "var(--good)" : r.a >= 50 ? "var(--mid)" : "var(--bad)"}"></i></div></div><b style="text-align:right;font-variant-numeric:tabular-nums">${r.a == null ? "–" : r.a + "%"}</b></div>`).join("")}</div>
        <p class="tiny">Según tus últimos 20 intentos de cada sonido, en pares y frases.</p></section>
      <button class="btn" data-go="ajustes">${I.gear} Ajustes</button></div>`;
    wireNav();
    $$("[data-guia]").forEach((b) => (b.onclick = () => go({ name: "guia", id: b.getAttribute("data-guia"), from: { name: "progreso" } })));
  }

  /* ---------- AJUSTES ---------- */
  function applyTheme() {
    const t = ST.settings.theme, root = document.documentElement;
    if (t === "light" || t === "dark") root.setAttribute("data-theme", t); else root.removeAttribute("data-theme");
    const col = t === "dark" ? "#0D131B" : t === "light" ? "#F3F6F8" : null;
    $$('meta[name="theme-color"]').forEach((m) => { if (!m.dataset.orig) m.dataset.orig = m.getAttribute("content"); m.setAttribute("content", col || m.dataset.orig); });
  }
  async function exportData() {
    const data = JSON.stringify({ app: "voz", v: 3, at: new Date().toISOString(), data: ST });
    const name = "voz-progreso-" + dkey(new Date()) + ".json";
    try {
      const f = new File([data], name, { type: "application/json" });
      if (navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f], title: "Copia de Voz" }); return; }
    } catch (e) { if (e && e.name === "AbortError") return; }
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([data], { type: "application/json" })); a.download = name;
    document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
    toast("Copia guardada en Descargas.");
  }
  function importData(file) {
    const fr = new FileReader();
    fr.onload = () => {
      try {
        const o = JSON.parse(fr.result), d = o && o.data;
        if (!o || o.app !== "voz" || !d || !d.settings || !d.days) throw new Error("x");
        ST = Object.assign(JSON.parse(JSON.stringify(DEF)), d); ST.settings = Object.assign({}, DEF.settings, d.settings);
        save(); applyTheme(); toast("Progreso recuperado."); render();
      } catch (e) { toast("Ese archivo no es una copia de Voz."); }
    };
    fr.readAsText(file);
  }
  function vAjustes() {
    const S = ST.settings, want = S.accent === "UK" ? /en[-_]GB/i : /en[-_]US/i;
    if (!TTS.voices.length) TTS.init();
    const voices = TTS.voices.filter((v) => want.test(v.lang)).slice(0, 24);
    const seg = (attr, opts, cur) => `<div class="seg" role="group">${opts.map(([k, l]) => `<button ${attr}="${k}" aria-pressed="${String(cur) === String(k)}">${l}</button>`).join("")}</div>`;
    app.innerHTML = `<div class="screen stack">${header("Ajustes", "Voz, reconocedor y datos", true)}
      <section class="card"><h3>Reconocedor</h3>${seg("data-model", Object.keys(MODELS).map((k) => [k, MODELS[k].name]), S.model)}
        <p class="small muted">${esc(MODELS[S.model].desc)} Ocupa unos ${MODELS[S.model].mb} MB.</p></section>
      <section class="card"><h3>Voz modelo</h3>${seg("data-accent", [["US", "Estadounidense"], ["UK", "Británica"]], S.accent)}
        ${seg("data-rate", [[0.75, "Pausada"], [0.9, "Normal"], [1, "Natural"]], S.rate)}
        <p class="small muted">Voz de tu teléfono para los ejemplos. En las charlas cada persona mantiene su propia voz.</p>
        <div class="list voices">${[["", "Automática", "La mejor que encuentre"]].concat(voices.map((v) => [v.name, v.name, v.localService === false ? "En línea" : "En el teléfono"])).map(([k, n, sub]) => `<button class="item vitem" data-voice="${esc(k)}" aria-pressed="${(S.voice || "") === k}"><span class="badge">${(S.voice || "") === k ? I.check : I.speaker}</span><span style="min-width:0"><span class="t">${esc(n)}</span><br><span class="s">${esc(sub)}</span></span><span></span></button>`).join("")}</div>
        ${!voices.length ? `<p class="small muted">Este navegador no muestra la lista de voces. Se usa la automática.</p>` : ""}
        <p class="tiny">En iPhone podés bajar voces más naturales en Ajustes › Accesibilidad › Contenido leído › Voces. Las «mejoradas» y «premium» suenan mucho mejor.</p>
        <button class="btn sm" data-say="Hi! This is how the model voice sounds. Can you hear me clearly?">${I.speaker} Probar voz</button></section>
      <section class="card"><h3>Meta diaria</h3>${seg("data-goal", [[10, "Suave · 10"], [20, "Normal · 20"], [40, "Intensa · 40"]], goalN())}<p class="small muted">Ejercicios por día. Se ve en el anillo de Hoy y en tu semana.</p></section>
      <section class="card"><h3>Apariencia</h3>${seg("data-thm", [["auto", "Automática"], ["light", "Clara"], ["dark", "Oscura"]], S.theme || "auto")}</section>
      <section class="card"><h3>Charlas</h3>${seg("data-showtext", [["1", "Ver el texto"], ["0", "Solo escuchar"]], S.showText === false ? "0" : "1")}
        <p class="small muted">Con «Solo escuchar» el texto de la otra persona aparece cuando lo tocás. Entrena el oído.</p>
        ${seg("data-hands", [["0", "Tocar para hablar"], ["1", "Manos libres"]], S.handsfree ? "1" : "0")}
        <p class="small muted">Con «Manos libres» el micrófono se abre solo cuando te toca hablar, como en una llamada.</p></section>
      <section class="card"><h3>Charla libre con Claude</h3>
        ${aiKey() ? `<p class="small muted">Clave guardada en este teléfono, termina en «${esc(aiKey().slice(-4))}».</p>${seg("data-aimodel", Object.keys(AI_MODELS).map((k) => [k, AI_MODELS[k].name]), S.aiModel || "fast")}
          <p class="small muted">«Rápido» contesta antes. «Mejor» corrige con más detalle y cuesta un poco más.</p><button class="btn sm" data-act="delkey">${I.close} Borrar la clave</button>` : `<p class="small muted">Sin clave. Se activa desde Charlá.</p><button class="btn sm" data-go="ia">${I.key} Configurar</button>`}</section>
      <section class="card"><h3>Tamaño de letra</h3>${seg("data-zoom", [[1, "Normal"], [1.1, "Grande"], [1.2, "Muy grande"]], +S.zoom || 1)}</section>
      <section class="card"><h3>Vibración</h3>${seg("data-hap", [["1", "Con vibración"], ["0", "Sin vibración"]], S.haptics === false ? "0" : "1")}<p class="small muted">Una vibración corta al acertar y otra doble al errar, en los teléfonos que vibran.</p></section>
      <section class="card"><h3>Recordatorio diario</h3><p class="small muted">Se suma a tu calendario y te avisa todos los días a la hora que elijas.</p><div class="row"><select id="remh" class="sel" aria-label="Hora del recordatorio">${[7, 8, 9, 12, 13, 18, 19, 20, 21, 22].map((h) => `<option value="${h}" ${h === (S.remh || 19) ? "selected" : ""}>${h}:00</option>`).join("")}</select><button class="btn" data-act="reminder">${I.bell || I.flame} Agregar al calendario</button></div></section>
      <section class="card"><h3>Micrófono</h3>${micTestHTML()}</section>
      <section class="card"><h3>Copia de seguridad</h3><p class="small muted">Guardá tu progreso en un archivo para no perderlo si cambiás de teléfono o se borran los datos del navegador.</p>
        <div class="row"><button class="btn" data-act="export">${I.down} Guardar copia</button><button class="btn" data-act="import">${I.retry} Recuperar copia</button></div><input type="file" id="impfile" accept="application/json,.json" hidden></section>
      <section class="card flat"><h3>Borrar progreso</h3><p class="small muted">Borra rachas, puntos, puntajes, cuaderno e historial de este teléfono.</p><button class="btn sm" data-act="reset">Borrar todo</button></section>
      <button class="btn sm ghost" data-act="onb">Ver la bienvenida de nuevo</button><p class="tiny">Voz 4 · Ruta de inglés. El reconocimiento usa Whisper de OpenAI corriendo en tu teléfono.</p></div>`;
    wireNav(view.from || { name: "hoy" });
    const set = (k, v) => { ST.settings[k] = v; save(); render(); };
    $$("[data-model]").forEach((b) => (b.onclick = () => { ST.settings.model = b.getAttribute("data-model"); save(); if (Eng.w) { Eng.w.terminate(); Eng.w = null; } Eng.main = null; Eng.status = "idle"; Eng.ready = null; render(); Eng.cached().then((c) => { if (c) Eng.start(); }); }));
    $$("[data-accent]").forEach((b) => (b.onclick = () => { ST.settings.voice = ""; set("accent", b.getAttribute("data-accent")); }));
    $$("[data-rate]").forEach((b) => (b.onclick = () => set("rate", +b.getAttribute("data-rate"))));
    $$("[data-voice]").forEach((b) => (b.onclick = () => { ST.settings.voice = b.getAttribute("data-voice"); save(); TTS.say("Hi! This is how I sound."); render(); }));
    $$("[data-goal]").forEach((b) => (b.onclick = () => set("goal", +b.getAttribute("data-goal"))));
    $$("[data-thm]").forEach((b) => (b.onclick = () => { ST.settings.theme = b.getAttribute("data-thm"); save(); applyTheme(); render(); }));
    $$("[data-showtext]").forEach((b) => (b.onclick = () => set("showText", b.getAttribute("data-showtext") === "1")));
    $$("[data-hands]").forEach((b) => (b.onclick = () => set("handsfree", b.getAttribute("data-hands") === "1")));
    $$("[data-aimodel]").forEach((b) => (b.onclick = () => set("aiModel", b.getAttribute("data-aimodel"))));
    const dk = $("[data-act=delkey]"); if (dk) dk.onclick = () => { try { localStorage.removeItem(AIK); } catch (e) {} AI = null; toast("Clave borrada."); render(); };
    $("[data-act=export]").onclick = () => exportData();
    $$("[data-zoom]").forEach((b) => (b.onclick = () => { ST.settings.zoom = +b.getAttribute("data-zoom"); save(); applyZoom(); render(); }));
    $$("[data-hap]").forEach((b) => (b.onclick = () => { ST.settings.haptics = b.getAttribute("data-hap") === "1"; save(); if (ST.settings.haptics && navigator.vibrate) navigator.vibrate(18); render(); }));
    $("[data-act=reminder]").onclick = () => { const h = +$("#remh").value; ST.settings.remh = h; save(); saveReminder(h); };
    bindMicTest();
    const ob = $("[data-act=onb]"); if (ob) ob.onclick = () => go({ name: "bienvenida", step: 0 });
    const fi = $("#impfile"); $("[data-act=import]").onclick = () => fi.click();
    fi.onchange = () => { if (fi.files && fi.files[0]) importData(fi.files[0]); };
    const rb = $("[data-act=reset]");
    rb.onclick = () => {
      if (rb.dataset.armed) { const keep = ST.settings; ST = JSON.parse(JSON.stringify(DEF)); ST.settings = keep; ST.xp = 0; ST.medals = []; save(); toast("Progreso borrado."); render(); return; }
      rb.dataset.armed = "1"; rb.textContent = "Tocá de nuevo para confirmar"; rb.classList.add("primary");
      setTimeout(() => { if (rb.isConnected) { delete rb.dataset.armed; rb.textContent = "Borrar todo"; rb.classList.remove("primary"); } }, 4000);
    };
  }

  /* ---------- ¿CÓMO SE DICE? ---------- */
  const normEs = (s) => " " + String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9 ]+/g, " ").replace(/\s+/g, " ").trim() + " ";
  const ES_STOP = new Set("de la el los las un una unos unas y o a en que por para con es lo al del se me te mi tu su le les nos".split(" "));
  function trig(s) { const t = new Set(), x = "  " + s.trim() + " "; for (let i = 0; i < x.length - 2; i++) t.add(x.slice(i, i + 3)); return t; }
  function dice(a, b) { const A = trig(a), B = trig(b); let n = 0; A.forEach((x) => { if (B.has(x)) n++; }); return (2 * n) / Math.max(1, A.size + B.size); }
  let PH_IDX = null;
  function phIndex() {
    if (PH_IDX) return PH_IDX;
    PH_IDX = [];
    P3.PHRASES.forEach((c) => c.items.forEach((it, i) => it.es.split(" / ").forEach((v) => { const n = normEs(v.replace(/\(.*?\)/g, "")); PH_IDX.push({ c: c.id, i, n, toks: n.trim().split(" ").filter(Boolean) }); })));
    return PH_IDX;
  }
  function searchPhrases(text) {
    const q = normEs(normEs(text).replace(/ (como se dice en ingles|como se dice|como le digo|como digo|como seria|en ingles) /g, " "));
    const qt = q.trim().split(" ").filter(Boolean); if (!qt.length) return [];
    const qs = new Set(qt), stem = (w) => w.slice(0, 5), qst = new Set(qt.filter((w) => w.length > 4).map(stem));
    const best = new Map();
    phIndex().forEach((e) => {
      let w = 0, h = 0;
      e.toks.forEach((t) => { const wt = ES_STOP.has(t) ? 0.3 : 1; w += wt; if (qs.has(t) || (t.length > 4 && qst.has(stem(t)))) h += wt; });
      const content = qt.filter((x) => !ES_STOP.has(x)), cover = content.length ? content.filter((x) => e.toks.includes(x) || (x.length > 4 && e.toks.some((t) => t.length > 4 && stem(t) === stem(x)))).length / content.length : 0;
      const sc = Math.max(w ? 0.6 * (h / w) + 0.4 * cover : 0, dice(q, e.n));
      const key = e.c + ":" + e.i; if (!best.has(key) || best.get(key) < sc) best.set(key, sc);
    });
    return Array.from(best.entries()).filter((x) => x[1] >= 0.4).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([k, s]) => { const [c, i] = k.split(":"), cat = P3.PHRASES.find((x) => x.id === c); return { cat, it: cat.items[+i], s }; });
  }
  const phRow = (it, catName) => `<div class="hitem phrase"><div class="grow"><p class="small muted">${esc(it.es)}</p><p class="bt">${esc(it.en)}</p>${it.n ? `<p class="small pnote">${esc(it.n)}</p>` : ""}${catName ? `<p class="tiny">${esc(catName)}</p>` : ""}</div><div class="hbtns"><button class="mini" data-say="${esc(it.en)}" aria-label="Escuchar">${I.speaker}</button><button class="mini" data-say="${esc(it.en)}" data-slow>Lento</button><button class="mini" data-book="${esc(it.en)}" data-bookp="${esc(it.es.split(" / ")[0])}" aria-label="Guardar en el cuaderno">${I.book}</button><button class="mini acc" data-decir="${esc(it.en)}" data-keep="como:all" aria-label="Decilo">${I.mic}</button></div></div>`;
  let COMO = null;
  function comoResHTML() {
    const c = COMO;
    return `<div class="saidbox"><p class="tiny">Entendí</p><p class="said">«${esc(c.es)}»</p></div>
      ${c.hits.length ? `<div class="stack"><p class="eyebrow">${c.hits[0].s >= 0.7 ? "Así lo dice un nativo" : "Lo más parecido"}</p><div class="list hard">${c.hits.map((h) => phRow(h.it, h.cat.name)).join("")}</div></div>` : ""}
      <div class="stack"><p class="eyebrow">Traducción automática</p>${c.en == null ? `<p class="small muted row" style="gap:8px"><span class="spin" style="color:var(--accent)"></span> Traduciendo…</p>` : c.en ? `<div class="list hard">${phRow({ es: c.es, en: c.en, n: c.hits.length ? "Es literal. Si arriba hay una frase de la lista, quedate con esa." : "Es literal y puede tener errores. Si suena rara, probá decirlo con otras palabras." })}</div>` : `<p class="small muted">No salió una traducción. Probá con una frase más corta.</p>`}</div>`;
  }
  function vComo() {
    const cat = P3.PHRASES.find((c) => c.id === view.cat) || null;
    app.innerHTML = `<div class="screen stack">${header("¿Cómo se dice?", "Del castellano al inglés natural", true)}${engineCard()}
      <section class="card"><p class="hint">Decí en castellano lo que querés decir, como te salga. Por ejemplo «¿cómo pido la cuenta?», «me queda grande» o «estoy a full».</p>${stageHTML("Tocá y hablá en castellano")}<div id="comores" class="stack">${COMO ? comoResHTML() : ""}</div></section>
      <section class="stack"><h3>Por situación</h3><div class="wchips">${P3.PHRASES.map((c) => `<button class="chip" data-pcat="${c.id}" aria-pressed="${!!cat && cat.id === c.id}">${esc(c.name)}</button>`).join("")}</div></section>
      ${cat ? `<section class="stack" id="catlist"><h3>${esc(cat.name)} <span class="tiny">${cat.items.length}</span></h3><div class="list hard">${cat.items.map((it) => phRow(it)).join("")}</div></section>` : `<p class="small muted">Elegí una situación para ver las frases, o decí la tuya.</p>`}
    </div>`;
    wireNav(view.from || { name: "frases" });
    $$("[data-pcat]").forEach((b) => (b.onclick = () => { view.cat = view.cat === b.getAttribute("data-pcat") ? null : b.getAttribute("data-pcat"); render(); const l = $("#catlist"); if (l) l.scrollIntoView({ behavior: "smooth", block: "start" }); }));
    bindStage("sentence", async (audio) => {
      const box = $("#comores");
      const r = await Eng.run("es", { audio });
      if (!box.isConnected) return;
      if (r.silent || !r.es) { box.innerHTML = `<p class="err">No te escuché. Probá de nuevo, más cerca del teléfono.</p>`; return; }
      const mine = { es: r.es, en: null, hits: searchPhrases(r.es) }; COMO = mine;
      box.innerHTML = comoResHTML(); bindCommon(box);
      box.scrollIntoView({ behavior: "smooth", block: "nearest" });
      Eng.run("tr", {}).then((t) => { mine.en = (t && t.en) || ""; }).catch(() => { mine.en = ""; }).then(() => { const b2 = $("#comores"); if (COMO === mine && b2) { b2.innerHTML = comoResHTML(); bindCommon(b2); } });
    }, "Tocá y hablá en castellano");
  }

  /* ---------- ECO: escuchá y repetí de memoria ---------- */
  const ECO_LV = ["Frases cortas, de 3 a 5 palabras", "De 6 a 7 palabras", "De 8 a 9 palabras", "De 10 a 12 palabras", "De 13 palabras o más"];
  let ECO_POOL = null;
  function ecoPool() {
    if (ECO_POOL) return ECO_POOL;
    const seen = new Set(), out = [[], [], [], [], []];
    const add = (s) => {
      s = String(s || "").replace(/\s+/g, " ").trim();
      if (!s || /[{}…_<>]/.test(s) || !/^[A-Z"']/.test(s) || !/[.!?]$/.test(s)) return;
      const k = s.toLowerCase(); if (seen.has(k)) return;
      const n = s.split(" ").length; if (n < 3 || n > 20) return;
      seen.add(k); out[n <= 5 ? 0 : n <= 7 ? 1 : n <= 9 ? 2 : n <= 12 ? 3 : 4].push(s);
    };
    const split = (t) => String(t || "").split(/(?<=[.!?])\s+/).forEach(add);
    D.SHADOW.forEach(add); D.SERIES.forEach((x) => x.s.forEach(add));
    CV.SCENES.forEach((sc) => Object.keys(sc.turns).forEach((k) => { const t = sc.turns[k]; (Array.isArray(t.say) ? t.say : [t.say]).forEach(split); (t.model || []).forEach(add); }));
    P3.READ.forEach((r) => split(r.text));
    ECO_POOL = out; return out;
  }
  const ecoSt = () => (ST.eco = ST.eco || { lv: 1, max: 1, n: 0, ok: 0, prog: {} });
  function ecoNew(lv) {
    const pool = ecoPool()[lv - 1], last = view.item && view.item.text; let t = pick(pool);
    for (let k = 0; k < 5 && t === last; k++) t = pick(pool);
    return { lv, text: t, plays: 0, done: false, voice: { tone: Math.random() < 0.5 ? "f" : "m", accent: Math.random() < 0.6 ? "US" : "UK" } };
  }
  function vEco() {
    const E = ecoSt(), lvWant = Math.min(view.lv || E.lv, E.max);
    if (!view.item || view.item.lv !== lvWant) view.item = ecoNew(lvWant);
    const it = view.item, lv = it.lv, prog = E.prog[lv] || 0, MAXP = 3;
    app.innerHTML = `<div class="screen stack">${header("Eco", "Nivel " + lv + " · " + ECO_LV[lv - 1], true)}${engineCard()}
      <div class="lvrow"><span class="eyebrow">Nivel</span><div class="lvchips">${[1, 2, 3, 4, 5].map((n) => `<button class="chip${n > E.max ? " lock" : ""}" data-lv="${n}" aria-pressed="${n === lv}" aria-label="Nivel ${n}${n > E.max ? ", bloqueado" : ""}" ${n > E.max ? "disabled" : ""}>${n > E.max ? I.key : n}</button>`).join("")}</div></div>
      <section class="card"><p class="hint">Escuchá sin leer y repetí la frase entera, con la misma música. Tenés ${MAXP} escuchas.</p>
        <div class="dots" aria-label="${prog} de 5 en este nivel">${[0, 1, 2, 3, 4].map((i) => `<i class="${i < prog ? "done" : ""}"></i>`).join("")}</div>
        <div class="row" style="justify-content:center"><button class="btn primary" data-act="play" ${it.plays >= MAXP ? "disabled" : ""}>${I.speaker} Escuchar <span class="pcnt">${it.plays}/${MAXP}</span></button><button class="btn" data-act="slow" ${it.plays >= MAXP ? "disabled" : ""}>Lento</button></div>
        <p class="ecotext" id="ecotext" aria-label="${it.done ? "" : "Frase oculta"}">${it.done ? esc(it.text) : it.text.split(" ").map((w) => `<i style="width:${(0.5 + w.length * 0.48).toFixed(2)}em"></i>`).join("")}</p>
        ${stageHTML("Tocá y repetí")}</section>
      <section class="card" id="resultcard" hidden><div class="stack" id="result"></div><div class="row"><button class="btn primary" id="nextbtn">Otra frase ${I.next}</button></div></section></div>`;
    wireNav(view.from || { name: "escucha" });
    const play = (slow) => {
      if (it.plays >= MAXP) return;
      it.plays++; TTS.say(it.text, slow ? 0.6 : null, Object.assign({ whole: true }, it.voice));
      const c = $("[data-act=play] .pcnt"); if (c) c.textContent = it.plays + "/" + MAXP;
      if (it.plays >= MAXP) $$("[data-act=play],[data-act=slow]").forEach((x) => (x.disabled = true));
    };
    $("[data-act=play]").onclick = () => play(false);
    $("[data-act=slow]").onclick = () => play(true);
    $$("[data-lv]").forEach((b) => (b.onclick = () => { const n = +b.getAttribute("data-lv"); if (n > E.max) return; view.lv = n; E.lv = n; save(); view.item = ecoNew(n); render(); }));
    $("#nextbtn").onclick = () => { view.item = ecoNew(lv); render(); window.scrollTo(0, 0); setTimeout(() => { const p = $("[data-act=play]"); if (p && view.name === "eco") p.click(); }, 250); };
    bindStage("shadow", async (audio) => {
      const r = await analyzeSentence(audio, it.text);
      const card = $("#resultcard");
      if (r.silent) { $("#result").innerHTML = `<p class="err">No te escuché. Probá de nuevo.</p>`; card.hidden = false; return; }
      it.done = true;
      const got = r.words.filter((w) => w.s >= 40).length, pass = r.overall >= 65;
      E.n++; if (pass) { E.ok++; E.prog[lv] = Math.min(5, (E.prog[lv] || 0) + 1); }
      let unlocked = false; if (pass && E.prog[lv] >= 5 && lv === E.max && lv < 5) { E.max = lv + 1; unlocked = true; }
      logHist("eco", r.overall);
      const T = $("#ecotext"); if (T) T.innerHTML = r.words.map((w) => `<span class="${wordClass(w.s)}">${esc(w.w)}</span>`).join(" ");
      $("#result").innerHTML = `<div class="verdict ${pass ? "good" : got >= r.words.length * 0.6 ? "mid" : "bad"}"><strong>${pass ? (unlocked ? "¡Nivel " + (lv + 1) + " desbloqueado!" : "¡Eco logrado!") : "Todavía no"}</strong><span>Captaste ${got} de ${r.words.length} palabras.${pass ? " Llevás " + E.prog[lv] + " de 5 en este nivel." : " Escuchala con el texto a la vista, repetila y pasá a otra."}</span></div>` + sentenceResultHTML(r);
      fillHeard(); card.hidden = false; bindCommon(card); card.scrollIntoView({ behavior: "smooth", block: "start" });
    }, "Tocá y repetí");
  }

  /* ---------- NÚMEROS: precios, horas, fechas, años, teléfonos ---------- */
  const ONES = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split(" ");
  const TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];
  function nw(n) {
    n = Math.floor(n);
    if (n < 20) return ONES[n];
    if (n < 100) return TENS[Math.floor(n / 10)] + (n % 10 ? "-" + ONES[n % 10] : "");
    if (n < 1000) return ONES[Math.floor(n / 100)] + " hundred" + (n % 100 ? " and " + nw(n % 100) : "");
    if (n < 1e6) return nw(Math.floor(n / 1000)) + " thousand" + (n % 1000 ? (n % 1000 < 100 ? " and " : " ") + nw(n % 1000) : "");
    return nw(Math.floor(n / 1e6)) + " million" + (n % 1e6 ? " " + nw(n % 1e6) : "");
  }
  const ORDS = { 1: "first", 2: "second", 3: "third", 5: "fifth", 8: "eighth", 9: "ninth", 12: "twelfth", 20: "twentieth", 30: "thirtieth" };
  function ordW(n) { if (ORDS[n]) return ORDS[n]; if (n < 20) return ONES[n] + "th"; const t = Math.floor(n / 10), u = n % 10; return u ? TENS[t] + "-" + ordW(u) : TENS[t].replace(/y$/, "ieth"); }
  const ordS = (n) => n + (n % 100 >= 11 && n % 100 <= 13 ? "th" : ["th", "st", "nd", "rd"][n % 10] || "th");
  function yearW(y) { if (y >= 2000 && y < 2010) return "two thousand" + (y % 10 ? " " + ONES[y % 10] : ""); const a = Math.floor(y / 100), b = y % 100; return nw(a) + " " + (b === 0 ? "hundred" : b < 10 ? "oh " + ONES[b] : nw(b)); }
  const MONTHS = "January February March April May June July August September October November December".split(" ");
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const teenSwap = (n) => (n >= 13 && n <= 19 ? (n - 10) * 10 : n >= 30 && n <= 90 && n % 10 === 0 ? n / 10 + 10 : null);
  const commas = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  function four(t, cands, gen) { const out = [t]; cands.concat(Array.from({ length: 12 }, gen)).forEach((c) => { if (c != null && !out.includes(c) && out.length < 4) out.push(c); }); return shuffle(out); }
  const NUMK = {
    price() {
      const cur = pick(["$", "$", "€", "£"]), name = { "$": "dollars", "€": "euros", "£": "pounds" }[cur];
      const d = pick([rnd(13, 19), pick([20, 30, 40, 50, 60, 70, 80, 90]), rnd(2, 12), rnd(21, 99)]), c = pick([99, 50, 95, 25, 49, 75, 15, 0]);
      const sh = (dd, cc) => cur + dd + (cc ? "." + String(cc).padStart(2, "0") : "");
      const say = !c ? nw(d) + " " + name : Math.random() < 0.6 ? nw(d) + " " + nw(c) : cur === "£" ? nw(d) + " pounds " + nw(c) : nw(d) + " " + name + " and " + nw(c) + " cents";
      const ts = teenSwap(d), tc = teenSwap(c);
      return { k: "price", show: sh(d, c), say, form: !c ? nw(d) + " " + name : nw(d) + " " + nw(c), opts: four(sh(d, c), [ts && sh(ts, c), tc && sh(d, tc), sh(d, c ? 0 : 50), sh(d + 1, c)], () => sh(rnd(2, 99), c)) };
    },
    time() {
      const h = rnd(1, 12), m = pick([0, 5, 10, 15, 20, 30, 40, 45, 50, 15, 45, 30]), nx = h % 12 + 1, sh = (hh, mm) => hh + ":" + String(mm).padStart(2, "0");
      let say;
      if (m === 0) say = nw(h) + " o'clock";
      else if (Math.random() < 0.5) say = nw(h) + " " + (m < 10 ? "oh " + nw(m) : nw(m));
      else say = m === 15 ? "a quarter past " + nw(h) : m === 30 ? "half past " + nw(h) : m === 45 ? "a quarter to " + nw(nx) : m < 30 ? nw(m) + " past " + nw(h) : nw(60 - m) + " to " + nw(nx);
      const pv = h === 1 ? 12 : h - 1;
      return { k: "time", show: sh(h, m), say, form: m === 0 ? nw(h) + " o'clock" : nw(h) + " " + (m < 10 ? "oh " + nw(m) : nw(m)), opts: four(sh(h, m), [sh(h, 60 - m === 60 ? 30 : 60 - m), m === 45 ? sh(nx, 45) : m === 15 ? sh(pv, 15) : sh(nx, m), sh(h, m === 30 ? 0 : 30), teenSwap(m) && teenSwap(m) < 60 ? sh(h, teenSwap(m)) : null], () => sh(rnd(1, 12), pick([0, 15, 30, 45, 10, 50]))) };
    },
    date() {
      const mo = rnd(0, 11), dd = pick([1, 2, 3, 4, 5, 8, 9, 12, 13, 14, 15, 20, 21, 22, 23, 30]), d = mo === 1 && dd > 28 ? 28 : dd, sh = (m, x) => MONTHS[m] + " " + ordS(x);
      const say = Math.random() < 0.5 ? MONTHS[mo] + " " + ordW(d) : "the " + ordW(d) + " of " + MONTHS[mo];
      const near = { 5: 6, 6: 5, 2: 4, 4: 2, 0: 1, 1: 0, 8: 9, 9: 8, 10: 11, 11: 10, 3: 2, 7: 6 };
      const swap = d < 10 ? d + 10 : d >= 13 && d <= 19 ? d - 10 : d === 30 ? 13 : d === 20 ? 12 : d - 10;
      return { k: "date", show: sh(mo, d), say, form: MONTHS[mo] + " " + ordW(d), opts: four(sh(mo, d), [sh(mo, swap), sh(near[mo], d), d === 3 || d === 13 ? sh(mo, mo === 1 ? 23 : 30) : sh(mo, d === 1 ? 21 : d + 1)], () => sh(rnd(0, 11), rnd(1, 28))) };
    },
    year() {
      const y = pick([rnd(1950, 1999), rnd(2000, 2009), rnd(2010, 2030), rnd(1960, 1999)]), b = y % 100;
      const flip = Math.floor(y / 100) * 100 + (b % 10) * 10 + Math.floor(b / 10), ts = teenSwap(b);
      return { k: "year", show: String(y), say: yearW(y), form: yearW(y), opts: four(String(y), [ts != null ? String(Math.floor(y / 100) * 100 + ts) : null, flip !== y ? String(flip) : null, String(y + 10), String(y - 1)], () => String(rnd(1950, 2030))) };
    },
    phone() {
      const digs = Array.from({ length: 7 }, () => rnd(0, 9)), sh = (a) => a.slice(0, 3).join("") + " " + a.slice(3).join("");
      const sayD = (x) => (x === 0 ? "oh" : ONES[x]), say = digs.slice(0, 3).map(sayD).join(" ") + ", " + digs.slice(3).map(sayD).join(" ");
      const sim = { 5: 9, 9: 5, 3: 2, 2: 3, 1: 7, 7: 1, 6: 8, 8: 6, 0: 4, 4: 0 };
      const mut = () => { const a = digs.slice(), i = rnd(0, 6); a[i] = Math.random() < 0.7 ? sim[a[i]] : rnd(0, 9); return sh(a); };
      const sw = () => { const a = digs.slice(), i = rnd(3, 5); [a[i], a[i + 1]] = [a[i + 1], a[i]]; return sh(a); };
      return { k: "phone", show: sh(digs), say, form: say.replace(",", ""), opts: four(sh(digs), [mut(), sw(), mut()], mut) };
    },
    big() {
      const n = pick([rnd(13, 19) * 1000, pick([30, 40, 50, 60, 70, 80, 90]) * 1000, rnd(11, 99) * 100 + pick([0, 50]), rnd(2, 9) * 100000, rnd(1, 9) * 1000000 + pick([0, 500000]), rnd(101, 999)]);
      const say = n >= 1e6 && n % 1e6 === 500000 ? nw(Math.floor(n / 1e6)) + " point five million" : nw(n);
      const t = Math.floor(n / 1000), ts = n >= 13000 && n < 100000 && n % 1000 === 0 ? teenSwap(t) : null;
      return { k: "big", show: commas(n), say, form: say, opts: four(commas(n), [ts != null ? commas(ts * 1000) : null, commas(n * 10), commas(Math.round(n / 10)), commas(n + (n >= 1000 ? 1000 : 10))], () => commas(rnd(2, 99) * 1000)) };
    }
  };
  const NUM_CATS = [["mix", "Todo"], ["price", "Precios"], ["time", "Horas"], ["date", "Fechas"], ["year", "Años"], ["phone", "Teléfonos"], ["big", "Cantidades"]];
  const NUM_TIP = { price: "Los precios se dicen de a dos números: $14.99 es «fourteen ninety-nine». Ojo con -teen (fourTEEN, acento al final) y -ty (FORty, acento al principio).", time: "Hay dos formas: «seven forty-five» o «a quarter to eight». «Half past seven» es 7:30 y «ten to eight», 7:50.", date: "Los días se dicen como ordinales: the first, the second, the third, the twentieth. Se escribe «March 3rd» y se dice «March third» o «the third of March».", year: "Los años se dicen de a dos cifras: 1998 es «nineteen ninety-eight» y 2015, «twenty fifteen». Entre 2000 y 2009: «two thousand eight».", phone: "Los teléfonos se dicen dígito por dígito y el cero suele ser «oh». Se agrupan con una pausa.", big: "Mil es «a thousand» y un millón, «a million». En inglés la coma separa miles y el punto, decimales: 2.5 million es «two point five million»." };
  function numItem(k) { const kk = k === "mix" ? pick(["price", "price", "time", "date", "year", "phone", "big"]) : k; return NUMK[kk](); }
  function numRound(mode, k) { return { mode, k, items: Array.from({ length: mode === "say" ? 6 : 10 }, () => numItem(k)), i: 0, res: [], picked: null }; }
  function vNum() {
    const mode = view.mode || "ear", k = view.k || "mix";
    if (!view.round || view.round.mode !== mode || view.round.k !== k) view.round = numRound(mode, k);
    const R = view.round, it = R.items[R.i], S = (ST.num = ST.num || { n: 0, ok: 0, say: { n: 0, ok: 0 } });
    const top = `${header("Números", "Precios, horas, fechas y teléfonos", true)}${mode === "say" ? engineCard() : ""}
      <div class="seg" role="group" aria-label="Modo"><button data-nmode="ear" aria-pressed="${mode === "ear"}">${I.ear} Escuchá</button><button data-nmode="say" aria-pressed="${mode === "say"}">${I.mic} Decilo</button></div>
      <div class="wchips">${NUM_CATS.map(([id, l]) => `<button class="chip" data-nk="${id}" aria-pressed="${id === k}">${l}</button>`).join("")}</div>`;
    const back = view.from || { name: "escucha" };
    const bindTop = () => {
      wireNav(back);
      $$("[data-nmode]").forEach((b) => (b.onclick = () => { view.mode = b.getAttribute("data-nmode"); view.round = null; render(); }));
      $$("[data-nk]").forEach((b) => (b.onclick = () => { view.k = b.getAttribute("data-nk"); view.round = null; render(); }));
    };
    if (!it) {
      const ok = R.res.filter(Boolean).length, miss = R.items.filter((x, i) => !R.res[i]);
      app.innerHTML = `<div class="screen stack">${top}<section class="card"><p class="score">${ok}<small> /${R.items.length}</small></p><p class="muted">${mode === "say" ? "dichos con claridad" : "entendidos de oído"}</p>
        ${miss.length ? `<div class="stack"><h3>Para repasar</h3><div class="list hard">${miss.map((x) => `<div class="hitem"><div class="grow"><p class="bt">${esc(x.show)}</p><p class="small muted">${esc(x.say)}</p></div><div class="hbtns"><button class="mini" data-say="${esc(x.say)}" aria-label="Escuchar">${I.speaker}</button><button class="mini" data-say="${esc(x.say)}" data-slow>Lento</button></div></div>`).join("")}</div></div>` : `<div class="verdict good"><strong>Perfecto</strong><span>No se te escapó ninguno.</span></div>`}
        <div class="row"><button class="btn primary" data-act="again">${I.retry} Otra ronda</button></div></section></div>`;
      bindTop(); $("[data-act=again]").onclick = () => { view.round = numRound(mode, k); render(); };
      return;
    }
    const dots = `<div class="dots">${R.items.map((_, i) => `<i class="${i < R.i ? (R.res[i] ? "done" : "miss") : i === R.i ? "on" : ""}"></i>`).join("")}</div>`;
    const voice = it.voice || (it.voice = { tone: Math.random() < 0.5 ? "f" : "m", accent: Math.random() < 0.6 ? "US" : "UK" });
    const next = () => { R.i++; R.picked = null; render(); };
    if (mode === "ear") {
      app.innerHTML = `<div class="screen stack">${top}${dots}
        <section class="card ear"><p class="hint">¿Qué escuchaste?</p>
          <div class="row" style="justify-content:center"><button class="btn primary" data-act="play">${I.speaker} Escuchar</button><button class="btn" data-act="slow">Más lento</button></div>
          <div class="earopts${it.opts.some((o) => o.length > 9) ? " long" : ""}">${it.opts.map((o) => `<button class="earbtn num" data-pickn="${esc(o)}">${esc(o)}</button>`).join("")}</div>
          <div id="earres" class="stack" hidden></div></section>
        <details class="card flat"><summary class="small" style="cursor:pointer;font-weight:700">Cómo se dicen</summary><p class="small muted" style="margin-top:8px">${esc(NUM_TIP[it.k])}</p></details></div>`;
      bindTop();
      const play = (slow) => TTS.say(it.say, slow ? 0.6 : null, Object.assign({ whole: true }, voice));
      $("[data-act=play]").onclick = () => play(false);
      $("[data-act=slow]").onclick = () => play(true);
      $$("[data-pickn]").forEach((b) => (b.onclick = () => {
        if (R.picked != null) return;
        const ok = b.getAttribute("data-pickn") === it.show; R.picked = ok; R.res[R.i] = ok;
        S.n++; if (ok) S.ok++; logHist("num", ok ? 100 : 0);
        $$("[data-pickn]").forEach((x) => { x.disabled = true; x.classList.add(x.getAttribute("data-pickn") === it.show ? "right" : x === b ? "wrong" : "off"); });
        Mic.chime(ok);
        const res = $("#earres"); res.hidden = false;
        res.innerHTML = `<div class="verdict ${ok ? "good" : "bad"}"><strong>${ok ? "¡Bien!" : "Era " + esc(it.show)}</strong><span>Se dijo «${esc(it.say)}».</span></div>
          <div class="row"><button class="btn sm" data-act="again1">${I.repeat} Escuchar de nuevo</button><button class="btn primary" data-act="next">${R.i < R.items.length - 1 ? "Siguiente" : "Ver resultado"} ${I.next}</button></div>`;
        $("[data-act=again1]").onclick = () => TTS.say(it.say, 0.6, Object.assign({ whole: true }, voice));
        $("[data-act=next]").onclick = next;
        res.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }));
      setTimeout(() => { if (view.round === R && R.items[R.i] === it && R.picked == null && view.name === "num") play(false); }, 350);
      return;
    }
    app.innerHTML = `<div class="screen stack">${top}${dots}
      <section class="card"><p class="hint">Decilo en inglés, como lo diría un nativo.</p><p class="target numtarget">${esc(it.show)}</p>
        <div class="row" style="justify-content:center"><button class="btn sm ghost" data-act="how">${I.bulb} Cómo se dice</button></div><p class="repans" id="howto" hidden>${esc(it.form)}</p>
        ${stageHTML("Tocá y decilo")}</section>
      <section class="card" id="resultcard" hidden><div class="stack" id="result"></div><div class="row"><button class="btn primary" id="nextbtn">${R.i < R.items.length - 1 ? "Siguiente" : "Ver resultado"} ${I.next}</button></div></section>
      <details class="card flat"><summary class="small" style="cursor:pointer;font-weight:700">Cómo se dicen</summary><p class="small muted" style="margin-top:8px">${esc(NUM_TIP[it.k])}</p></details></div>`;
    bindTop();
    $("[data-act=how]").onclick = () => { it.peek = true; $("#howto").hidden = false; TTS.say(it.form, null, Object.assign({ whole: true }, voice)); };
    $("#nextbtn").onclick = () => { if (R.res[R.i] == null) R.res[R.i] = false; next(); };
    bindStage("sentence", async (audio) => {
      const r = await analyzeSentence(audio, it.form), card = $("#resultcard");
      if (r.silent) { $("#result").innerHTML = `<p class="err">No te escuché. Probá de nuevo.</p>`; card.hidden = false; return; }
      const pass = r.overall >= 60; R.res[R.i] = pass && !it.peek; S.say.n++; if (pass) S.say.ok++; logHist("num", r.overall);
      $("#howto").hidden = false;
      $("#result").innerHTML = `<div class="verdict ${pass ? "good" : "mid"}"><strong>${pass ? "Se entendió bien" : "Revisalo"}</strong><span>Se dice «${esc(it.form)}»${it.say !== it.form ? " o también «" + esc(it.say) + "»" : ""}.</span></div>` + sentenceResultHTML(r);
      fillHeard(); card.hidden = false; bindCommon(card); card.scrollIntoView({ behavior: "smooth", block: "start" });
    }, "Tocá y decilo");
  }

  /* ---------- DELETREO ---------- */
  function spellSay(word) {
    const w = String(word).toUpperCase(), out = [];
    for (let i = 0; i < w.length; i++) { const c = w[i]; if (!/[A-Z0-9]/.test(c)) continue; if (c === w[i + 1]) { out.push("double " + (/[0-9]/.test(c) ? ONES[+c] : c)); i++; } else out.push(/[0-9]/.test(c) ? ONES[+c] : c); }
    return out.join(". ") + ".";
  }
  const DIGC = { 0: "4", 1: "7", 2: "3", 3: "2", 4: "0", 5: "9", 6: "8", 7: "1", 8: "6", 9: "5" };
  function spellVariants(w, n) {
    const out = new Set([w]); let guard = 0;
    while (out.size < n + 1 && guard++ < 300) {
      const i = Math.floor(Math.random() * w.length), c = w[i], alts = /[0-9]/.test(c) ? DIGC[c] : P3.CONFUSE[c] || (/[a-z]/.test(c) ? (P3.CONFUSE[c.toUpperCase()] || "").toLowerCase() : "");
      if (!alts) continue;
      out.add(w.slice(0, i) + pick(alts.split("")) + w.slice(i + 1));
    }
    return Array.from(out).slice(1, n + 1);
  }
  function emailVariants(e) {
    const [loc, dom] = e.split("@"), out = new Set();
    spellVariants(loc, 2).forEach((v) => out.add(v + "@" + dom));
    if (/[._-]/.test(loc)) out.add(loc.replace(/[._-]/, (m) => (m === "." ? "_" : "."))  + "@" + dom);
    out.add(loc + "@" + dom.replace(/\.(com|net|org|io)\b/, (m) => ({ ".com": ".net", ".net": ".com", ".org": ".com", ".io": ".co" }[m])));
    out.delete(e); return Array.from(out).slice(0, 3);
  }
  function spellRound(mode) {
    const items = [];
    if (mode === "let") for (let i = 0; i < 12; i++) { const gr = pick(P3.LGROUPS), t = pick(gr); items.push({ say: t + ".", show: t, opts: shuffle(gr.slice()) }); }
    if (mode === "word") shuffle(P3.SPELLW).slice(0, 8).forEach((w) => items.push({ say: spellSay(w), show: w, opts: shuffle([w].concat(spellVariants(w, 3))) }));
    if (mode === "mail") {
      shuffle(P3.EMAILS).slice(0, 4).forEach(([e, s]) => items.push({ say: s, show: e, opts: shuffle([e].concat(emailVariants(e))), long: true }));
      shuffle(P3.CODES).slice(0, 4).forEach((c) => items.push({ say: spellSay(c), show: c, opts: shuffle([c].concat(spellVariants(c, 3))) }));
    }
    return { mode, items: mode === "mail" ? shuffle(items) : items, i: 0, res: [], picked: null };
  }
  function vSpell() {
    const mode = view.mode || "let", S = (ST.spell = ST.spell || { n: 0, ok: 0 }), back = view.from || { name: "escucha" };
    const top = `${header("Deletreo", "El alfabeto en inglés", true)}<div class="seg four" role="group" aria-label="Modo">${[["let", "Letras"], ["word", "Nombres"], ["mail", "Mails y códigos"], ["abc", "Alfabeto"]].map(([k, l]) => `<button data-smode="${k}" aria-pressed="${k === mode}">${l}</button>`).join("")}</div>`;
    const bindTop = () => { wireNav(back); $$("[data-smode]").forEach((b) => (b.onclick = () => { view.mode = b.getAttribute("data-smode"); view.round = null; render(); })); };
    if (mode === "abc") {
      const keys = Object.keys(P3.LETTERS);
      app.innerHTML = `<div class="screen stack">${top}<p class="muted">Tocá una letra para escucharla. Las de borde marcado son las que más confundimos los hispanohablantes.</p>
        <div class="abc">${keys.map((L) => `<button class="abcl${"AEIGJHRWYZ".includes(L) ? " hard" : ""}" data-say="${L}." aria-label="${L}"><b>${L}</b><span>${esc(P3.LETTERS[L][0])}</span></button>`).join("")}</div>
        <section class="card"><h3>Las trampas</h3><div class="list hard">${keys.filter((L) => P3.LETTERS[L][1]).map((L) => `<div class="hitem"><span class="badge">${L}</span><div class="grow"><p class="small">${esc(P3.LETTERS[L][1])}</p></div><button class="mini" data-say="${L}." aria-label="Escuchar ${L}">${I.speaker}</button></div>`).join("")}</div></section>
        <section class="card"><h3>Para mails y códigos</h3><div class="list hard">${[["@", "at"], [".", "dot"], ["-", "dash"], ["_", "underscore"], ["/", "slash"], ["LL", "double L"]].map(([s, w]) => `<div class="hitem"><span class="badge">${esc(s)}</span><div class="grow"><p class="bt">${esc(w)}</p></div><button class="mini" data-say="${esc(w)}" aria-label="Escuchar">${I.speaker}</button></div>`).join("")}</div>
          <p class="small muted">Para pedir que te deletreen: «Could you spell that, please?». Para confirmar una letra: «B as in Boston?».</p></section></div>`;
      bindTop(); return;
    }
    if (!view.round || view.round.mode !== mode) view.round = spellRound(mode);
    const R = view.round, it = R.items[R.i];
    if (!it) {
      const ok = R.res.filter(Boolean).length, miss = R.items.filter((x, i) => !R.res[i]);
      app.innerHTML = `<div class="screen stack">${top}<section class="card"><p class="score">${ok}<small> /${R.items.length}</small></p><p class="muted">entendidos de oído</p>
        ${miss.length ? `<div class="stack"><h3>Para repasar</h3><div class="wchips">${miss.map((x) => `<button class="chip" data-say="${esc(x.say)}" data-slow>${I.speaker} ${esc(x.show)}</button>`).join("")}</div></div>` : `<div class="verdict good"><strong>Impecable</strong><span>Ni una letra cambiada.</span></div>`}
        <div class="row"><button class="btn primary" data-act="again">${I.retry} Otra ronda</button><button class="btn" data-smode2="abc">Ver el alfabeto</button></div></section></div>`;
      bindTop(); $("[data-act=again]").onclick = () => { view.round = spellRound(mode); render(); };
      $("[data-smode2]").onclick = () => { view.mode = "abc"; view.round = null; render(); };
      return;
    }
    const voice = it.voice || (it.voice = { tone: Math.random() < 0.5 ? "f" : "m", accent: Math.random() < 0.6 ? "US" : "UK" });
    const long = it.long || it.opts.some((o) => o.length > 9);
    app.innerHTML = `<div class="screen stack">${top}
      <div class="dots">${R.items.map((_, i) => `<i class="${i < R.i ? (R.res[i] ? "done" : "miss") : i === R.i ? "on" : ""}"></i>`).join("")}</div>
      <section class="card ear"><p class="hint">${mode === "let" ? "¿Qué letra dijo?" : mode === "word" ? "¿Qué nombre deletreó?" : "¿Qué escuchaste?"}</p>
        <div class="row" style="justify-content:center"><button class="btn primary" data-act="play">${I.speaker} Escuchar</button><button class="btn" data-act="slow">Más lento</button></div>
        <div class="earopts${long ? " long" : ""}${mode === "let" ? " letters" : ""}">${it.opts.map((o) => `<button class="earbtn spell" data-picks="${esc(o)}">${esc(o)}</button>`).join("")}</div>
        <div id="earres" class="stack" hidden></div></section></div>`;
    bindTop();
    const play = (slow) => TTS.say(it.say, slow ? 0.6 : null, Object.assign({ whole: true }, voice));
    $("[data-act=play]").onclick = () => play(false);
    $("[data-act=slow]").onclick = () => play(true);
    $$("[data-picks]").forEach((b) => (b.onclick = () => {
      if (R.picked != null) return;
      const ok = b.getAttribute("data-picks") === it.show; R.picked = ok; R.res[R.i] = ok;
      S.n++; if (ok) S.ok++; logHist("spell", ok ? 100 : 0);
      $$("[data-picks]").forEach((x) => { x.disabled = true; x.classList.add(x.getAttribute("data-picks") === it.show ? "right" : x === b ? "wrong" : "off"); });
      Mic.chime(ok);
      const picked = b.getAttribute("data-picks"), L = mode === "let" ? P3.LETTERS[it.show] : null;
      const res = $("#earres"); res.hidden = false;
      res.innerHTML = `<div class="verdict ${ok ? "good" : "bad"}"><strong>${ok ? "¡Bien!" : "Era " + esc(it.show)}</strong><span>${L ? "La " + esc(it.show) + " suena «" + esc(L[0]) + "». " + esc(L[1] || "") : ok ? "Lo entendiste letra por letra." : "Elegiste " + esc(picked) + ". Escuchalo de nuevo, más lento."}</span></div>
        <div class="row"><button class="btn sm" data-act="again1">${I.repeat} Más lento</button><button class="btn primary" data-act="next">${R.i < R.items.length - 1 ? "Siguiente" : "Ver resultado"} ${I.next}</button></div>`;
      $("[data-act=again1]").onclick = () => play(true);
      $("[data-act=next]").onclick = () => { R.i++; R.picked = null; render(); };
      res.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }));
    setTimeout(() => { if (view.round === R && R.items[R.i] === it && R.picked == null && view.name === "spell") play(false); }, 350);
  }

  /* ---------- TEXTOS: escuchar y responder, o leer en voz alta ---------- */
  const sentsOf = (t) => String(t).split(/(?<=[.!?])\s+/).filter(Boolean).reduce((a, x) => { if (a.length && a[a.length - 1].split(" ").length < 3) a[a.length - 1] += " " + x; else a.push(x); return a; }, []);
  let LTOK = 0;
  async function playSeq(list, rate, voice, onIdx) {
    const tk = ++LTOK;
    for (let i = 0; i < list.length; i++) { if (tk !== LTOK) return; if (onIdx) onIdx(i); await TTS.say(list[i], rate, Object.assign({ whole: true }, voice)); if (tk !== LTOK) return; await sleep(rate ? 320 : 160); }
    if (tk === LTOK && onIdx) onIdx(-1);
  }
  const stopSeq = () => { LTOK++; TTS.stop(); };
  function vLeer() {
    const mode = view.mode === "read" ? "read" : "listen", T = P3.READ.find((x) => x.id === view.id);
    onLeave(() => { if (!(view.name === "leer" && T && view.id === T.id && view.mode !== "read")) stopSeq(); });
    if (!T) {
      app.innerHTML = `<div class="screen stack">${header(mode === "read" ? "Leé en voz alta" : "Textos para escuchar", mode === "read" ? "Frase por frase, con puntaje" : "Escuchá y respondé", true)}
        <p class="muted">${mode === "read" ? "Textos reales, cortos: mensajes, anuncios, una entrevista. Los leés frase por frase y cada palabra sale con su color." : "Mensajes de voz, anuncios, noticias y charlas de la vida real. Escuchá sin leer y respondé tres preguntas."}</p>
        <div class="seg" role="group"><button data-lmode="listen" aria-pressed="${mode === "listen"}">${I.ear} Escuchar</button><button data-lmode="read" aria-pressed="${mode === "read"}">${I.mic} Leer en voz alta</button></div>
        <div class="list">${P3.READ.map((x) => { const s = (ST.leer || {})[x.id] || {}, v = mode === "read" ? s.r : s.q; return `<button class="item" data-lid="${x.id}"><span class="badge">${mode === "read" ? I.mic : I.ear}</span><span style="min-width:0"><span class="t">${esc(x.title)}</span><br><span class="s">${esc(x.kind)} · ${esc(x.level)}</span></span>${v == null ? '<span class="pill">Nuevo</span>' : `<span class="pill ${v >= 80 ? "good" : v >= 50 ? "mid" : "bad"}">${mode === "read" ? v : v + "%"}</span>`}</button>`; }).join("")}</div></div>`;
      wireNav(view.from || { name: mode === "read" ? "frases" : "escucha" });
      $$("[data-lmode]").forEach((b) => (b.onclick = () => { view.mode = b.getAttribute("data-lmode"); render(); }));
      $$("[data-lid]").forEach((b) => (b.onclick = () => go({ name: "leer", id: b.getAttribute("data-lid"), mode, from: { name: "leer", mode, from: view.from } })));
      return;
    }
    const S = (ST.leer = ST.leer || {}), st = S[T.id] || (S[T.id] = {}), ss = sentsOf(T.text), back = view.from || { name: "leer", mode };
    if (mode === "listen") {
      const A = view.ans || (view.ans = []), done = A.filter((x) => x != null).length === T.qs.length;
      app.innerHTML = `<div class="screen stack">${header(T.title, T.kind + " · " + T.level, true)}
        <section class="card"><p class="hint">Escuchalo entero sin leer. Después respondé las preguntas.</p>
          <div class="row lrow"><button class="btn primary" data-act="lplay">${I.speaker} Escuchar</button><button class="btn" data-act="lslow">Lento</button><button class="iconbtn" data-act="lstop" aria-label="Pausa">${I.stop}</button></div>
          <p class="ltext${view.shown || done ? "" : " veil"}" id="ltext">${ss.map((s, i) => `<span data-li="${i}">${esc(s)}</span>`).join(" ")}</p>
          ${view.shown || done ? "" : `<button class="btn sm ghost" data-act="show">${I.eye} Ver el texto</button>`}</section>
        <section class="card"><h3>Preguntas</h3>${T.qs.map((Q, qi) => { const order = view["o" + qi] || (view["o" + qi] = shuffle([0, 1, 2])); return `<div class="qblock"><p class="qq"><b>${qi + 1}.</b> ${esc(Q.q)}</p><p class="small muted qes">${esc(Q.es)}</p><div class="qopts">${order.map((oi) => `<button class="btn qopt${A[qi] == null ? "" : oi === 0 ? " right" : A[qi] === oi ? " wrong" : " off"}" data-q="${qi}" data-o="${oi}" ${A[qi] == null ? "" : "disabled"}>${esc(Q.o[oi])}</button>`).join("")}</div></div>`; }).join("")}</section>
        ${done ? (() => { const ok = A.filter((x) => x === 0).length, pct = Math.round((100 * ok) / T.qs.length); return `<section class="card"><p class="score">${ok}<small> /${T.qs.length}</small></p><p class="muted">${esc(T.es)}</p>
          <h3>Palabras que conviene llevarse</h3><div class="list hard">${T.vocab.map(([en, es]) => `<div class="hitem"><div class="grow"><p class="bt">${esc(en)}</p><p class="small muted">${esc(es)}</p></div><button class="mini" data-say="${esc(en)}" aria-label="Escuchar">${I.speaker}</button><button class="mini" data-book="${esc(en)}" data-bookp="${esc(es)}" aria-label="Guardar en el cuaderno">${I.book}</button></div>`).join("")}</div>
          <div class="row"><button class="btn primary" data-act="toread">${I.mic} Leelo en voz alta</button><button class="btn" data-act="otro">Otro texto</button></div><p class="tiny">${pct === 100 ? "Entendiste todo." : "Volvé a escucharlo con el texto a la vista: ahí se fija lo que se te escapó."}</p></section>`; })() : ""}</div>`;
      wireNav(back);
      const mark = (i) => { $$("#ltext [data-li]").forEach((el) => el.classList.toggle("now", +el.getAttribute("data-li") === i)); };
      $("[data-act=lplay]").onclick = () => playSeq(ss, null, T.voice, mark);
      $("[data-act=lslow]").onclick = () => playSeq(ss, 0.6, T.voice, mark);
      $("[data-act=lstop]").onclick = () => { stopSeq(); mark(-1); };
      const sh = $("[data-act=show]"); if (sh) sh.onclick = () => { view.shown = true; render(); };
      $$("[data-q]").forEach((b) => (b.onclick = () => {
        const qi = +b.getAttribute("data-q"), oi = +b.getAttribute("data-o"); if (A[qi] != null) return;
        A[qi] = oi; Mic.chime(oi === 0);
        if (A.filter((x) => x != null).length === T.qs.length) { const pct = Math.round((100 * A.filter((x) => x === 0).length) / T.qs.length); st.q = Math.max(st.q || 0, view.shown ? Math.min(pct, 67) : pct); logHist("leer", pct); }
        else save();
        const y = window.scrollY; render(); window.scrollTo(0, y);
      }));
      const tr = $("[data-act=toread]"); if (tr) tr.onclick = () => go({ name: "leer", id: T.id, mode: "read", from: back });
      const ot = $("[data-act=otro]"); if (ot) ot.onclick = () => go({ name: "leer", mode: "listen", from: view.from && view.from.from });
      return;
    }
    const Lr = view.L || (view.L = { i: 0, sc: [] }), i = Lr.i, s = ss[i];
    if (s == null) {
      const avg = Math.round(Lr.sc.reduce((a, b) => a + (b || 0), 0) / Math.max(1, Lr.sc.length));
      app.innerHTML = `<div class="screen stack">${header(T.title, "Leé en voz alta · resultado", true)}
        <section class="card"><p class="score">${avg}<small> /100</small></p><p class="muted">claridad promedio del texto</p>
          <div class="list hard">${ss.map((x, k) => `<div class="hitem"><div class="grow"><p class="small">${esc(x)}</p></div><span class="pill ${Lr.sc[k] == null ? "" : Lr.sc[k] >= 70 ? "good" : Lr.sc[k] >= 40 ? "mid" : "bad"}">${Lr.sc[k] == null ? "–" : Lr.sc[k]}</span><button class="mini" data-say="${esc(x)}" aria-label="Escuchar">${I.speaker}</button></div>`).join("")}</div>
          <div class="row"><button class="btn primary" data-act="again">${I.retry} Leerlo de nuevo</button><button class="btn" data-act="tolisten">${I.ear} Escuchar y responder</button></div></section></div>`;
      wireNav(back);
      $("[data-act=again]").onclick = () => { view.L = { i: 0, sc: [] }; render(); };
      $("[data-act=tolisten]").onclick = () => go({ name: "leer", id: T.id, mode: "listen", from: back });
      return;
    }
    app.innerHTML = `<div class="screen stack">${header(T.title, "Frase " + (i + 1) + " de " + ss.length, true)}${engineCard()}
      <div class="dots">${ss.map((_, k) => `<i class="${k < i ? (Lr.sc[k] >= 60 ? "done" : "miss") : k === i ? "on" : ""}"></i>`).join("")}</div>
      <section class="card"><p class="sentence">${esc(s)}</p>
        <div class="row" style="justify-content:center"><button class="btn sm" data-say="${esc(s)}">${I.speaker} Escuchar</button><button class="btn sm" data-say="${esc(s)}" data-slow>Lento</button></div>${stageHTML("Tocá y leé la frase")}</section>
      <section class="card" id="resultcard" hidden><div class="stack" id="result"></div><div class="row"><button class="btn primary" id="nextbtn">${i < ss.length - 1 ? "Siguiente frase" : "Ver resultado"} ${I.next}</button></div></section></div>`;
    wireNav(back);
    $("#nextbtn").onclick = () => {
      Lr.i++;
      if (Lr.i >= ss.length) { const avg = Math.round(Lr.sc.reduce((a, b) => a + (b || 0), 0) / Math.max(1, Lr.sc.length)); st.r = Math.max(st.r || 0, avg); save(); }
      render(); window.scrollTo(0, 0);
    };
    bindStage("sentence", async (audio) => {
      const r = await analyzeSentence(audio, s), card = $("#resultcard");
      $("#result").innerHTML = sentenceResultHTML(r);
      if (!r.silent) { Lr.sc[i] = r.overall; logHist("read", r.overall); fillHeard(); }
      card.hidden = false; bindCommon(card); card.scrollIntoView({ behavior: "smooth", block: "start" });
    }, "Tocá y leé la frase");
  }

  /* ---------- pantalla encendida mientras practicás ---------- */
  const Wake = {
    s: null,
    async on() { try { if ("wakeLock" in navigator && !this.s && !document.hidden) { this.s = await navigator.wakeLock.request("screen"); this.s.addEventListener("release", () => { this.s = null; }); } } catch (e) { this.s = null; } },
    off() { try { if (this.s) this.s.release(); } catch (e) {} this.s = null; }
  };
  const WAKE_VIEWS = ["conv", "mision", "iachat", "session", "eco", "leer", "num", "spell", "como", "repaso", "serie", "decir", "guia", "oido"];
  const wakeSync = () => (WAKE_VIEWS.includes(view.name) ? Wake.on() : Wake.off());
  /* manos libres: el micrófono se abre solo cuando te toca */
  function autoMic(still) {
    if (!ST.settings.handsfree) return;
    setTimeout(() => { const m = $("#mic"); if (m && still() && Mic.state !== "rec" && !m.classList.contains("busy") && !m.classList.contains("rec")) m.click(); }, 420);
  }

  const hfChip = () => `<button class="chip hfchip" data-hf aria-pressed="${!!ST.settings.handsfree}">${I.mic} Manos libres</button>`;

  /* =====================================================================
     VOZ 4: curso de 24 clases, gramática en voz alta, vocabulario con repaso,
     chequeo de nivel, charlas modelo, buscador, desafíos, minutos y bienvenida.
     ===================================================================== */
  const P4 = window.VOZ_P4 || { GRAM: [], VOCAB: [], COURSE: [], CHECK: { pron: [], talk: [] }, CHALLENGES: [] };

  /* ---------- texto: contracciones y comparación ---------- */
  function expandAll(s) {
    return s.replace(/\bwon't\b/g, "will not").replace(/\bcan't\b/g, "cannot").replace(/\bshan't\b/g, "shall not").replace(/n't\b/g, " not")
      .replace(/'m\b/g, " am").replace(/'re\b/g, " are").replace(/'ve\b/g, " have").replace(/'ll\b/g, " will").replace(/'d\b/g, " would")
      .replace(/\b(\w+)'s (been|got)\b/g, "$1 has $2").replace(/\b(it|that|what|there|here|where|he|she|who|how|this|everything|nobody|everyone)'s\b/g, "$1 is");
  }
  const gNorm = (s) => " " + expandAll(String(s || "").toLowerCase().replace(/[’`]/g, "'").replace(/[^a-z0-9' ]+/g, " ")).replace(/'/g, "").replace(/\s+/g, " ").trim() + " ";
  const toks = (s) => gNorm(s).trim().split(" ").filter(Boolean);
  function wLev(a, b) {
    if (!a.length) return b.length; if (!b.length) return a.length;
    let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
    for (let i = 1; i <= a.length; i++) { const cur = [i]; for (let j = 1; j <= b.length; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); prev = cur; }
    return prev[b.length];
  }
  const cLev = (a, b) => wLev(a.split(""), b.split(""));
  function gradeGram(it, heard) {
    const g = gNorm(heard), tk = toks(heard);
    const keyOk = new RegExp("\\b(?:" + it.key + ")").test(g), noHit = !!it.no && new RegExp("\\b(?:" + it.no + ")").test(g);
    let sim = 0, close = it.ans[0];
    it.ans.forEach((a) => { const at = toks(a), s = 1 - wLev(tk, at) / Math.max(tk.length, at.length, 1); if (s > sim) { sim = s; close = a; } });
    const pass = keyOk && !noHit;
    return { pass, keyOk, noHit, sim, close, level: pass ? (sim >= 0.8 ? "good" : "ok") : "bad" };
  }
  const stemW = (w) => w.replace(/(ies|es|s|ed|ing)$/, "");
  function sayMatch(target, heard) {
    const t = toks(target), h = toks(heard);
    return t.length > 0 && t.every((w) => h.some((x) => x === w || stemW(x) === stemW(w) || (w.length >= 5 && cLev(x, w) <= 1)));
  }

  /* ---------- contadores, semana, minutos ---------- */
  const cntInc = (k, n) => { ST.cnt = ST.cnt || {}; ST.cnt[k] = (ST.cnt[k] || 0) + (n || 1); };
  function wkKey(d) {
    const t = new Date(d); t.setHours(12, 0, 0, 0); t.setDate(t.getDate() + 3 - ((t.getDay() + 6) % 7));
    const w1 = new Date(t.getFullYear(), 0, 4, 12);
    return t.getFullYear() + "-W" + String(1 + Math.round(((t - w1) / DAYMS - 3 + ((w1.getDay() + 6) % 7)) / 7)).padStart(2, "0");
  }
  function weekState() { const k = wkKey(new Date()); if (!ST.wk || ST.wk.w !== k) ST.wk = { w: k, c: {}, done: [] }; return ST.wk; }
  const wkInc = (k, n) => { const w = weekState(); w.c[k] = (w.c[k] || 0) + (n || 1); };
  function weekDates() { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); const out = []; for (let i = 0; i < 7; i++) { out.push(dkey(d)); d.setDate(d.getDate() + 1); } return out; }
  const minsOn = (k) => Math.round(((ST.secs || {})[k] || 0) / 60);
  const weekMins = () => weekDates().reduce((a, k) => a + minsOn(k), 0);
  function challenges() {
    const w = weekState(), n = P4.CHALLENGES.length; if (!n) return [];
    let seed = parseInt(w.w.slice(0, 4), 10) * 53 + parseInt(w.w.slice(-2), 10);
    const order = P4.CHALLENGES.map((c, i) => ({ c, r: ((seed = (seed * 9301 + 49297) % 233280) / 233280) + i * 0 })).sort((a, b) => a.r - b.r).slice(0, 3).map((x) => x.c);
    return order.map((c) => {
      const v = c.id === "days" ? weekDates().filter((k) => (ST.days[k] || 0) > 0).length : c.id === "mins" ? weekMins() : (w.c[c.id === "gram" ? "gramset" : c.id] || 0);
      return { c, v: Math.min(v, c.n), done: v >= c.n };
    });
  }
  function chalCheck() {
    const w = weekState();
    challenges().forEach((x) => { if (x.done && !w.done.includes(x.c.id)) { w.done.push(x.c.id); ST.xp = (ST.xp || 0) + 100; setTimeout(() => toast("Desafío cumplido · " + x.c.t + " · +100 puntos"), 700); } });
  }
  /* minutos de práctica: cuenta el tiempo en pantallas de práctica mientras estás activo */
  const ACT = { last: Date.now(), n: 0 };
  ["pointerdown", "keydown", "touchstart"].forEach((ev) => document.addEventListener(ev, () => { ACT.last = Date.now(); }, { passive: true, capture: true }));
  setInterval(() => {
    if (document.hidden) return;
    const busy = Mic.state === "rec" || document.documentElement.classList.contains("tts-on");
    if (!busy && (Date.now() - ACT.last > 60000 || ["hoy", "progreso", "ajustes", "buscar", "curso", "bienvenida"].includes(view.name))) return;
    const k = dkey(new Date()); ST.secs = ST.secs || {}; ST.secs[k] = (ST.secs[k] || 0) + 5;
    if (++ACT.n % 6 === 0) { if (ST.secs[k] % 60 === 0) chalCheck(); save(); }
  }, 5000);
  /* globo con número sobre el ícono de la app: tarjetas para repasar */
  function badgeSync() { try { const n = bookDue().length + vocDueAll().length; if ("setAppBadge" in navigator) { (n ? navigator.setAppBadge(n) : navigator.clearAppBadge()).catch(() => {}); } } catch (e) {} }
  let INST = null;
  window.addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); INST = e; if (view.name === "hoy") render(); });
  window.addEventListener("appinstalled", () => { INST = null; toast("Voz quedó instalada."); });

  /* ---------- GRAMÁTICA EN VOZ ALTA ---------- */
  const gramSt = (id) => ((ST.gram = ST.gram || {})[id] = ST.gram[id] || { best: null, n: 0 });
  function vGram() {
    app.innerHTML = `<div class="screen stack">${header("Gramática en voz alta", "Decilo, no lo escribas", true)}
      <p class="muted">Cada tema tiene una explicación corta y ocho frases para transformar en voz alta. El reconocedor escucha si usaste la estructura correcta.</p>
      <div class="list">${P4.GRAM.map((t, i) => { const s = (ST.gram || {})[t.id]; return `<button class="item" data-gt="${t.id}"><span class="badge">G${i + 1}</span><span style="min-width:0"><span class="t">${esc(t.title)}</span><br><span class="s">${esc(t.sub)} · ${t.level}</span></span>${s && s.best != null ? `<span class="pill ${s.best >= 75 ? "good" : s.best >= 50 ? "mid" : "bad"}">${s.best}%</span>` : '<span class="pill">Nuevo</span>'}</button>`; }).join("")}</div></div>`;
    wireNav(view.from || { name: "frases" });
    $$("[data-gt]").forEach((b) => (b.onclick = () => go({ name: "gramt", id: b.getAttribute("data-gt"), from: { name: "gram", from: view.from } })));
  }
  function vGramT() {
    const T = P4.GRAM.find((x) => x.id === view.id); if (!T) { go({ name: "gram" }); return; }
    const S = gramSt(T.id), G = view.g || (view.g = { phase: "intro", i: 0, res: [], heard: [] }), back = view.from || { name: "gram" };
    if (G.phase === "intro") {
      app.innerHTML = `<div class="screen stack">${header(T.title, "Gramática · " + T.level, true)}
        <section class="card"><p class="eyebrow">La regla</p><p>${esc(T.rule)}</p>
          <div class="list hard">${T.ex.map((e) => `<div class="hitem"><div class="grow"><p class="bt">${esc(e)}</p></div><button class="mini" data-say="${esc(e)}" aria-label="Escuchar">${I.speaker}</button><button class="mini" data-say="${esc(e)}" data-slow>Lento</button></div>`).join("")}</div></section>
        <section class="card"><p class="small muted">Vas a ver ${T.items.length} consignas. Decí la frase completa en inglés; si no sale, pedí una pista.${S.best != null ? " Tu mejor resultado: " + S.best + "%." : ""}</p><button class="btn primary" data-act="start">${I.mic} Empezar</button></section></div>`;
      wireNav(back);
      $("[data-act=start]").onclick = () => { G.phase = "drill"; G.i = 0; G.res = []; render(); };
      return;
    }
    if (G.phase === "done" || G.i >= T.items.length) {
      G.phase = "done";
      const ok = G.res.filter(Boolean).length, pct = Math.round((100 * ok) / T.items.length);
      if (!G.logged) { G.logged = true; S.n++; S.best = Math.max(S.best || 0, pct); logHist("gramset", pct); }
      app.innerHTML = `<div class="screen stack">${header(T.title, "Resultado", true)}
        <section class="card"><p class="score">${ok}<small> /${T.items.length}</small></p><p class="muted">frases con la estructura correcta</p>
          <div class="list hard">${T.items.map((it, k) => `<div class="hitem"><span class="badge ${G.res[k] ? "okb" : "nob"}">${G.res[k] ? I.check : I.close}</span><div class="grow"><p class="bt">${esc(it.ans[0])}</p>${G.heard[k] && !G.res[k] ? `<p class="small muted">Dijiste «${esc(G.heard[k])}»</p>` : ""}</div><button class="mini" data-say="${esc(it.ans[0])}" aria-label="Escuchar">${I.speaker}</button><button class="mini" data-book="${esc(it.ans[0])}" data-bookp="${esc(it.cue + (it.base ? " · " + it.base : ""))}" aria-label="Guardar en el cuaderno">${I.book}</button></div>`).join("")}</div>
          <div class="row"><button class="btn primary" data-act="again">${I.retry} Otra vez</button><button class="btn" data-act="next">Otro tema ${I.next}</button></div></section></div>`;
      wireNav(back);
      $("[data-act=again]").onclick = () => { view.g = { phase: "drill", i: 0, res: [], heard: [] }; render(); };
      $("[data-act=next]").onclick = () => { const k = P4.GRAM.indexOf(T), nx = P4.GRAM[(k + 1) % P4.GRAM.length]; go({ name: "gramt", id: nx.id, from: back }); };
      return;
    }
    const it = T.items[G.i], hint = it.ans[0].split(" ").slice(0, 2).join(" ");
    app.innerHTML = `<div class="screen stack">${header(T.title, "Frase " + (G.i + 1) + " de " + T.items.length, true)}${engineCard()}
      <div class="dots">${T.items.map((_, k) => `<i class="${k < G.i ? (G.res[k] ? "done" : "miss") : k === G.i ? "on" : ""}"></i>`).join("")}</div>
      <section class="card"><p class="eyebrow">${esc(it.cue)}</p>${it.base ? `<p class="sentence">${esc(it.base)}</p><div class="row" style="justify-content:center"><button class="btn sm" data-say="${esc(it.base)}">${I.speaker} Escuchar</button></div>` : ""}
        <div class="row" style="justify-content:center"><button class="btn sm ghost" data-act="hint">${I.bulb} Pista</button></div><p class="repans" id="ghint" hidden>Empieza así: «${esc(hint)}…»</p>
        ${stageHTML("Tocá y decilo en inglés")}</section>
      <section class="card" id="resultcard" hidden><div class="stack" id="result"></div><div class="row"><button class="btn" data-act="retry">${I.retry} Otra vez</button><button class="btn primary" id="nextbtn">${G.i < T.items.length - 1 ? "Siguiente" : "Ver resultado"} ${I.next}</button></div></section></div>`;
    wireNav(back);
    $("[data-act=hint]").onclick = () => { $("#ghint").hidden = false; };
    $("[data-act=retry]").onclick = () => { $("#resultcard").hidden = true; window.scrollTo({ top: 0, behavior: "smooth" }); };
    $("#nextbtn").onclick = () => { if (G.res[G.i] == null) G.res[G.i] = false; G.i++; render(); window.scrollTo(0, 0); };
    bindStage("sentence", async (audio) => {
      const r = await Eng.run("free", { audio }), card = $("#resultcard");
      if (r.silent || !r.text) { $("#result").innerHTML = `<p class="err">No te escuché. Probá de nuevo.</p>`; card.hidden = false; return; }
      const gr = gradeGram(it, r.text), first = G.res[G.i] == null;
      if (first || gr.pass) { G.res[G.i] = !!(G.res[G.i] || gr.pass); G.heard[G.i] = r.text; }
      logHist("gram", gr.pass ? 100 : 0); Mic.chime(gr.pass);
      $("#result").innerHTML = `<div class="verdict ${gr.pass ? "good" : "bad"}"><strong>${gr.pass ? (gr.level === "good" ? "¡Perfecto!" : "Bien la estructura") : gr.noHit ? "Ojo con el error" : "Todavía no"}</strong><span>Escuché «${esc(r.text)}».</span></div>
        <div class="tip"><b>${gr.pass && gr.level === "good" ? "Así se dice" : "Se dice"}</b><span>${esc(gr.close)}${it.ans.length > 1 && gr.close !== it.ans[0] ? " · también «" + esc(it.ans[0]) + "»" : ""}</span></div>
        <div class="row"><button class="btn sm" data-say="${esc(gr.close)}">${I.speaker} Escuchar</button><button class="btn sm" data-say="${esc(gr.close)}" data-slow>Lento</button><button class="btn sm" data-cmp="${esc(gr.close)}">${I.repeat} Comparar</button></div>`;
      card.hidden = false; bindCommon(card); card.scrollIntoView({ behavior: "smooth", block: "start" });
    }, "Tocá y decilo en inglés");
  }

  /* ---------- VOCABULARIO con repaso espaciado ---------- */
  const VOC_INT = [1, 3, 7, 16, 35, 90];
  const vocK = (d, w) => d + ":" + w.en;
  const vocS = () => (ST.voc = ST.voc || {});
  const vocAll = () => P4.VOCAB.flatMap((d) => d.words.map((w) => ({ d, w, k: vocK(d.id, w), s: vocS()[vocK(d.id, w)] })));
  const vocDueAll = () => vocAll().filter((x) => x.s && x.s.due <= Date.now());
  const vocLearned = (d) => d.words.filter((w) => { const s = vocS()[vocK(d.id, w)]; return s && s.lv >= 1; }).length;
  function vocGrade(k, pass) {
    const s = vocS()[k] || (vocS()[k] = { lv: 0, due: 0, n: 0, ok: 0 });
    s.n++; if (pass) { s.ok++; s.lv = Math.min(VOC_INT.length, s.lv + 1); s.due = Date.now() + VOC_INT[s.lv - 1] * DAYMS; } else { s.lv = Math.max(0, s.lv - 1); s.due = Date.now() + 0.5 * DAYMS; }
    logHist("voc", pass ? 100 : 0);
  }
  function vVoc() {
    const due = vocDueAll().length, total = vocAll().filter((x) => x.s && x.s.lv >= 1).length;
    app.innerHTML = `<div class="screen stack">${header("Vocabulario", total + " palabras aprendidas", true)}
      ${due ? `<section class="card repcard"><div class="row" style="justify-content:space-between;flex-wrap:nowrap"><div style="min-width:0"><h3>Repaso de hoy</h3><p class="small muted">${due} ${due === 1 ? "palabra vuelve" : "palabras vuelven"} hoy. Ves el significado y la decís en inglés.</p></div><span class="pill acc">${due}</span></div><button class="btn primary" data-act="rev">${I.repeat} Repasar</button></section>` : ""}
      <p class="muted">Primero las aprendés diciéndolas en voz alta. Después vuelven al día siguiente, a los 3 días, a la semana y así, hasta que quedan.</p>
      <div class="list">${P4.VOCAB.map((d) => { const n = vocLearned(d), dd = d.words.filter((w) => { const s = vocS()[vocK(d.id, w)]; return s && s.due <= Date.now(); }).length; return `<button class="item" data-vd="${d.id}"><span class="badge">${n}</span><span style="min-width:0"><span class="t">${esc(d.title)}</span><br><span class="s">${n} de ${d.words.length} · ${d.level}${dd ? " · " + dd + " para repasar" : ""}</span></span><span class="ring2" style="--p:${Math.round((100 * n) / d.words.length)}"></span></button>`; }).join("")}</div></div>`;
    wireNav(view.from || { name: "frases" });
    const rv = $("[data-act=rev]"); if (rv) rv.onclick = () => go({ name: "vocd", mode: "rev", all: true, from: { name: "voc" } });
    $$("[data-vd]").forEach((b) => (b.onclick = () => go({ name: "vocd", id: b.getAttribute("data-vd"), from: { name: "voc", from: view.from } })));
  }
  function vocQueue(mode, d) {
    const S = vocS();
    if (mode === "rev") { const list = (d ? d.words.map((w) => ({ d, w, k: vocK(d.id, w) })) : vocAll()).filter((x) => { const s = S[x.k]; return s && s.due <= Date.now(); }); return shuffle(list).slice(0, 15); }
    if (mode === "ear") { const pool = d ? d.words.map((w) => ({ d, w, k: vocK(d.id, w) })) : vocAll().filter((x) => x.s && x.s.lv >= 1); return shuffle(pool.slice()).slice(0, 10); }
    return d.words.map((w) => ({ d, w, k: vocK(d.id, w) })).filter((x) => !S[x.k] || S[x.k].lv < 1).slice(0, 8);
  }
  function vVocD() {
    const d = P4.VOCAB.find((x) => x.id === view.id) || null;
    if (!d && !view.all) { go({ name: "voc" }); return; }
    const mode = view.mode || "learn", back = view.from || { name: "voc" };
    if (!view.q || view.qmode !== mode) { view.q = vocQueue(mode, d); view.qmode = mode; view.i = 0; view.res = []; }
    const Q = view.q, x = Q[view.i];
    const top = `${header(d ? d.title : mode === "ear" ? "Palabras de oído" : "Repaso de vocabulario", d ? vocLearned(d) + " de " + d.words.length + " aprendidas" : "Todas tus palabras", true)}${mode !== "ear" ? engineCard() : ""}
      ${d ? `<div class="seg" role="group"><button data-vm="learn" aria-pressed="${mode === "learn"}">Aprender</button><button data-vm="rev" aria-pressed="${mode === "rev"}">Repasar</button><button data-vm="ear" aria-pressed="${mode === "ear"}">De oído</button></div>` : ""}`;
    const bindTop = () => { wireNav(back); $$("[data-vm]").forEach((b) => (b.onclick = () => { view.mode = b.getAttribute("data-vm"); view.q = null; render(); })); };
    if (!x) {
      const ok = view.res.filter(Boolean).length;
      app.innerHTML = `<div class="screen stack">${top}<section class="card">${Q.length ? `<p class="score">${ok}<small> /${Q.length}</small></p><p class="muted">${mode === "learn" ? "palabras nuevas que dijiste bien" : mode === "rev" ? "palabras que recordaste" : "palabras que entendiste de oído"}</p>` : `<div class="verdict good"><strong>${mode === "learn" ? "Ya aprendiste todas" : mode === "rev" ? "No hay nada para repasar hoy" : "Listo"}</strong><span>${mode === "learn" ? "Ahora te toca repasarlas cuando vuelvan." : "Las palabras vuelven solas cuando conviene repasarlas."}</span></div>`}
        <div class="row">${d ? `<button class="btn primary" data-act="more">${I.retry} ${mode === "learn" ? "Más palabras" : "Otra ronda"}</button>` : ""}<button class="btn" data-act="list">Ver todas las listas</button></div></section>
        ${d ? `<section class="card"><h3>Las ${d.words.length} palabras</h3><div class="list hard">${d.words.map((w) => { const s = vocS()[vocK(d.id, w)]; return `<div class="hitem"><span class="badge ${s && s.lv >= 1 ? "okb" : ""}">${s ? s.lv : "·"}</span><div class="grow"><p class="bt">${esc(w.en)}</p><p class="small muted">${esc(w.es)}</p></div><button class="mini" data-say="${esc(w.en)}" aria-label="Escuchar">${I.speaker}</button><button class="mini" data-word="${esc(w.en.split(" ")[0])}" aria-label="Cómo se dice">${I.mouth}</button></div>`; }).join("")}</div></section>` : ""}</div>`;
      bindTop();
      const mo = $("[data-act=more]"); if (mo) mo.onclick = () => { view.q = null; render(); };
      $("[data-act=list]").onclick = () => go({ name: "voc" });
      badgeSync(); return;
    }
    const dots = `<div class="dots">${Q.map((_, k) => `<i class="${k < view.i ? (view.res[k] ? "done" : "miss") : k === view.i ? "on" : ""}"></i>`).join("")}</div>`;
    const next = () => { view.i++; render(); window.scrollTo(0, 0); };
    if (mode === "ear") {
      const pool = (d ? d.words : x.d.words).filter((w) => w !== x.w), opts = shuffle([x.w.es].concat(shuffle(pool.slice()).slice(0, 3).map((w) => w.es)));
      app.innerHTML = `<div class="screen stack">${top}${dots}<section class="card ear"><p class="hint">¿Qué significa?</p>
        <div class="row" style="justify-content:center"><button class="btn primary" data-act="play">${I.speaker} Escuchar</button><button class="btn" data-act="slow">Lento</button></div>
        <div class="qopts">${opts.map((o) => `<button class="btn qopt" data-vo="${esc(o)}">${esc(o)}</button>`).join("")}</div><div id="earres" class="stack" hidden></div></section></div>`;
      bindTop();
      const play = (s) => TTS.say(x.w.en, s ? 0.6 : null, { whole: true });
      $("[data-act=play]").onclick = () => play(false); $("[data-act=slow]").onclick = () => play(true);
      $$("[data-vo]").forEach((b) => (b.onclick = () => {
        if (view.res[view.i] != null) return;
        const ok = b.getAttribute("data-vo") === x.w.es; view.res[view.i] = ok; Mic.chime(ok); markDay("ear"); save();
        $$("[data-vo]").forEach((y) => { y.disabled = true; y.classList.add(y.getAttribute("data-vo") === x.w.es ? "right" : y === b ? "wrong" : "off"); });
        const res = $("#earres"); res.hidden = false;
        res.innerHTML = `<div class="verdict ${ok ? "good" : "bad"}"><strong>${esc(x.w.en)}</strong><span>${esc(x.w.es)}. «${esc(x.w.ex)}»</span></div><div class="row"><button class="btn sm" data-say="${esc(x.w.ex)}">${I.speaker} El ejemplo</button><button class="btn primary" data-act="next">${view.i < Q.length - 1 ? "Siguiente" : "Ver resultado"} ${I.next}</button></div>`;
        bindCommon(res); $("[data-act=next]").onclick = next; res.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }));
      setTimeout(() => { if (view.q === Q && Q[view.i] === x && view.res[view.i] == null && view.name === "vocd") play(false); }, 350);
      return;
    }
    const learn = mode === "learn", w0 = x.w.en.split(" ")[0].replace(/[^a-z-]/gi, ""), stem0 = w0.length > 4 ? w0.replace(/(e|y)$/i, "") : w0, masked = x.w.ex.replace(new RegExp("\\b" + stem0 + "\\w*", "i"), "___");
    app.innerHTML = `<div class="screen stack">${top}${dots}
      <section class="card vcard">${learn ? `<p class="eyebrow">Palabra nueva</p><p class="vword">${esc(x.w.en)}</p><p class="vtrans">${esc(x.w.es)}</p><p class="vex">«${esc(x.w.ex)}»</p>
        <div class="row" style="justify-content:center"><button class="btn sm" data-say="${esc(x.w.en)}">${I.speaker} Escuchar</button><button class="btn sm" data-say="${esc(x.w.en)}" data-slow>Lento</button><button class="btn sm" data-say="${esc(x.w.ex)}">${I.speaker} Ejemplo</button></div>`
        : `<p class="eyebrow">¿Cómo se dice en inglés?</p><p class="vword es">${esc(x.w.es.replace(/ \(no «.*?»\)/, ""))}</p><p class="vex">«${esc(masked)}»</p><div class="row" style="justify-content:center"><button class="btn sm ghost" data-act="peek">${I.eye} Ver la palabra</button></div><p class="repans" id="peek" hidden>${esc(x.w.en)}</p>`}
        ${stageHTML(learn ? "Tocá y decila" : "Tocá y decila en inglés")}</section>
      <section class="card" id="resultcard" hidden><div class="stack" id="result"></div><div class="row"><button class="btn" data-act="okme">Lo dije bien</button><button class="btn primary" id="nextbtn">${view.i < Q.length - 1 ? "Siguiente" : "Ver resultado"} ${I.next}</button></div></section></div>`;
    bindTop();
    const pk = $("[data-act=peek]"); if (pk) pk.onclick = () => { view.peek = true; $("#peek").hidden = false; TTS.say(x.w.en); };
    const grade = (pass) => { if (view.res[view.i] != null) return; view.res[view.i] = pass; vocGrade(x.k, pass && !(view.peek && !learn)); };
    $("#nextbtn").onclick = () => { if (view.res[view.i] == null) grade(false); view.peek = false; next(); };
    $("[data-act=okme]").onclick = () => { view.res[view.i] = null; grade(true); view.peek = false; next(); };
    bindStage("pair", async (audio) => {
      const r = await Eng.run("free", { audio }), card = $("#resultcard");
      if (r.silent || !r.text) { $("#result").innerHTML = `<p class="err">No te escuché. Probá de nuevo.</p>`; card.hidden = false; return; }
      const pass = sayMatch(x.w.en, r.text); Mic.chime(pass);
      if (view.res[view.i] == null || pass) { view.res[view.i] = null; grade(pass); }
      $("#result").innerHTML = `<div class="verdict ${pass ? "good" : "bad"}"><strong>${pass ? "¡Bien!" : "Era «" + esc(x.w.en) + "»"}</strong><span>Escuché «${esc(r.text)}».${pass ? (learn ? " Vuelve mañana para que no se te olvide." : " Vuelve en unos días.") : " Si la dijiste bien y el reconocedor se confundió, tocá «Lo dije bien»."}</span></div>
        <div class="row"><button class="btn sm" data-say="${esc(x.w.en)}">${I.speaker} Escuchar</button><button class="btn sm" data-cmp="${esc(x.w.en)}">${I.repeat} Comparar</button><button class="btn sm" data-word="${esc(x.w.en.split(" ")[0])}">${I.mouth} La boca</button></div>`;
      $("[data-act=okme]").hidden = pass; card.hidden = false; bindCommon(card); card.scrollIntoView({ behavior: "smooth", block: "start" });
    }, learn ? "Tocá y decila" : "Tocá y decila en inglés");
  }

  /* ---------- EL CURSO ---------- */
  const LESSONS = [];
  P4.COURSE.forEach((u, ui) => u.lessons.forEach((l) => LESSONS.push(Object.assign({ ui, unit: u.unit, n: LESSONS.length + 1 }, l))));
  const TOOLN = { eco: ["Eco", "Escuchá y repetí de memoria", "eco"], num: ["Números", "Precios, horas y fechas", "num"], spell: ["Deletreo", "Letras, nombres y mails", "spell"], stress: ["Acento de palabra", "La sílaba fuerte", "stress"], into: ["Entonación", "La melodía de la frase", "entona"], cs: ["Habla conectada", "Cómo se pegan las palabras", "cs"], check: ["Chequeo de nivel", "Medí cómo venís", "chequeo"], repaso: ["Repaso", "Tu cuaderno de errores", "repaso"], dial: ["Charlas modelo", "Escuchá una charla completa", "dialogos"] };
  function sceneTitle(id) {
    if (/^gen:/.test(id)) { const [, k, c] = id.split(":"), K = PL.KINDS.find((x) => x.id === k), C = K && K.ctx.find((x) => x.id === c); return K && C ? K.name + " · " + C.t : "Charla"; }
    const sc = CV.SCENES.find((x) => x.id === id); return sc ? sc.title : id;
  }
  function stepState(st, lessonN) {
    const [t, id] = st;
    if (t === "gram") { const T = P4.GRAM.find((x) => x.id === id), s = (ST.gram || {})[id]; return { ic: I.text, k: "Gramática", t: T.title, done: !!(s && s.best >= 75), go: { name: "gramt", id } }; }
    if (t === "voc") { const d = P4.VOCAB.find((x) => x.id === id), n = vocLearned(d); return { ic: I.book, k: "Vocabulario", t: d.title + " · " + n + "/" + d.words.length, done: n >= 12, go: { name: "vocd", id } }; }
    if (t === "sound") { const g = SND.GUIDES[id], m = guideM(id); return { ic: I.mouth, k: "Sonido", t: g.title + (m != null && m > 0 ? " · " + m + "%" : ""), done: m != null && m >= 60, go: { name: "guia", id } }; }
    if (t === "conv") return { ic: I.chat, k: "Charla", t: sceneTitle(id), done: !!(ST.convs || {})[id], go: { name: "conv", id } };
    if (t === "mis") { const m = PL.MISSIONS.find((x) => x.id === id); return { ic: I.route, k: "Misión", t: m ? m.title : id, done: !!(ST.convs || {})[id], go: { name: "mision", id } }; }
    if (t === "read") { const r = P3.READ.find((x) => x.id === id); return { ic: I.ear, k: "Escuchá", t: r ? r.title : id, done: !!((ST.leer || {})[id] && ST.leer[id].q != null), go: { name: "leer", id } }; }
    const T = TOOLN[id] || [id, "", id], c = ST.cnt || {};
    const done = id === "eco" ? ((ST.eco && ST.eco.ok) || 0) >= 5 : id === "num" ? ((ST.num && ST.num.n) || 0) >= 10 : id === "spell" ? ((ST.spell && ST.spell.n) || 0) >= 10 : id === "stress" ? ((ST.stress && ST.stress.n) || 0) >= 10
      : id === "into" ? PL.INTO.some((g) => intoStat(g.id).ok >= 3) : id === "cs" ? PL.CS.some((l) => csDone(l.id) >= 2) : id === "check" ? (ST.tests || []).length >= (lessonN > 12 ? 2 : 1) : id === "repaso" ? (c.rep || 0) >= 10 : id === "dial" ? (ST.dial || 0) >= 1 : false;
    return { ic: id === "check" ? I.target : id === "repaso" ? I.repeat : I.spark, k: T[0], t: T[1], done, go: id === "repaso" ? { name: "repaso", fresh: true } : { name: T[2] } };
  }
  const lessonInfo = (L) => { const steps = L.steps.map((s) => stepState(s, L.n)); const n = steps.filter((s) => s.done).length; return { steps, n, done: n === steps.length }; };
  function curLesson() { for (const L of LESSONS) { if (!lessonInfo(L).done) return L; } return LESSONS[LESSONS.length - 1]; }
  const courseDone = () => LESSONS.filter((L) => lessonInfo(L).done).length;
  function lessonCardHTML(L) {
    const inf = lessonInfo(L);
    return `<section class="card lessoncard"><div class="row" style="justify-content:space-between;flex-wrap:nowrap"><div style="min-width:0"><p class="eyebrow">Clase ${L.n} de ${LESSONS.length} · ${esc(L.unit)}</p><h3>${esc(L.title)}</h3><p class="small muted">${esc(L.goal)}</p></div><span class="ring2 big" style="--p:${Math.round((100 * inf.n) / inf.steps.length)}"><b>${inf.n}/${inf.steps.length}</b></span></div>
      <div class="lsteps">${inf.steps.map((s) => `<span class="lsdot${s.done ? " on" : ""}" title="${esc(s.k)}">${s.done ? I.check : s.ic}</span>`).join("")}</div>
      <button class="btn primary" data-clase="${L.n}">${inf.n ? "Seguir la clase" : "Empezar la clase"} ${I.next}</button></section>`;
  }
  function vCurso() {
    const dn = courseDone();
    app.innerHTML = `<div class="screen stack">${header("Curso", dn + " de " + LESSONS.length + " clases", true)}
      <section class="card"><p class="small muted">Un camino ordenado hasta B1: cada clase junta gramática, vocabulario, un sonido, una charla y escucha sobre un mismo tema. Las clases se completan solas cuando lográs cada paso, vengas de donde vengas.</p><div class="progress"><i style="width:${Math.max(2, Math.round((100 * dn) / LESSONS.length))}%"></i></div></section>
      ${P4.COURSE.map((u, ui) => `<section class="stack"><h3>Unidad ${ui + 1} · ${esc(u.unit)}</h3><div class="list">${LESSONS.filter((L) => L.ui === ui).map((L) => { const inf = lessonInfo(L); return `<button class="item" data-clase="${L.n}"><span class="badge ${inf.done ? "okb" : ""}">${inf.done ? I.check : L.n}</span><span style="min-width:0"><span class="t">${esc(L.title)}</span><br><span class="s">${esc(L.goal)}</span></span><span class="pill ${inf.done ? "good" : inf.n ? "acc" : ""}">${inf.n}/${inf.steps.length}</span></button>`; }).join("")}</div></section>`).join("")}</div>`;
    wireNav(view.from || { name: "frases" });
  }
  function vClase() {
    const L = LESSONS[(+view.id || 1) - 1]; if (!L) { go({ name: "curso" }); return; }
    const inf = lessonInfo(L), nextStep = inf.steps.findIndex((s) => !s.done);
    app.innerHTML = `<div class="screen stack">${header("Clase " + L.n + " · " + L.title, L.unit, true)}
      <section class="card"><p class="eyebrow">Objetivo</p><p class="lgoal">${esc(L.goal)}</p><div class="progress"><i style="width:${Math.max(2, Math.round((100 * inf.n) / inf.steps.length))}%"></i></div><p class="tiny">${inf.n} de ${inf.steps.length} pasos. Cada paso se marca solo cuando lo lográs.</p></section>
      <div class="list csteps">${inf.steps.map((s, i) => `<button class="item cstep${s.done ? " done" : i === nextStep ? " now" : ""}" data-cs="${i}"><span class="badge">${s.done ? I.check : s.ic}</span><span style="min-width:0"><span class="s">${esc(s.k)}</span><br><span class="t">${esc(s.t)}</span></span>${i === nextStep ? '<span class="pill acc">Ahora</span>' : s.done ? '<span class="pill good">Listo</span>' : "<span></span>"}</button>`).join("")}</div>
      ${inf.done ? `<div class="verdict good"><strong>Clase completa</strong><span>${L.n < LESSONS.length ? "Seguí con la clase " + (L.n + 1) + ": " + esc(LESSONS[L.n].title) + "." : "Terminaste el curso. Hacé el chequeo final para ver cuánto avanzaste."}</span></div>${L.n < LESSONS.length ? `<button class="btn primary" data-clase="${L.n + 1}">Clase ${L.n + 1} ${I.next}</button>` : ""}` : ""}
      <p class="tiny">Los pasos de cada clase: gramática con 75 % o más, 12 palabras del vocabulario, el sonido con 60 % o más en oído y pares, y la charla o el texto terminados.</p></div>`;
    wireNav(view.from || { name: "curso" });
    $$("[data-cs]").forEach((b) => (b.onclick = () => go(Object.assign({}, inf.steps[+b.getAttribute("data-cs")].go, { from: { name: "clase", id: L.n } }))));
  }

  /* ---------- CHEQUEO DE NIVEL ---------- */
  const LV = (s) => (s < 25 ? "A1" : s < 40 ? "A2" : s < 55 ? "A2+" : s < 70 ? "B1" : s < 85 ? "B1+" : "B2");
  const SK = [["ear", "Escucha"], ["voc", "Vocabulario"], ["gram", "Gramática"], ["pron", "Pronunciación"], ["talk", "Habla"]];
  function buildCheck() {
    const items = [];
    items.push({ k: "ear", t: "num", it: NUMK.price() }, { k: "ear", t: "num", it: NUMK.time() });
    const rd = pick(P3.READ); rd.qs.forEach((q, qi) => items.push({ k: "ear", t: "readq", rd, qi, order: shuffle([0, 1, 2]) }));
    const tiers = [["work", "travel", "city", "food", "free"], ["work", "home", "money", "health"], ["feel", "comms", "phrasal1"], ["phrasal2", "false", "connect"]];
    [0, 1, 2, 2, 3].forEach((ti) => {
      const pool = P4.VOCAB.filter((d) => tiers[ti].includes(d.id)).flatMap((d) => d.words);
      let w = pick(pool); for (let g = 0; g < 6 && items.some((x) => x.w === w); g++) w = pick(pool);
      items.push({ k: "voc", t: "voc", w, opts: shuffle([w.es].concat(shuffle(pool.filter((x) => x !== w)).slice(0, 3).map((x) => x.es))) });
    });
    [["pres3", "past"], ["questions", "there", "future", "compar"], ["questions", "modals", "errors"], ["perfect", "cond"], ["passive", "ing", "cond"]].forEach((ids) => {
      const gid = pick(ids), T = P4.GRAM.find((x) => x.id === gid); items.push({ k: "gram", t: "gram", T, it: pick(T.items) });
    });
    shuffle(P4.CHECK.pron.slice()).slice(0, 3).forEach((s) => items.push({ k: "pron", t: "pron", s }));
    items.push({ k: "talk", t: "talk", p: pick(P4.CHECK.talk) });
    return items;
  }
  function talkScore(r) {
    const words = (r.words || []).length || toks(r.text).length, wpm = r.wpm || 0, fx = findFixes(r.text).length;
    const uniq = new Set(toks(r.text)).size / Math.max(1, toks(r.text).length);
    return Math.round(100 * (0.35 * Math.min(1, words / 60) + 0.25 * Math.min(1, wpm / 115) + 0.2 * Math.min(1, uniq / 0.7) + 0.2 * (1 - Math.min(1, fx / 3))));
  }
  function radarSVG(cur, prev) {
    const W = 300, C = 150, R = 105, n = SK.length, pt = (i, v) => { const a = -Math.PI / 2 + (2 * Math.PI * i) / n, r = (R * Math.max(4, v)) / 100; return [(C + r * Math.cos(a)).toFixed(1), (C + r * Math.sin(a)).toFixed(1)]; };
    const poly = (o, cls) => `<polygon class="${cls}" points="${SK.map(([k], i) => pt(i, o[k] || 0).join(",")).join(" ")}"/>`;
    const grid = [25, 50, 75, 100].map((v) => `<polygon class="rgrid" points="${SK.map((_, i) => pt(i, v).join(",")).join(" ")}"/>`).join("");
    const axes = SK.map(([k, l], i) => { const [x, y] = pt(i, 100), [lx, ly] = pt(i, 120); return `<line class="rgrid" x1="${C}" y1="${C}" x2="${x}" y2="${y}"/><text class="rlbl" x="${lx}" y="${ly}" text-anchor="middle" dominant-baseline="middle">${l}</text>`; }).join("");
    return `<svg class="radar" viewBox="0 0 ${W} ${W}" role="img" aria-label="Tu nivel por habilidad">${grid}${axes}${prev ? poly(prev, "rprev") : ""}${poly(cur, "rcur")}</svg>`;
  }
  function vChequeo() {
    const C = view.ck || null, back = view.from || { name: "hoy" };
    if (!C) {
      const last = (ST.tests || [])[0];
      app.innerHTML = `<div class="screen stack">${header("Chequeo de nivel", "Unos 10 minutos", true)}${engineCard()}
        <section class="card"><p>Cinco partes cortas para estimar tu nivel en cada habilidad: escucha, vocabulario, gramática, pronunciación y habla. Al final ves tu nivel, un gráfico y qué conviene practicar.</p>
          <ul class="ulist"><li>5 preguntas de escucha</li><li>5 palabras de oído</li><li>5 frases de gramática en voz alta</li><li>3 frases para leer</li><li>Hablar 30 segundos sobre un tema</li></ul>
          <button class="btn primary" data-act="start">${I.play} Empezar</button>${last ? `<p class="tiny">Último chequeo: ${esc(last.level)}, ${last.overall} puntos, el ${new Date(last.at).toLocaleDateString("es-AR", { day: "numeric", month: "long" })}.</p>` : ""}</section>
        ${last ? `<section class="card"><h3>Tu último resultado</h3>${radarSVG(last.sc, (ST.tests || [])[1] && ST.tests[1].sc)}</section>` : ""}</div>`;
      wireNav(back);
      $("[data-act=start]").onclick = () => { view.ck = { i: 0, items: buildCheck(), sc: [] }; render(); };
      return;
    }
    const it = C.items[C.i];
    if (!it) {
      if (!C.result) {
        const agg = {}; SK.forEach(([k]) => { const v = C.items.map((x, i) => (x.k === k ? C.sc[i] : null)).filter((v) => v != null); agg[k] = v.length ? Math.round(v.reduce((a, b) => a + b, 0) / v.length) : 0; });
        const overall = Math.round(SK.reduce((a, [k]) => a + agg[k], 0) / SK.length);
        C.result = { at: Date.now(), sc: agg, overall, level: LV(overall) };
        ST.tests = [C.result].concat(ST.tests || []).slice(0, 12); logHist("check", overall);
      }
      const R0 = C.result, prev = (ST.tests || [])[1], weak = SK.slice().sort((a, b) => R0.sc[a[0]] - R0.sc[b[0]])[0][0];
      const GO = { ear: ["escucha", "Escuchá"], voc: ["voc", "Vocabulario"], gram: ["gram", "Gramática en voz alta"], pron: ["camino", "Tu camino de sonidos"], talk: ["charla", "Charlas y misiones"] };
      app.innerHTML = `<div class="screen stack">${header("Tu nivel", "Chequeo terminado", true)}
        <section class="card levelcard"><p class="eyebrow">Nivel estimado</p><p class="lvbig">${R0.level}</p><p class="muted">${R0.overall} puntos${prev ? " · " + (R0.overall - prev.overall >= 0 ? "+" : "") + (R0.overall - prev.overall) + " desde el anterior" : ""}</p>${radarSVG(R0.sc, prev && prev.sc)}${prev ? '<p class="tiny legendline"><i class="lcur"></i>Hoy <i class="lprev"></i>Chequeo anterior</p>' : ""}</section>
        <section class="card"><h3>Por habilidad</h3><div class="bars">${SK.map(([k, l]) => `<div class="bar"><div class="stack" style="gap:4px"><div class="lbl"><span>${l}</span><span class="muted">${LV(R0.sc[k])}</span></div><div class="meter"><i style="width:${R0.sc[k]}%;background:${R0.sc[k] >= 70 ? "var(--good)" : R0.sc[k] >= 45 ? "var(--mid)" : "var(--bad)"}"></i></div></div><b style="text-align:right">${R0.sc[k]}</b></div>`).join("")}</div></section>
        <section class="card"><h3>Lo que más te conviene ahora</h3><p class="small muted">Tu punto más flojo hoy es ${SK.find((x) => x[0] === weak)[1].toLowerCase()}.</p><button class="btn primary" data-go="${GO[weak][0]}">${GO[weak][1]} ${I.next}</button><button class="btn" data-go="curso">${I.route} Seguir el curso</button></section>
        <p class="tiny">Es una estimación hecha con el reconocedor del teléfono, no un examen oficial. Repetilo cada mes para ver tu avance.</p></div>`;
      wireNav(back);
      return;
    }
    const sect = SK.find((x) => x[0] === it.k)[1], dots = `<div class="dots">${C.items.map((x, k) => `<i class="${k < C.i ? "done" : k === C.i ? "on" : ""}"></i>`).join("")}</div>`;
    const nextBtn = `<button class="btn primary" id="nextbtn" hidden>${C.i < C.items.length - 1 ? "Siguiente" : "Ver mi nivel"} ${I.next}</button>`;
    const shell = (inner) => { app.innerHTML = `<div class="screen stack">${header("Chequeo · " + sect, "Parte " + (SK.findIndex((x) => x[0] === it.k) + 1) + " de 5", true)}${["gram", "pron", "talk"].includes(it.t) ? engineCard() : ""}${dots}${inner}${nextBtn}</div>`; wireNav(back); $("#nextbtn").onclick = () => { if (C.sc[C.i] == null) C.sc[C.i] = 0; C.i++; render(); window.scrollTo(0, 0); }; };
    const showNext = () => { const b = $("#nextbtn"); b.hidden = false; b.scrollIntoView({ behavior: "smooth", block: "nearest" }); };
    const choose = (opts, right, done) => $$("[data-ck]").forEach((b) => (b.onclick = () => {
      if (C.sc[C.i] != null) return; const ok = b.getAttribute("data-ck") === right; C.sc[C.i] = ok ? 100 : 0;
      $$("[data-ck]").forEach((x) => { x.disabled = true; x.classList.add(x.getAttribute("data-ck") === right ? "right" : x === b ? "wrong" : "off"); });
      if (done) done(ok); showNext();
    }));
    if (it.t === "num" || it.t === "voc") {
      const say = it.t === "num" ? it.it.say : it.w.en, opts = it.t === "num" ? it.it.opts : it.opts, right = it.t === "num" ? it.it.show : it.w.es;
      shell(`<section class="card ear"><p class="hint">${it.t === "num" ? "¿Qué escuchaste?" : "¿Qué significa?"}</p><div class="row" style="justify-content:center"><button class="btn primary" data-act="play">${I.speaker} Escuchar</button></div>
        <div class="${it.t === "num" ? "earopts" : "qopts"}">${opts.map((o) => `<button class="${it.t === "num" ? "earbtn num" : "btn qopt"}" data-ck="${esc(o)}">${esc(o)}</button>`).join("")}</div></section>`);
      $("[data-act=play]").onclick = () => TTS.say(say, null, { whole: true });
      choose(opts, right);
      setTimeout(() => { if (view.ck === C && C.items[C.i] === it && C.sc[C.i] == null && view.name === "chequeo") TTS.say(say, null, { whole: true }); }, 350);
      return;
    }
    if (it.t === "readq") {
      const Q = it.rd.qs[it.qi], ss = sentsOf(it.rd.text);
      shell(`<section class="card"><p class="eyebrow">${esc(it.rd.kind)}</p><p class="hint">${it.qi === 0 ? "Escuchá el mensaje entero. Después vienen tres preguntas." : "Podés volver a escucharlo."}</p>
        <div class="row lrow"><button class="btn primary" data-act="lplay">${I.speaker} Escuchar</button><button class="iconbtn" data-act="lstop" aria-label="Pausa">${I.stop}</button></div></section>
        <section class="card"><p class="qq">${esc(Q.q)}</p><p class="small muted qes">${esc(Q.es)}</p><div class="qopts">${it.order.map((oi) => `<button class="btn qopt" data-ck="${esc(Q.o[oi])}">${esc(Q.o[oi])}</button>`).join("")}</div></section>`);
      $("[data-act=lplay]").onclick = () => playSeq(ss, null, it.rd.voice); $("[data-act=lstop]").onclick = () => stopSeq();
      onLeave(() => { if (!(view.name === "chequeo" && view.ck && view.ck.items[view.ck.i] && view.ck.items[view.ck.i].rd === it.rd)) stopSeq(); });
      choose(null, Q.o[0]);
      return;
    }
    if (it.t === "gram") {
      shell(`<section class="card"><p class="eyebrow">${esc(it.it.cue)}</p>${it.it.base ? `<p class="sentence">${esc(it.it.base)}</p>` : ""}${stageHTML("Tocá y decilo en inglés")}<div id="result" class="stack"></div></section>`);
      bindStage("sentence", async (audio) => {
        const r = await Eng.run("free", { audio });
        if (r.silent || !r.text) { $("#result").innerHTML = `<p class="err">No te escuché. Probá de nuevo.</p>`; return; }
        const gr = gradeGram(it.it, r.text); C.sc[C.i] = Math.max(C.sc[C.i] || 0, gr.pass ? 100 : Math.round(gr.sim * 40));
        $("#result").innerHTML = `<p class="small muted">Escuché «${esc(r.text)}».</p>`; showNext();
      }, "Tocá y decilo en inglés");
      return;
    }
    if (it.t === "pron") {
      shell(`<section class="card"><p class="hint">Leé esta frase en voz alta.</p><p class="sentence">${esc(it.s)}</p>${stageHTML("Tocá y leé")}<div id="result" class="stack"></div></section>`);
      bindStage("sentence", async (audio) => {
        const r = await analyzeSentence(audio, it.s);
        if (r.silent) { $("#result").innerHTML = `<p class="err">No te escuché. Probá de nuevo.</p>`; return; }
        C.sc[C.i] = Math.max(C.sc[C.i] || 0, r.overall); $("#result").innerHTML = `<p class="small muted">Listo, claridad ${r.overall} sobre 100.</p>`; showNext();
      }, "Tocá y leé");
      return;
    }
    shell(`<section class="card"><p class="hint">Hablá hasta 30 segundos. No importa que salga perfecto: importa que sigas hablando.</p><p class="sentence" style="text-align:left">${esc(it.p.en)}</p><p class="small muted">${esc(it.p.es)}</p>
      <button class="btn sm" data-say="${esc(it.p.en)}">${I.speaker} Escuchar la pregunta</button>${stageHTML("Tocá, hablá y tocá de nuevo para terminar")}<div id="result" class="stack"></div></section>`);
    bindStage("free", async (audio) => {
      const r = await Eng.run("free", { audio });
      if (r.silent || !r.text) { $("#result").innerHTML = `<p class="err">No te escuché. Probá de nuevo.</p>`; return; }
      C.sc[C.i] = Math.max(C.sc[C.i] || 0, talkScore(r)); $("#result").innerHTML = `<p class="small muted">${(r.words || []).length} palabras, ${r.wpm || 0} por minuto.</p>`; showNext();
    }, "Tocá, hablá y tocá de nuevo para terminar");
  }

  /* ---------- CHARLAS MODELO: escuchá la charla completa ---------- */
  const SLOT_DEF = { name: "Maxi", place: "Buenos Aires" };
  function modelLines(sc) {
    const out = [], fill = (s) => String(s).replace(/\{(\w+)\}/g, (m, k) => SLOT_DEF[k] || "").replace(/\s+([,.!?])/g, "$1").trim();
    let id = sc.start, guard = 0;
    while (id && sc.turns[id] && guard++ < 24) {
      const t = sc.turns[id], say = Array.isArray(t.say) ? t.say[0] : t.say;
      if (say) out.push({ me: false, text: fill(say), es: t.es || "" });
      if (t.end) break;
      const m = (t.model || [])[0]; if (m) out.push({ me: true, text: fill(m), es: t.you || "" });
      const re = (t.react || [])[0]; if (re && out.length) { const nx = t.next && sc.turns[t.next]; if (nx) out.push({ me: false, text: fill(re), es: "" }); }
      id = t.next || (t.branch && t.branch[0] && t.branch[0].to) || null;
    }
    return out;
  }
  function vDialogos() {
    const cats = {}; CV.SCENES.forEach((sc) => { const c = sc.cat || "Clásicas"; (cats[c] = cats[c] || []).push(sc); });
    app.innerHTML = `<div class="screen stack">${header("Charlas modelo", "Escuchá cómo suena una charla real", true)}
      <p class="muted">Cada charla completa, con la otra persona y una respuesta modelo, en dos voces distintas. Escuchala antes de hacerla vos: te quedan las frases en el oído.</p>
      ${Object.keys(cats).map((c) => `<section class="stack"><h3>${esc(c)}</h3><div class="list">${cats[c].map((sc) => `<button class="item" data-dlg="${sc.id}">${avatar(sc.who.name)}<span style="min-width:0"><span class="t">${esc(sc.title)}</span><br><span class="s">${esc(sc.who.name)} · ${esc(sc.sub || sc.who.role)}</span></span><span class="pill">${sc.level || ""}</span></button>`).join("")}</div></section>`).join("")}</div>`;
    wireNav(view.from || { name: "escucha" });
    $$("[data-dlg]").forEach((b) => (b.onclick = () => go({ name: "dialogo", id: b.getAttribute("data-dlg"), from: { name: "dialogos", from: view.from } })));
  }
  function vDialogo() {
    const sc = CV.SCENES.find((x) => x.id === view.id); if (!sc) { go({ name: "dialogos" }); return; }
    const lines = modelLines(sc), them = { tone: sc.who.tone, accent: sc.who.accent }, me = { tone: sc.who.tone === "f" ? "m" : "f", accent: "US" };
    const hide = !!view.hide, tr = !!view.tr;
    app.innerHTML = `<div class="screen stack">${header(sc.title, "Charla modelo · " + sc.who.name, true)}
      <section class="card"><p class="small muted">${esc(sc.intro)}</p>
        <div class="row lrow"><button class="btn primary" data-act="all">${I.play} Escuchar</button><button class="btn" data-act="slow">Lento</button><button class="iconbtn" data-act="stop" aria-label="Pausa">${I.stop}</button></div>
        <div class="row"><button class="chip" data-act="hide" aria-pressed="${hide}">${I.eye} Ocultar el texto</button><button class="chip" data-act="tr" aria-pressed="${tr}">Ver en castellano</button></div></section>
      <div class="dlg${hide ? " veil" : ""}" id="dlg">${lines.map((l, i) => `<button class="dl ${l.me ? "me" : "them"}" data-li="${i}">${l.me ? "" : avatar(sc.who.name)}<span class="db"><span class="dt">${esc(l.text)}</span>${tr && l.es && !l.me ? `<span class="des">${esc(l.es)}</span>` : ""}</span></button>`).join("")}</div>
      <section class="card"><p class="small muted">Ahora te toca a vos: la misma charla, pero respondés con tu voz.</p><button class="btn primary" data-act="mine">${I.mic} Hacer la charla</button></section></div>`;
    wireNav(view.from || { name: "dialogos" });
    const mark = (i) => { $$("#dlg [data-li]").forEach((el) => el.classList.toggle("now", +el.getAttribute("data-li") === i)); const el = $(`#dlg [data-li="${i}"]`); if (el) el.scrollIntoView({ behavior: "smooth", block: "center" }); };
    const run = async (rate) => {
      const tk = ++LTOK;
      for (let i = 0; i < lines.length; i++) { if (tk !== LTOK) return; mark(i); await TTS.say(lines[i].text, rate, Object.assign({ whole: true }, lines[i].me ? me : them)); if (tk !== LTOK) return; await sleep(rate ? 420 : 260); }
      if (tk === LTOK) { mark(-1); ST.dial = (ST.dial || 0) + 1; markDay("ear"); save(); }
    };
    onLeave(() => stopSeq());
    $("[data-act=all]").onclick = () => run(null); $("[data-act=slow]").onclick = () => run(0.6); $("[data-act=stop]").onclick = () => { stopSeq(); mark(-1); };
    $("[data-act=hide]").onclick = () => { view.hide = !hide; render(); };
    $("[data-act=tr]").onclick = () => { view.tr = !tr; render(); };
    $("[data-act=mine]").onclick = () => go({ name: "conv", id: sc.id });
    $$("#dlg [data-li]").forEach((b) => (b.onclick = () => { const i = +b.getAttribute("data-li"); LTOK++; mark(i); TTS.say(lines[i].text, null, Object.assign({ whole: true }, lines[i].me ? me : them)).then(() => mark(-1)); }));
  }

  /* ---------- BUSCADOR ---------- */
  let SIDX = null;
  function searchIndex() {
    if (SIDX) return SIDX;
    const out = [], add = (type, title, sub, go, extra) => out.push({ type, title, sub: sub || "", go, n: normEs(title + " " + (sub || "") + " " + (extra || "")) });
    LESSONS.forEach((L) => add("Clase", "Clase " + L.n + " · " + L.title, L.goal, { name: "clase", id: L.n }, L.unit));
    [["Curso", "24 clases hasta B1", "curso"], ["Chequeo de nivel", "Medí tu nivel", "chequeo"], ["Gramática en voz alta", "12 temas", "gram"], ["Vocabulario", "224 palabras con repaso", "voc"], ["¿Cómo se dice?", "Del castellano al inglés", "como"], ["Eco", "Escuchá y repetí de memoria", "eco"], ["Números", "Precios, horas y fechas", "num"], ["Deletreo", "Letras, nombres y mails", "spell"], ["Textos", "Escuchá y respondé", "leer"], ["Charlas modelo", "Escuchá charlas completas", "dialogos"], ["Camino de sonidos", "31 pasos", "camino"], ["Entonación", "La melodía de la frase", "entona"], ["Acento de palabra", "La sílaba fuerte", "stress"], ["Habla conectada", "Cómo se pegan las palabras", "cs"], ["Trabalenguas", "16 para soltar la lengua", "twist"], ["Palabras difíciles", "287 palabras", "dificiles"], ["Cuaderno", "Tus correcciones", "cuaderno"], ["Progreso", "Tu avance y medallas", "progreso"], ["Ajustes", "Voz, tema, copia de seguridad", "ajustes"]]
      .forEach(([t, s, n]) => add("Herramienta", t, s, { name: n }));
    CV.SCENES.forEach((sc) => add("Charla", sc.title, sc.sub || sc.who.role, { name: "conv", id: sc.id }, sc.intro + " " + (sc.cat || "")));
    PL.MISSIONS.forEach((m) => add("Misión", m.title, m.sub, { name: "mision", id: m.id }, m.intro));
    PL.KINDS.forEach((k) => k.ctx.forEach((c) => add("Charla generada", k.name + " · " + c.t, "", { name: "conv", id: "gen:" + k.id + ":" + c.id })));
    P3.READ.forEach((r) => add("Texto", r.title, r.kind + " · " + r.level, { name: "leer", id: r.id }, r.es));
    Object.keys(SND.GUIDES).forEach((id) => { const g = SND.GUIDES[id]; add("Sonido", g.title, g.ex, { name: "guia", id }); });
    P4.GRAM.forEach((t) => add("Gramática", t.title, t.sub, { name: "gramt", id: t.id }, t.ex.join(" ")));
    P4.VOCAB.forEach((d) => { add("Vocabulario", d.title, d.words.length + " palabras", { name: "vocd", id: d.id }); d.words.forEach((w) => add("Palabra", w.en, w.es, { word: w.en }, w.ex)); });
    P3.PHRASES.forEach((c) => c.items.forEach((it) => add("Frase", it.en, it.es, { phrase: it, cat: c.name })));
    X.HARD.forEach((gr) => gr.items.forEach((h) => add("Palabra", h.w, h.r, { word: h.w })));
    SIDX = out; return out;
  }
  const S_ORDER = ["Herramienta", "Clase", "Charla", "Misión", "Charla generada", "Sonido", "Gramática", "Vocabulario", "Texto", "Frase", "Palabra"];
  const S_FILL = new Set("quiero quisiera busco buscar algo sobre ingles practicar necesito tengo hay".split(" "));
  function runSearch(q) {
    const qt = normEs(q).trim().split(" ").filter((x) => x.length > 1 && !ES_STOP.has(x) && !S_FILL.has(x)); if (!qt.length) return [];
    const res = []; let maxM = 0;
    searchIndex().forEach((e) => {
      let sc = 0, m = 0;
      for (const t of qt) { if (e.n.includes(" " + t)) { sc += 2; m++; } else if (t.length > 3 && e.n.includes(t.slice(0, 4))) { sc += 1; m++; } }
      if (!m) return;
      if (normEs(e.title).includes(" " + qt[0])) sc += 2;
      maxM = Math.max(maxM, m); res.push({ e, sc, m });
    });
    const need = maxM >= 3 ? maxM - 1 : maxM;
    return res.filter((x) => x.m >= need).sort((a, b) => b.sc - a.sc || S_ORDER.indexOf(a.e.type) - S_ORDER.indexOf(b.e.type));
  }
  function searchResHTML(q) {
    if (!q.trim()) return `<p class="small muted">Probá con «aeropuerto», «th», «pasado», «reunión», «precio» o una palabra en inglés.</p>`;
    const r = runSearch(q); if (!r.length) return `<p class="small muted">No encontré nada con «${esc(q)}». Probá con otra palabra.</p>`;
    const groups = {}; r.forEach((x) => { (groups[x.e.type] = groups[x.e.type] || []).push(x.e); });
    return S_ORDER.filter((t) => groups[t]).map((t) => `<section class="stack"><p class="eyebrow">${t} · ${groups[t].length}</p><div class="list${t === "Palabra" || t === "Frase" ? " hard" : ""}">${groups[t].slice(0, 6).map((e) => e.go.phrase ? phRow(e.go.phrase, e.go.cat) : e.go.word ? `<div class="hitem"><div class="grow"><p class="bt">${esc(e.title)}</p><p class="small muted">${esc(e.sub)}</p></div><button class="mini" data-say="${esc(e.title)}" aria-label="Escuchar">${I.speaker}</button><button class="mini" data-word="${esc(e.title.split(" ")[0])}" aria-label="La boca">${I.mouth}</button></div>` : `<button class="item sitem" data-sgo='${esc(JSON.stringify(e.go))}'><span style="min-width:0"><span class="t">${esc(e.title)}</span><br><span class="s">${esc(e.sub)}</span></span>${I.next}</button>`).join("")}</div></section>`).join("");
  }
  function vBuscar() {
    const q = view.q || "";
    app.innerHTML = `<div class="screen stack">${header("Buscar", "Todo Voz en un lugar", true)}
      <div class="searchbar"><span class="sic">${I.search || I.target}</span><input id="sq" type="search" enterkeyhint="search" autocomplete="off" placeholder="Charlas, sonidos, palabras…" value="${esc(q)}" aria-label="Buscar"></div>
      <details class="card flat"><summary class="small" style="cursor:pointer;font-weight:700">${I.mic} Buscar con la voz</summary>${stageHTML("Tocá y decí qué buscás, en castellano")}</details>
      <div id="sres" class="stack">${searchResHTML(q)}</div></div>`;
    wireNav(view.from || { name: "hoy" });
    const inp = $("#sq"), out = $("#sres");
    const upd = () => { view.q = inp.value; out.innerHTML = searchResHTML(inp.value); bindCommon(out); bindRes(); };
    const bindRes = () => $$("[data-sgo]", out).forEach((b) => (b.onclick = () => go(Object.assign(JSON.parse(b.getAttribute("data-sgo")), { from: { name: "buscar", q: view.q } }))));
    inp.addEventListener("input", upd); bindRes();
    if (!q) setTimeout(() => { try { inp.focus({ preventScroll: true }); } catch (e) {} }, 200);
    bindStage("sentence", async (audio) => {
      const r = await Eng.run("es", { audio });
      if (r.silent || !r.es) { $("#miclabel").textContent = "No te escuché. Probá de nuevo."; return; }
      inp.value = r.es.replace(/[¿?¡!.]/g, ""); upd();
    }, "Tocá y decí qué buscás, en castellano");
  }

  /* ---------- BIENVENIDA y prueba de micrófono ---------- */
  function micTestHTML() { return `<div class="mictest"><canvas class="wave" id="wave" width="680" height="96" aria-hidden="true"></canvas><button class="btn" data-act="mtest">${I.mic} Probar el micrófono</button><p class="small muted" id="mtres">Grabamos 3 segundos para ver si te escucha bien.</p></div>`; }
  function bindMicTest(after) {
    const b = $("[data-act=mtest]"); if (!b) return;
    b.onclick = async () => {
      const res = $("#mtres"), hist = []; let raf = 0, peak = 0;
      b.disabled = true; res.textContent = "Decí algo en voz normal…";
      const loop = () => { hist.push(Mic.level); peak = Math.max(peak, Mic.level); if (hist.length > 200) hist.shift(); drawWave(hist); raf = requestAnimationFrame(loop); };
      try {
        const rec = await Mic.record({ silence: 1.2, max: 3, wait: 3, onStart: () => { raf = requestAnimationFrame(loop); } });
        cancelAnimationFrame(raf); lastAudio = rec.audio.slice(0);
        const good = rec.speech && peak > 0.02, low = rec.speech && peak <= 0.02;
        res.innerHTML = good ? `${I.check} Te escucho bien. <button class="linkbtn" data-me>Escucharte</button>` : low ? "Te escucho muy bajo. Acercá el teléfono o hablá un poco más fuerte." : "No te escuché. Revisá que el micrófono tenga permiso.";
        bindCommon(res); if (after) after(good);
      } catch (e) { cancelAnimationFrame(raf); res.textContent = e && e.name === "NotAllowedError" ? "Sin permiso para el micrófono. Habilitalo en los ajustes del navegador." : "No se pudo abrir el micrófono."; }
      b.disabled = false;
    };
  }
  function vBienvenida() {
    const s = view.step || 0, S = ST.settings;
    const finish = (to) => { ST.onb = true; save(); go(to || { name: "hoy" }); };
    const steps = [
      () => `<section class="onb"><div class="onbart">${I.wave || I.mic}</div><h1>Hablá inglés con alguien que te escucha</h1><p class="muted">Voz te escucha, te dice qué sonido corregir y charla con vos en situaciones reales. Todo pasa en tu teléfono: tu voz no sale de acá.</p>
        <ul class="ulist"><li>Un curso de 24 clases hasta B1</li><li>Más de 130 charlas y misiones</li><li>Pronunciación con la boca animada y tu curva de voz</li><li>Gramática y vocabulario en voz alta</li></ul></section>`,
      () => `<section class="onb"><h2>¿Cuánto querés practicar?</h2><div class="seg" role="group">${[[10, "Suave · 10"], [20, "Normal · 20"], [40, "Intensa · 40"]].map(([v, l]) => `<button data-og="${v}" aria-pressed="${(S.goal || 20) === v}">${l}</button>`).join("")}</div><p class="small muted">Ejercicios por día. Lo podés cambiar cuando quieras.</p>
        <h2>¿Qué acento preferís?</h2><div class="seg" role="group"><button data-oa="US" aria-pressed="${S.accent === "US"}">Estadounidense</button><button data-oa="UK" aria-pressed="${S.accent === "UK"}">Británico</button></div><button class="btn sm" data-say="Hi! I'm going to help you practice your English every day.">${I.speaker} Escuchar cómo suena</button></section>`,
      () => `<section class="onb"><h2>Probemos el micrófono</h2><p class="muted">Buscá un lugar sin mucho ruido y tené el teléfono a un palmo de la boca.</p>${micTestHTML()}${engineCard()}<p class="tiny">El reconocedor se baja una sola vez, unos 100 MB. Conviene wifi.</p></section>`,
      () => `<section class="onb"><div class="onbart">${I.route}</div><h2>Todo listo</h2><p class="muted">Tu primera clase es «Presentarte»: decir quién sos, de dónde sos y a qué te dedicás.</p></section>`
    ];
    app.innerHTML = `<div class="screen stack onbwrap"><div class="onbtop"><div class="dots">${steps.map((_, i) => `<i class="${i < s ? "done" : i === s ? "on" : ""}"></i>`).join("")}</div><button class="linkbtn" data-act="skip">Saltar</button></div>${steps[s]()}
      <div class="onbbtns">${s > 0 ? `<button class="btn" data-act="prev">Atrás</button>` : ""}${s < steps.length - 1 ? `<button class="btn primary" data-act="nextst">${s === 0 ? "Empezar" : "Seguir"} ${I.next}</button>` : `<button class="btn primary" data-act="lesson">${I.play} Empezar la clase 1</button>`}</div></div>`;
    $("[data-act=skip]").onclick = () => finish();
    const pv = $("[data-act=prev]"); if (pv) pv.onclick = () => { view.step = s - 1; render(); };
    const nx = $("[data-act=nextst]"); if (nx) nx.onclick = () => { view.step = s + 1; render(); };
    const ls = $("[data-act=lesson]"); if (ls) ls.onclick = () => finish({ name: "clase", id: 1 });
    $$("[data-og]").forEach((b) => (b.onclick = () => { ST.settings.goal = +b.getAttribute("data-og"); save(); render(); }));
    $$("[data-oa]").forEach((b) => (b.onclick = () => { ST.settings.accent = b.getAttribute("data-oa"); ST.settings.voice = ""; save(); render(); }));
    bindMicTest(() => { Eng.cached().then((c) => { if (!c && Eng.status === "idle") Eng.start(); }); });
  }

  /* ---------- HOY ---------- */
  function vHoy() {
    const s = streak(), L = lvlOf(ST.xp || 0), g = goalN(), dn = ST.days[dkey(new Date())] || 0, mins = minsOn(dkey(new Date()));
    const standalone = window.matchMedia("(display-mode: standalone)").matches || navigator.standalone;
    const ios = /iP(hone|ad|od)/.test(navigator.userAgent);
    const items = planItems(), doneN = items.filter((x) => x.n >= x.of).length, CL = curLesson(), ch = challenges(), vdue = vocDueAll().length;
    app.innerHTML = `<div class="screen stack">${header("Voz", hello())}
      <section class="card hero">
        <div class="herotop">${ringSVG(dn / g, dn >= g ? "Meta" : dn + "/" + g)}
          <div class="grow" style="min-width:0"><p class="herolv">Nivel ${L.n} <span>· ${(ST.xp || 0).toLocaleString("es-AR")} puntos</span></p>
            <div class="xpbar" role="img" aria-label="${L.pct}% hacia el nivel ${L.n + 1}"><i style="width:${Math.max(3, L.pct)}%"></i></div>
            <p class="small heroline">${dn >= g ? "Cumpliste la meta de hoy" : "Te faltan " + (g - dn) + (g - dn === 1 ? " ejercicio" : " ejercicios")} · ${mins} min hoy</p></div>
          <span class="flamepill" title="Días seguidos">${I.flame}<b>${s}</b></span></div>
        <button class="btn herobtn" data-act="session">${I.play} Sesión de 5 minutos</button>
      </section>
      ${INST && !standalone ? `<section class="card installcard"><div class="row" style="flex-wrap:nowrap;gap:12px"><span class="ticon big">${I.down}</span><div style="min-width:0"><h3>Instalá Voz</h3><p class="small muted">Se abre a pantalla completa, funciona sin internet y te avisa en el ícono qué repasar.</p></div></div><button class="btn primary" data-act="install">Instalar</button></section>` : ""}
      ${engineCard()}
      ${lessonCardHTML(CL)}
      <section class="card"><div class="row" style="justify-content:space-between"><h3>Plan de hoy</h3><span class="pill ${doneN === items.length ? "good" : "acc"}">${doneN} de ${items.length}</span></div>
        <div class="plan">${items.map((x, i) => { const ok = x.n >= x.of; return `<button class="pitem${ok ? " ok" : ""}" data-plan="${i}"><span class="pic">${ok ? I.check : x.ic}</span><span class="grow" style="min-width:0"><b>${esc(x.t)}</b><span class="small muted">${esc(x.s)}</span></span><span class="pcount">${Math.min(x.n, x.of)}/${x.of}</span></button>`; }).join("")}
        ${vdue ? `<button class="pitem" data-act="vocrev"><span class="pic">${I.book}</span><span class="grow" style="min-width:0"><b>Vocabulario</b><span class="small muted">${vdue} ${vdue === 1 ? "palabra para repasar" : "palabras para repasar"}</span></span><span class="pcount">${vdue}</span></button>` : ""}</div></section>
      ${ch.length ? `<section class="card"><div class="row" style="justify-content:space-between"><h3>Desafíos de la semana</h3><span class="pill acc">${ch.filter((x) => x.done).length} de ${ch.length}</span></div>
        <div class="chal">${ch.map((x) => `<div class="chitem${x.done ? " ok" : ""}"><span class="pic">${x.done ? I.check : I[x.c.ic] || I.spark}</span><div class="grow" style="min-width:0"><b>${esc(x.c.t)}</b><div class="meter"><i style="width:${Math.round((100 * x.v) / x.c.n)}%"></i></div></div><span class="pcount">${x.v}/${x.c.n}</span></div>`).join("")}</div><p class="tiny">Cada desafío cumplido suma 100 puntos. Se renuevan los lunes.</p></section>` : ""}
      <section class="stack"><h3>Herramientas</h3><div class="tools three">
        ${tl('data-go="como"', I.chat, "¿Cómo se dice?", "Del castellano al inglés")}
        ${tl('data-go="gram"', I.text, "Gramática", "En voz alta")}
        ${tl('data-go="voc"', I.book, "Vocabulario", vdue ? vdue + " para repasar" : "224 palabras")}
        ${tl('data-go="eco"', I.repeat, "Eco", "Escuchá y repetí")}
        ${tl('data-go="num"', I.target, "Números", "Precios y horas")}
        ${tl('data-go="dialogos"', I.ear, "Charlas modelo", "Escuchá completas")}
        ${tl('data-act="mis"', I.route, "Misiones", "Vos preguntás")}
        ${tl('data-go="chequeo"', I.chart, "Chequeo", (ST.tests || [])[0] ? "Tu nivel · " + ST.tests[0].level : "Medí tu nivel")}
        ${tl('data-go="buscar"', I.search || I.target, "Buscar", "Todo en un lugar")}
      </div></section>
      <section class="card"><div class="row" style="justify-content:space-between;flex-wrap:nowrap"><h3>Tu semana</h3><button class="btn sm ghost" style="flex:none" data-go="progreso">${I.chart} Progreso</button></div>${weekSVG()}<p class="tiny">${weekMins()} minutos esta semana. La línea marca tu meta: ${g} ejercicios por día.</p></section>
      ${!standalone && !INST && !ST.tipSeen ? `<section class="card flat" id="installtip"><h3>Tenela como app</h3><p class="small muted">${ios ? "En Safari tocá Compartir y después «Agregar a pantalla de inicio»." : "En el menú del navegador elegí «Instalar app» o «Agregar a la pantalla principal»."} Se abre a pantalla completa y funciona sin internet.</p><button class="btn sm ghost" data-act="tipok">Entendido</button></section>` : ""}
      <p class="tiny privacy">${I.shield}<span>Tu voz se analiza en el teléfono. No se graba en ningún servidor.</span></p>
    </div>`;
    wireNav();
    $("[data-act=session]").onclick = () => startSession();
    $("[data-act=mis]").onclick = () => { convCat = "Misiones"; go({ name: "charla" }); };
    $$("[data-plan]").forEach((b) => (b.onclick = () => go(items[+b.getAttribute("data-plan")].go)));
    const vr = $("[data-act=vocrev]"); if (vr) vr.onclick = () => go({ name: "vocd", mode: "rev", all: true, from: { name: "hoy" } });
    const ins = $("[data-act=install]"); if (ins) ins.onclick = async () => { try { INST.prompt(); await INST.userChoice; } catch (e) {} INST = null; render(); };
    const t = $("[data-act=tipok]"); if (t) t.onclick = () => { ST.tipSeen = true; save(); $("#installtip").remove(); };
  }

  /* ---------- APRENDÉ (antes Frases) ---------- */
  function vFrases() {
    const nPh = P3.PHRASES.reduce((a, c) => a + c.items.length, 0), rd = Object.values(ST.leer || {}).filter((x) => x.r != null).length, vdue = vocDueAll().length, CL = curLesson();
    app.innerHTML = `<div class="screen stack">${header("Aprendé", "Curso, gramática, vocabulario y frases")}
      ${lessonCardHTML(CL)}
      <div class="tools">
        ${tl('data-go="curso"', I.route, "El curso", courseDone() + " de " + LESSONS.length + " clases")}
        ${tl('data-go="gram"', I.text, "Gramática en voz alta", P4.GRAM.length + " temas para decir, no escribir")}
        ${tl('data-go="voc"', I.book, "Vocabulario", vdue ? vdue + " palabras para repasar hoy" : P4.VOCAB.reduce((a, d) => a + d.words.length, 0) + " palabras con repaso")}
        ${tl('data-go="como"', I.chat, "¿Cómo se dice?", nPh + " frases y expresiones")}
        ${tl('data-leer="read"', I.mic, "Leé en voz alta", rd ? rd + " de " + P3.READ.length + " textos leídos" : P3.READ.length + " textos, frase por frase")}
        ${tl('data-go="dificiles"', I.mouth, "Palabras difíciles", X.HARD.reduce((n, gr) => n + gr.items.length, 0) + " palabras")}
        ${tl('data-go="chequeo"', I.chart, "Chequeo de nivel", (ST.tests || [])[0] ? "Último · " + ST.tests[0].level : "Unos 10 minutos")}
        ${tl('data-go="buscar"', I.search || I.target, "Buscar", "Charlas, sonidos, palabras")}
      </div>
      <h3>Series para leer en voz alta</h3>
      <p class="muted">Cada palabra sale en verde, ámbar o rojo, y si alguna sonó como otra palabra te lo marca con el sonido que hay que corregir.</p>
      <div class="list">${D.SERIES.map((s, i) => { const st = ST.series[s.id]; return `<button class="item" data-serie="${s.id}"><span class="badge">P${i + 1}</span><span style="min-width:0"><span class="t">${esc(s.title)}</span><br><span class="s">${esc(s.sound)}</span></span>${st ? `<span class="pill ${st.best >= 70 ? "good" : st.best >= 40 ? "mid" : "bad"}">${st.best}</span>` : '<span class="pill">Nueva</span>'}</button>`; }).join("")}</div></div>`;
    wireNav();
    $$("[data-serie]").forEach((b) => (b.onclick = () => go({ name: "serie", id: b.getAttribute("data-serie"), i: 0 })));
    $$("[data-leer]").forEach((b) => (b.onclick = () => go({ name: "leer", mode: b.getAttribute("data-leer") })));
  }

  /* ---------- ESCUCHÁ ---------- */
  function vEscucha() {
    const e = ST.eco || {}, nm = ST.num || {}, sp = ST.spell || {}, rd = Object.values(ST.leer || {}).filter((x) => x.q != null).length;
    app.innerHTML = `<div class="screen stack">${header("Escuchá", "Entrená el oído")}
      <p class="muted">Voces de Estados Unidos y el Reino Unido. Primero entendé, después respondé con tu voz o tocando la opción.</p>
      <div class="tools">
        ${tl('data-go="dialogos"', I.chat, "Charlas modelo", (ST.dial || 0) ? (ST.dial || 0) + " escuchadas" : CV.SCENES.length + " charlas completas")}
        ${tl('data-go="eco"', I.repeat, "Eco", "Nivel " + (e.max || 1) + " · repetí de memoria")}
        ${tl('data-go="leer"', I.book, "Textos", rd ? rd + " de " + P3.READ.length + " escuchados" : "Mensajes, noticias y anuncios")}
        ${tl('data-go="num"', I.target, "Números", nm.n ? "Aciertos " + pctOf(nm.ok, nm.n) + " %" : "Precios, horas y fechas")}
        ${tl('data-go="spell"', I.text, "Deletreo", sp.n ? "Aciertos " + pctOf(sp.ok, sp.n) + " %" : "Letras, nombres y mails")}
        ${tl('data-vocear="1"', I.book, "Palabras de oído", "Tu vocabulario")}
        ${tl('data-oido="mix"', I.ear, "Pares de sonidos", earAccAll() != null ? "Tu oído " + earAccAll() + " %" : "Ship o sheep")}
        ${tl('data-go="repeti"', I.speaker, "Repetí", "Una frase al azar")}
      </div>
      <section class="card"><h3>Charlas de escucha</h3><p class="small muted">Charlas donde lo importante es entender: llamadas, indicaciones, cambios de último momento. Antes de cada parte te digo qué dato prestar atención.</p><button class="btn" data-act="lconv">${I.chat} Ver las charlas</button></section>
      <section class="card flat"><h3>Cómo sacarle el jugo</h3><p class="small muted">Escuchá primero sin leer. Si no entendés, bajá la velocidad antes de mirar el texto. Al final, repetí en voz alta lo que te costó: lo que podés decir, lo entendés mejor.</p></section></div>`;
    wireNav();
    $("[data-act=lconv]").onclick = () => { convCat = "Escucha activa"; go({ name: "charla" }); };
    $("[data-vocear]").onclick = () => { const learned = vocAll().filter((x) => x.s && x.s.lv >= 1); if (learned.length < 6) { toast("Primero aprendé algunas palabras en Vocabulario."); go({ name: "voc", from: { name: "escucha" } }); return; } go({ name: "vocd", all: true, mode: "ear", from: { name: "escucha" } }); };
  }

  /* ---------- recordatorio diario en el calendario ---------- */
  function reminderICS(hour) {
    const d = new Date(); d.setDate(d.getDate() + 1); const p = (n) => String(n).padStart(2, "0");
    const day = d.getFullYear() + p(d.getMonth() + 1) + p(d.getDate()), now = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+Z$/, "Z"), url = location.origin + location.pathname;
    return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Voz//Recordatorio//ES", "CALSCALE:GREGORIAN", "BEGIN:VEVENT", "UID:voz-diario-" + Date.now() + "@voz", "DTSTAMP:" + now,
      "DTSTART:" + day + "T" + p(hour) + "0000", "DURATION:PT15M", "RRULE:FREQ=DAILY", "SUMMARY:Practicar inglés con Voz", "DESCRIPTION:Diez minutos con Voz: " + url, "URL:" + url,
      "BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:Hora de practicar inglés", "TRIGGER:PT0M", "END:VALARM", "END:VEVENT", "END:VCALENDAR"].join("\r\n");
  }
  async function saveReminder(hour) {
    const data = reminderICS(hour), name = "voz-recordatorio.ics";
    try { const f = new File([data], name, { type: "text/calendar" }); if (navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f], title: "Recordatorio de Voz" }); return; } } catch (e) { if (e && e.name === "AbortError") return; }
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([data], { type: "text/calendar" })); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
    toast("Abrí el archivo para sumarlo a tu calendario.");
  }
  function applyZoom() { const z = +ST.settings.zoom || 1; document.documentElement.style.setProperty("--zoom", String(z)); document.documentElement.classList.toggle("zoomed", z !== 1); }

  function progExtraHTML() {
    const t = (ST.tests || [])[0], dn = courseDone(), wm = weekMins(), tm = Object.values(ST.secs || {}).reduce((a, b) => a + b, 0);
    return `<section class="card"><div class="row" style="justify-content:space-between;flex-wrap:nowrap"><h3>Tu nivel</h3>${t ? `<span class="pill acc">${esc(t.level)}</span>` : ""}</div>
      ${t ? radarSVG(t.sc, (ST.tests || [])[1] && ST.tests[1].sc) + `<p class="tiny">Chequeo del ${new Date(t.at).toLocaleDateString("es-AR", { day: "numeric", month: "long" })}. Repetilo cada mes para ver tu avance.</p>` : `<p class="small muted">Hacé el chequeo de nivel, unos 10 minutos, para ver tu nivel en escucha, vocabulario, gramática, pronunciación y habla.</p>`}
      <button class="btn sm" data-go="chequeo">${I.chart} ${t ? "Repetir el chequeo" : "Hacer el chequeo"}</button></section>
      <section class="card"><div class="stats"><div class="stat"><b>${wm}</b><span>minutos esta semana</span></div><div class="stat"><b>${Math.round(tm / 60)}</b><span>minutos en total</span></div><div class="stat"><b>${dn}/${LESSONS.length}</b><span>clases del curso</span></div></div>
      <div class="stats"><div class="stat"><b>${vocAll().filter((x) => x.s && x.s.lv >= 1).length}</b><span>palabras aprendidas</span></div><div class="stat"><b>${Object.values(ST.gram || {}).filter((g) => g.best >= 75).length}/${P4.GRAM.length}</b><span>temas de gramática</span></div><div class="stat"><b>${ST.dial || 0}</b><span>charlas modelo</span></div></div></section>`;
  }

  /* ---------- arranque ---------- */
  applyTheme();
  applyZoom();
  if (!ST.onb && (Object.keys(ST.days).length || (ST.xp || 0) > 0)) { ST.onb = true; save(); }
  try {
    const qs = new URLSearchParams(location.search), gt = qs.get("go");
    if (gt && /^(como|eco|num|spell|leer|charla|repaso|voc|gram|curso|chequeo|dialogos|buscar|escucha|frases|sonidos)$/.test(gt)) view = gt === "repaso" ? { name: "repaso", fresh: true } : { name: gt };
    if (gt) history.replaceState(null, "", location.pathname);
  } catch (e) {}
  if (!ST.onb) view = { name: "bienvenida", step: 0 };
  TTS.init();
  render();
  try { if (sessionStorage.getItem("voz-upd")) { sessionStorage.removeItem("voz-upd"); setTimeout(() => toast("Voz se actualizó a la versión nueva."), 600); } } catch (e) {}
  Eng.cached().then((c) => { if (c) Eng.start(); });
  /* Versión nueva: el service worker la baja completa y, si no estás en medio de algo, la app se recarga sola. */
  if ("serviceWorker" in navigator && location.protocol === "https:") {
    const hadCtl = !!navigator.serviceWorker.controller; let reloading = false;
    const reloadNow = () => { if (reloading) return; reloading = true; try { sessionStorage.setItem("voz-upd", "1"); } catch (e) {} location.reload(); };
    const busy = () => Mic.state === "rec" || ["conv", "mision", "iachat", "session", "repaso", "eco", "leer", "num", "spell"].includes(view.name);
    const showUpd = () => {
      if ($("#updbar")) return;
      const b = document.createElement("div"); b.id = "updbar"; b.className = "updbar"; b.setAttribute("role", "status");
      b.innerHTML = '<span>Hay una versión nueva de Voz</span><button type="button">Actualizar</button>';
      b.querySelector("button").onclick = reloadNow; document.body.appendChild(b);
    };
    navigator.serviceWorker.addEventListener("controllerchange", () => { if (!hadCtl) return; if (busy()) showUpd(); else reloadNow(); });
    navigator.serviceWorker.register("sw.js").then((reg) => {
      const check = () => { try { reg.update(); } catch (e) {} };
      document.addEventListener("visibilitychange", () => { if (!document.hidden) check(); });
      setInterval(check, 30 * 60 * 1000);
    }).catch(() => {});
  }
  document.addEventListener("visibilitychange", () => { if (document.hidden && Mic.state === "rec") Mic.stop(); if (!document.hidden) wakeSync(); });
  window.__voz = { P4, gradeGram, gNorm, sayMatch, LESSONS, lessonInfo, curLesson, courseDone, challenges, weekState, buildCheck, talkScore, radarSVG, modelLines, runSearch, reminderICS, vocAll, vocDueAll, vocGrade, applyZoom, P3, searchPhrases, numItem, NUMK, nw, yearW, ordW, spellSay, spellVariants, emailVariants, ecoPool, lvlOf, planItems, medalCheck, MEDALS, today, applyTheme, misText: (t, o) => misAnswer(Object.assign({ text: t, words: t.split(/\s+/).map((w) => ({ w, s: 80 })), wpm: 105, pauses: 0, seconds: 3 }, o || {})), mis: () => MIS, pitchTrack, pitchSVG, convText: (t, o) => convAnswer(Object.assign({ text: t, words: t.split(/\s+/).map((w) => ({ w, s: 80 })), wpm: 105, pauses: 0, seconds: 3 }, o || {})), conv: () => CONV, diagnose, Eng, Mic, ST: () => ST, go, convAudio, aiAudio, openWord, conv: () => CONV, ai: () => AI };
})();
