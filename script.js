
/* =========================================
   ATOM LAB — STRUCTURE OF THE ATOM
   Interactive animation and narration engine
========================================= */

const scenes = [
  {
    title: "The world inside matter",
    type: "intro",
    narration: "Welcome to Atom Lab. Everything around us is made of matter. Matter is made up of extremely tiny particles called atoms. But an atom is not a solid, indivisible ball. It has an internal structure, containing smaller particles. Let's explore the world inside an atom."
  },
  {
    title: "Three subatomic particles",
    type: "particles",
    narration: "An atom contains three main subatomic particles. The electron has a negative charge and is found outside the nucleus. The proton has a positive charge and is present inside the nucleus. The neutron has no electric charge and is also found inside the nucleus. Protons and neutrons have nearly equal masses, while an electron is much lighter."
  },
  {
    title: "Thomson's atomic model",
    type: "thomson",
    narration: "J J Thomson proposed an early model of the atom. He imagined the atom as a positively charged sphere with negatively charged electrons embedded inside it. The positive and negative charges balance each other, making the atom electrically neutral. This model is often compared to seeds embedded in a watermelon. However, it could not explain the results of Rutherford's experiment."
  },
  {
    title: "Rutherford's experiment",
    type: "rutherford",
    narration: "Ernest Rutherford directed fast moving alpha particles towards a very thin gold foil. Most particles passed straight through. Some were deflected through small angles. A very tiny number were deflected through large angles, and a few even bounced back. These surprising results revealed that the atom has a tiny, dense, positively charged centre."
  },
  {
    title: "The nuclear model",
    type: "nucleus",
    narration: "Rutherford concluded that most of an atom is empty space because most alpha particles passed through the foil. The positive charge and almost all the mass are concentrated in a very small central region called the nucleus. Electrons are present around the nucleus. However, this model could not explain the stability of atoms."
  },
  {
    title: "Bohr's atomic model",
    type: "bohr",
    narration: "Niels Bohr improved the atomic model. He proposed that electrons can move only in certain permitted orbits around the nucleus. These orbits have fixed energies and are called energy levels or shells. Electrons do not radiate energy while moving in these permitted orbits. The shells are named K, L, M, N and so on."
  },
  {
    title: "Electron distribution",
    type: "shells",
    narration: "Electrons are distributed among different shells according to the Bohr Bury rules. The maximum number of electrons in a shell is given by two n squared, where n is the shell number. The K shell can hold two electrons and the L shell can hold eight. In the Class Nine shell distribution model, the outermost shell cannot contain more than eight electrons. Inner shells are filled before outer shells."
  },
  {
    title: "Valency and stability",
    type: "valency",
    narration: "The electrons in the outermost shell are called valence electrons. The combining capacity of an atom is called its valency. Atoms may lose, gain or share electrons to achieve a stable outer shell. For example, sodium has one outermost electron and can lose it. Chlorine has seven outermost electrons and can gain one. This is related to the octet rule, which describes the tendency to attain eight electrons in the outermost shell."
  },
  {
    title: "Atomic number and mass number",
    type: "numbers",
    narration: "The atomic number, represented by Z, is the number of protons in an atom. In a neutral atom, the number of electrons equals the number of protons. The mass number, represented by A, is the total number of protons and neutrons. Therefore, the number of neutrons is found by subtracting the atomic number from the mass number. Remember: A equals Z plus N."
  },
  {
    title: "Isotopes and isobars",
    type: "isotopes",
    narration: "Isotopes are atoms of the same element with the same atomic number but different mass numbers. They have the same number of protons but different numbers of neutrons. Chlorine thirty five and chlorine thirty seven are examples. Isobars are atoms of different elements with the same mass number but different atomic numbers. Calcium forty and argon forty are examples."
  },
  {
    title: "Average atomic mass",
    type: "average",
    narration: "Many elements occur naturally as mixtures of isotopes. Their average atomic mass is calculated by considering the mass of each isotope and its relative abundance. Chlorine contains approximately seventy five percent chlorine thirty five and twenty five percent chlorine thirty seven. Its average atomic mass is thirty five point five atomic mass units. This is a weighted average, not the mass number of one individual atom."
  },
  {
    title: "Chapter recap",
    type: "recap",
    narration: "Let's revise the complete chapter. Atoms contain electrons, protons and neutrons. Thomson, Rutherford and Bohr proposed important atomic models. Electrons occupy shells and their arrangement helps determine valency. Atomic number identifies an element, while mass number counts protons and neutrons. Isotopes have the same atomic number but different mass numbers. Isobars have the same mass number but different atomic numbers. You have now completed the journey through the structure of the atom. Excellent work."
  }
];

