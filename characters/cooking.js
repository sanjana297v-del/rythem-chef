
/* =====================================
   RHYTHM CHEF - COOKING SYSTEM
   File: js/cooking.js
===================================== */

"use strict";

window.CookingSystem = {
    isActive: false,
    currentStep: 0,
    steps: [
        "Mix the pancake batter",
        "Add butter to the pan",
        "Cook the first side",
        "Flip the pancake",
        "Cook the second side",
        "Plate the pancake"
    ],

    init: function () {
        console.log("Cooking system initialized.");
    },

    start: function () {
        if (this.isActive) return;

        if (!window.InventorySystem.hasAllIngredients()) {
            this.showMessage(
                "🥣 Collect all six ingredients first!"
            );
            return;
        }

        if (!GameState.recipe.choppingComplete) {
            this.showMessage(
                "🍓 Chop the strawberries before cooking!"
            );
            return;
        }

        if (GameState.recipe.cookingComplete) {
            this.showMessage("The pancakes are already cooked!");
            return;
        }

        this.isActive = true;
        this.currentStep = 0;

        this.renderChallenge();
    },

    renderChallenge: function () {
        const container = document.getElementById("panel-body");

        if (!container) return;

        container.innerHTML = `
            <div class="cooking-challenge">
                <h2>🥞 Strawberry Pancake Kitchen</h2>

                <div class="cooking-visual" id="cooking-visual">
                    🥣
                </div>

                <h3 id="cooking-step">
                    ${this.steps[this.currentStep]}
                </h3>

                <div class="cooking-progress">
                    Step ${this.currentStep + 1}
                    / ${this.steps.length}
                </div>

                <button id="cooking-action" type="button">
                    Continue
                </button>
            </div>
        `;

        document.getElementById("cooking-action")
            .addEventListener("click", () => {
                this.performStep();
            });
    },

    performStep: function () {
        if (!this.isActive) return;

        if (this.currentStep >= this.steps.length) {
            return;
        }

        const visual = document.getElementById(
            "cooking-visual"
        );

        const action = document.getElementById(
            "cooking-action"
        );

        const stepElement = document.getElementById(
            "cooking-step"
        );

        const visuals = [
            "🥣 🥄",
            "🧈 🍳",
            "🥞 🔥",
            "🥞 ↗️",
            "🥞 🔥",
            "🥞 🍽️"
        ];

        if (visual) {
            visual.textContent = visuals[this.currentStep];
        }

        this.currentStep++;

        if (this.currentStep >= this.steps.length) {
            this.complete();
            return;
        }

        if (stepElement) {
            stepElement.textContent =
                this.steps[this.currentStep];
        }

        const progress = document.querySelector(
            ".cooking-progress"
        );

        if (progress) {
            progress.textContent =
                `Step ${this.currentStep + 1} / ${this.steps.length}`;
        }

        if (action) {
            action.textContent = "Next Step";
        }
    },

    complete: function () {
        this.isActive = false;

        GameState.recipe.cookingComplete = true;
        GameState.recipe.pancakeCooked = true;
        GameState.recipe.plated = true;

        window.addScore(200);

        const container = document.getElementById("panel-body");

        if (container) {
            container.innerHTML = `
                <div class="cooking-complete">
                    <h2>🥞 Pancake Ready!</h2>
                    <div class="cooking-visual">🥞 🍓 🍽️</div>
                    <p>Your strawberry pancakes are ready for decoration!</p>

                    <button id="cooking-done" type="button">
                        Continue to Decoration
                    </button>
                </div>
            `;

            document.getElementById("cooking-done")
                .addEventListener("click", () => {
                    window.closeInteractionPanel();
                });
        }
    },

    showMessage: function (message) {
        const status = document.getElementById(
            "interaction-status"
        );

        if (status) {
            status.textContent = message;
            status.classList.remove("hidden");
        }
    },

    reset: function () {
        this.isActive = false;
        this.currentStep = 0;
    }
};

console.log("RHYTHM CHEF: Cooking system loaded.");
