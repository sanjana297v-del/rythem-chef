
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