const $ = id => document.getElementById(id);

let currentScene = 0;
let selectedVoice = null;
let voiceList = [];
let isPlaying = false;
let isPaused = false;
let isMuted = false;
let currentUtterance = null;
let runToken = 0;
let completedScenes = new Set();
let currentWords = [];
let wordElements = [];

const stage = $("visualStage");

/* ---------- VOICE SYSTEM ---------- */

function loadVoices() {
  if (!("speechSynthesis" in window)) {
    $("caption").textContent =
      "Speech synthesis is not supported in this browser. Visual lesson is still available.";
    return;
  }

  voiceList = speechSynthesis.getVoices();

  const select = $("voiceSelect");
  select.innerHTML = "";

  const englishVoices = voiceList.filter(v =>
    v.lang.toLowerCase().startsWith("en")
  );

  const available = englishVoices.length ? englishVoices : voiceList;

  available.forEach((voice, index) => {
    const option = document.createElement("option");
    option.value = voice.name;
    option.textContent = `${voice.name} (${voice.lang})`;
    select.appendChild(option);
  });

  const preferred =
    available.find(v => /natural|neural|google|microsoft/i.test(v.name)) ||
    available.find(v => v.lang.toLowerCase() === "en-in") ||
    available.find(v => v.lang.toLowerCase() === "en-us") ||
    available[0];

  if (preferred) {
    selectedVoice = preferred;
    select.value = preferred.name;
  }
}

if ("speechSynthesis" in window) {
  loadVoices();
  speechSynthesis.onvoiceschanged = loadVoices;
}

/* ---------- SCENE NAVIGATION ---------- */

function renderScene(index) {
  currentScene = Math.max(0, Math.min(index, scenes.length - 1));
  const scene = scenes[currentScene];

  $("sceneNumber").textContent =
    `SCENE ${String(currentScene + 1).padStart(2, "0")} / ${String(scenes.length).padStart(2, "0")}`;

  $("sceneTitle").textContent = scene.title;
  $("caption").textContent = scene.narration;
  $("sceneTime").textContent = "Ready";

  renderWords(scene.narration);
  renderVisual(scene.type);
  renderSceneList();
  updateProgress(0);

  $("prevBtn").disabled = currentScene === 0;
  $("nextBtn").disabled = currentScene === scenes.length - 1;
}

function renderSceneList() {
  const list = $("sceneList");
  list.innerHTML = "";

  scenes.forEach((scene, index) => {
    const button = document.createElement("button");
    button.className = "scene-item";

    if (index === currentScene) button.classList.add("active");
    if (completedScenes.has(index)) button.classList.add("done");

    button.innerHTML =
      `<b>${String(index + 1).padStart(2, "0")}</b><span>${scene.title}</span>`;

    button.addEventListener("click", () => {
      stopNarration();
      renderScene(index);
      speakCurrentScene();
    });

    list.appendChild(button);
  });
}

/* ---------- WORD HIGHLIGHTING ---------- */

function renderWords(text) {
  const container = $("wordTrack");
  container.innerHTML = "";

  currentWords = text.match(/\S+/g) || [];
  wordElements = [];

  currentWords.forEach(word => {
    const chip = document.createElement("span");
    chip.className = "word-chip";
    chip.textContent = word.replace(/[.,!?;:]/g, "");
    container.appendChild(chip);
    wordElements.push(chip);
  });

  updateCaptionHighlight(-1);
}

