/**
 * Meemaw & Meemaw Math — Playable J-1..J-3 Daily Web Games Engine
 * Tactile 2.5D Mechanical Candy Keyboard + WebAudio PBT SFX + Zero-Leak Edge Validation
 */
(function () {
  "use strict";

  const CFG = window.MEEMAW_GAME_CONFIG || {
    game: "motus",
    lang: "fr",
    defaultLayout: "AZERTY",
    appStoreUrl: "https://apps.apple.com/fr/app/orthographe-dict%C3%A9e-meemaw/id6757681331?ct=web_motus_j1_fr&mt=8",
    canonicalUrl: "https://meemaw.app/mot-du-jour/",
  };

  const API_ORIGIN =
    location.hostname === "meemaw.app" || location.hostname === "www.meemaw.app"
      ? ""
      : "https://meemaw.app";

  const STORAGE_PREFIX = "meemaw_daily_web_v1";
  const KB_LAYOUT_KEY = "meemaw_kb_layout_v1";
  const SFX_KEY = "meemaw_daily_sfx_v1";

  const LAYOUTS = {
    AZERTY: [
      ["A", "Z", "E", "R", "T", "Y", "U", "I", "O", "P"],
      ["Q", "S", "D", "F", "G", "H", "J", "K", "L", "M"],
      ["BACK", "W", "X", "C", "V", "B", "N", "ENTER"],
    ],
    QWERTY: [
      ["Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P"],
      ["A", "S", "D", "F", "G", "H", "J", "K", "L"],
      ["BACK", "Z", "X", "C", "V", "B", "N", "M", "ENTER"],
    ],
    MATHUS: [
      ["1", "2", "3", "4", "5"],
      ["6", "7", "8", "9", "0"],
      ["+", "−", "×", "÷", "BACK", "ENTER"],
    ],
  };

  const SVG = {
    lock: '<svg class="ui-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>',
    unlock: '<svg class="ui-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 7.8-1"/></svg>',
    trophy: '<svg class="ui-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/></svg>',
    duel: '<svg class="ui-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="14.5 17.5 3 6 3 3 6 3 17.5 14.5"/><line x1="13" y1="19" x2="19" y2="13"/><line x1="16" y1="16" x2="20" y2="20"/><line x1="19" y1="21" x2="21" y2="19"/></svg>',
    keyboard: '<svg class="ui-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="5" width="20" height="14" rx="2"/><path d="M6 9h.01M10 9h.01M14 9h.01M18 9h.01M6 13h.01M18 13h.01M9 15h6"/></svg>',
    soundOn: '<svg class="ui-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>',
    soundOff: '<svg class="ui-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>',
    idea: '<svg class="ui-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/></svg>',
    replay: '<svg class="ui-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>',
    share: '<svg class="ui-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><polyline points="16 6 12 2 8 6"/><line x1="12" y1="2" x2="12" y2="15"/></svg>',
  };

  const I18N = {
    fr: {
      enter: "VALIDER",
      todayTab: (n) => `Aujourd’hui ${n ? "#" + n : ""} · App iOS`,
      j1Tab: (n) => `Hier (J-1)${n ? " · #" + n : ""}`,
      j2Tab: (n) => `J-2${n ? " · #" + n : ""}`,
      j3Tab: (n) => `J-3${n ? " · #" + n : ""}`,
      iosLockTitle: (n) =>
        `La grille d’aujourd’hui ${n ? "(#" + n + ")" : ""} se joue en exclusivité sur l’app iOS`,
      iosLockDesc:
        "Pour ne jamais spoiler le classement 24h en direct, le site web publie uniquement les 3 grilles précédentes (J-1, J-2 et J-3).",
      iosLockPerks: [
        ["unlock", "Grille du jour # en direct dès minuit (100 % gratuite)"],
        ["trophy", "Classement 24h Game Center & sauvegarde de ta série"],
        ["duel", "Duels en 2 manches contre tes amis (WhatsApp / iMessage)"],
      ],
      iosLockCta: "Ouvrir / Télécharger gratuitement sur l’App Store",
      iosLockBack: "Continuer sur les 3 grilles web (J-1, J-2, J-3)",
      duelIosCta: "Défier un ami en Duel (2 manches) sur l’app iOS",
      siblingVictoryToMotus: "Continuer sur Meemaw Mot du Jour (J-1) →",
      siblingVictoryToMathus: "Continuer sur Meemaw Mathus (Calcul Mental J-1) →",
      replayBtn: "Rejouer cette grille d’entraînement",
      loading: "Chargement de la grille…",
      networkErr: "Impossible de joindre le serveur Meemaw. Réessayez dans un instant.",
      motusMeta: (issue, len, first) =>
        `Mot du Jour #${issue} · ${len} lettres · Commence par « ${first} »`,
      mathusMeta: (issue, len, trap) =>
        `Mathus #${issue} · ${len} cases${trap ? " · Priorité × ÷ avant + −" : ""}`,
      targetLabel: (v) => `= ${v}`,
      incompleteMotus: (len) => `Complète les ${len} lettres du mot avant de valider.`,
      incompleteMathus: (len) => `Remplis les ${len} cases du calcul avant de valider.`,
      notInDict: "Ce mot ne figure pas dans le dictionnaire français Meemaw.",
      wrongFirst: (ch) => `Le mot commence obligatoirement par la lettre « ${ch} ».`,
      invalidSyntax: "Calcul incomplet ou deux signes consécutifs.",
      leadingZero: "Pas de zéro au début d’un nombre (ex : 07).",
      divZero: "Division par zéro impossible !",
      nonExactDiv: (a, b) => `${a} ÷ ${b} ne tombe pas juste en nombre entier.`,
      wrongResult: (got, exp) => `Ton calcul vaut ${got} (cible attendue : = ${exp}).`,
      commutativeTwin:
        "Tu brûles ! Tous les chiffres et signes sont bons, remets-les dans l’ordre exact !",
      todayExclusiveToast: (n) =>
        `La grille d’aujourd’hui #${n} est réservée à l’app iOS (0 spoil !). Télécharge-la gratuitement ci-dessous.`,
      coachIntroMotus: (len, first) =>
        `« Grille d’hier sans spoiler celle d’aujourd’hui ! ${len} lettres commençant par ${first} : sers-toi de mon indice. »`,
      coachIntroMathus: (len, target) =>
        `« Grille d’hier : fabrique = ${target} en ${len} cases sans calculatrice. Gare aux priorités × et ÷ ! »`,
      coachProgress: [
        "« Les touches grises s’enfoncent, les oranges doivent bouger : resserre l’étau ! »",
        "« Regarde bien les touches vertes et ambrées éclairées sur le clavier ! »",
        "« Plus que quelques pistes possibles… vérifie le piège de l’indice ! »",
      ],
      coachWin1: "« DU 1er COUP ! Magistrale démonstration, chapeau bas ! »",
      coachWinFast: (n) => `« Plié en ${n}/6 essais ! Ton cerveau tourne à plein régime ! »`,
      coachWin: (n) => `« Bravo, démasqué en ${n}/6 ! Regarde l’explication juste en dessous. »`,
      coachLoss: "« Bien tenté ! Voici la solution et l’astuce à retenir pour la prochaine fois : »",
      comboBadge: (tries, pts) =>
        tries === 1 ? `DU 1er COUP ! +${pts} PTS` : `${tries}/6 · +${pts} PTS`,
      ptsLabel: (tries, won, pts) => `${won ? tries + "/6" : "X/6"} · ${pts} PTS`,
      shareBtn: "Partager ma grille sans spoiler",
      copiedToast: "Grille copiée ! Colle-la dans WhatsApp, iMessage ou X.",
      nextCatchup: (offset) => `Enchaîner avec la grille J-${offset} →`,
      allCaughtUp: "3/3 grilles web terminées ! Joue à celle d’aujourd’hui sur iPhone & iPad ↓",
      starterBtn: "Idée d’essai",
      starterApplied: "Exemple valide pré-rempli : appuie sur VALIDER pour voir les indices !",
      soundOn: "Son",
      soundOff: "Muet",
      kbHardwareHint: "Clavier & Tactile",
      shareHeaderMotus: (issue, badge, pts, len) =>
        `🟩 Meemaw Motus #${issue} (J-1) — ${badge} · 🏆 ${pts} PTS (${len} lettres)`,
      shareHeaderMathus: (issue, target, badge, pts) =>
        `🧮 Meemaw Mathus #${issue} (J-1) • Cible = ${target} (${badge} · 🏆 ${pts} PTS)`,
      shareTauntWin: (tries) =>
        tries <= 2
          ? `Démasqué en ${tries}/6 sur le clavier mécanique ! Qui fait mieux ? 🔥`
          : `Résolu en ${tries}/6 sans spoiler ! À ton tour 👇`,
      shareTauntLoss: "Ce piège m’a résisté… Sauras-tu le démasquer en 6 essais ? 👇",
    },
    en: {
      enter: "ENTER",
      todayTab: (n) => `Today ${n ? "#" + n : ""} · iOS Only`,
      j1Tab: (n) => `Yesterday (J-1)${n ? " · #" + n : ""}`,
      j2Tab: (n) => `2d ago${n ? " · #" + n : ""}`,
      j3Tab: (n) => `3d ago${n ? " · #" + n : ""}`,
      iosLockTitle: (n) =>
        `Today’s live puzzle ${n ? "(#" + n + ")" : ""} is exclusive to the free iOS App`,
      iosLockDesc:
        "To keep the live 24-hour leaderboard 100% spoiler-free, the website only hosts the last 3 completed days (J-1, J-2, and J-3).",
      iosLockPerks: [
        ["unlock", "Play Today’s live puzzle free every day at midnight"],
        ["trophy", "24h Game Center leaderboard & daily streak tracking"],
        ["duel", "2-round turn-based friend duels on iPhone & iPad"],
      ],
      iosLockCta: "Download Free on the App Store",
      iosLockBack: "Keep playing the 3 free web grids (J-1..J-3)",
      duelIosCta: "Challenge a friend in a 2-Round Duel on iOS",
      siblingVictoryToMotus: "Switch to Daily French Word Game (J-1) →",
      siblingVictoryToMathus: "Switch to Daily Mathus Equation Puzzle (J-1) →",
      replayBtn: "Replay this practice grid",
      loading: "Loading daily puzzle…",
      networkErr: "Could not reach Meemaw server. Please try again.",
      motusMeta: (issue, len, first) =>
        `French Word #${issue} · ${len} letters · Starts with "${first}"`,
      mathusMeta: (issue, len, trap) =>
        `Daily Mathus #${issue} · ${len} tiles${trap ? " · × and ÷ run before + and −" : ""}`,
      targetLabel: (v) => `= ${v}`,
      incompleteMotus: (len) => `Fill all ${len} letters before pressing ENTER.`,
      incompleteMathus: (len) => `Fill all ${len} tiles before pressing ENTER.`,
      notInDict: "Not in Meemaw’s French dictionary — try another French word.",
      wrongFirst: (ch) => `Every guess must start with "${ch}".`,
      invalidSyntax: "Invalid equation syntax (check consecutive operators).",
      leadingZero: "Leading zeros are not allowed (e.g. 07).",
      divZero: "Cannot divide by zero!",
      nonExactDiv: (a, b) => `${a} ÷ ${b} is not an exact whole number.`,
      wrongResult: (got, exp) => `Your expression equals ${got} (target is = ${exp}).`,
      commutativeTwin:
        "So close! Every digit and operator is right — just swap them into the exact order!",
      todayExclusiveToast: (n) =>
        `Today’s live puzzle #${n} is exclusive to the free iOS app (zero spoilers!).`,
      coachIntroMotus: (len, first) =>
        `“Yesterday’s French word (${len} letters starting with ${first}), with your grammar clue in English!”`,
      coachIntroMathus: (len, target) =>
        `“Make = ${target} in ${len} tiles without a calculator. Remember: × and ÷ always run before + and −!”`,
      coachProgress: [
        "“Frosted keys drop out and amber keys must move — narrow it down!”",
        "“Check your green and amber candy keys lit up on the board!”",
        "“Almost there — re-read the clue above the grid!”",
      ],
      coachWin1: "“FIRST TRY! Absolute masterclass!”",
      coachWinFast: (n) => `“Cracked in ${n}/6 tries! Razor-sharp!”`,
      coachWin: (n) => `“Solved in ${n}/6! Read the full explanation below.”`,
      coachLoss: "“Nice effort! Here is the answer and the rule to remember:”",
      comboBadge: (tries, pts) =>
        tries === 1 ? `1st TRY! +${pts} PTS` : `${tries}/6 · +${pts} PTS`,
      ptsLabel: (tries, won, pts) => `${won ? tries + "/6" : "X/6"} · ${pts} PTS`,
      shareBtn: "Share spoiler-free grid",
      copiedToast: "Spoiler-free grid copied to clipboard!",
      nextCatchup: (offset) => `Play puzzle J-${offset} next →`,
      allCaughtUp: "All 3 web grids completed! Play Today’s live grid on iPhone & iPad ↓",
      starterBtn: "Sample try",
      starterApplied: "Valid starter filled in — press ENTER to see the color clues!",
      soundOn: "SFX",
      soundOff: "Mute",
      kbHardwareHint: "Keyboard & Touch",
      shareHeaderMotus: (issue, badge, pts, len) =>
        `🟩 Meemaw French Word #${issue} — ${badge} · 🏆 ${pts} PTS (${len} letters)`,
      shareHeaderMathus: (issue, target, badge, pts) =>
        `🧮 Meemaw Daily Mathus #${issue} • Target = ${target} (${badge} · 🏆 ${pts} PTS)`,
      shareTauntWin: (tries) =>
        tries <= 2
          ? `Solved in ${tries}/6! Can you beat my score? 🔥`
          : `Cracked in ${tries}/6 (no spoilers)! Your turn 👇`,
      shareTauntLoss: "This trap got me… Can you solve it in 6 tries? 👇",
    },
    es: {
      enter: "VALIDAR",
      todayTab: (n) => `Hoy ${n ? "#" + n : ""} · Solo App iOS`,
      j1Tab: (n) => `Ayer (J-1)${n ? " · #" + n : ""}`,
      j2Tab: (n) => `J-2${n ? " · #" + n : ""}`,
      j3Tab: (n) => `J-3${n ? " · #" + n : ""}`,
      iosLockTitle: (n) =>
        `El reto en vivo de hoy ${n ? "(#" + n + ")" : ""} es exclusivo de la app iOS`,
      iosLockDesc:
        "Para proteger de spoilers el torneo diario de 24 horas, la web publica únicamente los 3 retos anteriores (J-1, J-2 y J-3).",
      iosLockPerks: [
        ["unlock", "Juega gratis al reto de HOY cada día en iPhone y iPad"],
        ["trophy", "Ranking mundial 24h en Game Center y racha diaria"],
        ["duel", "Duelos de 2 rondas con amigos por WhatsApp / iMessage"],
      ],
      iosLockCta: "Descargar gratis en el App Store",
      iosLockBack: "Seguir jugando los 3 retos web (J-1..J-3)",
      duelIosCta: "Retar a un amigo en Duelo (2 rondas) en iOS",
      siblingVictoryToMotus: "Continuar con Palabra en Francés (J-1) →",
      siblingVictoryToMathus: "Continuar con Reto Mathus Cálculo Mental (J-1) →",
      replayBtn: "Volver a jugar este reto de práctica",
      loading: "Cargando el reto…",
      networkErr: "No se pudo conectar con Meemaw. Inténtalo de nuevo.",
      motusMeta: (issue, len, first) =>
        `Palabra Francesa #${issue} · ${len} letras · Empieza por « ${first} »`,
      mathusMeta: (issue, len, trap) =>
        `Mathus #${issue} · ${len} casillas${trap ? " · Prioridad × ÷ antes de + −" : ""}`,
      targetLabel: (v) => `= ${v}`,
      incompleteMotus: (len) => `Completa las ${len} letras antes de validar.`,
      incompleteMathus: (len) => `Completa las ${len} casillas antes de validar.`,
      notInDict: "Esta palabra no está en el diccionario francés de Meemaw.",
      wrongFirst: (ch) => `La palabra debe empezar por « ${ch} ».`,
      invalidSyntax: "Ecuación incompleta o dos signos seguidos.",
      leadingZero: "No se permiten ceros a la izquierda (ej. 07).",
      divZero: "¡No se puede dividir entre cero!",
      nonExactDiv: (a, b) => `${a} ÷ ${b} no da un número entero exacto.`,
      wrongResult: (got, exp) => `Tu cálculo da ${got} (objetivo esperado: = ${exp}).`,
      commutativeTwin:
        "¡Casi! Tienes todos los números y signos correctos, ¡ordénalos en su sitio exacto!",
      todayExclusiveToast: (n) =>
        `El reto de hoy #${n} es exclusivo de la app gratuita para iPhone y iPad (¡0 spoilers!).`,
      coachIntroMotus: (len, first) =>
        `« Reto de ayer: palabra francesa de ${len} letras que empieza por ${first}, ¡con pista explicada en español! »`,
      coachIntroMathus: (len, target) =>
        `« Reto de ayer: consigue = ${target} en ${len} casillas sin calculadora. ¡Recuerda que × y ÷ van antes! »`,
      coachProgress: [
        "« Las teclas grises se apagan y las naranjas cambian de sitio: ¡afina la puntería! »",
        "« Fíjate en las teclas verdes y ámbar iluminadas en el teclado mecánico. »",
        "« ¡Ya casi lo tienes! Revisa la pista de arriba. »",
      ],
      coachWin1: "« ¡A LA PRIMERA! ¡Qué barbaridad! »",
      coachWinFast: (n) => `« ¡Resuelto en ${n}/6 intentos! ¡Mente afilada! »`,
      coachWin: (n) => `« ¡Bravo, logrado en ${n}/6! Mira la explicación justo debajo. »`,
      coachLoss: "« ¡Buen intento! Aquí tienes la solución y la regla explicada en español: »",
      comboBadge: (tries, pts) =>
        tries === 1 ? `¡A LA 1ª! +${pts} PTS` : `${tries}/6 · +${pts} PTS`,
      ptsLabel: (tries, won, pts) => `${won ? tries + "/6" : "X/6"} · ${pts} PTS`,
      shareBtn: "Compartir mi cuadrícula sin spoilers",
      copiedToast: "¡Cuadrícula copiada al portapapeles!",
      nextCatchup: (offset) => `Jugar ahora el reto J-${offset} →`,
      allCaughtUp: "¡3/3 retos web completados! Juega al reto de hoy en iPhone y iPad ↓",
      starterBtn: "Ejemplo válido",
      starterApplied: "Ejemplo rellenado: ¡pulsa VALIDAR para ver las pistas de color!",
      soundOn: "Sonido",
      soundOff: "Silencio",
      kbHardwareHint: "Teclado y Táctil",
      shareHeaderMotus: (issue, badge, pts, len) =>
        `🟩 Meemaw Francés #${issue} — ${badge} · 🏆 ${pts} PTS (${len} letras)`,
      shareHeaderMathus: (issue, target, badge, pts) =>
        `🧮 Meemaw Mathus #${issue} • Objetivo = ${target} (${badge} · 🏆 ${pts} PTS)`,
      shareTauntWin: (tries) =>
        tries <= 2
          ? `¡Resuelto en ${tries}/6! ¿Quién lo supera? 🔥`
          : `¡Descubierto en ${tries}/6 sin spoilers! Tu turno 👇`,
      shareTauntLoss: "Esta trampa se me resistió… ¿Podrás resolverla en 6 intentos? 👇",
    },
  };

  const T = I18N[CFG.lang] || I18N.fr;

  // ─── Authentic iOS FeedbackManager Sound Engine (meemaw_ding.mp3 & meemaw_buzz.mp3) ───

  const DING_URL = "/assets/daily-game/meemaw_ding.mp3";
  const BUZZ_URL = "/assets/daily-game/meemaw_buzz.mp3";

  let audioCtx = null;
  let sfxEnabled = localStorage.getItem(SFX_KEY) !== "0";
  let dingRawBytes = null;
  let buzzRawBytes = null;
  let rawBytesPromise = null;
  let dingBuffer = null;
  let buzzBuffer = null;
  let shortDingBuffer = null;
  let shortBuzzBuffer = null;
  let decodePromise = null;

  function preloadRawSoundBytes() {
    if (rawBytesPromise) return rawBytesPromise;
    rawBytesPromise = Promise.all([
      fetch(DING_URL)
        .then((r) => (r.ok ? r.arrayBuffer() : null))
        .then((b) => {
          dingRawBytes = b;
        })
        .catch(() => {}),
      fetch(BUZZ_URL)
        .then((r) => (r.ok ? r.arrayBuffer() : null))
        .then((b) => {
          buzzRawBytes = b;
        })
        .catch(() => {}),
    ]);
    return rawBytesPromise;
  }

  // Exact port of FeedbackManager.makeTrimmedWAVData (cosine fade-out micro-slices)
  function makeTrimmedSliceBuffer(ctx, srcBuffer, durationSec, fadeOutSec) {
    if (!ctx || !srcBuffer) return null;
    const sr = srcBuffer.sampleRate;
    const channels = srcBuffer.numberOfChannels;
    const totalFrames = Math.min(
      srcBuffer.length,
      Math.max(32, Math.round(durationSec * sr))
    );
    const fadeInFrames = Math.min(
      Math.floor(totalFrames / 4),
      Math.max(1, Math.round(0.003 * sr))
    );
    const fadeOutFrames = Math.min(
      totalFrames - fadeInFrames,
      Math.max(1, Math.round(fadeOutSec * sr))
    );
    const fadeOutStart = totalFrames - fadeOutFrames;

    const out = ctx.createBuffer(channels, totalFrames, sr);
    for (let ch = 0; ch < channels; ch++) {
      const src = srcBuffer.getChannelData(ch);
      const dst = out.getChannelData(ch);
      for (let i = 0; i < totalFrames; i++) {
        let env = 1.0;
        if (i < fadeInFrames) {
          env = i / fadeInFrames;
        } else if (i >= fadeOutStart) {
          const progress = (i - fadeOutStart) / fadeOutFrames;
          env = 0.5 * (1.0 + Math.cos(Math.PI * Math.min(1, Math.max(0, progress))));
        }
        dst[i] = src[i] * env;
      }
    }
    return out;
  }

  async function ensureAppBuffers(ctx) {
    if (!ctx) return;
    if (dingBuffer && buzzBuffer) return;
    if (decodePromise) return decodePromise;
    decodePromise = (async () => {
      await preloadRawSoundBytes();
      if (!dingBuffer && dingRawBytes) {
        try {
          dingBuffer = await ctx.decodeAudioData(dingRawBytes.slice(0));
          shortDingBuffer = makeTrimmedSliceBuffer(ctx, dingBuffer, 0.165, 0.075);
        } catch {}
      }
      if (!buzzBuffer && buzzRawBytes) {
        try {
          buzzBuffer = await ctx.decodeAudioData(buzzRawBytes.slice(0));
          shortBuzzBuffer = makeTrimmedSliceBuffer(ctx, buzzBuffer, 0.095, 0.055);
        } catch {}
      }
    })().finally(() => {
      decodePromise = null;
    });
    return decodePromise;
  }

  function getAudioCtx() {
    if (!sfxEnabled) return null;
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
    if (audioCtx && (!dingBuffer || !buzzBuffer)) {
      ensureAppBuffers(audioCtx);
    }
    return audioCtx;
  }

  function playSampleBuffer(ctx, buffer, rate = 1.0, volume = 0.7) {
    if (!ctx || !buffer) return false;
    const src = ctx.createBufferSource();
    const gain = ctx.createGain();
    src.buffer = buffer;
    src.playbackRate.setValueAtTime(rate, ctx.currentTime);
    gain.gain.setValueAtTime(volume, ctx.currentTime);
    src.connect(gain);
    gain.connect(ctx.destination);
    src.start(0);
    return true;
  }

  preloadRawSoundBytes();

  function playKeyThock(isEnter) {
    const ctx = getAudioCtx();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Subtle tactile PBT key switch tap (kept quiet so iOS meemaw_ding shines!)
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(isEnter ? 190 : 150, now);
    osc.frequency.exponentialRampToValueAtTime(52, now + 0.032);
    gain.gain.setValueAtTime(0.11, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.035);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.036);

    const clickOsc = ctx.createOscillator();
    const clickGain = ctx.createGain();
    clickOsc.type = "sine";
    clickOsc.frequency.setValueAtTime(isEnter ? 1280 : 1040, now);
    clickOsc.frequency.exponentialRampToValueAtTime(320, now + 0.011);
    clickGain.gain.setValueAtTime(0.04, now);
    clickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.012);
    clickOsc.connect(clickGain);
    clickGain.connect(ctx.destination);
    clickOsc.start(now);
    clickOsc.stop(now + 0.013);
  }

  // Exact port of MotusEngine.revealAudioCue & MathusEngine.revealAudioCue
  function playTileRevealTone(stateName, colIndex, totalCols, isWinRow) {
    const ctx = getAudioCtx();
    if (!ctx) return;

    if (stateName === "correct") {
      const progress = totalCols > 1 ? Math.min(1, Math.max(0, colIndex / (totalCols - 1))) : 0;
      const rate = isWinRow ? 1.0 + 0.24 * progress : 1.08;
      const vol = isWinRow ? 0.72 : 0.68;
      if (playSampleBuffer(ctx, shortDingBuffer || dingBuffer, rate, vol)) return;
    } else if (stateName === "misplaced") {
      if (playSampleBuffer(ctx, shortDingBuffer || dingBuffer, 0.86, 0.6)) return;
    } else {
      if (playSampleBuffer(ctx, shortBuzzBuffer || buzzBuffer, 1.0, 0.22)) return;
    }

    // Offline oscillator fallback only if MP3 failed to load
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = stateName === "correct" ? "triangle" : "sine";
    osc.frequency.setValueAtTime(stateName === "correct" ? 587.33 : stateName === "misplaced" ? 440 : 148, now);
    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.15);
  }

  // Exact port of FeedbackManager.shared.playCorrect() — full signature Meemaw ding!
  function playAppCorrect() {
    const ctx = getAudioCtx();
    if (!ctx) return;
    if (playSampleBuffer(ctx, dingBuffer, 1.0, 0.75)) return;
    ensureAppBuffers(ctx).then(() => {
      playSampleBuffer(ctx, dingBuffer, 1.0, 0.75);
    });
  }

  // Exact port of FeedbackManager.shared.playWrong() — full signature Meemaw buzz!
  function playErrorBuzz() {
    const ctx = getAudioCtx();
    if (!ctx) return;
    if (playSampleBuffer(ctx, buzzBuffer, 1.0, 0.6)) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(135, now);
    osc.frequency.setValueAtTime(112, now + 0.07);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.17);
  }

  // ─── 2.5D Falling & Flying Keycap Physics (@mariatwice_ X style) ───

  function prefersReducedMotion() {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  function spawnFallingKeycapFromElement(el, label, variant = "absent") {
    if (!el || prefersReducedMotion() || typeof el.animate !== "function") return;
    const rect = el.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const clone = document.createElement("div");
    clone.className = `fx-keycap fx-keycap--${variant}`;
    const span = document.createElement("span");
    span.textContent = label;
    clone.appendChild(span);
    clone.style.left = `${rect.left}px`;
    clone.style.top = `${rect.top}px`;
    clone.style.width = `${rect.width}px`;
    clone.style.height = `${rect.height}px`;
    clone.style.fontSize = `${Math.max(15, Math.round(rect.height * 0.44))}px`;
    document.body.appendChild(clone);

    const driftX = (Math.random() - 0.5) * 72;
    const spin = (Math.random() < 0.5 ? -1 : 1) * (20 + Math.random() * 28);

    const anim = clone.animate(
      [
        { transform: "translate(0px, 0px) rotate(0deg) scale(1.06)", opacity: 1 },
        {
          transform: `translate(${driftX * 0.34}px, -22px) rotate(${spin * 0.35}deg) scale(1.1)`,
          opacity: 1,
          offset: 0.22,
        },
        {
          transform: `translate(${driftX}px, 245px) rotate(${spin}deg) scale(0.88)`,
          opacity: 0,
        },
      ],
      {
        duration: 600,
        easing: "cubic-bezier(0.32, 0, 0.67, 0.35)",
        fill: "forwards",
      }
    );
    anim.onfinish = () => clone.remove();
  }

  function spawnFlyingKeyToSlot(sourceBtn, targetTile, label, variant = "default") {
    if (!sourceBtn || !targetTile || prefersReducedMotion() || typeof sourceBtn.animate !== "function")
      return;
    const s = sourceBtn.getBoundingClientRect();
    const t = targetTile.getBoundingClientRect();
    if (!s.width || !t.width) return;

    const startX = s.left + (s.width - t.width) / 2;
    const startY = s.top + (s.height - t.height) / 2;

    const clone = document.createElement("div");
    clone.className =
      "fx-keycap" + (variant && variant !== "default" ? ` fx-keycap--${variant}` : "");
    const span = document.createElement("span");
    span.textContent = label;
    clone.appendChild(span);
    clone.style.left = `${startX}px`;
    clone.style.top = `${startY}px`;
    clone.style.width = `${t.width}px`;
    clone.style.height = `${t.height}px`;
    clone.style.fontSize = `${Math.max(17, Math.round(t.height * 0.46))}px`;
    document.body.appendChild(clone);

    const dx = t.left - startX;
    const dy = t.top - startY;
    const tilt = dx >= 0 ? 15 : -15;

    const anim = clone.animate(
      [
        { transform: "translate(0px, 0px) rotate(0deg) scale(0.96)", opacity: 1 },
        {
          transform: `translate(${dx * 0.52}px, ${dy * 0.54 - 54}px) rotate(${tilt}deg) scale(1.26)`,
          opacity: 1,
          offset: 0.46,
        },
        {
          transform: `translate(${dx}px, ${dy}px) rotate(0deg) scale(1)`,
          opacity: 1,
        },
      ],
      {
        duration: 275,
        easing: "cubic-bezier(0.2, 0.9, 0.3, 1)",
        fill: "forwards",
      }
    );
    anim.onfinish = () => clone.remove();
  }

  // ─── Lightweight Confetti Burst ───

  function fireConfetti() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const canvas = document.getElementById("confettiCanvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const colors = ["#FFD13B", "#23D66B", "#FFA621", "#5EA3FF", "#FF5D8F", "#FFFFFF"];
    const particles = [];
    for (let i = 0; i < 68; i++) {
      particles.push({
        x: canvas.width * 0.5 + (Math.random() - 0.5) * 140,
        y: canvas.height * 0.36,
        vx: (Math.random() - 0.5) * 13,
        vy: -Math.random() * 11 - 4,
        size: 6 + Math.random() * 6,
        color: colors[i % colors.length],
        rot: Math.random() * Math.PI,
        vrot: (Math.random() - 0.5) * 0.25,
        life: 1,
      });
    }

    let frame = 0;
    function step() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      let alive = false;
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.36;
        p.vx *= 0.985;
        p.rot += p.vrot;
        p.life -= 0.013;
        if (p.life > 0 && p.y < canvas.height + 30) {
          alive = true;
          ctx.save();
          ctx.globalAlpha = Math.max(0, p.life);
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.65);
          ctx.restore();
        }
      }
      frame++;
      if (alive && frame < 110) {
        requestAnimationFrame(step);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    }
    requestAnimationFrame(step);
  }

  // ─── Unified Meemaw Score Formula (50...960 PTS, exact iOS parity) ───

  function computeUnifiedScore(won, attemptsUsed, elapsedSeconds, invalidAttempts) {
    if (!won) return 50;
    const clampedTries = Math.min(Math.max(1, attemptsUsed), 6);
    const attemptBase = 900 - clampedTries * 100; // 1/6=800 ... 6/6=300
    const noJokerBonus = 100;
    const clampedSec = Math.max(0, Math.floor(elapsedSeconds || 30));
    const speedBonus = Math.max(0, Math.min(60, 60 - clampedSec));
    const positive = attemptBase + noJokerBonus + speedBonus;
    const penalty = Math.max(0, invalidAttempts || 0) * 50;
    return Math.max(100, positive - penalty);
  }

  // ─── Game State ───

  const state = {
    offset: 1, // 1 = J-1 (default), 2 = J-2, 3 = J-3
    puzzle: null,
    puzzleByOffset: {},
    submittedRows: [], // [{ guess: "ADMISES", states: ["correct", ...] }]
    typedSlots: [], // Array of chars or null
    selectedCursor: null,
    explicitSlotTap: false,
    skippedInitialEcho: false,
    inFlightSlots: new Set(),
    discoveredGreens: new Set(),
    keyStates: {}, // char -> "correct" | "misplaced" | "absent"
    isSubmitting: false,
    isRevealing: false,
    finished: false,
    won: false,
    reveal: null,
    startedAtMs: Date.now(),
    elapsedSeconds: 0,
    invalidAttempts: 0,
    scorePts: 0,
    kbLayout:
      CFG.game === "mathus"
        ? "MATHUS"
        : localStorage.getItem(KB_LAYOUT_KEY) || CFG.defaultLayout || "AZERTY",
  };

  // ─── DOM References ───

  const dom = {
    dayTabs: document.getElementById("dayTabs"),
    clueMeta: document.getElementById("clueMeta"),
    clueText: document.getElementById("clueText"),
    targetPlaque: document.getElementById("targetPlaque"),
    statusToast: document.getElementById("statusToast"),
    gridStage: document.getElementById("gridStage"),
    comboBurst: document.getElementById("comboBurst"),
    kbRows: document.getElementById("kbRows"),
    kbLed: document.querySelector(".kb-led"),
    kbLedText: document.getElementById("kbLedText"),
    kbLayoutBtn: document.getElementById("kbLayoutBtn"),
    kbStarterBtn: document.getElementById("kbStarterBtn"),
    kbSoundBtn: document.getElementById("kbSoundBtn"),
    coachBubble: document.getElementById("coachBubble"),
    revealPlaque: document.getElementById("revealPlaque"),
    revealWord: document.getElementById("revealWord"),
    revealScorePill: document.getElementById("revealScorePill"),
    revealRule: document.getElementById("revealRule"),
    shareGridBtn: document.getElementById("shareGridBtn"),
    duelIosBtn: document.getElementById("duelIosBtn"),
    nextCatchupBtn: document.getElementById("nextCatchupBtn"),
    siblingGameBtn: document.getElementById("siblingGameBtn"),
    replayGridBtn: document.getElementById("replayGridBtn"),
    todayHookTitle: document.getElementById("todayHookTitle"),
    iosExclusiveNote: document.getElementById("iosExclusiveNote"),
    iosLockBackdrop: document.getElementById("iosLockBackdrop"),
    iosLockTitle: document.getElementById("iosLockTitle"),
    iosLockDesc: document.getElementById("iosLockDesc"),
    iosLockPerks: document.getElementById("iosLockPerks"),
    iosLockCtaText: document.getElementById("iosLockCtaText"),
    iosLockBackBtn: document.getElementById("iosLockBackBtn"),
    iosLockCloseBtn: document.getElementById("iosLockCloseBtn"),
  };

  function openIosLockModal(todayIssue) {
    if (!dom.iosLockBackdrop) {
      showToast(T.todayExclusiveToast(todayIssue), "info", 4200);
      return;
    }
    if (dom.iosLockTitle) dom.iosLockTitle.textContent = T.iosLockTitle(todayIssue);
    if (dom.iosLockDesc) dom.iosLockDesc.textContent = T.iosLockDesc;
    if (dom.iosLockPerks && Array.isArray(T.iosLockPerks)) {
      dom.iosLockPerks.innerHTML = T.iosLockPerks
        .map(([icKey, line]) => {
          const text = line.replace("#", todayIssue ? "#" + todayIssue : "");
          return `<li>${SVG[icKey] || ""}<span>${text}</span></li>`;
        })
        .join("");
    }
    if (dom.iosLockCtaText) dom.iosLockCtaText.textContent = T.iosLockCta;
    if (dom.iosLockBackBtn) dom.iosLockBackBtn.textContent = T.iosLockBack;
    dom.iosLockBackdrop.classList.add("is-open");
    window.meemawTrackWeb?.("web_ios_lock_opened", {
      today_issue: Number(todayIssue) || 0,
      offset: state.offset,
    });
  }

  function closeIosLockModal() {
    dom.iosLockBackdrop?.classList.remove("is-open");
  }

  dom.iosLockBackBtn?.addEventListener("click", closeIosLockModal);
  dom.iosLockCloseBtn?.addEventListener("click", closeIosLockModal);
  dom.iosLockBackdrop?.addEventListener("click", (e) => {
    if (e.target === dom.iosLockBackdrop) closeIosLockModal();
  });
  dom.iosExclusiveNote?.addEventListener("click", () => {
    playKeyThock(false);
    const p1 = state.puzzleByOffset[1];
    const todayIssue = state.puzzle?.todayIssue || (p1 ? p1.issue + 1 : "");
    openIosLockModal(todayIssue);
  });

  let toastTimer = null;
  function showToast(msg, tone = "info", duration = 2600) {
    if (!dom.statusToast) return;
    dom.statusToast.textContent = msg;
    dom.statusToast.dataset.tone = tone;
    dom.statusToast.classList.add("is-visible");
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      dom.statusToast.classList.remove("is-visible");
    }, duration);
  }

  function storageKeyFor(dayKey) {
    return `${STORAGE_PREFIX}_${CFG.game}_${dayKey}`;
  }

  function loadSavedProgress(dayKey) {
    try {
      const raw = localStorage.getItem(storageKeyFor(dayKey));
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  function saveProgress() {
    if (!state.puzzle) return;
    try {
      const data = {
        dayKey: state.puzzle.dayKey,
        issue: state.puzzle.issue,
        submittedRows: state.submittedRows,
        finished: state.finished,
        won: state.won,
        reveal: state.reveal,
        revealLang: CFG.lang,
        elapsedSeconds: state.elapsedSeconds,
        invalidAttempts: state.invalidAttempts,
        scorePts: state.scorePts,
      };
      localStorage.setItem(storageKeyFor(state.puzzle.dayKey), JSON.stringify(data));
    } catch {
      // Ignore storage quota errors in private browsing
    }
  }

  function isOffsetCompleted(offset) {
    const p = state.puzzleByOffset[offset];
    if (!p) return false;
    const saved = loadSavedProgress(p.dayKey);
    return Boolean(saved && saved.finished);
  }

  // ─── Key Priority Merger ───

  const PRIORITY = { empty: 0, absent: 1, misplaced: 2, correct: 3 };
  function mergeKeyStatesFromRows(rows, firstLetter) {
    const map = {};
    if (CFG.game === "motus" && firstLetter) {
      map[firstLetter] = "correct";
    }
    for (const row of rows) {
      const chars = Array.from(row.guess);
      for (let i = 0; i < chars.length; i++) {
        const ch = chars[i];
        const st = row.states[i] || "absent";
        const cur = map[ch] || "empty";
        if ((PRIORITY[st] || 0) > (PRIORITY[cur] || 0)) {
          map[ch] = st;
        }
      }
    }
    return map;
  }

  function computeDiscoveredGreens(rows, firstLetter) {
    const set = new Set();
    if (CFG.game === "motus" && firstLetter) set.add(0);
    for (const row of rows) {
      for (let i = 0; i < row.states.length; i++) {
        if (row.states[i] === "correct") set.add(i);
      }
    }
    return set;
  }

  const inFlightTimers = new Map();

  function cancelSlotFlight(slot) {
    const tid = inFlightTimers.get(slot);
    if (tid) {
      clearTimeout(tid);
      inFlightTimers.delete(slot);
    }
    state.inFlightSlots.delete(slot);
  }

  function clearAllInFlight() {
    for (const tid of inFlightTimers.values()) {
      clearTimeout(tid);
    }
    inFlightTimers.clear();
    state.inFlightSlots.clear();
  }

  function flashKeyboardLed() {
    if (!dom.kbLed) return;
    dom.kbLed.classList.remove("is-flashing");
    void dom.kbLed.offsetWidth;
    dom.kbLed.classList.add("is-flashing");
  }

  function setTileLabel(tile, text) {
    let span = tile.querySelector(".grid-tile-label");
    if (!span) {
      span = document.createElement("span");
      span.className = "grid-tile-label";
      tile.appendChild(span);
    }
    span.textContent = text || "";
  }

  function prepareEditableRow() {
    if (!state.puzzle) return;
    clearAllInFlight();
    const n = state.puzzle.slotCount;
    const next = new Array(n).fill(null);
    if (CFG.game === "motus" && state.puzzle.firstLetter) {
      next[0] = state.puzzle.firstLetter;
    }
    state.typedSlots = next;
    state.selectedCursor = CFG.game === "motus" ? 1 : 0;
    state.explicitSlotTap = false;
    state.skippedInitialEcho = false;
  }

  function activeCursorSlot() {
    if (!state.puzzle || state.finished) return null;
    const minIdx = CFG.game === "motus" ? 1 : 0;
    if (
      state.selectedCursor !== null &&
      state.selectedCursor >= minIdx &&
      state.selectedCursor < state.typedSlots.length
    ) {
      return state.selectedCursor;
    }
    for (let i = minIdx; i < state.typedSlots.length; i++) {
      if (state.typedSlots[i] === null) return i;
    }
    return null;
  }

  function isRowFilled() {
    return (
      state.typedSlots.length > 0 &&
      state.typedSlots.every((ch) => ch !== null && ch !== "")
    );
  }

  // ─── Rendering ───

  function renderDayTabs() {
    if (!dom.dayTabs) return;
    const p1 = state.puzzleByOffset[1];
    const p2 = state.puzzleByOffset[2];
    const p3 = state.puzzleByOffset[3];
    const todayIssue = state.puzzle?.todayIssue || (p1 ? p1.issue + 1 : "");

    const tabs = [
      { offset: 0, label: T.todayTab(todayIssue), isToday: true },
      { offset: 1, label: T.j1Tab(p1?.issue), solved: isOffsetCompleted(1) },
      { offset: 2, label: T.j2Tab(p2?.issue), solved: isOffsetCompleted(2) },
      { offset: 3, label: T.j3Tab(p3?.issue), solved: isOffsetCompleted(3) },
    ];

    dom.dayTabs.innerHTML = "";
    for (const t of tabs) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "day-tab" + (t.isToday ? " day-tab--today" : "");
      if (!t.isToday) {
        btn.setAttribute("role", "tab");
        btn.setAttribute("aria-selected", String(state.offset === t.offset));
      } else {
        btn.insertAdjacentHTML("beforeend", SVG.lock);
      }
      const span = document.createElement("span");
      span.textContent = t.label;
      btn.appendChild(span);

      if (t.solved) {
        const dot = document.createElement("span");
        dot.className = "solved-dot";
        dot.textContent = "✓";
        btn.appendChild(dot);
      }

      btn.addEventListener("click", () => {
        if (t.isToday) {
          playKeyThock(false);
          openIosLockModal(todayIssue);
          return;
        }
        if (t.offset !== state.offset && !state.isRevealing) {
          playKeyThock(false);
          window.meemawTrackWeb?.("web_catchup_switched", {
            from_offset: state.offset,
            to_offset: t.offset,
          });
          loadOffset(t.offset);
        }
      });
      dom.dayTabs.appendChild(btn);
    }
  }

  function renderHeaderBar() {
    if (!state.puzzle) return;
    const p = state.puzzle;
    if (CFG.game === "motus") {
      dom.clueMeta.textContent = T.motusMeta(p.issue, p.slotCount, p.firstLetter);
      dom.clueText.textContent = p.hint || "";
      if (dom.targetPlaque) dom.targetPlaque.style.display = "none";
    } else {
      dom.clueMeta.textContent = T.mathusMeta(p.issue, p.slotCount, p.hasOrderOfOpsTrap);
      dom.clueText.textContent = p.hint || "";
      if (dom.targetPlaque) {
        dom.targetPlaque.style.display = "inline-flex";
        dom.targetPlaque.textContent = T.targetLabel(p.targetValue);
      }
    }
    if (dom.todayHookTitle && p.todayIssue) {
      dom.todayHookTitle.dataset.issue = String(p.todayIssue);
    }
  }

  function formatSpacedMathPreview() {
    const raw = state.typedSlots.filter(Boolean).join("");
    if (!raw) {
      return CFG.game === "mathus" && state.puzzle
        ? `${T.kbHardwareHint} · = ${state.puzzle.targetValue}`
        : T.kbHardwareHint;
    }
    return raw.replace(/([+−×÷])/g, " $1 ").replace(/\s+/g, " ").trim();
  }

  function renderGrid() {
    if (!dom.gridStage || !state.puzzle) return;
    const cols = state.puzzle.slotCount;
    const maxRows = state.puzzle.maxAttempts || 6;
    dom.gridStage.style.setProperty("--cols", String(cols));

    // Keep combo burst element
    const existingRows = dom.gridStage.querySelectorAll(".grid-row");
    existingRows.forEach((r) => r.remove());

    const activeRowIdx = state.finished ? -1 : state.submittedRows.length;
    const cursorCol = activeCursorSlot();

    // Known green & previously-misplaced-at-column maps across BOTH Motus & Mathus!
    const greenCharByCol = {};
    const misplacedAtCol = {};
    if (CFG.game === "motus" && state.puzzle.firstLetter) {
      greenCharByCol[0] = state.puzzle.firstLetter;
    }
    for (const r of state.submittedRows) {
      const chars = Array.from(r.guess);
      for (let c = 0; c < chars.length; c++) {
        if (r.states[c] === "correct") {
          greenCharByCol[c] = chars[c];
        } else if (r.states[c] === "misplaced") {
          if (!misplacedAtCol[c]) misplacedAtCol[c] = new Set();
          misplacedAtCol[c].add(chars[c]);
        }
      }
    }

    for (let rIdx = 0; rIdx < maxRows; rIdx++) {
      const rowEl = document.createElement("div");
      rowEl.className = "grid-row";
      rowEl.dataset.row = String(rIdx);

      if (rIdx < state.submittedRows.length) {
        const sub = state.submittedRows[rIdx];
        const chars = Array.from(sub.guess);
        for (let c = 0; c < cols; c++) {
          const tile = document.createElement("div");
          tile.className = "grid-tile";
          tile.dataset.state = sub.states[c] || "absent";
          setTileLabel(tile, chars[c] || "");
          rowEl.appendChild(tile);
        }
      } else if (rIdx === activeRowIdx) {
        rowEl.classList.add("is-active");
        for (let c = 0; c < cols; c++) {
          const tile = document.createElement("div");
          tile.className = "grid-tile";
          const val = state.typedSlots[c];
          const isLockedZero = CFG.game === "motus" && c === 0;
          const isFlyingHere = state.inFlightSlots.has(c);

          if (isLockedZero) {
            tile.classList.add("is-locked", "is-locked-initial");
            setTileLabel(tile, val || state.puzzle.firstLetter);
          } else if (isFlyingHere) {
            tile.classList.add("is-incoming");
          } else if (val !== null && val !== undefined) {
            tile.classList.add("is-filled");
            setTileLabel(tile, val);
            // Instant live color memory: if this slot's exact green char is re-typed, keep it GREEN!
            if (greenCharByCol[c] === val) {
              tile.classList.add("is-confirmed-green");
            } else if (state.keyStates[val] === "absent") {
              tile.classList.add("is-known-absent-warn");
            } else if (misplacedAtCol[c] && misplacedAtCol[c].has(val)) {
              tile.classList.add("is-same-spot-orange");
            }
          } else if (greenCharByCol[c]) {
            tile.classList.add("is-phantom");
            setTileLabel(tile, greenCharByCol[c]);
          }

          if (!isLockedZero && c === cursorCol && !state.isRevealing) {
            tile.classList.add("is-cursor");
            const caret = document.createElement("span");
            caret.className = "cursor-caret";
            caret.setAttribute("aria-hidden", "true");
            tile.appendChild(caret);
          }

          if (!isLockedZero) {
            tile.addEventListener("click", () => {
              if (state.finished || state.isRevealing) return;
              state.selectedCursor = c;
              state.explicitSlotTap = true;
              renderGrid();
            });
          }
          rowEl.appendChild(tile);
        }
      } else {
        for (let c = 0; c < cols; c++) {
          const tile = document.createElement("div");
          tile.className = "grid-tile";
          rowEl.appendChild(tile);
        }
      }

      dom.gridStage.appendChild(rowEl);
    }

    updateBezelReadout();
    updateEnterReadyGlow();
  }

  function updateBezelReadout() {
    if (!dom.kbLedText) return;
    if (CFG.game === "mathus") {
      const raw = state.typedSlots.filter(Boolean).join("");
      if (!raw) {
        dom.kbLedText.innerHTML = `${SVG.keyboard} <span>${formatSpacedMathPreview()}</span>`;
      } else {
        dom.kbLedText.textContent = formatSpacedMathPreview();
      }
    } else {
      dom.kbLedText.innerHTML = `<span>${state.kbLayout} ·</span> ${SVG.keyboard} <span>${T.kbHardwareHint}</span>`;
    }
    if (dom.kbLayoutBtn) {
      if (CFG.game === "mathus") {
        dom.kbLayoutBtn.style.display = "none";
      } else {
        dom.kbLayoutBtn.style.display = "inline-flex";
        dom.kbLayoutBtn.textContent =
          state.kbLayout === "AZERTY" ? "AZERTY ⇄ QWERTY" : "QWERTY ⇄ AZERTY";
      }
    }
    if (dom.kbStarterBtn) {
      if (
        CFG.game === "mathus" &&
        !state.finished &&
        state.submittedRows.length === 0 &&
        state.puzzle?.starterExample
      ) {
        dom.kbStarterBtn.style.display = "inline-flex";
        dom.kbStarterBtn.innerHTML = `${SVG.idea} <span>${T.starterBtn}</span>`;
      } else {
        dom.kbStarterBtn.style.display = "none";
      }
    }
    if (dom.kbSoundBtn) {
      dom.kbSoundBtn.innerHTML = `${sfxEnabled ? SVG.soundOn : SVG.soundOff} <span>${
        sfxEnabled ? T.soundOn : T.soundOff
      }</span>`;
    }
  }

  function updateEnterReadyGlow() {
    const enterBtn = dom.kbRows?.querySelector('[data-key="ENTER"]');
    if (!enterBtn) return;
    if (!state.finished && isRowFilled()) {
      enterBtn.classList.add("is-ready");
    } else {
      enterBtn.classList.remove("is-ready");
    }
  }

  function renderKeyboard() {
    if (!dom.kbRows) return;
    const rows = LAYOUTS[state.kbLayout] || LAYOUTS.AZERTY;
    dom.kbRows.innerHTML = "";

    for (const row of rows) {
      const rowEl = document.createElement("div");
      rowEl.className = "kb-row";

      for (const key of row) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "keycap";
        btn.dataset.key = key;

        const label = document.createElement("span");
        label.className = "keycap-label";

        if (key === "BACK") {
          btn.classList.add("keycap--back");
          btn.setAttribute("aria-label", "Effacer");
          label.textContent = "⌫";
        } else if (key === "ENTER") {
          btn.classList.add("keycap--wide", "keycap--enter");
          label.textContent = T.enter;
        } else {
          if (["+", "−", "×", "÷"].includes(key)) {
            btn.classList.add("keycap--op");
          }
          label.textContent = key;
          const kState = state.keyStates[key];
          if (kState) {
            btn.dataset.state = kState;
          }
        }

        btn.appendChild(label);
        btn.addEventListener("pointerdown", (e) => {
          e.preventDefault();
          triggerVirtualKey(key, btn);
        });
        rowEl.appendChild(btn);
      }
      dom.kbRows.appendChild(rowEl);
    }
    updateBezelReadout();
    updateEnterReadyGlow();
  }

  function triggerShockwave(btn) {
    if (!btn) return;
    btn.classList.add("is-pressed");
    setTimeout(() => btn.classList.remove("is-pressed"), 115);

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const wave = document.createElement("span");
    wave.className = "key-shockwave";
    btn.appendChild(wave);
    setTimeout(() => wave.remove(), 350);
  }

  function renderRevealAndCoach() {
    if (!state.puzzle) return;
    if (!state.finished) {
      dom.revealPlaque?.classList.remove("is-visible");
      if (dom.comboBurst) dom.comboBurst.classList.remove("is-active");
      if (state.submittedRows.length === 0) {
        dom.coachBubble.textContent =
          CFG.game === "motus"
            ? T.coachIntroMotus(state.puzzle.slotCount, state.puzzle.firstLetter)
            : T.coachIntroMathus(state.puzzle.slotCount, state.puzzle.targetValue);
      } else {
        const idx = Math.min(
          T.coachProgress.length - 1,
          state.submittedRows.length - 1
        );
        dom.coachBubble.textContent = T.coachProgress[idx];
      }
      return;
    }

    // Finished state
    const tries = state.submittedRows.length;
    if (state.won) {
      dom.coachBubble.textContent =
        tries === 1
          ? T.coachWin1
          : tries <= 3
          ? T.coachWinFast(tries)
          : T.coachWin(tries);
      if (dom.comboBurst) {
        dom.comboBurst.textContent = T.comboBadge(tries, state.scorePts);
        dom.comboBurst.classList.add("is-active");
      }
    } else {
      dom.coachBubble.textContent = T.coachLoss;
      if (dom.comboBurst) dom.comboBurst.classList.remove("is-active");
    }

    if (dom.revealPlaque && state.reveal) {
      dom.revealWord.textContent =
        CFG.game === "motus"
          ? `${state.reveal.displayWord} (${state.reveal.solution})`
          : state.reveal.prettySolution || state.reveal.solution;
      dom.revealScorePill.innerHTML = `${SVG.trophy} <span>${T.ptsLabel(
        tries,
        state.won,
        state.scorePts
      )}</span>`;
      dom.revealRule.textContent = state.reveal.ruleExplanation || "";
      dom.shareGridBtn.innerHTML = `${SVG.share} <span>${T.shareBtn}</span>`;
      if (dom.duelIosBtn) {
        dom.duelIosBtn.innerHTML = `${SVG.duel} <span>${T.duelIosCta}</span>`;
      }

      // Also inject yesterday's live rule memo into the printable worksheet if present
      const printDynamicRule = document.getElementById("printDynamicRule");
      if (printDynamicRule && state.reveal.ruleExplanation) {
        printDynamicRule.textContent = `${dom.revealWord.textContent} — ${state.reveal.ruleExplanation}`;
      }

      // Next catch-up button (J-2 or J-3)
      const nextUnplayed = [1, 2, 3].find(
        (off) => off !== state.offset && !isOffsetCompleted(off)
      );
      if (nextUnplayed) {
        dom.nextCatchupBtn.textContent = T.nextCatchup(nextUnplayed);
        dom.nextCatchupBtn.dataset.nextOffset = String(nextUnplayed);
      } else {
        dom.nextCatchupBtn.innerHTML = "";
        if (CFG.appIconUrl) {
          const ic = document.createElement("img");
          ic.src = CFG.appIconUrl;
          ic.alt = "";
          ic.width = 20;
          ic.height = 20;
          ic.className = "inline-app-icon";
          dom.nextCatchupBtn.appendChild(ic);
        }
        const sp = document.createElement("span");
        sp.textContent = T.allCaughtUp;
        dom.nextCatchupBtn.appendChild(sp);
        dom.nextCatchupBtn.dataset.nextOffset = "app";
      }

      if (dom.siblingGameBtn) {
        const sibIcon =
          CFG.game === "mathus"
            ? "/assets/icon-96.webp"
            : "/assets/math-icon-96.webp";
        const sibLabel =
          CFG.game === "mathus"
            ? T.siblingVictoryToMotus.replace(/^🟩\s*/, "")
            : T.siblingVictoryToMathus.replace(/^🧮\s*/, "");
        dom.siblingGameBtn.innerHTML = "";
        const ic = document.createElement("img");
        ic.src = sibIcon;
        ic.alt = "";
        ic.width = 20;
        ic.height = 20;
        ic.className = "inline-app-icon";
        const sp = document.createElement("span");
        sp.textContent = sibLabel;
        dom.siblingGameBtn.appendChild(ic);
        dom.siblingGameBtn.appendChild(sp);
      }
      if (dom.replayGridBtn) {
        dom.replayGridBtn.innerHTML = `${SVG.replay} <span>${T.replayBtn}</span>`;
      }

      dom.revealPlaque.classList.add("is-visible");
    }
  }

  // ─── Input Actions ───

  function triggerVirtualKey(key, btnEl) {
    const targetBtn =
      btnEl || dom.kbRows?.querySelector(`[data-key="${CSS.escape(key)}"]`);
    triggerShockwave(targetBtn);

    if (key === "ENTER") {
      playKeyThock(true);
      submitCurrentRow();
      return;
    }
    if (key === "BACK") {
      playKeyThock(false);
      handleBackspace();
      return;
    }
    playKeyThock(false);
    handleCharInput(key, targetBtn);
  }

  function getKnownGreenForCol(col) {
    if (CFG.game === "motus" && col === 0 && state.puzzle?.firstLetter) {
      return state.puzzle.firstLetter;
    }
    for (const r of state.submittedRows) {
      const chars = Array.from(r.guess);
      if (r.states[col] === "correct") return chars[col];
    }
    return null;
  }

  function handleCharInput(ch, sourceBtn) {
    if (!state.puzzle || state.finished || state.isRevealing || state.isSubmitting)
      return;

    const btn =
      sourceBtn || dom.kbRows?.querySelector(`[data-key="${CSS.escape(ch)}"]`);

    // Smart Motus initial-letter echo guard: if user types the already pre-filled 1st letter
    // as their very first keystroke on a blank row without having manually clicked slot 1,
    // visibly jump a green keycap onto slot 0 instead of duplicating the 1st letter into slot 1!
    if (
      CFG.game === "motus" &&
      ch === state.puzzle.firstLetter &&
      !state.explicitSlotTap &&
      !state.skippedInitialEcho &&
      state.typedSlots.slice(1).every((v) => v === null)
    ) {
      state.skippedInitialEcho = true;
      const firstTile = dom.gridStage?.querySelector(".grid-row.is-active .grid-tile");
      if (firstTile) {
        if (btn && !prefersReducedMotion()) {
          spawnFlyingKeyToSlot(btn, firstTile, ch, "green");
          setTimeout(() => {
            firstTile.classList.remove("is-pop");
            void firstTile.offsetWidth;
            firstTile.classList.add("is-pop");
          }, 240);
        } else {
          firstTile.classList.remove("is-pop");
          void firstTile.offsetWidth;
          firstTile.classList.add("is-pop");
        }
      }
      return;
    }

    const slot = activeCursorSlot();
    if (slot === null) return;

    cancelSlotFlight(slot);
    state.typedSlots[slot] = ch;
    const minIdx = CFG.game === "motus" ? 1 : 0;

    let nextEmpty = null;
    for (let i = slot + 1; i < state.typedSlots.length; i++) {
      if (state.typedSlots[i] === null) {
        nextEmpty = i;
        break;
      }
    }
    if (nextEmpty === null) {
      for (let i = minIdx; i < state.typedSlots.length; i++) {
        if (state.typedSlots[i] === null) {
          nextEmpty = i;
          break;
        }
      }
    }
    state.selectedCursor = nextEmpty;

    const isExactGreen = getKnownGreenForCol(slot) === ch;
    const flyVariant =
      isExactGreen || state.keyStates[ch] === "correct"
        ? "green"
        : state.keyStates[ch] === "misplaced"
        ? "amber"
        : "default";

    if (btn && !prefersReducedMotion()) {
      state.inFlightSlots.add(slot);
      renderGrid();
      const activeTiles = dom.gridStage?.querySelectorAll(
        ".grid-row.is-active .grid-tile"
      );
      if (activeTiles && activeTiles[slot]) {
        spawnFlyingKeyToSlot(btn, activeTiles[slot], ch, flyVariant);
      }
      const tid = setTimeout(() => {
        inFlightTimers.delete(slot);
        if (!state.inFlightSlots.has(slot)) return;
        state.inFlightSlots.delete(slot);
        if (!state.isRevealing) {
          renderGrid();
          const landedTiles = dom.gridStage?.querySelectorAll(
            ".grid-row.is-active .grid-tile"
          );
          if (landedTiles && landedTiles[slot]) {
            landedTiles[slot].classList.remove("is-pop");
            void landedTiles[slot].offsetWidth;
            landedTiles[slot].classList.add("is-pop");
          }
        }
      }, 250);
      inFlightTimers.set(slot, tid);
    } else {
      renderGrid();
      const activeTiles = dom.gridStage?.querySelectorAll(
        ".grid-row.is-active .grid-tile"
      );
      if (activeTiles && activeTiles[slot]) {
        activeTiles[slot].classList.add("is-pop");
      }
    }
  }

  function handleBackspace() {
    if (!state.puzzle || state.finished || state.isRevealing || state.isSubmitting)
      return;
    const minIdx = CFG.game === "motus" ? 1 : 0;
    const activeTiles = dom.gridStage?.querySelectorAll(
      ".grid-row.is-active .grid-tile"
    );

    if (
      state.selectedCursor !== null &&
      state.selectedCursor >= minIdx &&
      state.typedSlots[state.selectedCursor] !== null
    ) {
      const idx = state.selectedCursor;
      const removed = state.typedSlots[idx];
      cancelSlotFlight(idx);
      if (activeTiles && activeTiles[idx]) {
        spawnFallingKeycapFromElement(activeTiles[idx], removed, "absent");
      }
      state.typedSlots[idx] = null;
      renderGrid();
      return;
    }

    for (let i = state.typedSlots.length - 1; i >= minIdx; i--) {
      if (state.typedSlots[i] !== null) {
        const removed = state.typedSlots[i];
        cancelSlotFlight(i);
        if (activeTiles && activeTiles[i]) {
          spawnFallingKeycapFromElement(activeTiles[i], removed, "absent");
        }
        state.typedSlots[i] = null;
        state.selectedCursor = i;
        renderGrid();
        return;
      }
    }
  }

  function shakeActiveRow() {
    playErrorBuzz();
    const activeRow = dom.gridStage?.querySelector(".grid-row.is-active");
    if (!activeRow) return;
    activeRow.classList.remove("is-shaking");
    void activeRow.offsetWidth;
    activeRow.classList.add("is-shaking");
  }

  async function submitCurrentRow() {
    if (!state.puzzle || state.finished || state.isRevealing || state.isSubmitting)
      return;

    if (state.inFlightSlots.size > 0) {
      clearAllInFlight();
      renderGrid();
    }

    if (!isRowFilled()) {
      shakeActiveRow();
      showToast(
        CFG.game === "motus"
          ? T.incompleteMotus(state.puzzle.slotCount)
          : T.incompleteMathus(state.puzzle.slotCount),
        "error"
      );
      return;
    }

    const guessStr = state.typedSlots.join("");
    state.isSubmitting = true;

    try {
      const resp = await fetch(`${API_ORIGIN}/api/daily/guess`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          game: CFG.game,
          lang: CFG.lang,
          offset: state.offset,
          history: state.submittedRows.map((r) => r.guess),
          guess: guessStr,
        }),
      });
      const data = await resp.json();
      state.isSubmitting = false;

      if (!resp.ok || !data.valid) {
        if (sfxEnabled) await ensureAppBuffers(getAudioCtx());
        shakeActiveRow();
        if (CFG.game === "motus" && data.errorCode === "not_in_dictionary") {
          state.invalidAttempts += 1;
          showToast(T.notInDict, "error", 3000);
        } else if (data.errorCode === "wrong_first_letter") {
          showToast(T.wrongFirst(state.puzzle.firstLetter), "error");
        } else if (data.errorCode === "leading_zero") {
          showToast(T.leadingZero, "error");
        } else if (data.errorCode === "division_by_zero") {
          showToast(T.divZero, "error");
        } else if (data.errorCode === "non_exact_division") {
          showToast(T.nonExactDiv(data.dividend, data.divisor), "error", 3200);
        } else if (data.errorCode === "wrong_result") {
          showToast(T.wrongResult(data.evaluated, data.expected), "error", 3200);
        } else {
          showToast(T.invalidSyntax, "error");
        }
        return;
      }

      if (data.attemptsUsed === 1) {
        window.meemawTrackWeb?.("web_game_started", {
          offset: state.offset,
          issue: Number(data.issue) || 0,
          kb_layout: state.kbLayout,
        });
      }
      if (sfxEnabled) await ensureAppBuffers(getAudioCtx());
      await animateRowReveal(data);
    } catch {
      state.isSubmitting = false;
      showToast(T.networkErr, "error");
    }
  }

  function animateRowReveal(result) {
    return new Promise((resolve) => {
      clearAllInFlight();
      state.isRevealing = true;
      const activeRow = dom.gridStage?.querySelector(".grid-row.is-active");
      const tiles = activeRow ? Array.from(activeRow.querySelectorAll(".grid-tile")) : [];
      const chars = Array.from(result.normalizedGuess);
      const states = result.states;
      const stepMs = prefersReducedMotion() ? 25 : 190;

      const liveKeyStates = { ...state.keyStates };
      const droppedInThisRow = new Set();

      // Keep every tile's 2.5D sculpted keycap look (white / green) intact until its own reveal beat!
      tiles.forEach((tile, idx) => {
        tile.classList.remove("is-cursor", "is-incoming", "is-pop");
        const caret = tile.querySelector(".cursor-caret");
        if (caret) caret.remove();
        if (!tile.classList.contains("is-locked-initial")) {
          tile.classList.add("is-filled");
        }
        setTileLabel(tile, chars[idx] || "");

        setTimeout(() => {
          tile.classList.remove(
            "is-filled",
            "is-phantom",
            "is-locked-initial",
            "is-confirmed-green",
            "is-known-absent-warn",
            "is-same-spot-orange",
            "is-flipping"
          );
          setTileLabel(tile, chars[idx] || "");
          tile.dataset.state = states[idx];
          void tile.offsetWidth;
          tile.classList.add("is-flipping");
          playTileRevealTone(states[idx], idx, tiles.length, result.won);

          // Progressively light up (or pop & drop) the matching 2.5D keycap on the mechanical keyboard!
          const ch = chars[idx];
          const st = states[idx] || "absent";
          const kbBtn = dom.kbRows?.querySelector(
            `[data-key="${CSS.escape(ch)}"]`
          );
          const hasBetterInGuess = chars.some(
            (c2, j) =>
              c2 === ch && (states[j] === "correct" || states[j] === "misplaced")
          );

          if (st === "correct" || st === "misplaced") {
            const cur = liveKeyStates[ch] || "empty";
            if ((PRIORITY[st] || 0) > (PRIORITY[cur] || 0)) {
              liveKeyStates[ch] = st;
              if (kbBtn) {
                kbBtn.dataset.state = st;
                triggerShockwave(kbBtn);
              }
            }
          } else if (
            st === "absent" &&
            !hasBetterInGuess &&
            !liveKeyStates[ch] &&
            !droppedInThisRow.has(ch)
          ) {
            droppedInThisRow.add(ch);
            liveKeyStates[ch] = "absent";
            if (kbBtn) {
              kbBtn.dataset.state = "absent";
              spawnFallingKeycapFromElement(kbBtn, ch, "absent");
            }
          }
        }, idx * stepMs);
      });

      const totalWait = Math.max(0, tiles.length - 1) * stepMs + (result.won ? 285 : 250);
      setTimeout(() => {
        state.submittedRows.push({
          guess: result.normalizedGuess,
          states: result.states,
        });
        state.keyStates = mergeKeyStatesFromRows(
          state.submittedRows,
          state.puzzle.firstLetter
        );
        state.discoveredGreens = computeDiscoveredGreens(
          state.submittedRows,
          state.puzzle.firstLetter
        );
        state.isRevealing = false;

        if (result.isCommutativeTwin) {
          showToast(T.commutativeTwin, "info", 4000);
        }

        if (result.finished) {
          state.finished = true;
          state.won = Boolean(result.won);
          state.reveal = result.reveal || null;
          state.elapsedSeconds = Math.max(
            1,
            Math.round((Date.now() - state.startedAtMs) / 1000)
          );
          state.scorePts = computeUnifiedScore(
            state.won,
            state.submittedRows.length,
            state.elapsedSeconds,
            state.invalidAttempts
          );
          saveProgress();
          window.meemawTrackWeb?.("web_game_completed", {
            offset: state.offset,
            issue: Number(state.puzzle?.issue) || 0,
            won: state.won,
            attempts_used: state.submittedRows.length,
            elapsed_sec: state.elapsedSeconds,
            score_pts: state.scorePts,
          });
          renderGrid();
          renderKeyboard();
          renderDayTabs();
          renderRevealAndCoach();

          if (state.won) {
            playAppCorrect();
            const winRowIdx = state.submittedRows.length - 1;
            const winTiles = dom.gridStage?.querySelectorAll(
              `.grid-row[data-row="${winRowIdx}"] .grid-tile`
            );
            winTiles?.forEach((t, i) => {
              setTimeout(() => t.classList.add("is-winning-bounce"), i * 55);
            });
            fireConfetti();
          } else {
            playErrorBuzz();
          }
        } else {
          prepareEditableRow();
          saveProgress();
          window.meemawTrackWeb?.("web_game_completed", {
            offset: state.offset,
            issue: Number(state.puzzle?.issue) || 0,
            won: state.won,
            attempts_used: state.submittedRows.length,
            elapsed_sec: state.elapsedSeconds,
            score_pts: state.scorePts,
          });
          renderGrid();
          renderKeyboard();
          renderRevealAndCoach();
        }
        resolve();
      }, totalWait);
    });
  }

  // ─── Physical Hardware Keyboard Support (Mac AZERTY / QWERTY / PC / Numpad) ───

  // Prevent focused toolbar <button>s from intercepting Enter or Space keystrokes
  document.addEventListener("click", (e) => {
    const btn = e.target && e.target.closest ? e.target.closest("button") : null;
    if (btn) btn.blur();
  });

  // Ensure clicking anywhere on the arcade stage gives keyboard focus to the window
  document.querySelector(".stage-chapter")?.addEventListener("pointerdown", (e) => {
    const tag = e.target?.tagName;
    if (tag !== "INPUT" && tag !== "TEXTAREA" && tag !== "SELECT" && tag !== "A") {
      window.focus();
    }
  });

  window.addEventListener(
    "keydown",
    (e) => {
      if (dom.iosLockBackdrop?.classList.contains("is-open")) {
        if (e.key === "Escape") {
          e.preventDefault();
          closeIosLockModal();
        }
        return;
      }
      if (e.metaKey || e.ctrlKey) return;
      const tag = document.activeElement?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;

      if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
        if (!state.puzzle || state.finished || state.isRevealing) return;
        e.preventDefault();
        const minIdx = CFG.game === "motus" ? 1 : 0;
        const maxIdx = state.puzzle.slotCount - 1;
        const cur = activeCursorSlot() ?? maxIdx;
        const next =
          e.key === "ArrowLeft"
            ? Math.max(minIdx, cur - 1)
            : Math.min(maxIdx, cur + 1);
        state.selectedCursor = next;
        state.explicitSlotTap = true;
        flashKeyboardLed();
        playKeyThock(false);
        renderGrid();
        return;
      }

      if (e.key === "Enter" || e.code === "NumpadEnter") {
        e.preventDefault();
        e.stopPropagation();
        flashKeyboardLed();
        triggerVirtualKey("ENTER");
        return;
      }
      if (e.key === "Backspace" || e.key === "Delete") {
        e.preventDefault();
        e.stopPropagation();
        flashKeyboardLed();
        triggerVirtualKey("BACK");
        return;
      }

      if (CFG.game === "motus") {
        if (e.altKey) return;
        let clean = "";
        if (typeof e.key === "string" && e.key.length === 1) {
          clean = e.key
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .toUpperCase();
        }
        if (/^[A-Z]$/.test(clean)) {
          e.preventDefault();
          flashKeyboardLed();
          triggerVirtualKey(clean);
        }
      } else {
        // Mathus: support operators, Shift-digits, numpad, AND unshifted French Mac AZERTY top-row digits!
        let mapped = null;
        if (e.key === "+" || e.code === "NumpadAdd") {
          mapped = "+";
        } else if (e.key === "-" || e.key === "−" || e.code === "NumpadSubtract") {
          mapped = "−";
        } else if (
          e.key === "*" ||
          e.key === "x" ||
          e.key === "X" ||
          e.key === "×" ||
          e.code === "NumpadMultiply"
        ) {
          mapped = "×";
        } else if (
          e.key === "/" ||
          e.key === ":" ||
          e.key === "÷" ||
          e.code === "NumpadDivide"
        ) {
          mapped = "÷";
        } else if (/^[0-9]$/.test(e.key)) {
          mapped = e.key;
        } else if (!e.altKey && typeof e.code === "string") {
          const codeMatch = /^(?:Digit|Numpad)([0-9])$/.exec(e.code);
          if (codeMatch) {
            mapped = codeMatch[1];
          }
        }

        if (mapped !== null) {
          e.preventDefault();
          flashKeyboardLed();
          triggerVirtualKey(mapped);
        }
      }
    },
    { capture: true }
  );

  // ─── Share & Bezel Controls ───

  function buildShareText() {
    if (!state.puzzle || !state.finished) return "";
    const tries = state.submittedRows.length;
    const badge = state.won ? `${tries}/6` : "X/6";
    const header =
      CFG.game === "motus"
        ? T.shareHeaderMotus(
            state.puzzle.issue,
            badge,
            state.scorePts,
            state.puzzle.slotCount
          )
        : T.shareHeaderMathus(
            state.puzzle.issue,
            state.puzzle.targetValue,
            badge,
            state.scorePts
          );

    const emojiGrid = state.submittedRows
      .map((r) =>
        r.states
          .map((s) => (s === "correct" ? "🟩" : s === "misplaced" ? "🟧" : "⬛"))
          .join("")
      )
      .join("\n");

    const taunt = state.won ? T.shareTauntWin(tries) : T.shareTauntLoss;
    return `${header}\n\n${emojiGrid}\n\n${taunt}\n${CFG.canonicalUrl}`;
  }

  dom.shareGridBtn?.addEventListener("click", async () => {
    playKeyThock(true);
    const text = buildShareText();
    if (!text) return;
    window.meemawTrackWeb?.("web_grid_shared", {
      offset: state.offset,
      issue: Number(state.puzzle?.issue) || 0,
      won: state.won,
      attempts_used: state.submittedRows.length,
    });
    if (navigator.share && /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent)) {
      try {
        await navigator.share({ text });
        return;
      } catch {
        // Fall through to clipboard
      }
    }
    try {
      await navigator.clipboard.writeText(text);
      showToast(T.copiedToast, "win", 3200);
    } catch {
      showToast(T.copiedToast, "info", 3200);
    }
  });

  dom.nextCatchupBtn?.addEventListener("click", () => {
    playKeyThock(false);
    const target = dom.nextCatchupBtn.dataset.nextOffset;
    if (target === "app") {
      window.open(CFG.appStoreUrl, "_blank", "noopener");
      return;
    }
    const nextOff = Number(target);
    if (nextOff >= 1 && nextOff <= 3) {
      loadOffset(nextOff);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  });

  dom.kbLayoutBtn?.addEventListener("click", () => {
    playKeyThock(false);
    if (CFG.game === "mathus") return;
    state.kbLayout = state.kbLayout === "AZERTY" ? "QWERTY" : "AZERTY";
    localStorage.setItem(KB_LAYOUT_KEY, state.kbLayout);
    renderKeyboard();
  });

  dom.kbStarterBtn?.addEventListener("click", () => {
    playKeyThock(false);
    if (!state.puzzle?.starterExample || state.finished) return;
    clearAllInFlight();
    state.typedSlots = Array.from(state.puzzle.starterExample);
    state.selectedCursor = null;
    renderGrid();
    showToast(T.starterApplied, "info", 3200);
  });

  dom.kbSoundBtn?.addEventListener("click", () => {
    sfxEnabled = !sfxEnabled;
    localStorage.setItem(SFX_KEY, sfxEnabled ? "1" : "0");
    if (sfxEnabled) playKeyThock(false);
    updateBezelReadout();
  });

  dom.replayGridBtn?.addEventListener("click", () => {
    playKeyThock(false);
    if (!state.puzzle || state.isRevealing) return;
    try {
      localStorage.removeItem(storageKeyFor(state.puzzle.dayKey));
    } catch {}
    state.submittedRows = [];
    state.finished = false;
    state.won = false;
    state.reveal = null;
    state.elapsedSeconds = 0;
    state.invalidAttempts = 0;
    state.scorePts = 0;
    state.startedAtMs = Date.now();
    state.keyStates = mergeKeyStatesFromRows([], state.puzzle.firstLetter);
    state.discoveredGreens = computeDiscoveredGreens([], state.puzzle.firstLetter);
    prepareEditableRow();
    renderDayTabs();
    renderGrid();
    renderKeyboard();
    renderRevealAndCoach();
  });

  document.querySelectorAll(".js-print-worksheet").forEach((btn) => {
    btn.addEventListener("click", () => {
      window.meemawTrackWeb?.("web_worksheet_printed", {
        offset: state.offset,
        solved_j1: isOffsetCompleted(1),
      });
      window.print();
    });
  });

  // Zero-cookie YouTube Shorts click-to-play facade
  const ytGridEl = document.getElementById("ytShortsGrid");
  if (ytGridEl) {
    ytGridEl.addEventListener("click", (e) => {
      const btn = e.target.closest(".yt-short-btn");
      if (!btn) return;
      const ytid = btn.getAttribute("data-ytid");
      const yttitle = btn.getAttribute("data-yttitle") || "Meemaw YouTube Short";
      const stage = btn.closest(".yt-short-stage");
      if (!ytid || !stage) return;
      ytGridEl.querySelectorAll(".yt-short-stage[data-playing='1']").forEach((activeStage) => {
        if (activeStage.dataset.facade) {
          activeStage.innerHTML = activeStage.dataset.facade;
        }
        delete activeStage.dataset.playing;
      });
      stage.dataset.facade = stage.innerHTML;
      stage.dataset.playing = "1";
      const ifr = document.createElement("iframe");
      ifr.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(
        ytid
      )}?rel=0&autoplay=1&playsinline=1`;
      ifr.title = yttitle;
      ifr.allow =
        "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
      ifr.referrerPolicy = "strict-origin-when-cross-origin";
      ifr.allowFullscreen = true;
      stage.replaceChildren(ifr);
    });
  }

  // ─── Puzzle Loader ───

  async function fetchPuzzleMeta(offset) {
    if (state.puzzleByOffset[offset]) return state.puzzleByOffset[offset];
    const url = `${API_ORIGIN}/api/daily/puzzle?game=${encodeURIComponent(
      CFG.game
    )}&lang=${encodeURIComponent(CFG.lang)}&offset=${offset}`;
    const resp = await fetch(url);
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
    const data = await resp.json();
    state.puzzleByOffset[offset] = data;
    return data;
  }

  async function loadOffset(offset) {
    clearAllInFlight();
    state.offset = offset;
    try {
      const puzzle = await fetchPuzzleMeta(offset);
      state.puzzle = puzzle;
      const saved = loadSavedProgress(puzzle.dayKey);

      if (saved && Array.isArray(saved.submittedRows)) {
        state.submittedRows = saved.submittedRows;
        state.finished = Boolean(saved.finished);
        state.won = Boolean(saved.won);
        state.reveal = saved.reveal || null;
        state.elapsedSeconds = saved.elapsedSeconds || 30;
        state.invalidAttempts = saved.invalidAttempts || 0;
        state.scorePts =
          saved.scorePts ||
          computeUnifiedScore(
            state.won,
            state.submittedRows.length,
            state.elapsedSeconds,
            state.invalidAttempts
          );
      } else {
        state.submittedRows = [];
        state.finished = false;
        state.won = false;
        state.reveal = null;
        state.elapsedSeconds = 0;
        state.invalidAttempts = 0;
        state.scorePts = 0;
      }

      state.startedAtMs = Date.now();
      state.keyStates = mergeKeyStatesFromRows(
        state.submittedRows,
        puzzle.firstLetter
      );
      state.discoveredGreens = computeDiscoveredGreens(
        state.submittedRows,
        puzzle.firstLetter
      );

      if (!state.finished) {
        prepareEditableRow();
      } else {
        state.typedSlots = [];
        state.selectedCursor = null;
      }

      renderHeaderBar();
      renderDayTabs();
      renderGrid();
      renderKeyboard();
      renderRevealAndCoach();

      // If puzzle was solved in another UI language (e.g. FR -> EN switch), refresh localized ruleExplanation
      if (
        state.finished &&
        saved &&
        saved.revealLang !== CFG.lang &&
        state.submittedRows.length > 0
      ) {
        const lastRow = state.submittedRows[state.submittedRows.length - 1];
        const prior = state.submittedRows.slice(0, -1).map((r) => r.guess);
        fetch(`${API_ORIGIN}/api/daily/guess`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            game: CFG.game,
            lang: CFG.lang,
            offset,
            history: prior,
            guess: lastRow.guess,
          }),
        })
          .then((r) => r.json())
          .then((d) => {
            if (d && d.reveal && state.offset === offset) {
              state.reveal = d.reveal;
              saveProgress();
              renderRevealAndCoach();
            }
          })
          .catch(() => {});
      }

      // Prefetch J-2 & J-3 metadata quietly in background so #issue numbers show on tabs
      for (const other of [1, 2, 3]) {
        if (!state.puzzleByOffset[other]) {
          fetchPuzzleMeta(other)
            .then(() => renderDayTabs())
            .catch(() => {});
        }
      }
    } catch {
      if (dom.clueText) dom.clueText.textContent = T.networkErr;
      showToast(T.networkErr, "error", 4000);
    }
  }

  // Initialize on J-1
  renderKeyboard();
  loadOffset(1);
})();
