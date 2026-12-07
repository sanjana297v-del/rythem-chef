
/* =========================================
   RHYTHM CHEF
   PHASES 01 + 02 + 03 + 04 + 05
   Integrated Main JavaScript
========================================= */


/* =========================================
   1. GET HTML ELEMENTS
========================================= */

const mainMenu = document.getElementById("mainMenu");
const levelSelection = document.getElementById("levelSelection");
const levelIntroduction = document.getElementById("levelIntroduction");

const playButton = document.getElementById("playButton");
const settingsButton = document.getElementById("settingsButton");
const howToPlayButton = document.getElementById("howToPlayButton");

const backToMenuButton = document.getElementById("backToMenu");
const backToLevelsButton = document.getElementById("backToLevels");

const settingsPanel = document.getElementById("settingsPanel");
const instructionsPanel = document.getElementById("instructionsPanel");

const soundButton = document.getElementById("soundButton");
const soundIcon = document.getElementById("soundIcon");
const soundLabel = document.getElementById("soundLabel");
const settingsSoundButton = document.getElementById("settingsSoundButton");

const chefMessage = document.getElementById("chefMessage");
const chefCharacter = document.getElementById("chefCharacter");

const introNumber = document.getElementById("introNumber");
const introTitle = document.getElementById("introTitle");
const introDescription = document.getElementById("introDescription");
const introDifficulty = document.getElementById("introDifficulty");
const introArtwork = document.getElementById("introArtwork");


/* =========================================
   2. AUDIO SYSTEM — PHASE 01 + 02
========================================= */

let soundEnabled = false;
let audioContext = null;
let masterGain = null;
let ambienceStarted = false;

function initializeAudio() {
    if (audioContext) return;

    const AudioContextClass =
        window.AudioContext || window.webkitAudioContext;

    if (!AudioContextClass) {
        console.warn("Web Audio is not supported.");
        return;
    }

    audioContext = new AudioContextClass();

    masterGain = audioContext.createGain();
    masterGain.gain.value = 0;
    masterGain.connect(audioContext.destination);
}

function startAmbience() {
    if (!audioContext || !masterGain || ambienceStarted) return;

    const oscillatorOne = audioContext.createOscillator();
    const oscillatorTwo = audioContext.createOscillator();
    const ambienceGain = audioContext.createGain();

    oscillatorOne.type = "sine";
    oscillatorTwo.type = "sine";

    oscillatorOne.frequency.value = 110;
    oscillatorTwo.frequency.value = 164.81;

    ambienceGain.gain.value = 0.025;

    oscillatorOne.connect(ambienceGain);
    oscillatorTwo.connect(ambienceGain);
    ambienceGain.connect(masterGain);

    oscillatorOne.start();
    oscillatorTwo.start();

    ambienceStarted = true;
}

async function setSoundEnabled(enabled) {
    soundEnabled = enabled;

    if (soundEnabled) {
        initializeAudio();

        if (audioContext) {
            try {
                await audioContext.resume();
                startAmbience();

                masterGain.gain.setTargetAtTime(
                    0.05,
                    audioContext.currentTime,
                    0.2
                );
            } catch (error) {
                console.error("Could not start audio:", error);
            }
        }
    } else if (audioContext && masterGain) {
        masterGain.gain.setTargetAtTime(
            0,
            audioContext.currentTime,
            0.1
        );
    }

    updateSoundInterface();
}

function updateSoundInterface() {
    if (soundLabel) {
        soundLabel.textContent = soundEnabled
            ? "Sound: ON"
            : "Sound: OFF";
    }

    if (soundIcon) {
        soundIcon.textContent = soundEnabled ? "♫" : "♪";
    }

    if (settingsSoundButton) {
        settingsSoundButton.textContent = soundEnabled
            ? "Sound: ON"
            : "Sound: OFF";
    }
}

function playClickSound() {
    if (!soundEnabled || !audioContext || !masterGain) return;

    const oscillator = audioContext.createOscillator();
    const clickGain = audioContext.createGain();

    oscillator.type = "sine";

    oscillator.frequency.setValueAtTime(
        520,
        audioContext.currentTime
    );

    oscillator.frequency.exponentialRampToValueAtTime(
        760,
        audioContext.currentTime + 0.08
    );

    clickGain.gain.setValueAtTime(
        0.0001,
        audioContext.currentTime
    );

    clickGain.gain.exponentialRampToValueAtTime(
        0.25,
        audioContext.currentTime + 0.015
    );

    clickGain.gain.exponentialRampToValueAtTime(
        0.0001,
        audioContext.currentTime + 0.14
    );

    oscillator.connect(clickGain);
    clickGain.connect(masterGain);

    oscillator.start();
    oscillator.stop(audioContext.currentTime + 0.15);
}


/* =========================================
   3. SCREEN NAVIGATION — PHASE 02 + 03 + 04
========================================= */

function showScreen(screenToShow) {
    const screens = [
        mainMenu,
        levelSelection,
        levelIntroduction,
        document.getElementById("levelOneGame")
    ];

    screens.forEach(screen => {
        screen?.classList.add("hidden");
    });

    screenToShow?.classList.remove("hidden");

    closeMenuPanels();
}

function closeMenuPanels() {
    settingsPanel?.classList.add("hidden");
    instructionsPanel?.classList.add("hidden");
}


/* =========================================
   4. CHEF REACTIONS — PHASE 01 + 02 + 03
========================================= */

function chefReact(message) {
    if (chefMessage && message) {
        chefMessage.textContent = message;
    }

    if (chefCharacter) {
        chefCharacter.classList.remove("chef-reaction");

        void chefCharacter.offsetWidth;

        chefCharacter.classList.add("chef-reaction");
    }
}


/* =========================================
   5. MAIN MENU — PHASE 02
========================================= */

settingsButton?.addEventListener("click", () => {
    closeMenuPanels();
    settingsPanel?.classList.remove("hidden");
    playClickSound();
});

howToPlayButton?.addEventListener("click", () => {
    closeMenuPanels();
    instructionsPanel?.classList.remove("hidden");
    playClickSound();
});

document.querySelectorAll("[data-close]").forEach(button => {
    button.addEventListener("click", () => {
        closeMenuPanels();
        playClickSound();
    });
});

[settingsPanel, instructionsPanel].forEach(panel => {
    panel?.addEventListener("click", event => {
        if (event.target === panel) {
            closeMenuPanels();
        }
    });
});

soundButton?.addEventListener("click", async () => {
    await setSoundEnabled(!soundEnabled);
});