function updateCaptionHighlight(wordIndex) {
  wordElements.forEach((element, index) => {
    element.classList.toggle("active", index === wordIndex);
  });

  const scene = scenes[currentScene];
  const text = scene.narration;
  const matches = [...text.matchAll(/\S+/g)];

  if (wordIndex >= 0 && matches[wordIndex]) {
    const start = matches[wordIndex].index;
    const end = start + matches[wordIndex][0].length;

    $("caption").innerHTML =
      escapeHTML(text.slice(0, start)) +
      `<span class="spoken">${escapeHTML(text.slice(start, end))}</span>` +
      escapeHTML(text.slice(end));
  } else {
    $("caption").textContent = text;
  }
}

function escapeHTML(value) {
  return value.replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[char]);
}

function updateProgress(percent) {
  const safe = Math.max(0, Math.min(100, percent));
  $("progressFill").style.width = safe + "%";

  const overall = Math.round(
    ((currentScene + safe / 100) / scenes.length) * 100
  );

  $("progressText").textContent = `${overall}% completed`;
}

/* ---------- NARRATION ---------- */

function stopNarration() {
  runToken++;
  isPlaying = false;
  isPaused = false;

  if ("speechSynthesis" in window) {
    speechSynthesis.cancel();
  }

  currentUtterance = null;
  $("playBtn").textContent = "▶ Continue lesson";
  $("sceneTime").textContent = "Paused";
}

function speakCurrentScene() {
  if (isMuted || !("speechSynthesis" in window)) {
    playSilentScene();
    return;
  }

  speechSynthesis.cancel();

  const token = ++runToken;
  const scene = scenes[currentScene];

  const utterance = new SpeechSynthesisUtterance(scene.narration);

  if (selectedVoice) utterance.voice = selectedVoice;

  utterance.rate = 0.94;
  utterance.pitch = 1.02;
  utterance.volume = 1;

  currentUtterance = utterance;
  isPlaying = true;
  isPaused = false;

  $("playBtn").textContent = "Ⅱ Pause";
  $("sceneTime").textContent = "Narrating...";

  const wordMatches = [...scene.narration.matchAll(/\S+/g)];

  utterance.onboundary = event => {
    if (token !== runToken || currentScene < 0) return;

    if (typeof event.charIndex === "number") {
      let index = 0;

      for (let i = 0; i < wordMatches.length; i++) {
        const start = wordMatches[i].index;
        const end = start + wordMatches[i][0].length;

        if (event.charIndex >= start && event.charIndex <= end) {
          index = i;
          break;
        }

        if (event.charIndex > end) index = i;
      }

      updateCaptionHighlight(index);

      const percent =
        (event.charIndex / scene.narration.length) * 100;

      updateProgress(percent);
    }
  };

  utterance.onend = () => {
    if (token !== runToken) return;

    completedScenes.add(currentScene);
    isPlaying = false;
    isPaused = false;

    updateCaptionHighlight(-1);
    updateProgress(100);
    renderSceneList();

    if (currentScene < scenes.length - 1) {
      $("sceneTime").textContent = "Next scene...";
      $("playBtn").textContent = "▶ Continue lesson";

      // Short pause between scenes for a natural presentation.
      setTimeout(() => {
        if (token !== runToken || isPlaying) return;
        currentScene++;
        renderScene(currentScene);
        speakCurrentScene();
      }, 1100);
    } else {
      $("sceneTime").textContent = "Lesson completed!";
      $("playBtn").textContent = "✓ Completed";
      $("caption").textContent =
        "Congratulations! You have completed the Structure of the Atom lesson.";
    }
  };

  utterance.onerror = event => {
    if (token !== runToken) return;

    if (event.error !== "canceled" && event.error !== "interrupted") {
      $("sceneTime").textContent = "Voice unavailable";
      isPlaying = false;
      $("playBtn").textContent = "▶ Try again";
    }
  };

  speechSynthesis.speak(utterance);
}

/* Fallback when speech synthesis is unavailable or muted */
function playSilentScene() {
  const token = ++runToken;
  const duration = Math.max(
    5000,
    scenes[currentScene].narration.split(/\s+/).length * 350
  );

  isPlaying = true;
  $("playBtn").textContent = "Ⅱ Pause";
  $("sceneTime").textContent = "Visual lesson";

  const start = Date.now();

  function tick() {
    if (token !== runToken || !isPlaying) return;

    const progress = Math.min(100, ((Date.now() - start) / duration) * 100);
    updateProgress(progress);

    if (progress >= 100) {
      completedScenes.add(currentScene);

      if (currentScene < scenes.length - 1) {
        currentScene++;
        renderScene(currentScene);
        playSilentScene();
      } else {
        isPlaying = false;
        $("sceneTime").textContent = "Lesson completed!";
        $("playBtn").textContent = "✓ Completed";
      }
    } else {
      requestAnimationFrame(tick);
    }
  }

  requestAnimationFrame(tick);
}

