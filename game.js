
/* =====================================
   RHYTHM CHEF: THE MELODY CAFÉ
   MAIN GAME CONTROLLER
   File: game.js
===================================== */

"use strict";

window.GameController = {

    initialized: false,

    /* =================================
       INITIALIZE GAME
    ================================= */

    init: function () {
        if (this.initialized) return;

        this.initialized = true;

        this.cacheElements();
        this.bindEvents();

        console.log("RHYTHM CHEF is ready!");
    },

    /* =================================
       CACHE HTML ELEMENTS
    ================================= */

    cacheElements: function () {
        this.mainMenu = document.getElementById("main-menu");
        this.gameScreen = document.getElementById("game-screen");
        this.resultsScreen = document.getElementById("results-screen");

        this.startButton = document.getElementById("start-game");
        this.retryButton = document.getElementById("retry-game");
        this.musicButton = document.getElementById("music-toggle");

        this.closeButton = document.getElementById("close-panel");
        this.interactionPanel = document.getElementById("interaction-panel");
    },

    /* =================================
       CONNECT BUTTONS
    ================================= */

    bindEvents: function () {

        if (this.startButton) {
            this.startButton.addEventListener("click", () => {
                this.startGame();
            });
        }

        if (this.retryButton) {
            this.retryButton.addEventListener("click", () => {
                this.restartGame();
            });
        }

        if (this.musicButton) {
            this.musicButton.addEventListener("click", () => {
                window.AudioSystem.toggleMute();
            });
        }

        if (this.closeButton) {
            this.closeButton.addEventListener("click", () => {
                window.closeInteractionPanel();
            });
        }

        document.addEventListener("keydown", (event) => {
            this.handleGlobalKeys(event);
        });
    },

    /* =================================
       START GAME
    ================================= */

    startGame: async function () {

        if (GameState.isRunning) return;

        if (this.mainMenu) {
            this.mainMenu.classList.add("hidden");
        }

        if (this.resultsScreen) {
            this.resultsScreen.classList.add("hidden");
        }

        if (this.gameScreen) {
            this.gameScreen.classList.remove("hidden");
        }

        GameState.isRunning = true;

        window.LevelManager.startLevel(1);

        if (window.CharacterSystem) {
            window.CharacterSystem.init();
        }

        if (window.StationSystem) {
            window.StationSystem.init();
        }

        if (window.MovementSystem) {
            window.MovementSystem.start();
        }

        if (window.AudioSystem) {
            await window.AudioSystem.resume();
            window.AudioSystem.playMusic();
        }

        if (window.InventorySystem) {
            window.InventorySystem.updateInventoryDisplay();
        }

        console.log("Strawberry Pancake adventure started!");
    },

    /* =================================
       GLOBAL KEYBOARD CONTROLS
    ================================= */

    handleGlobalKeys: function (event) {

        if (event.key === "Escape") {
            if (this.interactionPanel &&
                !this.interactionPanel.classList.contains("hidden")) {

                window.closeInteractionPanel();
            }
        }
    },

    /* =================================
       RESTART GAME
    ================================= */

    restartGame: function () {

        if (window.MovementSystem) {
            window.MovementSystem.stop();
        }

        if (window.RhythmEngine) {
            window.RhythmEngine.stop();
            window.RhythmEngine.reset();
        }

        if (window.AudioSystem) {
            window.AudioSystem.stopMusic();
        }

        if (window.Level1) {
            window.Level1.reset();
        }

        if (this.resultsScreen) {
            this.resultsScreen.classList.add("hidden");
        }

        if (this.interactionPanel) {
            this.interactionPanel.classList.add("hidden");
        }

        if (this.gameScreen) {
            this.gameScreen.classList.remove("hidden");
        }

        GameState.isRunning = true;

        window.CharacterSystem.init();
        window.StationSystem.init();
        window.LevelManager.startLevel(1);
        window.MovementSystem.start();

        window.AudioSystem.resume().then(() => {
            window.AudioSystem.playMusic();
        });

        console.log("Level restarted!");
    }
};


/* =====================================
   GLOBAL PANEL CLOSE FUNCTION
===================================== */

window.closeInteractionPanel = function () {

    const panel = document.getElementById("interaction-panel");

    if (panel) {
        panel.classList.add("hidden");
    }

    if (window.StationSystem) {
        window.StationSystem.closeStation();
    }

    if (window.RhythmEngine) {
        window.RhythmEngine.stop();
    }
};


/* =====================================
   START APPLICATION
===================================== */

document.addEventListener("DOMContentLoaded", function () {
    window.GameController.init();
});

console.log("RHYTHM CHEF: Main controller loaded.");
