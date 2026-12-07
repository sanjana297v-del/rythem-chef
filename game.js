
/* =========================================
   RHYTHM CHEF
   PHASES 01 + 02 + 03
   Main JavaScript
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
   2. AUDIO SYSTEM — PHASE 1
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
        console.warn("Web Audio is not supported in this browser.");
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
   3. SCREEN NAVIGATION — PHASE 2 + 3
========================================= */

function showScreen(screenToShow) {

    const screens = [
        mainMenu,
        levelSelection,
        levelIntroduction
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
   4. CHEF REACTIONS — PHASE 1 + 2 + 3
========================================= */

function chefReact(message) {

    if (chefMessage && message) {
        chefMessage.textContent = message;
    }

    if (chefCharacter) {

        chefCharacter.classList.remove("chef-reaction");

        // Restart animation without creating another element
        void chefCharacter.offsetWidth;

        chefCharacter.classList.add("chef-reaction");
    }
}

/* =========================================
   5. MAIN MENU — PHASE 2
========================================= */

// Settings
settingsButton?.addEventListener("click", () => {

    closeMenuPanels();

    settingsPanel?.classList.remove("hidden");

    playClickSound();
});

// How to Play
howToPlayButton?.addEventListener("click", () => {

    closeMenuPanels();

    instructionsPanel?.classList.remove("hidden");

    playClickSound();
});

// Close modal buttons
document.querySelectorAll("[data-close]").forEach(button => {

    button.addEventListener("click", () => {

        closeMenuPanels();

        playClickSound();
    });
});

// Close modal when clicking outside the card
[settingsPanel, instructionsPanel].forEach(panel => {

    panel?.addEventListener("click", event => {

        if (event.target === panel) {
            closeMenuPanels();
        }
    });
});

// Sound button in the top bar
soundButton?.addEventListener("click", async () => {

    await setSoundEnabled(!soundEnabled);
});

// Sound button inside Settings
settingsSoundButton?.addEventListener("click", async () => {

    await setSoundEnabled(!soundEnabled);
});

// Escape key closes open modal panels
document.addEventListener("keydown", event => {

    if (event.key === "Escape") {
        closeMenuPanels();
    }
});

/* =========================================
   6. LEVEL DATA — EXACTLY THREE LEVELS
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
   7. PLAY BUTTON — PHASE 2 TO PHASE 3
========================================= */

// This is the ONLY Play button listener.

playButton?.addEventListener("click", () => {

    console.log("Opening level selection...");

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
   9. SELECT A LEVEL — PHASE 3
========================================= */

document.querySelectorAll(".level-play").forEach(button => {

    button.addEventListener("click", () => {

        const levelNumber = button.dataset.level;

        const selectedLevel = rhythmChefLevels[levelNumber];

        if (!selectedLevel) {
            console.error("Invalid level selected:", levelNumber);
            return;
        }

        // Fill the level introduction
        introNumber.textContent = selectedLevel.number;

        introTitle.textContent = selectedLevel.title;

        introDescription.textContent =
            selectedLevel.description;

        introArtwork.textContent =
            selectedLevel.artwork;

        introDifficulty.textContent =
            selectedLevel.difficulty;

        introDifficulty.className =
            "difficulty " + selectedLevel.difficultyClass;

        // Show introduction
        showScreen(levelIntroduction);

        chefReact(
            "A new recipe! Let's get ready, chef!"
        );

        playClickSound();

        console.log(
            "Selected level:",
            selectedLevel.title
        );
    });

});

/* =========================================
   10. BACK TO LEVEL SELECTION
========================================= */

backToLevelsButton?.addEventListener("click", () => {

    showScreen(levelSelection);

    chefReact(
        "Choose your next cooking challenge!"
    );

    playClickSound();
});

/* =========================================
   11. INITIAL GAME STATE
========================================= */

function initializeGame() {

    // Start at the main menu
    showScreen(mainMenu);

    // Sound starts OFF until the player enables it
    updateSoundInterface();

    console.log("--------------------------------");
    console.log("RHYTHM CHEF INITIALIZED");
    console.log("Phase 1: Kitchen and Chef");
    console.log("Phase 2: Main Menu and Settings");
    console.log("Phase 3: Level Selection");
    console.log("Available Levels: 3");
    console.log("Phase 4: Not Implemented");
    console.log("--------------------------------");
}

// Start the game once the page is ready
initializeGame();

/* =========================================
   PHASE 04 — LEVEL 01 GAMEPLAY
========================================= */

const levelOneGame = document.getElementById("levelOneGame");

const recipeIntroduction = document.getElementById("recipeIntroduction");
const rhythmGameplay = document.getElementById("rhythmGameplay");
const levelCompleteScreen = document.getElementById("levelCompleteScreen");

const startCookingButton = document.getElementById("startCookingButton");
const exitLevelButton = document.getElementById("exitLevelButton");

const chopStage = document.getElementById("chopStage");
const mixStage = document.getElementById("mixStage");
const flipStage = document.getElementById("flipStage");

const chopButton = document.getElementById("chopButton");
const flipButton = document.getElementById("flipButton");

const chopMarker = document.getElementById("chopMarker");
const flipMarker = document.getElementById("flipMarker");

const scoreValue = document.getElementById("scoreValue");
const comboValue = document.getElementById("comboValue");
const perfectValue = document.getElementById("perfectValue");
const recipeProgress = document.getElementById("recipeProgress");

const actionNumber = document.getElementById("actionNumber");
const actionTitle = document.getElementById("actionTitle");
const actionDescription = document.getElementById("actionDescription");
const actionFeedback = document.getElementById("actionFeedback");

const mixSequence = document.getElementById("mixSequence");
const mixInstruction = document.getElementById("mixInstruction");
const mixFeedback = document.getElementById("mixFeedback");
const mixBowl = document.getElementById("mixBowl");

const pancakeArt = document.getElementById("pancakeArt");

const finalScore = document.getElementById("finalScore");
const finalPerfects = document.getElementById("finalPerfects");
const finalCombo = document.getElementById("finalCombo");
const starRating = document.getElementById("starRating");
const completionMessage = document.getElementById("completionMessage");

const replayLevelButton = document.getElementById("replayLevelButton");
const completionBackButton = document.getElementById("completionBackButton");


/* =========================================
   GAME STATE
========================================= */

let levelOneScore = 0;
let levelOneCombo = 0;
let levelOneBestCombo = 0;
let levelOnePerfects = 0;

let currentCookingAction = 0;
let levelOneActive = false;
let actionLocked = false;

let chopPosition = 0;
let chopDirection = 1;

let flipPosition = 0;
let flipDirection = 1;

let chopAnimationFrame = null;
let flipAnimationFrame = null;

let mixInputIndex = 0;

const mixKeys = ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"];

const cookingActions = [
    {
        title: "CHOP THE INGREDIENTS",
        description: "Press SPACE when the moving marker reaches the golden zone."
    },
    {
        title: "MIX THE BATTER",
        description: "Follow the arrow sequence using your keyboard."
    },
    {
        title: "FLIP THE PANCAKE",
        description: "Press SPACE or click when the marker reaches the golden zone."
    }
];


/* =========================================
   SCREEN MANAGEMENT
========================================= */

function showLevelOneView(view) {

    [recipeIntroduction, rhythmGameplay, levelCompleteScreen]
        .forEach(element => element?.classList.add("hidden"));

    view?.classList.remove("hidden");
}


function startLevelOne() {

    resetLevelOne();

    showScreen(levelOneGame);

    showLevelOneView(recipeIntroduction);

    chefReact("Today we're making Mini Pancake Delight!");

    levelOneActive = false;
}


function resetLevelOne() {

    stopRhythmAnimations();

    levelOneScore = 0;
    levelOneCombo = 0;
    levelOneBestCombo = 0;
    levelOnePerfects = 0;

    currentCookingAction = 0;
    levelOneActive = false;
    actionLocked = false;
    mixInputIndex = 0;

    updateLevelOneStats();

    if (actionFeedback) {
        actionFeedback.textContent = "Let's cook!";
        actionFeedback.className = "action-feedback";
    }

    if (recipeProgress) {
        recipeProgress.style.width = "0%";
    }
}


function exitLevelOne() {

    levelOneActive = false;

    stopRhythmAnimations();

    showScreen(levelSelection);

    chefReact("Choose your next cooking adventure!");

    playClickSound();
}


/* =========================================
   START COOKING
========================================= */

startCookingButton?.addEventListener("click", () => {

    if (levelOneActive) return;

    levelOneActive = true;

    currentCookingAction = 0;

    showLevelOneView(rhythmGameplay);

    loadCookingAction(0);

    chefReact("Let's chop those ingredients!");

    playClickSound();
});


/* =========================================
   STATS AND SCORING
========================================= */

function updateLevelOneStats() {

    if (scoreValue) {
        scoreValue.textContent =
            String(levelOneScore).padStart(4, "0");
    }

    if (comboValue) {
        comboValue.textContent = levelOneCombo;
    }

    if (perfectValue) {
        perfectValue.textContent = levelOnePerfects;
    }

    if (recipeProgress) {
        recipeProgress.style.width =
            `${(currentCookingAction / 3) * 100}%`;
    }
}


function awardTimingResult(result) {

    if (!levelOneActive || actionLocked) return;

    let points = 0;

    if (result === "perfect") {

        points = 100;

        levelOnePerfects++;
        levelOneCombo++;

        actionFeedback.textContent = "PERFECT! +100 ✨";
        actionFeedback.className = "action-feedback perfect";

    } else if (result === "good") {

        points = 60;

        levelOneCombo++;

        actionFeedback.textContent = "GOOD TIMING! +60";
        actionFeedback.className = "action-feedback good";

    } else {

        points = 0;

        levelOneCombo = 0;

        actionFeedback.textContent = "MISSED! Try the next beat.";
        actionFeedback.className = "action-feedback missed";
    }

    levelOneScore += points;

    levelOneBestCombo = Math.max(
        levelOneBestCombo,
        levelOneCombo
    );

    updateLevelOneStats();

    showFloatingPoints(points, result);

    if (result !== "missed") {
        playClickSound();
    }
}


function showFloatingPoints(points, result) {

    if (points <= 0) return;

    const floating = document.createElement("div");

    floating.className = "floating-points";

    floating.textContent =
        result === "perfect" ? `+${points} PERFECT!` : `+${points}`;

    floating.style.left = "50%";
    floating.style.top = "55%";

    levelOneGame.appendChild(floating);

    floating.addEventListener("animationend", () => {
        floating.remove();
    }, { once: true });
}


/* =========================================
   ACTION NAVIGATION
========================================= */

function loadCookingAction(index) {

    if (!levelOneActive) return;

    stopRhythmAnimations();

    actionLocked = false;

    currentCookingAction = index;

    if (index >= 3) {
        completeLevelOne();
        return;
    }

    const action = cookingActions[index];

    actionNumber.textContent = `ACTION 0${index + 1} / 03`;
    actionTitle.textContent = action.title;
    actionDescription.textContent = action.description;

    [chopStage, mixStage, flipStage].forEach(stage => {
        stage.classList.add("hidden");
    });

    if (index === 0) {

        chopStage.classList.remove("hidden");

        actionFeedback.textContent = "Find the rhythm!";

        startChopAnimation();

        chefReact("Chop carefully, chef!");

    } else if (index === 1) {

        mixStage.classList.remove("hidden");

        setupMixChallenge();

        chefReact("Now let's mix everything together!");

    } else if (index === 2) {

        flipStage.classList.remove("hidden");

        startFlipAnimation();

        chefReact("Time for the perfect pancake flip!");
    }

    updateLevelOneStats();
}


function finishCookingAction() {

    if (!levelOneActive) return;

    actionLocked = true;

    stopRhythmAnimations();

    currentCookingAction++;

    if (recipeProgress) {
        recipeProgress.style.width =
            `${(currentCookingAction / 3) * 100}%`;
    }

    setTimeout(() => {

        if (!levelOneActive) return;

        loadCookingAction(currentCookingAction);

    }, 1000);
}


/* =========================================
   CHOP — MOVING RHYTHM
========================================= */

function startChopAnimation() {

    chopPosition = 0;
    chopDirection = 1;

    const track = document.getElementById("chopTrack");

    if (!track || !chopMarker) return;

    function animate() {

        if (!levelOneActive || currentCookingAction !== 0) return;

        const maximum = track.clientWidth - chopMarker.offsetWidth;

        chopPosition += 3.5 * chopDirection;

        if (chopPosition >= maximum) {
            chopPosition = maximum;
            chopDirection = -1;
        }

        if (chopPosition <= 0) {
            chopPosition = 0;
            chopDirection = 1;
        }

        chopMarker.style.left = `${chopPosition}px`;

        chopAnimationFrame = requestAnimationFrame(animate);
    }

    chopAnimationFrame = requestAnimationFrame(animate);
}


function handleChop() {

    if (!levelOneActive || currentCookingAction !== 0 || actionLocked) return;

    const track = document.getElementById("chopTrack");

    if (!track) return;

    const markerCenter =
        chopPosition + chopMarker.offsetWidth / 2;

    const targetCenter = track.clientWidth / 2;

    const distance = Math.abs(markerCenter - targetCenter);

    if (distance <= 20) {

        awardTimingResult("perfect");

    } else if (distance <= 45) {

        awardTimingResult("good");

    } else {

        awardTimingResult("missed");
    }

    if (levelOneCombo >= 5) {
        chefReact("Wonderful rhythm! Keep going!");
    }

    // Complete after five attempts.
    chopAttempts++;

    if (chopAttempts >= 5) {
        finishCookingAction();
    }
}

let chopAttempts = 0;


/* =========================================
   MIX — SEQUENCE CHALLENGE
========================================= */

function setupMixChallenge() {

    mixInputIndex = 0;

    mixKeys.forEach((key, index) => {

        const arrow = mixSequence.children[index];

        arrow.classList.remove("active", "completed");
    });

    updateMixSequence();

    mixFeedback.textContent = "Press the arrows in order!";
}


function updateMixSequence() {

    [...mixSequence.children].forEach((arrow, index) => {

        arrow.classList.remove("active", "completed");

        if (index < mixInputIndex) {
            arrow.classList.add("completed");
        }

        if (index === mixInputIndex) {
            arrow.classList.add("active");
        }
    });

    if (mixInputIndex === mixKeys.length) {

        mixFeedback.textContent = "Perfect mixing! ✨";

        awardTimingResult("perfect");

        mixBowl.classList.add("mixing");

        setTimeout(() => {
            mixBowl.classList.remove("mixing");
            finishCookingAction();
        }, 750);
    }
}


function handleMixKey(key) {

    if (!levelOneActive || currentCookingAction !== 1 || actionLocked) return;

    if (key === mixKeys[mixInputIndex]) {

        mixInputIndex++;

        mixFeedback.textContent = "Nice move!";

        mixBowl.classList.remove("mixing");

        void mixBowl.offsetWidth;

        mixBowl.classList.add("mixing");

        playClickSound();

        updateMixSequence();

    } else {

        mixInputIndex = 0;

        levelOneCombo = 0;

        updateLevelOneStats();

        mixFeedback.textContent = "Not quite! Try the sequence again.";

        updateMixSequence();
    }
}


/* =========================================
   FLIP — TIMING CHALLENGE
========================================= */

function startFlipAnimation() {

    flipPosition = 0;
    flipDirection = 1;

    function animate() {

        if (!levelOneActive || currentCookingAction !== 2) return;

        const track = document.querySelector(".flip-meter-track");

        if (!track || !flipMarker) return;

        const maximum = track.clientWidth - flipMarker.offsetWidth;

        flipPosition += 3.2 * flipDirection;

        if (flipPosition >= maximum) {
            flipPosition = maximum;
            flipDirection = -1;
        }

        if (flipPosition <= 0) {
            flipPosition = 0;
            flipDirection = 1;
        }

        flipMarker.style.left = `${flipPosition}px`;

        flipAnimationFrame = requestAnimationFrame(animate);
    }

    flipAnimationFrame = requestAnimationFrame(animate);
}


function handleFlip() {

    if (!levelOneActive || currentCookingAction !== 2 || actionLocked) return;

    const track = document.querySelector(".flip-meter-track");

    if (!track) return;

    const markerCenter =
        flipPosition + flipMarker.offsetWidth / 2;

    const targetCenter = track.clientWidth / 2;

    const distance = Math.abs(markerCenter - targetCenter);

    if (distance <= 22) {

        awardTimingResult("perfect");

    } else if (distance <= 48) {

        awardTimingResult("good");

    } else {

        awardTimingResult("missed");
    }

    pancakeArt.classList.remove("flipping");

    void pancakeArt.offsetWidth;

    pancakeArt.classList.add("flipping");

    finishCookingAction();
}


/* =========================================
   INPUTS — ONE KEYBOARD LISTENER
========================================= */

document.addEventListener("keydown", event => {

    if (!levelOneActive) return;

    if (event.code === "Space") {

        if (currentCookingAction === 0) {
            event.preventDefault();
            handleChop();
        }

        if (currentCookingAction === 2) {
            event.preventDefault();
            handleFlip();
        }

        return;
    }

    if (currentCookingAction === 1) {

        if (mixKeys.includes(event.key)) {

            event.preventDefault();

            handleMixKey(event.key);
        }
    }
});


/* =========================================
   ACTION BUTTONS
========================================= */

chopButton?.addEventListener("click", handleChop);

flipButton?.addEventListener("click", handleFlip);


/* =========================================
   STOP ANIMATIONS
========================================= */

function stopRhythmAnimations() {

    if (chopAnimationFrame !== null) {
        cancelAnimationFrame(chopAnimationFrame);
        chopAnimationFrame = null;
    }

    if (flipAnimationFrame !== null) {
        cancelAnimationFrame(flipAnimationFrame);
        flipAnimationFrame = null;
    }
}


/* =========================================
   LEVEL COMPLETION
========================================= */

function completeLevelOne() {

    levelOneActive = false;

    stopRhythmAnimations();

    showLevelOneView(levelCompleteScreen);

    finalScore.textContent =
        String(levelOneScore).padStart(4, "0");

    finalPerfects.textContent = levelOnePerfects;

    finalCombo.textContent = levelOneBestCombo;

    let stars = 1;

    if (levelOneScore >= 650) {
        stars = 3;
    } else if (levelOneScore >= 350) {
        stars = 2;
    }

    starRating.textContent =
        "★ ".repeat(stars) + "☆ ".repeat(3 - stars);

    if (stars === 3) {
        completionMessage.textContent =
            "A magnificent performance! You're a little kitchen star!";
    } else if (stars === 2) {
        completionMessage.textContent =
            "Lovely cooking! Your rhythm is getting better!";
    } else {
        completionMessage.textContent =
            "Your first recipe is complete! Keep practising!";
    }

    chefReact("You did it! Your Mini Pancake Delight is ready!");

    updateLevelOneStats();
}


/* =========================================
   REPLAY LEVEL
========================================= */

replayLevelButton?.addEventListener("click", () => {

    startLevelOne();

    playClickSound();
});


/* =========================================
   BACK TO LEVEL SELECTION
========================================= */

completionBackButton?.addEventListener("click", () => {

    levelOneActive = false;

    stopRhythmAnimations();

    showScreen(levelSelection);

    chefReact("Which recipe shall we try next?");

    playClickSound();
});


/* =========================================
   EXIT LEVEL
========================================= */

exitLevelButton?.addEventListener("click", () => {

    levelOneActive = false;

    stopRhythmAnimations();

    showScreen(levelSelection);

    chefReact("Come back when you're ready to cook!");

    playClickSound();
});


console.log("RHYTHM CHEF — Phase 4 Level 01 loaded.");