/* ---------- VISUAL ENGINE ---------- */

function renderVisual(type) {
  const visual = {
    intro: `
      <div class="atom-wrap">
        <div class="glow-orb"></div>
        ${atomSVG(3, true)}
        <div class="visual-label" style="top:12%;left:8%">MATTER</div>
        <div class="visual-label" style="bottom:15%;right:7%">ATOMS</div>
      </div>`,

    particles: `
      <div class="particle-row">
        ${particle("−", "ELECTRON", "#42e8ff")}
        ${particle("+", "PROTON", "#ff788d")}
        ${particle("0", "NEUTRON", "#ffd166")}
      </div>`,

    thomson: `
      <div class="thomson-atom">
        <div class="positive-sphere"></div>
        ${Array.from({length: 9}, (_, i) =>
          `<span class="embedded-electron" style="--i:${i}">−</span>`
        ).join("")}
        <div class="visual-label" style="bottom:8%;left:50%;transform:translateX(-50%)">
          POSITIVE SPHERE WITH EMBEDDED ELECTRONS
        </div>
      </div>`,

    rutherford: `
      <div class="experiment">
        <div class="alpha-source">α<br> SOURCE</div>
        <div class="foil"></div>
        <div class="target-screen"></div>
        <div class="alpha-particle p1"></div>
        <div class="alpha-particle p2"></div>
        <div class="alpha-particle p3"></div>
        <div class="alpha-particle p4"></div>
        <div class="visual-label" style="bottom:10%;left:8%">GOLD FOIL</div>
        <div class="visual-label" style="bottom:10%;right:7%">SCATTERING</div>
      </div>`,

    nucleus: `
      <div class="nucleus-scene">
        ${atomSVG(3, false)}
        <div class="visual-label" style="top:10%;left:8%">MOSTLY EMPTY SPACE</div>
        <div class="visual-label" style="bottom:10%;right:8%">TINY DENSE NUCLEUS</div>
      </div>`,

    bohr: `
      <div class="bohr-scene">
        ${atomSVG(3, true)}
        <div class="shell-name k">K</div>
        <div class="shell-name l">L</div>
        <div class="shell-name m">M</div>
        <div class="visual-label" style="bottom:8%;left:50%;transform:translateX(-50%)">
          FIXED ENERGY LEVELS
        </div>
      </div>`,

    shells: `
      <div class="shell-demo">
        <div class="shell-example">
          <div class="mini-nucleus">Na</div>
          <div class="mini-shell shell-k"></div>
          <div class="mini-shell shell-l"></div>
          <div class="mini-shell shell-m"></div>
          <span class="electron-dot e1"></span>
          <span class="electron-dot e2"></span>
          <span class="electron-dot e3"></span>
          <div class="shell-caption">SODIUM: 2, 8, 1</div>
        </div>
        <div class="formula-box">MAXIMUM = 2n²</div>
      </div>`,

    valency: `
      <div class="valency-scene">
        <div class="valency-atom sodium">
          <div class="mini-nucleus">Na</div>
          <div class="electron-dot outer-one"></div>
          <div class="valency-label">LOSES 1 e⁻</div>
        </div>
        <div class="electron-transfer">⟶</div>
        <div class="valency-atom chlorine">
          <div class="mini-nucleus">Cl</div>
          ${Array.from({length: 7}, (_, i) =>
            `<span class="ring-electron r${i}"></span>`
          ).join("")}
          <div class="valency-label">GAINS 1 e⁻</div>
        </div>
      </div>`,

    numbers: `
      <div class="number-scene">
        <div class="number-card">
          <span>ATOMIC NUMBER</span>
          <strong>Z</strong>
          <b>PROTONS</b>
        </div>
        <div class="number-card">
          <span>MASS NUMBER</span>
          <strong>A</strong>
          <b>PROTONS + NEUTRONS</b>
        </div>
        <div class="number-equation">N = A − Z</div>
      </div>`,

    isotopes: `
      <div class="isotope-scene">
        <div class="isotope-card">
          <div class="isotope-nucleus">
            <i></i><i></i><i></i><i></i>
          </div>
          <h4>Cl-35</h4>
          <p>17 PROTONS · 18 NEUTRONS</p>
        </div>
        <div class="isotope-card">
          <div class="isotope-nucleus larger">
            <i></i><i></i><i></i><i></i><i></i>
            <i></i><i></i><i></i>
          </div>
          <h4>Cl-37</h4>
          <p>17 PROTONS · 20 NEUTRONS</p>
        </div>
        <div class="visual-label" style="bottom:7%;left:50%;transform:translateX(-50%)">
          SAME ELEMENT · DIFFERENT MASS
        </div>
      </div>`,

    average: `
      <div class="average-scene">
        <div class="average-number">35.5 <small>u</small></div>
        <div class="average-bars">
          <div><span style="height:75%"></span><b>Cl-35<br>75%</b></div>
          <div><span style="height:25%"></span><b>Cl-37<br>25%</b></div>
        </div>
        <div class="average-equation">(35 × 75 + 37 × 25) ÷ 100</div>
      </div>`,

    recap: `
      <div class="recap-scene">
        <div class="recap-symbol">⚛</div>
        <div class="recap-word">STRUCTURE OF THE ATOM</div>
        <div class="recap-pills">
          <span>PARTICLES</span><span>MODELS</span>
          <span>SHELLS</span><span>VALENCY</span>
          <span>ISOTOPES</span><span>ISOBARS</span>
        </div>
        <div class="recap-finish">CHAPTER COMPLETE ✓</div>
      </div>`
  };

  stage.innerHTML = `<div class="visual-content">${visual[type] || ""}</div>`;
}

