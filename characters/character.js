
/* =====================================
   RHYTHM CHEF - CHARACTER SYSTEM
   File: js/character.js
===================================== */

"use strict";

window.CharacterSystem = {
    element: null,
    kitchen: null,
    animationFrame: null,

    init: function () {
        this.element = document.getElementById("aria");
        this.kitchen = document.getElementById("kitchen");

        if (!this.element || !this.kitchen) {
            console.error("Aria or kitchen element was not found.");
            return false;
        }

        const player = GameState.player;

        player.x = 12;
        player.y = 0;

        this.element.style.left = player.x + "%";
        this.element.style.bottom = "8%";

        this.setAnimation("idle");

        console.log("Aria Belle initialized.");
        return true;
    },

    setAnimation: function (animation) {
        if (!this.element) return;

        const validAnimations = [
            "idle",
            "walking",
            "interacting",
            "jumping"
        ];

        if (!validAnimations.includes(animation)) {
            animation = "idle";
        }

        this.element.classList.remove(...validAnimations);
        this.element.classList.add(animation);
    },

    setDirection: function (direction) {
        if (!this.element) return;

        GameState.player.direction = direction;

        this.element.style.transform =
            direction === "left" ? "scaleX(-1)" : "scaleX(1)";
    },

    updatePosition: function (x) {
        if (!this.element || !this.kitchen) return;

        const minX = 2;
        const maxX = 88;

        GameState.player.x = Math.max(
            minX,
            Math.min(maxX, x)
        );

        this.element.style.left =
            GameState.player.x + "%";
    },

    playInteraction: function () {
        if (!this.element) return;

        this.setAnimation("interacting");

        window.setTimeout(() => {
            if (
                this.element &&
                !GameState.player.isMoving &&
                !GameState.player.isJumping
            ) {
                this.setAnimation("idle");
            }
        }, 450);
    },

    reset: function () {
        if (!this.element) return;

        GameState.player.x = 12;
        GameState.player.y = 0;

        GameState.player.isMoving = false;
        GameState.player.isJumping = false;
        GameState.player.isInteracting = false;

        this.updatePosition(12);
        this.setDirection("right");
        this.setAnimation("idle");
    },

    destroy: function () {
        if (this.animationFrame !== null) {
            cancelAnimationFrame(this.animationFrame);
            this.animationFrame = null;
        }
    }
};


/* =====================================
   CHARACTER INITIALIZATION
===================================== */

document.addEventListener("DOMContentLoaded", function () {
    window.CharacterSystem.init();
});

console.log("RHYTHM CHEF: Character system loaded.");