settingsSoundButton?.addEventListener("click", async () => {
    await setSoundEnabled(!soundEnabled);
});

document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
        closeMenuPanels();
    }
});


/* =========================================
   6. LEVEL DATA — PHASE 03
========================================= */

const rhythmChefLevels = {
    1: {
        number: "LEVEL 01",
        title: "The First Recipe",
        description:
            "A welcoming introduction to rhythm cooking. Learn to follow the beat and prepare your first recipe.",
        difficulty: "★ Beginner",
        artwork: "🍓 🥞 🍯",
        difficultyClass: "beginner"
    },

    2: {
        number: "LEVEL 02",
        title: "The Busy Kitchen",
        description:
            "The kitchen gets busier! Follow faster musical cues and keep your cooking rhythm steady.",
        difficulty: "★★ Intermediate",
        artwork: "🍳 🥕 🥘",
        difficultyClass: "intermediate"
    },

    3: {
        number: "LEVEL 03",
        title: "The Master Chef Challenge",
        description:
            "Take on the final challenge with complex rhythm patterns and a spectacular culinary adventure.",
        difficulty: "★★★ Advanced",
        artwork: "👑 🍰 ✨",
        difficultyClass: "advanced"
    }
};


/* =========================================
   7. PLAY BUTTON — PHASE 02 TO PHASE 03
========================================= */

playButton?.addEventListener("click", () => {
    showScreen(levelSelection);

    chefReact(
        "Wonderful! Which recipe shall we cook today?"
    );

    playClickSound();
});


/* =========================================
   8. BACK TO MAIN MENU
========================================= */

backToMenuButton?.addEventListener("click", () => {
    showScreen(mainMenu);

    chefReact(
        "Welcome back! Ready for another adventure?"
    );

    playClickSound();
});


/* =========================================
   9. LEVEL INTRODUCTION — PHASE 03
   Levels 02 and 03 use this screen.
   Level 01 is handled by Phase 05 below.
========================================= */

document.querySelectorAll(".level-play").forEach(button => {
    button.addEventListener("click", () => {
        const levelNumber = button.dataset.level;

        // Level 01 is handled by the playable game system.
        if (levelNumber === "1") return;

        const selectedLevel = rhythmChefLevels[levelNumber];

        if (!selectedLevel) {
            console.error("Invalid level selected:", levelNumber);
            return;
        }

        if (introNumber) {
            introNumber.textContent = selectedLevel.number;
        }

        if (introTitle) {
            introTitle.textContent = selectedLevel.title;
        }

        if (introDescription) {
            introDescription.textContent = selectedLevel.description;
        }

        if (introArtwork) {
            introArtwork.textContent = selectedLevel.artwork;
        }

        if (introDifficulty) {
            introDifficulty.textContent = selectedLevel.difficulty;
            introDifficulty.className =
                "difficulty " + selectedLevel.difficultyClass;
        }

        showScreen(levelIntroduction);

        chefReact("A new recipe! Let's get ready, chef!");

        playClickSound();

        console.log("Selected level:", selectedLevel.title);
    });
});


/* =========================================
   10. BACK TO LEVEL SELECTION
========================================= */

backToLevelsButton?.addEventListener("click", () => {
    showScreen(levelSelection);

    chefReact("Choose your next cooking challenge!");

    playClickSound();
});


/* =========================================
   11. INITIAL GAME STATE
========================================= */

function initializeGame() {
    showScreen(mainMenu);
    updateSoundInterface();

    console.log("--------------------------------");
    console.log("RHYTHM CHEF INITIALIZED");
    console.log("Phase 1: Kitchen and Chef");
    console.log("Phase 2: Main Menu and Settings");
    console.log("Phase 3: Level Selection");
    console.log("Phase 4: Gameplay Interface");
    console.log("Phase 5: Playable Level 01");
    console.log("Available Levels: 3");
    console.log("--------------------------------");
}

initializeGame();


/* =========================================
   PHASE 04 + 05
   LEVEL 01 — MINI PANCAKE DELIGHT
   Single integrated gameplay system
========================================= */