function particle(symbol, name, color) {
  return `
    <div class="particle-card" style="--particle:${color}">
      <div class="particle-orb">${symbol}</div>
      <b>${name}</b>
    </div>`;
}

function atomSVG(shells = 3, moving = true) {
  return `
    <svg viewBox="0 0 340 300" width="min(90%, 350px)" role="img"
         aria-label="Illustration of an atom">
      <defs>
        <radialGradient id="nucleusGlow">
          <stop offset="0%" stop-color="#fff2b5"/>
          <stop offset="55%" stop-color="#ff788d"/>
          <stop offset="100%" stop-color="#d84c85"/>
        </radialGradient>
      </defs>
      <g fill="none" stroke="#6ca5d8" stroke-width="1.6" opacity=".7">
        <ellipse cx="170" cy="150" rx="55" ry="35"/>
        <ellipse cx="170" cy="150" rx="100" ry="70"/>
        <ellipse cx="170" cy="150" rx="145" ry="105"/>
      </g>
      <g>
      </g>

      <g>
        ${Array.from(
          { length: Math.max(1, Math.min(shells, 3)) },
          (_, index) => {
            const rx = [55, 100, 145][index];
            const ry = [35, 70, 105][index];
            const duration = [3.5, 5.5, 7.5][index];

            return `
              <g>
                <ellipse
                  cx="170" cy="150"
                  rx="${rx}" ry="${ry}"
                  fill="none"
                  stroke="#6ca5d8"
                  stroke-width="1.6"
                  opacity=".7"
                />

                <g>
                  <circle
                    cx="${170 + rx}"
                    cy="150"
                    r="6"
                    fill="#42e8ff"
                    stroke="#ffffff"
                    stroke-width="1"
                  />

                  ${
                    moving
                      ? `<animateTransform
                          attributeName="transform"
                          type="rotate"
                          from="0 170 150"
                          to="360 170 150"
                          dur="${duration}s"
                          repeatCount="indefinite"
                        />`
                      : ""
                  }
                </g>
              </g>
            `;
          }
        ).join("")}
      </g>

      <g>
        <circle cx="170" cy="150" r="18" fill="url(#nucleusGlow)"/>
        <circle cx="162" cy="145" r="6" fill="#ff788d"/>
        <circle cx="176" cy="143" r="6" fill="#ffd166"/>
        <circle cx="165" cy="158" r="6" fill="#ffd166"/>
        <circle cx="179" cy="157" r="6" fill="#ff788d"/>
      </g>
    </svg>
  `;
}

