
/* =====================================
   RHYTHM CHEF - CHOPPING CHALLENGE
   File: js/chopping.js
===================================== */

"use strict";

window.ChoppingSystem = {
    requiredChops: 5,
    successfulChops: 0,
    isActive: false,
    isCountingDown: false,
    countdownTimer: null,
    lastActionBeat: -1,
    totalAttempts: 0,

    init: function () {
        console.log("Chopping system initialized.");
    },

    start: function () {
        if (this.isActive) return;

        if (!GameState.ingredients.strawberries) {
            this.showMessage(
                "🍓 Collect strawberries from the refrigerator first!"
            );
            return;
        }

        if (GameState.recipe.choppingComplete) {
            this.showMessage("Strawberries are already chopped!");
            return;
        }

        this.successfulChops = 0;
        this.totalAttempts = 0;
        this.lastActionBeat = -1;
        this.isActive = true;
        this.isCountingDown = true;

        this.renderChallenge();
        this.startCountdown();
    },

    startCountdown: function () {
        const messages = ["3", "2", "1", "CHOP!"];
        let index = 0;

        const showNext = () => {
            if (!this.isActive) return;

            if (index >= messages.length) {
                this.isCountingDown = false;
                this.showMessage("🍓 Chop on the beat! Press SPACE.");
                return;
            }

            this.showMessage(messages[index]);
            index++;

            this.countdownTimer = window.setTimeout(
                showNext,
                550
            );
        };

        showNext();
    },

    handleAction: function () {
        if (!this.isActive || this.isCountingDown) {
            return;
        }

        const elapsed =
            performance.now() - RhythmEngine.startTime;

        const beat = Math.round(
            elapsed / RhythmEngine.beatDuration
        );

        if (beat === this.lastActionBeat) {
            return;
        }

        this.lastActionBeat = beat;
        this.totalAttempts++;

        const result = RhythmEngine.judge();

        if (result === "perfect" || result === "good") {
            this.successfulChops++;

            this.showProgress();

            if (this.successfulChops >= this.requiredChops) {
                this.complete();
            }
        } else if (result === "miss") {
            RhythmEngine.registerMiss();
        }
    },

    renderChallenge: function () {
        const container = document.getElementById("panel-body");

        if (!container) return;

        container.innerHTML = `
            <div class="chopping-challenge">
                <h2>🍓 Strawberry Chopping</h2>

                <p>Follow the rhythm and chop five times!</p>

                <div class="chopping-visual">
                    🍓 🔪 🍓
                </div>

                <div id="chopping-countdown">
                    Get Ready!
                </div>

                <div class="chopping-progress">
                    <span id="chop-count">0</span>
                    / ${this.requiredChops} chops
                </div>

                <p>Press SPACE on the beat!</p>

                <button id="chop-action" type="button">
                    🔪 CHOP!
                </button>
            </div>
        `;

        const button = document.getElementById("chop-action");

        if (button) {
            button.addEventListener("click", () => {
                this.handleAction();
            });
        }
    },

    showProgress: function () {
        const counter = document.getElementById("chop-count");

        if (counter) {
            counter.textContent = this.successfulChops;
        }
    },

    showMessage: function (message) {
        const countdown = document.getElementById(
            "chopping-countdown"
        );

        const status = document.getElementById(
            "interaction-status"
        );

        if (countdown) {
            countdown.textContent = message;
        } else if (status) {
            status.textContent = message;
            status.classList.remove("hidden");
        }
    },

    complete: function () {
        this.isActive = false;
        this.isCountingDown = false;

        window.clearTimeout(this.countdownTimer);

        GameState.recipe.choppingComplete = true;

        this.showMessage(
            "✨ Amazing! All strawberries are chopped!"
        );

        const container = document.getElementById("panel-body");

        if (container) {
            container.innerHTML = `
                <div class="challenge-complete">
                    <h2>🍓 Chopping Complete!</h2>
                    <p>You chopped all five portions!</p>
                    <div class="chopping-visual">🍓 🍓 🍓 🍓 🍓</div>
                    <button id="chopping-done" type="button">
                        Continue
                    </button>
                </div>
            `;

            document.getElementById("chopping-done")
                .addEventListener("click", () => {
                    window.closeInteractionPanel();
                });
        }
    },

    reset: function () {
        this.isActive = false;
        this.isCountingDown = false;

        window.clearTimeout(this.countdownTimer);

        this.successfulChops = 0;
        this.totalAttempts = 0;
        this.lastActionBeat = -1;
    }
};


/* =====================================
   KEYBOARD CONNECTION
===================================== */

document.addEventListener("keydown", function (event) {
    if (
        event.code === "Space" &&
        window.ChoppingSystem.isActive &&
        !window.ChoppingSystem.isCountingDown
    ) {
        event.preventDefault();
        window.ChoppingSystem.handleAction();
    }
});

console.log("RHYTHM CHEF: Chopping system loaded.");