(() => {
    "use strict";

    const get = id => document.getElementById(id);

    const game = get("levelOneGame");
    const levelSelectionScreen = get("levelSelection");

    if (!game) {
        console.error(
            "RHYTHM CHEF: #levelOneGame was not found. Check the Phase 04 HTML."
        );
        return;
    }

    if (game.dataset.phase05Ready === "true") return;
    game.dataset.phase05Ready = "true";


    /* =====================================
       12. GAME HTML ELEMENTS
    ===================================== */

    const recipeIntro = get("recipeIntroduction");
    const gameplay = get("rhythmGameplay");
    const completion = get("levelCompleteScreen");

    const startButton = get("startCookingButton");
    const exitButton = get("exitLevelButton");
    const replayButton = get("replayLevelButton");
    const completionBackButton = get("completionBackButton");

    const chopStage = get("chopStage");
    const mixStage = get("mixStage");
    const flipStage = get("flipStage");

    const chopButton = get("chopButton");
    const flipButton = get("flipButton");

    const chopMarker = get("chopMarker");
    const flipMarker = get("flipMarker");

    const scoreValue = get("scoreValue");
    const comboValue = get("comboValue");
    const perfectValue = get("perfectValue");
    const recipeProgress = get("recipeProgress");

    const actionNumber = get("actionNumber");
    const actionTitle = get("actionTitle");
    const actionDescription = get("actionDescription");
    const actionFeedback = get("actionFeedback");

    const mixSequenceDisplay = get("mixSequence");
    const mixFeedback = get("mixFeedback");
    const mixBowl = get("mixBowl");

    const pancakeArt = get("pancakeArt");

    const finalScore = get("finalScore");
    const finalPerfects = get("finalPerfects");
    const finalCombo = get("finalCombo");
    const starRating = get("starRating");
    const completionMessage = get("completionMessage");


    /* =====================================
       13. GAME STATE
    ===================================== */

    const TOTAL_ACTIONS = 11;

    const arrowSets = [
        ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"],
        ["ArrowUp", "ArrowLeft", "ArrowDown", "ArrowRight"],
        ["ArrowRight", "ArrowUp", "ArrowLeft", "ArrowDown"]
    ];

    const arrowSymbols = {
        ArrowLeft: "←",
        ArrowRight: "→",
        ArrowUp: "↑",
        ArrowDown: "↓"
    };

    const state = {
        score: 0,
        combo: 0,
        bestCombo: 0,
        perfects: 0,
        progress: 0,

        chopCount: 0,
        mixRound: 0,
        mixIndex: 0,
        flipCount: 0,

        sequence: [],

        stage: "intro",
        locked: false,
        running: false,

        markerPosition: 0,
        animationId: null,

        lastActionTime: 0,
        session: 0
    };


    /* =====================================
       14. SCREEN MANAGEMENT
    ===================================== */

    function showOnly(target) {
        document.querySelectorAll(".screen").forEach(screen => {
            screen.classList.add("hidden");
        });

        target?.classList.remove("hidden");
    }

    function showView(target) {
        [recipeIntro, gameplay, completion].forEach(view => {
            view?.classList.add("hidden");
        });

        target?.classList.remove("hidden");
    }


    /* =====================================
       15. SCORE AND PROGRESS
    ===================================== */

    function updateScore() {
        if (scoreValue) {
            scoreValue.textContent =
                String(state.score).padStart(4, "0");
        }

        if (comboValue) {
            comboValue.textContent = state.combo;
        }

        if (perfectValue) {
            perfectValue.textContent = state.perfects;
        }

        if (recipeProgress) {
            const percentage =
                (state.progress / TOTAL_ACTIONS) * 100;

            recipeProgress.style.width =
                `${Math.min(100, percentage)}%`;
        }
    }

    function feedback(message, type = "") {
        if (!actionFeedback) return;

        actionFeedback.textContent = message;
        actionFeedback.className = `action-feedback ${type}`;
    }

    function playGameTone(frequency) {
        if (!soundEnabled || !audioContext || !masterGain) return;

        try {
            const oscillator = audioContext.createOscillator();
            const gain = audioContext.createGain();

            oscillator.type = "sine";
            oscillator.frequency.value = frequency;

            gain.gain.setValueAtTime(
                0.0001,
                audioContext.currentTime
            );

            gain.gain.exponentialRampToValueAtTime(
                0.12,
                audioContext.currentTime + 0.015
            );

            gain.gain.exponentialRampToValueAtTime(
                0.0001,
                audioContext.currentTime + 0.13
            );

            oscillator.connect(gain);
            gain.connect(masterGain);

            oscillator.start();
            oscillator.stop(audioContext.currentTime + 0.14);
        } catch (error) {
            console.warn("Game sound unavailable.");
        }
    }

    function scoreAction(result) {
        if (result === "perfect") {
            state.combo++;
            state.perfects++;

            state.bestCombo = Math.max(
                state.bestCombo,
                state.combo
            );

            const multiplier =
                1 + Math.floor((state.combo - 1) / 5) * 0.25;

            const points = Math.round(100 * multiplier);

            state.score += points;

            feedback(`PERFECT! +${points} points! ✨`, "perfect");
            playGameTone(880);

        } else if (result === "good") {
            state.combo++;

            state.bestCombo = Math.max(
                state.bestCombo,
                state.combo
            );

            const multiplier =
                1 + Math.floor((state.combo - 1) / 5) * 0.25;

            const points = Math.round(60 * multiplier);

            state.score += points;

            feedback(`GOOD RHYTHM! +${points} points!`, "good");
            playGameTone(620);

        } else {
            state.combo = 0;

            feedback(
                "MISS! Find the rhythm and try the next move.",
                "miss"
            );

            playGameTone(180);
        }

        state.progress++;
        updateScore();
    }


    /* =====================================
       16. TIMING MARKER
    ===================================== */

    function evaluateTiming() {
        const distance = Math.abs(state.markerPosition - 50);

        if (distance <= 5) return "perfect";
        if (distance <= 13) return "good";

        return "miss";
    }

    function stopMarker() {
        state.running = false;

        if (state.animationId !== null) {
            cancelAnimationFrame(state.animationId);
            state.animationId = null;
        }
    }

    function markerLoop(timestamp) {
        if (!state.running) return;

        const elapsed = timestamp / 1000;
        const wave = (Math.sin(elapsed * 2.6) + 1) / 2;

        state.markerPosition = wave * 100;

        if (chopMarker && state.stage === "chop") {
            chopMarker.style.left =
                `${state.markerPosition}%`;
        }

        if (flipMarker && state.stage === "flip") {
            flipMarker.style.left =
                `${state.markerPosition}%`;
        }

        state.animationId = requestAnimationFrame(markerLoop);
    }

    function startMarker() {
        stopMarker();

        state.running = true;
        state.animationId = requestAnimationFrame(markerLoop);
    }


    /* =====================================
       17. START AND RESET LEVEL
    ===================================== */

    function startLevelOne() {
        stopMarker();

        state.session++;

        state.score = 0;
        state.combo = 0;
        state.bestCombo = 0;
        state.perfects = 0;
        state.progress = 0;

        state.chopCount = 0;
        state.mixRound = 0;
        state.mixIndex = 0;
        state.flipCount = 0;

        state.sequence = [];

        state.stage = "intro";
        state.locked = false;
        state.lastActionTime = 0;

        if (pancakeArt) {
            pancakeArt.classList.remove("cooked", "flipping");
        }

        if (mixBowl) {
            mixBowl.classList.remove("mixing");
        }

        const ingredient = document.querySelector(".chop-ingredient");

        if (ingredient) {
            ingredient.style.transform = "";
        }

        updateScore();

        feedback("Let's cook!");

        showOnly(game);
        showView(recipeIntro);
    }

    function beginCooking() {
        if (state.stage !== "intro") return;

        state.stage = "chop";
        state.locked = false;

        showView(gameplay);
        activateChopStage();
    }


    /* =====================================
       18. CHOPPING STAGE
    ===================================== */

    function activateChopStage() {
        state.stage = "chop";
        state.locked = false;

        chopStage?.classList.remove("hidden");
        mixStage?.classList.add("hidden");
        flipStage?.classList.add("hidden");

        if (actionNumber) {
            actionNumber.textContent = "STAGE 01 / 03";
        }

        if (actionTitle) {
            actionTitle.textContent = "CHOP THE INGREDIENTS";
        }

        if (actionDescription) {
            actionDescription.textContent =
                "Time your chopping when the marker reaches the golden zone.";
        }

        feedback("Get ready, chef! Complete five chopping actions.");

        startMarker();
    }

    function handleChop() {
        if (state.stage !== "chop" || state.locked) return;

        const now = performance.now();

        if (now - state.lastActionTime < 180) return;
        state.lastActionTime = now;

        const result = evaluateTiming();

        scoreAction(result);

        state.chopCount++;

        const ingredient =
            document.querySelector(".chop-ingredient");

        if (ingredient) {
            ingredient.textContent = "🥕";
            ingredient.style.transform =
                `scale(${1 - state.chopCount * 0.025})`;
        }

        if (state.chopCount >= 5) {
            state.locked = true;
            stopMarker();

            feedback(
                "Ingredients chopped! Moving to the mixing station.",
                "perfect"
            );

            const session = state.session;

            setTimeout(() => {
                if (session !== state.session) return;
                if (state.stage !== "chop") return;

                activateMixStage();
            }, 1100);
        }
    }


    /* =====================================
       19. MIXING STAGE
    ===================================== */

    function activateMixStage() {
        state.stage = "mix";
        state.locked = false;

        state.mixRound = 0;
        state.mixIndex = 0;

        chopStage?.classList.add("hidden");
        mixStage?.classList.remove("hidden");
        flipStage?.classList.add("hidden");

        if (actionNumber) {
            actionNumber.textContent = "STAGE 02 / 03";
        }

        if (actionTitle) {
            actionTitle.textContent = "MIX THE BATTER";
        }

        if (actionDescription) {
            actionDescription.textContent =
                "Follow the arrow sequence. Complete all three rounds.";
        }

        createMixControls();
        loadMixRound();
    }

    function createMixControls() {
        if (!mixStage || get("phase05MixControls")) return;

        const controls = document.createElement("div");

        controls.id = "phase05MixControls";
        controls.className = "mix-controls";

        Object.entries(arrowSymbols).forEach(([key, symbol]) => {
            const button = document.createElement("button");

            button.type = "button";
            button.textContent = symbol;
            button.setAttribute("aria-label", key);

            button.addEventListener("click", () => {
                handleMixInput(key);
            });

            controls.appendChild(button);
        });

        mixStage.appendChild(controls);
    }

    function loadMixRound() {
        if (!mixSequenceDisplay) return;

        state.sequence = arrowSets[state.mixRound];
        state.mixIndex = 0;

        mixSequenceDisplay.innerHTML = "";

        state.sequence.forEach((key, index) => {
            const item = document.createElement("span");

            item.textContent = arrowSymbols[key];

            if (index === 0) {
                item.classList.add("current");
            }

            mixSequenceDisplay.appendChild(item);
        });

        if (mixFeedback) {
            mixFeedback.textContent =
                `Round ${state.mixRound + 1} of 3 — follow the arrows!`;

            mixFeedback.className = "mix-feedback";
        }
    }

    function handleMixInput(key) {
        if (state.stage !== "mix" || state.locked) return;
        if (!arrowSymbols[key]) return;

        const expected = state.sequence[state.mixIndex];

        const items =
            mixSequenceDisplay?.querySelectorAll("span");

        if (!items?.length) return;

        if (key !== expected) {
            state.combo = 0;
            updateScore();

            if (mixFeedback) {
                mixFeedback.textContent =
                    "Not quite! Start this sequence again.";

                mixFeedback.className = "mix-feedback miss";
            }

            state.mixIndex = 0;

            items.forEach((item, index) => {
                item.classList.toggle("current", index === 0);
                item.classList.remove("done");
            });

            mixBowl?.classList.remove("mixing");

            return;
        }

        items[state.mixIndex].classList.remove("current");
        items[state.mixIndex].classList.add("done");

        state.mixIndex++;

        if (mixBowl) {
            mixBowl.classList.add("mixing");

            const session = state.session;

            setTimeout(() => {
                if (session === state.session) {
                    mixBowl.classList.remove("mixing");
                }
            }, 350);
        }

        if (state.mixIndex < state.sequence.length) {
            items[state.mixIndex].classList.add("current");

            if (mixFeedback) {
                mixFeedback.textContent =
                    "Good! Keep following the sequence.";
            }

            return;
        }

        state.locked = true;

        scoreAction("perfect");

        if (mixFeedback) {
            mixFeedback.textContent =
                "Perfect sequence! Batter mixed!";

            mixFeedback.className = "mix-feedback perfect";
        }

        state.mixRound++;

        const session = state.session;

        setTimeout(() => {
            if (session !== state.session) return;
            if (state.stage !== "mix") return;

            if (state.mixRound >= 3) {
                activateFlipStage();
            } else {
                state.locked = false;
                loadMixRound();
            }
        }, 850);
    }


    /* =====================================
       20. FLIPPING STAGE
    ===================================== */

    function activateFlipStage() {
        stopMarker();

        state.stage = "flip";
        state.locked = false;
        state.flipCount = 0;
        state.lastActionTime = 0;

        chopStage?.classList.add("hidden");
        mixStage?.classList.add("hidden");
        flipStage?.classList.remove("hidden");

        if (actionNumber) {
            actionNumber.textContent = "STAGE 03 / 03";
        }

        if (actionTitle) {
            actionTitle.textContent = "COOK AND FLIP";
        }

        if (actionDescription) {
            actionDescription.textContent =
                "Watch the timing marker and flip the pancake at the right moment.";
        }

        pancakeArt?.classList.add("cooked");

        feedback("The pan is ready! Complete three timed flips.");

        startMarker();
    }

    function handleFlip() {
        if (state.stage !== "flip" || state.locked) return;

        const now = performance.now();

        if (now - state.lastActionTime < 180) return;
        state.lastActionTime = now;

        const result = evaluateTiming();

        scoreAction(result);

        state.flipCount++;

        if (pancakeArt) {
            pancakeArt.classList.remove("flipping");

            void pancakeArt.offsetWidth;

            pancakeArt.classList.add("flipping");
        }

        if (state.flipCount >= 3) {
            state.locked = true;

            stopMarker();

            feedback(
                "Beautiful flip! Your pancake is ready!",
                "perfect"
            );

            const session = state.session;

            setTimeout(() => {
                if (session !== state.session) return;
                finishLevel();
            }, 1000);
        }
    }


    /* =====================================
       21. LEVEL COMPLETION
    ===================================== */

    function finishLevel() {
        stopMarker();

        state.stage = "complete";
        state.locked = true;

        showView(completion);

        if (finalScore) {
            finalScore.textContent =
                String(state.score).padStart(4, "0");
        }

        if (finalPerfects) {
            finalPerfects.textContent = state.perfects;
        }

        if (finalCombo) {
            finalCombo.textContent = state.bestCombo;
        }

        let stars = 1;

        if (state.score >= 1400) {
            stars = 3;
        } else if (state.score >= 800) {
            stars = 2;
        }

        if (starRating) {
            starRating.textContent =
                "★ ".repeat(stars) + "☆ ".repeat(3 - stars);
        }

        if (completionMessage) {
            completionMessage.textContent =
                stars === 3
                    ? "Amazing work, chef! A perfect kitchen performance!"
                    : stars === 2
                        ? "Wonderful cooking! Your first recipe is a success!"
                        : "You did it, chef! Your first pancake is ready!";
        }

        chefReact(
            "You did it! Your Mini Pancake Delight is ready!"
        );
    }


    /* =====================================
       22. KEYBOARD CONTROLS
    ===================================== */

    document.addEventListener("keydown", event => {
        if (game.classList.contains("hidden")) return;

        if (state.stage === "chop" && event.code === "Space") {
            event.preventDefault();
            handleChop();
            return;
        }

        if (state.stage === "flip" && event.code === "Space") {
            event.preventDefault();
            handleFlip();
            return;
        }

        if (
            state.stage === "mix" &&
            arrowSymbols[event.key]
        ) {
            event.preventDefault();
            handleMixInput(event.key);
        }
    });


    /* =====================================
       23. BUTTON CONTROLS
    ===================================== */

    startButton?.addEventListener("click", () => {
        beginCooking();
        playClickSound();
    });

    chopButton?.addEventListener("click", handleChop);
    flipButton?.addEventListener("click", handleFlip);


    /* =====================================
       24. EXIT LEVEL
    ===================================== */

    function exitLevelOne() {
        state.session++;

        stopMarker();

        state.stage = "intro";
        state.locked = false;

        showScreen(levelSelectionScreen);

        chefReact("Choose your next cooking adventure!");

        playClickSound();
    }

    exitButton?.addEventListener("click", exitLevelOne);


    /* =====================================
       25. REPLAY LEVEL
    ===================================== */

    replayButton?.addEventListener("click", () => {
        startLevelOne();
        playClickSound();
    });


    /* =====================================
       26. COMPLETION BACK BUTTON
    ===================================== */

    completionBackButton?.addEventListener("click", () => {
        exitLevelOne();
    });


    /* =====================================
       27. LEVEL 01 SELECTION
       Intercept Level 01 before the
       Phase 03 generic introduction listener.
    ===================================== */

    document.addEventListener("click", event => {
        const target = event.target;

        if (!(target instanceof Element)) return;

        const levelButton = target.closest(
            ".level-play[data-level='1']"
        );

        if (!levelButton) return;

        event.preventDefault();
        event.stopImmediatePropagation();

        startLevelOne();

        chefReact("Today we're making Mini Pancake Delight!");

        playClickSound();
    }, true);


    /* =====================================
       28. INITIAL GAME SETUP
    ===================================== */

    updateScore();

    console.log(
        "RHYTHM CHEF — Integrated Level 01 gameplay loaded."
    );

})();