/* ---------- CONTROL BUTTONS ---------- */

function goToScene(index) {
  stopNarration();
  renderScene(index);
  speakCurrentScene();
}

function togglePlayback() {
  if (isPlaying) {
    if ("speechSynthesis" in window && !isMuted) {
      speechSynthesis.pause();
      isPlaying = false;
      isPaused = true;
      $("playBtn").textContent = "▶ Resume";
      $("sceneTime").textContent = "Paused";
    } else {
      stopNarration();
      $("sceneTime").textContent = "Ready";
    }

    return;
  }

  if (isPaused && !isMuted && "speechSynthesis" in window) {
    speechSynthesis.resume();
    isPlaying = true;
    isPaused = false;
    $("playBtn").textContent = "Ⅱ Pause";
    $("sceneTime").textContent = "Narrating...";
    return;
  }

  speakCurrentScene();
}

function toggleMute() {
  const wasActive = isPlaying || isPaused;

  isMuted = !isMuted;

  const muteButton = $("muteBtn");

  if (muteButton) {
    muteButton.textContent = isMuted ? "🔇 Muted" : "🔊 Sound";
  }

  if (wasActive) {
    stopNarration();

    if (isMuted) {
      playSilentScene();
    } else {
      speakCurrentScene();
    }
  }
}

/* Previous scene */
$("prevBtn").addEventListener("click", () => {
  if (currentScene > 0) {
    goToScene(currentScene - 1);
  }
});

/* Next scene */
$("nextBtn").addEventListener("click", () => {
  if (currentScene < scenes.length - 1) {
    goToScene(currentScene + 1);
  }
});

/* Play / pause / resume */
$("playBtn").addEventListener("click", togglePlayback);

/* Replay current scene */
const replayButton = $("replayBtn");

if (replayButton) {
  replayButton.addEventListener("click", () => {
    stopNarration();
    renderScene(currentScene);
    speakCurrentScene();
  });
}

/* Mute / unmute */
const muteButton = $("muteBtn");

if (muteButton) {
  muteButton.addEventListener("click", toggleMute);
}

/* Voice selection */
const voiceSelect = $("voiceSelect");

if (voiceSelect) {
  voiceSelect.addEventListener("change", () => {
    const chosenName = voiceSelect.value;

    selectedVoice =
      voiceList.find(voice => voice.name === chosenName) || null;

    if (isPlaying || isPaused) {
      stopNarration();
      speakCurrentScene();
    }
  });
}

/* ---------- KEYBOARD SHORTCUTS ---------- */

document.addEventListener("keydown", event => {
  // Don't interfere while someone is using a form control.
  if (
    event.target.tagName === "INPUT" ||
    event.target.tagName === "SELECT" ||
    event.target.tagName === "TEXTAREA"
  ) {
    return;
  }

  if (event.code === "Space") {
    event.preventDefault();
    togglePlayback();
  }

  if (event.code === "ArrowRight") {
    if (currentScene < scenes.length - 1) {
      goToScene(currentScene + 1);
    }
  }

  if (event.code === "ArrowLeft") {
    if (currentScene > 0) {
      goToScene(currentScene - 1);
    }
  }
});

/* ---------- INITIALIZE LESSON ---------- */

function initializeLesson() {
  renderScene(0);

  $("playBtn").textContent = "▶ Start lesson";
  $("sceneTime").textContent = "Ready";

  if ("speechSynthesis" in window) {
    loadVoices();
  } else {
    $("sceneTime").textContent = "Voice not supported";
  }
}

/* Run after the HTML elements are available */
if (document.readyState === "loading") {
  document.addEventListener(
    "DOMContentLoaded",
    initializeLesson,
    { once: true }
  );
} else {
  initializeLesson();
}

/* Stop speech if the page is closed */
window.addEventListener("beforeunload", () => {
  if ("speechSynthesis" in window) {
    speechSynthesis.cancel();
  }
});