/* =========================================
   PHASE 06 — LEVEL PROGRESSION & REWARDS
   Add-on for existing RHYTHM CHEF
========================================= */

(() => {
    "use strict";

    const PHASE06_KEY = "rhythmChef_phase06_progress_v1";

    const $ = id => document.getElementById(id);

    const levelTwoScreen = $("levelTwoIntroduction");
    const levelSelection = $("levelSelection");
    const completionScreen = $("levelCompleteScreen");

    if (!levelTwoScreen || !levelSelection || !completionScreen) {
        console.warn("Phase 06: Required existing game screens were not found.");
        return;
    }

    // Prevent this add-on from being installed twice.
    if (window.rhythmChefPhase06Installed) return;
    window.rhythmChefPhase06Installed = true;

    const defaultProgress = {
        completedLevels: [],
        unlockedLevels: [1],
        highScores: {},
        starsByLevel: {},
        achievements: {
            recipeCompleted: false,
            perfectChef: false,
            comboMaster: false
        }
    };

    function loadProgress() {
        try {
            const saved = localStorage.getItem(PHASE06_KEY);

            if (!saved) return structuredClone(defaultProgress);

            const parsed = JSON.parse(saved);

            return {
                ...defaultProgress,
                ...parsed,
                completedLevels: Array.isArray(parsed.completedLevels)
                    ? parsed.completedLevels : [],
                unlockedLevels: Array.isArray(parsed.unlockedLevels)
                    ? parsed.unlockedLevels : [1],
                highScores: parsed.highScores || {},
                starsByLevel: parsed.starsByLevel || {},
                achievements: {
                    ...defaultProgress.achievements,
                    ...(parsed.achievements || {})
                }
            };
        } catch (error) {
            console.warn("Phase 06: Saved progress could not be read.", error);
            return structuredClone(defaultProgress);
        }
    }

    let progress = loadProgress();
    // PHASE 07 CONNECTION — RECORD LEVEL 02 COMPLETION
window.rhythmChefRecordLevelTwo = function (score, stars, perfects, combo) {
    progress.highScores[2] = Math.max(
        Number(progress.highScores[2] || 0),
        Number(score || 0)
    );

    progress.starsByLevel[2] = Math.max(
        Number(progress.starsByLevel[2] || 0),
        Number(stars || 0)
    );

    if (!progress.completedLevels.includes(2)) {
        progress.completedLevels.push(2);
    }

    if (!progress.unlockedLevels.includes(3)) {
        progress.unlockedLevels.push(3);
    }

    if (perfects >= 12) {
        progress.achievements.perfectChef = true;
    }

    if (combo >= 8) {
        progress.achievements.comboMaster = true;
    }

    saveProgress();
    updateLevelButtons();
    updateRewardCards();

    console.log("Level 02 completed. Level 03 unlocked!");
};

    function saveProgress() {
        try {
            localStorage.setItem(PHASE06_KEY, JSON.stringify(progress));
        } catch (error) {
            console.warn("Phase 06: Progress could not be saved.", error);
        }
    }

    function showScreen(target) {
        document.querySelectorAll(".screen").forEach(screen => {
            screen.classList.add("hidden");
        });

        target.classList.remove("hidden");
    }

    function getTotalStars() {
        return Object.values(progress.starsByLevel)
            .reduce((total, stars) => total + Number(stars || 0), 0);
    }

    function isUnlocked(level) {
        return progress.unlockedLevels.includes(level);
    }

    function updateLevelButtons() {
        document.querySelectorAll(".level-play[data-level]").forEach(button => {
            const level = Number(button.dataset.level);
            const unlocked = isUnlocked(level);

            button.classList.toggle("phase06-locked", !unlocked);
            button.classList.toggle("phase06-unlocked", unlocked);

            button.disabled = !unlocked;

            button.setAttribute(
                "aria-label",
                `Level ${level}${unlocked ? ", unlocked" : ", locked"}`
            );

            button.title = unlocked
                ? `Level ${level} unlocked`
                : `Complete the previous level to unlock Level ${level}`;
        });
    }

    function updateRewardCards() {
        const achievements = [
            ["recipeAchievement", "recipeCompleted"],
            ["perfectAchievement", "perfectChef"],
            ["comboAchievement", "comboMaster"]
        ];

        achievements.forEach(([elementId, key]) => {
            const card = $(elementId);
            if (!card) return;

            const unlocked = Boolean(progress.achievements[key]);

            card.classList.toggle("unlocked", unlocked);

            const status = card.querySelector(".achievement-status");
            if (status) {
                status.textContent = unlocked ? "✓ UNLOCKED" : "LOCKED";
            }
        });

        const bestScore = Math.max(
            0,
            ...Object.values(progress.highScores).map(Number)
        );

        if ($("phase06PersonalBest")) {
            $("phase06PersonalBest").textContent = bestScore;
        }

        if ($("phase06TotalStars")) {
            $("phase06TotalStars").textContent = `${getTotalStars()} / 9`;
        }
    }

    function getStars(score) {
        if (score >= 1400) return 3;
        if (score >= 800) return 2;
        return 1;
    }

    let completionRecorded = false;

    function recordLevelOneCompletion() {
        if (completionRecorded) return;

        // Only record a completed result screen.
        if (completionScreen.classList.contains("hidden")) return;

        const score = Number($("finalScore")?.textContent || 0);
        const perfects = Number($("finalPerfects")?.textContent || 0);
        const combo = Number($("finalCombo")?.textContent || 0);

        const starsText = $("starRating")?.textContent || "";
        const stars = Math.max(
            1,
            Math.min(3, (starsText.match(/★/g) || []).length || getStars(score))
        );

        completionRecorded = true;

        const previousBest = Number(progress.highScores[1] || 0);
        progress.highScores[1] = Math.max(previousBest, score);

        const previousStars = Number(progress.starsByLevel[1] || 0);
        progress.starsByLevel[1] = Math.max(previousStars, stars);

        if (!progress.completedLevels.includes(1)) {
            progress.completedLevels.push(1);
        }

        // Level 02 unlocks after completing Level 01.
        if (!progress.unlockedLevels.includes(2)) {
            progress.unlockedLevels.push(2);
        }

        // Level 03 stays locked until Level 02 is completed.
        progress.unlockedLevels = progress.unlockedLevels.filter(
            level => level !== 3
        );

        progress.achievements.recipeCompleted = true;

        if (perfects >= 8) {
            progress.achievements.perfectChef = true;
        }

        if (combo >= 5) {
            progress.achievements.comboMaster = true;
        }

        saveProgress();
        updateLevelButtons();
        updateRewardCards();

        if ($("phase06UnlockMessage")) {
            $("phase06UnlockMessage").textContent =
                "🎉 Level 02 unlocked! The Sweet Kitchen Challenge awaits!";
        }

        const nextButton = $("phase06NextLevelButton");
        if (nextButton) nextButton.disabled = !isUnlocked(2);
    }

    // Observe the existing completion screen; do not replace Phase 05 functions.
    const completionObserver = new MutationObserver(() => {
        if (!completionScreen.classList.contains("hidden")) {
            recordLevelOneCompletion();
        }
    });

    completionObserver.observe(completionScreen, {
        attributes: true,
        attributeFilter: ["class"]
    });

    // Level 02 and Level 03 navigation.
    // Level 01 remains under the existing Phase 05 navigation.
    document.addEventListener("click", event => {
        const button = event.target.closest(".level-play[data-level]");
        if (!button) return;

        const level = Number(button.dataset.level);

        if (level === 1) return;

        event.preventDefault();
        event.stopImmediatePropagation();

        if (!isUnlocked(level)) {
            updateLevelButtons();
            return;
        }

        if (level === 2) {
            showScreen(levelTwoScreen);
        }
    }, true);

    $("phase06BackToLevels")?.addEventListener("click", () => {
        showScreen(levelSelection);
    });

    $("phase06NextLevelButton")?.addEventListener("click", () => {
        if (!isUnlocked(2)) return;
        showScreen(levelTwoScreen);
    });

    $("phase06MainMenuButton")?.addEventListener("click", () => {
        const mainMenu = $("mainMenu");

        if (mainMenu) {
            showScreen(mainMenu);
        }
    });

    // Replaying Level 01 allows the next completion to be recorded.
    $("replayLevelButton")?.addEventListener("click", () => {
        completionRecorded = false;
    });

    // Initialise saved progress when the game loads.
    updateLevelButtons();
    updateRewardCards();

})();

/* ==========================================
   PHASE 07 — LEVEL 02 GAMEPLAY
   Chocolate Waffle Delight
========================================== */

(() => {
  "use strict";

  const root = document.getElementById("levelTwoGame");
  if (!root || root.dataset.initialized === "true") return;
  root.dataset.initialized = "true";

  const $ = id => document.getElementById(id);

  const ui = {
    screen: root,
    completion: $("l2Completion"),
    score: $("l2Score"),
    combo: $("l2Combo"),
    perfect: $("l2Perfect"),
    good: $("l2Good"),
    missed: $("l2Missed"),
    progress: $("l2ProgressBar"),
    stageLabel: $("l2StageLabel"),
    stageNumber: $("l2StageNumber"),
    title: $("l2StageTitle"),
    instructions: $("l2Instructions"),
    visual: $("l2Visual"),
    interaction: $("l2Interaction"),
    feedback: $("l2Feedback")
  };

  const ingredients = [
    { name: "Flour", emoji: "🌾" },
    { name: "Milk", emoji: "🥛" },
    { name: "Eggs", emoji: "🥚" },
    { name: "Cocoa Powder", emoji: "🍫" },
    { name: "Sugar", emoji: "🍚" },
    { name: "Butter", emoji: "🧈" }
  ];

  const toppings = [
    { name: "Strawberry", emoji: "🍓" },
    { name: "Banana", emoji: "🍌" },
    { name: "Sprinkles", emoji: "✨" }
  ];

  const state = {
    active: false,
    stage: 0,
    score: 0,
    combo: 0,
    bestCombo: 0,
    perfect: 0,
    good: 0,
    missed: 0,
    selectedIngredients: [],
    sequence: [],
    sequenceIndex: 0,
    cooking: 0,
    cookingInterval: null,
    heatInterval: null,
    decorationIndex: 0,
    keyHandler: null,
    nextTimer: null
  };

  const arrowKeys = ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"];
  const arrowSymbols = {
    ArrowUp: "↑",
    ArrowDown: "↓",
    ArrowLeft: "←",
    ArrowRight: "→"
  };

  function updateStats() {
    ui.score.textContent = state.score;
    ui.combo.textContent = state.combo;
    ui.perfect.textContent = state.perfect;
    ui.good.textContent = state.good;
    ui.missed.textContent = state.missed;
  }

  function feedback(message, type = "") {
    ui.feedback.textContent = message;
    ui.feedback.className = "l2-feedback " + type;
  }

  function clearStageTimers() {
    clearInterval(state.cookingInterval);
    clearInterval(state.heatInterval);
    clearTimeout(state.nextTimer);
    state.cookingInterval = null;
    state.heatInterval = null;
    state.nextTimer = null;
  }

  function removeKeyboard() {
    if (state.keyHandler) {
      document.removeEventListener("keydown", state.keyHandler);
      state.keyHandler = null;
    }
  }

  function addPoints(result) {
    if (result === "perfect") {
      state.score += 100;
      state.perfect++;
      state.combo++;
      feedback("✨ PERFECT! +100", "perfect");
    } else if (result === "good") {
      state.score += 60;
      state.good++;
      state.combo++;
      feedback("👏 GOOD! +60", "good");
    } else {
      state.missed++;
      state.combo = 0;
      feedback("Not quite! Try the next one.", "miss");
    }

    state.bestCombo = Math.max(state.bestCombo, state.combo);
    updateStats();
  }

  function renderProgress() {
    ui.progress.style.width = ((state.stage + 1) / 4 * 100) + "%";
    ui.stageLabel.textContent = "Stage " + (state.stage + 1) + " of 4";
  }

  function showStage(number) {
    clearStageTimers();
    removeKeyboard();

    state.stage = number;
    renderProgress();

    const stages = [
      ["STAGE 01", "Ingredient Preparation",
        "Select the six ingredients in the correct order."],
      ["STAGE 02", "Mix the Chocolate Batter",
        "Follow the directional rhythm sequence."],
      ["STAGE 03", "Waffle Maker Challenge",
        "Pour the batter, then stop cooking at the right moment."],
      ["STAGE 04", "Chocolate Decoration",
        "Complete the chocolate drizzle and topping sequence."]
    ];

    ui.stageNumber.textContent = stages[number][0];
    ui.title.textContent = stages[number][1];
    ui.instructions.textContent = stages[number][2];
    ui.interaction.innerHTML = "";
    ui.feedback.textContent = "";

    if (number === 0) ingredientStage();
    if (number === 1) mixingStage();
    if (number === 2) waffleStage();
    if (number === 3) decorationStage();
  }

  function makeButton(label, action, className = "l2-choice") {
    const button = document.createElement("button");
    button.className = className;
    button.type = "button";
    button.textContent = label;
    button.addEventListener("click", action);
    return button;
  }

  function nextStage() {
    clearStageTimers();
    removeKeyboard();

    if (state.stage < 3) {
      showStage(state.stage + 1);
    } else {
      completeLevel();
    }
  }

  /* STAGE 01 — INGREDIENT PREPARATION */

  function ingredientStage() {
    state.selectedIngredients = [];
    const order = ingredients.map(item => item.name);
    const shuffled = [...ingredients].sort(() => Math.random() - 0.5);
    let index = 0;

    ui.visual.innerHTML =
      '<div class="l2-bowl">🥣</div>' +
      '<div class="l2-visual-caption">Add each ingredient to your bowl!</div>';

    function draw() {
      ui.interaction.innerHTML = "";

      if (index >= order.length) {
        feedback("🎉 All ingredients prepared!");
        state.nextTimer = setTimeout(nextStage, 1000);
        return;
      }

      const required = order[index];
      ui.instructions.textContent =
        "Select ingredient " + (index + 1) + " of 6: " + required;

      shuffled.forEach(item => {
        const button = makeButton(item.emoji + " " + item.name, () => {
          if (item.name === required) {
            button.classList.add("correct");
            button.disabled = true;
            state.selectedIngredients.push(item.name);
            addPoints("perfect");
            index++;
            ui.visual.querySelector(".l2-bowl").textContent = "🥣✨";
            draw();
          } else {
            button.classList.add("wrong");
            addPoints("miss");
          }
        });
        ui.interaction.appendChild(button);
      });
    }

    draw();
  }

  /* STAGE 02 — RHYTHM MIXING */

  function mixingStage() {
    const length = 5;
    state.sequence = Array.from(
      { length },
      () => arrowKeys[Math.floor(Math.random() * arrowKeys.length)]
    );
    state.sequenceIndex = 0;

    ui.visual.innerHTML =
      '<div class="l2-bowl">🍫🥣</div>' +
      '<div class="l2-visual-caption">Chocolate batter mixing...</div>';

    const sequenceDisplay = document.createElement("div");
    sequenceDisplay.className = "l2-visual-caption";
    sequenceDisplay.id = "l2SequenceDisplay";
    ui.interaction.appendChild(sequenceDisplay);

    function renderSequence() {
      sequenceDisplay.textContent = state.sequence
        .map((key, i) => i < state.sequenceIndex
          ? "✓"
          : arrowSymbols[key])
        .join("   ");
    }

    const controls = document.createElement("div");
    controls.style.display = "flex";
    controls.style.flexWrap = "wrap";
    controls.style.justifyContent = "center";
    controls.style.gap = "9px";

    arrowKeys.forEach(key => {
      controls.appendChild(makeButton(
        arrowSymbols[key],
        () => handleDirection(key),
        "l2-direction"
      ));
    });

    ui.interaction.appendChild(controls);
    renderSequence();

    function handleDirection(key) {
      if (!state.active || state.stage !== 1) return;

      if (key === state.sequence[state.sequenceIndex]) {
        addPoints("perfect");
        state.sequenceIndex++;
        renderSequence();

        if (state.sequenceIndex >= state.sequence.length) {
          feedback("🍫 Beautiful chocolate batter!");
          state.nextTimer = setTimeout(nextStage, 1000);
        }
      } else {
        addPoints("miss");
        feedback("Wrong direction! Try the next arrow.");
      }
    }

    state.keyHandler = event => {
      if (arrowKeys.includes(event.key)) {
        event.preventDefault();
        handleDirection(event.key);
      }
    };

    document.addEventListener("keydown", state.keyHandler);
  }

  /* STAGE 03 — WAFFLE MAKER */

  function waffleStage() {
    state.cooking = 0;

    ui.visual.innerHTML =
      '<div class="l2-bowl" id="l2WaffleArt">🧇</div>' +
      '<div class="l2-visual-caption" id="l2CookText">Waffle maker is ready!</div>' +
      '<div class="l2-meter"><div class="l2-meter-fill" id="l2HeatFill"></div></div>';

    const pourButton = makeButton("🥣 Pour batter", () => {
      pourButton.disabled = true;
      ui.visual.querySelector("#l2CookText").textContent =
        "Batter poured! Cooking...";
      ui.visual.querySelector("#l2WaffleArt").textContent = "🧇🍫";

      state.heatInterval = setInterval(() => {
        state.cooking += 2;
        const fill = $("l2HeatFill");
        if (fill) fill.style.width = Math.min(state.cooking, 100) + "%";

        if (state.cooking >= 100) {
          clearInterval(state.heatInterval);
          ui.visual.querySelector("#l2CookText").textContent =
            "Ready! Stop the cooking now!";
          feedback("Tap STOP when the waffle is golden!");
        }
      }, 180);
    });

    ui.interaction.appendChild(pourButton);

    const stopButton = makeButton("⏹ Stop cooking", () => {
      if (!state.cookingInterval && !state.heatInterval && !pourButton.disabled) {
        feedback("Pour the batter first!");
        return;
      }

      if (!pourButton.disabled) {
        feedback("Pour the batter first!");
        return;
      }

      clearInterval(state.heatInterval);
      const value = state.cooking;

      if (value >= 65 && value <= 85) {
        addPoints("perfect");
        ui.visual.querySelector("#l2CookText").textContent =
          "🌟 Perfect golden waffle!";
      } else if (value >= 45 && value <= 100) {
        addPoints("good");
        ui.visual.querySelector("#l2CookText").textContent =
          "A little more or less cooking would be ideal!";
      } else {
        addPoints("miss");
        ui.visual.querySelector("#l2CookText").textContent =
          "The waffle needs another try!";
      }

      stopButton.disabled = true;
      state.nextTimer = setTimeout(nextStage, 1100);
    });

    ui.interaction.appendChild(stopButton);
  }

  /* STAGE 04 — DECORATION */

  function decorationStage() {
    state.decorationIndex = 0;

    const tasks = [
      { name: "Chocolate Sauce", emoji: "🍫" },
      { name: "Strawberry", emoji: "🍓" },
      { name: "Banana", emoji: "🍌" },
      { name: "Sprinkles", emoji: "✨" }
    ];

    ui.visual.innerHTML =
      '<div class="l2-bowl" id="l2DecorArt">🧇</div>' +
      '<div class="l2-visual-caption">Make your waffle beautiful!</div>';

    function drawDecoration() {
      ui.interaction.innerHTML = "";

      if (state.decorationIndex >= tasks.length) {
        feedback("🏆 Your Chocolate Waffle Delight is ready!");
        state.nextTimer = setTimeout(nextStage, 1100);
        return;
      }

      const task = tasks[state.decorationIndex];
      ui.instructions.textContent = "Choose: " + task.name;

      const button = makeButton(task.emoji + " " + task.name, () => {
        addPoints("perfect");
        const art = $("l2DecorArt");
        art.textContent += task.emoji;
        art.style.transform = "scale(1.12)";
        state.decorationIndex++;
        drawDecoration();
      });

      ui.interaction.appendChild(button);
    }

    drawDecoration();
  }

  /* COMPLETION AND PROGRESSION */

  function completeLevel() {
    clearStageTimers();
    removeKeyboard();

    state.active = false;
    ui.screen.classList.add("hidden");
    ui.completion.classList.remove("hidden");

    const stars = state.score >= 1400 ? 3 :
      state.score >= 900 ? 2 : 1;

    $("l2FinalScore").textContent = state.score;
    $("l2FinalPerfect").textContent = state.perfect;
    $("l2FinalCombo").textContent = state.bestCombo;
    $("l2FinalStars").textContent = "⭐".repeat(stars) + "☆".repeat(3 - stars);

    $("l2ChefMessage").textContent =
      stars === 3 ? "Amazing! You're a Chocolate Master!" :
      stars === 2 ? "Wonderful work, Chef!" :
      "You completed your delicious waffle!";

    try {
    if (typeof window.rhythmChefRecordLevelTwo === "function") {
        window.rhythmChefRecordLevelTwo(
            state.score,
            stars,
            state.perfect,
            state.bestCombo
        );
    } else {
        console.error("Phase 06 progression connection not found.");
    }
} catch (error) {
    console.error("Level 02 progress could not be saved:", error);
}
  }

  /* NAVIGATION */

  function hideLevelTwo() {
    clearStageTimers();
    removeKeyboard();
    state.active = false;
    ui.screen.classList.add("hidden");
    ui.completion.classList.add("hidden");
  }

  function startLevelTwo() {
    clearStageTimers();
    removeKeyboard();

    Object.assign(state, {
      active: true,
      stage: 0,
      score: 0,
      combo: 0,
      bestCombo: 0,
      perfect: 0,
      good: 0,
      missed: 0,
      selectedIngredients: [],
      sequence: [],
      sequenceIndex: 0,
      cooking: 0,
      decorationIndex: 0
    });

    ui.completion.classList.add("hidden");
    ui.screen.classList.remove("hidden");
    updateStats();
    showStage(0);
  }

  $("l2BackButton").addEventListener("click", () => {
    hideLevelTwo();

    const levels = $("levelSelection");
    if (levels) levels.classList.remove("hidden");
  });

  $("l2CompletionLevels").addEventListener("click", () => {
    hideLevelTwo();

    const levels = $("levelSelection");
    if (levels) levels.classList.remove("hidden");
  });

  $("l2ReplayButton").addEventListener("click", startLevelTwo);

  $("l2NextButton").addEventListener("click", () => {
    hideLevelTwo();

    // Level 03 navigation is handed back to the existing level system.
    const levelThree = document.querySelector(
      '.level-play[data-level="3"]'
    );

    if (levelThree) levelThree.click();
    else {
      const levels = $("levelSelection");
      if (levels) levels.classList.remove("hidden");
    }
  });

  // Call this function from the existing Level 02 Start button.
  window.startRhythmChefLevelTwo = startLevelTwo;

  // A standalone launch helper for testing.
  window.openRhythmChefLevelTwo = () => {
    const levels = $("levelSelection");
    if (levels) levels.classList.add("hidden");
    startLevelTwo();
  };

  // Connect the existing Level 02 introduction button if present.
  const existingStartButton = $("levelTwoStartButton");
  if (existingStartButton) {
    existingStartButton.addEventListener("click", () => {
      const intro = $("levelTwoIntroduction");
      if (intro) intro.classList.add("hidden");
      startLevelTwo();
    });
  }

})();
