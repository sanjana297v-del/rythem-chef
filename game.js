
"use strict";

/* =========================================================
   RHYTHM CHEF
   PHASE 1 + PHASE 2
   Single JavaScript game foundation
   ========================================================= */

/* ---------------------------------------------------------
   PHASE 1: GAME FOUNDATION
   --------------------------------------------------------- */

const RhythmChef = (() => {

    // Prevent duplicate initialization.
    if (window.RhythmChef) {
        return window.RhythmChef;
    }

    const CONFIG = {
        width: 1280,
        height: 720,
        backgroundColor: "#fff0e8",
        characterSpeed: 260
    };

    const state = {
        initialized: false,
        running: false,
        paused: false,

        currentPhase: 2,
        currentLevel: 1,

        score: 0,

        keys: Object.create(null),

        character: {
            x: 640,
            y: 485,
            width: 130,
            height: 190,
            facing: 1
        },

        animation: {
            time: 0,
            bounce: 0
        },

        kitchen: {
            musicTime: 0,
            lights: true
        }
    };

    let canvas = null;
    let ctx = null;
    let previousTime = 0;
    let animationFrame = null;

    /* -----------------------------------------------------
       INITIALIZATION
       ----------------------------------------------------- */

    function initialize() {

        if (state.initialized) return;

        canvas = document.getElementById("gameCanvas");

        if (!canvas) {
            console.error(
                "Rhythm Chef: Canvas #gameCanvas was not found."
            );
            return;
        }

        ctx = canvas.getContext("2d");

        if (!ctx) {
            console.error("Canvas 2D context unavailable.");
            return;
        }

        canvas.width = CONFIG.width;
        canvas.height = CONFIG.height;

        canvas.style.display = "block";
        canvas.style.maxWidth = "100%";
        canvas.style.height = "auto";

        // Register listeners only once.
        window.addEventListener("keydown", handleKeyDown);
        window.addEventListener("keyup", handleKeyUp);

        state.initialized = true;
        state.running = true;

        previousTime = performance.now();

        animationFrame = requestAnimationFrame(gameLoop);

        console.log(
            "Rhythm Chef: Phase 1 + Phase 2 initialized."
        );
    }

    /* -----------------------------------------------------
       INPUT MANAGEMENT
       ----------------------------------------------------- */

    function handleKeyDown(event) {

        state.keys[event.code] = true;

        if (
            ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight",
             "Space"].includes(event.code)
        ) {
            event.preventDefault();
        }

        if (event.code === "Escape") {
            state.paused = !state.paused;
        }
    }

    function handleKeyUp(event) {
        state.keys[event.code] = false;
    }

    /* -----------------------------------------------------
       PHASE 1: UPDATE SYSTEM
       ----------------------------------------------------- */

    function update(deltaTime) {

        if (state.paused) return;

        const character = state.character;

        let moveX = 0;
        let moveY = 0;

        if (
            state.keys.ArrowLeft ||
            state.keys.KeyA
        ) moveX -= 1;

        if (
            state.keys.ArrowRight ||
            state.keys.KeyD
        ) moveX += 1;

        if (
            state.keys.ArrowUp ||
            state.keys.KeyW
        ) moveY -= 1;

        if (
            state.keys.ArrowDown ||
            state.keys.KeyS
        ) moveY += 1;

        const length = Math.hypot(moveX, moveY);

        if (length > 0) {
            moveX /= length;
            moveY /= length;

            character.x +=
                moveX * CONFIG.characterSpeed * deltaTime;

            character.y +=
                moveY * CONFIG.characterSpeed * deltaTime;

            if (moveX !== 0) {
                character.facing = moveX > 0 ? 1 : -1;
            }

            state.animation.time += deltaTime;
            state.animation.bounce =
                Math.sin(state.animation.time * 9) * 3;
        } else {
            state.animation.bounce = 0;
        }

        // Keep Bella inside the playable kitchen area.
        character.x = Math.max(
            95,
            Math.min(CONFIG.width - 95, character.x)
        );

        character.y = Math.max(
            390,
            Math.min(CONFIG.height - 90, character.y)
        );

        // Kitchen musical lights.
        state.kitchen.musicTime += deltaTime;
    }

    /* -----------------------------------------------------
       PHASE 2: RHYTHM KITCHEN ENVIRONMENT
       ----------------------------------------------------- */

    function drawKitchen() {

        // Background wall.
        ctx.fillStyle = "#ffe3dc";
        ctx.fillRect(0, 0, CONFIG.width, CONFIG.height);

        // Wall tiles.
        for (let x = 0; x < CONFIG.width; x += 80) {
            for (let y = 0; y < 350; y += 65) {

                ctx.strokeStyle = "rgba(255,255,255,0.55)";
                ctx.lineWidth = 2;

                ctx.strokeRect(x, y, 80, 65);
            }
        }

        // Upper wall decoration.
        drawWallDecorations();

        // Floor.
        ctx.fillStyle = "#e8b99f";
        ctx.fillRect(0, 560, CONFIG.width, 160);

        // Floor tiles.
        ctx.strokeStyle = "rgba(255,255,255,0.45)";
        ctx.lineWidth = 2;

        for (let x = 0; x < CONFIG.width; x += 100) {
            ctx.strokeRect(x, 560, 100, 80);
            ctx.strokeRect(x, 640, 100, 80);
        }

        // Ingredient station.
        drawRefrigerator(35, 245);
        drawIngredientBaskets(190, 440);

        // Main cooking station.
        drawCounter(340, 470, 580, 95);

        // Cooking equipment.
        drawStove(960, 435);
        drawOven(1090, 450);

        // Musical decorations.
        drawMusicLights();
    }

    /* -----------------------------------------------------
       WALL DECORATIONS
       ----------------------------------------------------- */

    function drawWallDecorations() {

        // Wall clock.
        ctx.fillStyle = "#fff8ee";
        ctx.beginPath();
        ctx.arc(640, 100, 43, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = "#8b587d";
        ctx.lineWidth = 5;
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(640, 100);
        ctx.lineTo(640, 73);
        ctx.moveTo(640, 100);
        ctx.lineTo(660, 110);
        ctx.stroke();

        // Hanging utensils.
        const utensils = [430, 485, 540, 750, 805, 860];

        utensils.forEach((x, index) => {

            ctx.strokeStyle = "#8b6680";
            ctx.lineWidth = 4;

            ctx.beginPath();
            ctx.moveTo(x, 25);
            ctx.lineTo(x, 70 + (index % 2) * 10);
            ctx.stroke();

            ctx.beginPath();
            ctx.arc(x, 75 + (index % 2) * 10, 9, 0, Math.PI);
            ctx.stroke();
        });
    }

    /* -----------------------------------------------------
       REFRIGERATOR
       ----------------------------------------------------- */

    function drawRefrigerator(x, y) {

        ctx.fillStyle = "#57c7bd";
        roundedRect(x, y, 115, 215, 15);
        ctx.fill();

        ctx.fillStyle = "#a4eee1";
        roundedRect(x + 10, y + 10, 95, 92, 9);
        ctx.fill();

        ctx.fillStyle = "#8ce2d4";
        roundedRect(x + 10, y + 110, 95, 95, 9);
        ctx.fill();

        ctx.fillStyle = "#ffffff";
        roundedRect(x + 92, y + 45, 5, 30, 3);
        ctx.fill();

        roundedRect(x + 92, y + 140, 5, 30, 3);
        ctx.fill();
    }

    /* -----------------------------------------------------
       INGREDIENT BASKETS
       ----------------------------------------------------- */

    function drawIngredientBaskets(x, y) {

        const ingredients = [
            { color: "#ed6464", offset: 0 },
            { color: "#ff9f43", offset: 75 },
            { color: "#d9b34d", offset: 150 }
        ];

        ingredients.forEach(item => {

            ctx.fillStyle = "#b87950";
            roundedRect(x + item.offset, y, 65, 45, 8);
            ctx.fill();

            for (let i = 0; i < 3; i++) {

                ctx.fillStyle = item.color;

                ctx.beginPath();
                ctx.arc(
                    x + item.offset + 18 + i * 15,
                    y - 5 - (i % 2) * 8,
                    10,
                    0,
                    Math.PI * 2
                );

                ctx.fill();
            }
        });
    }

    /* -----------------------------------------------------
       MAIN COOKING COUNTER
       ----------------------------------------------------- */

    function drawCounter(x, y, width, height) {

        ctx.fillStyle = "#35bdb5";
        roundedRect(x, y, width, height, 15);
        ctx.fill();

        ctx.fillStyle = "#ffb4a5";
        roundedRect(x, y, width, 20, 8);
        ctx.fill();

        // Chopping board.
        ctx.fillStyle = "#dca56f";
        roundedRect(x + 65, y - 24, 135, 28, 7);
        ctx.fill();

        // Mixing bowl.
        ctx.fillStyle = "#f8a5bd";
        ctx.beginPath();
        ctx.ellipse(
            x + 340,
            y - 12,
            43,
            20,
            0,
            0,
            Math.PI
        );
        ctx.fill();

        // Plates.
        ctx.fillStyle = "#fff8e9";

        ctx.beginPath();
        ctx.arc(x + 470, y - 10, 23, 0, Math.PI * 2);
        ctx.fill();
    }

    /* -----------------------------------------------------
       STOVE
       ----------------------------------------------------- */

    function drawStove(x, y) {

        ctx.fillStyle = "#76567d";
        roundedRect(x, y, 120, 120, 12);
        ctx.fill();

        ctx.fillStyle = "#d8d4df";

        ctx.beginPath();
        ctx.arc(x + 35, y + 23, 18, 0, Math.PI * 2);
        ctx.arc(x + 85, y + 23, 18, 0, Math.PI * 2);
        ctx.fill();

        // Cooking pot.
        ctx.fillStyle = "#4e7188";
        roundedRect(x + 22, y - 52, 65, 42, 8);
        ctx.fill();

        ctx.fillStyle = "#354d64";
        roundedRect(x + 15, y - 56, 80, 8, 4);
        ctx.fill();

        // Pot handles.
        ctx.strokeStyle = "#354d64";
        ctx.lineWidth = 5;

        ctx.beginPath();
        ctx.moveTo(x + 15, y - 35);
        ctx.lineTo(x + 3, y - 35);

        ctx.moveTo(x + 87, y - 35);
        ctx.lineTo(x + 100, y - 35);

        ctx.stroke();
    }

    /* -----------------------------------------------------
       OVEN
       ----------------------------------------------------- */

    function drawOven(x, y) {

        ctx.fillStyle = "#f0a5a9";
        roundedRect(x, y, 115, 110, 12);
        ctx.fill();

        ctx.fillStyle = "#4c5267";
        roundedRect(x + 13, y + 30, 89, 60, 8);
        ctx.fill();

        ctx.fillStyle = "#ffe5b9";
        roundedRect(x + 24, y + 42, 67, 35, 5);
        ctx.fill();

        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(x + 25, y + 15, 5, 0, Math.PI * 2);
        ctx.arc(x + 55, y + 15, 5, 0, Math.PI * 2);
        ctx.arc(x + 85, y + 15, 5, 0, Math.PI * 2);
        ctx.fill();
    }

    /* -----------------------------------------------------
       MUSIC LIGHTS
       ----------------------------------------------------- */

    function drawMusicLights() {

        const pulse =
            0.5 + Math.sin(state.kitchen.musicTime * 3) * 0.5;

        const lights = [
            { x: 260, y: 120 },
            { x: 1020, y: 130 },
            { x: 1150, y: 200 }
        ];

        lights.forEach((light, index) => {

            ctx.globalAlpha = 0.45 + pulse * 0.55;

            ctx.fillStyle =
                index % 2 === 0 ? "#ffd15c" : "#ec83bc";

            ctx.beginPath();

            ctx.arc(
                light.x,
                light.y,
                8 + pulse * 4,
                0,
                Math.PI * 2
            );

            ctx.fill();
        });

        ctx.globalAlpha = 1;
    }

    /* -----------------------------------------------------
       PHASE 2: CHEF BELLA
       ----------------------------------------------------- */

    function drawChefBella() {

        const c = state.character;

        ctx.save();

        ctx.translate(
            c.x,
            c.y + state.animation.bounce
        );

        ctx.scale(c.facing, 1);

        // Shoes.
        ctx.fillStyle = "#ffd23f";

        roundedRect(-42, 140, 42, 19, 9);
        ctx.fill();

        roundedRect(8, 140, 42, 19, 9);
        ctx.fill();

        // Legs.
        ctx.fillStyle = "#49315f";

        roundedRect(-34, 95, 25, 55, 10);
        ctx.fill();

        roundedRect(10, 95, 25, 55, 10);
        ctx.fill();

        // Chef jacket.
        ctx.fillStyle = "#45bdb7";

        roundedRect(-50, 5, 100, 105, 19);
        ctx.fill();

        // Apron.
        ctx.fillStyle = "#f28da9";

        roundedRect(-40, 42, 80, 73, 12);
        ctx.fill();

        // Golden star.
        drawStar(0, 73, 11, "#ffd45e");

        // Pink buttons.
        ctx.fillStyle = "#f58eaa";

        for (let y = 25; y <= 50; y += 15) {
            ctx.beginPath();
            ctx.arc(20, y, 4, 0, Math.PI * 2);
            ctx.fill();
        }

        // Arms.
        ctx.fillStyle = "#f4c29e";

        roundedRect(-66, 25, 19, 65, 10);
        ctx.fill();

        roundedRect(47, 25, 19, 65, 10);
        ctx.fill();

        // Hands.
        ctx.beginPath();
        ctx.arc(-57, 92, 11, 0, Math.PI * 2);
        ctx.arc(57, 92, 11, 0, Math.PI * 2);
        ctx.fill();

        // Neck.
        ctx.fillStyle = "#f4c29e";
        roundedRect(-13, -12, 26, 27, 8);
        ctx.fill();

        // Hair behind head.
        ctx.fillStyle = "#513326";

        ctx.beginPath();
        ctx.arc(45, -38, 17, 0, Math.PI * 2);
        ctx.fill();

        // Face.
        ctx.fillStyle = "#f4c29e";

        ctx.beginPath();
        ctx.ellipse(0, -42, 39, 44, 0, 0, Math.PI * 2);
        ctx.fill();

        // Hair.
        ctx.fillStyle = "#513326";

        ctx.beginPath();
        ctx.arc(-5, -65, 38, Math.PI, Math.PI * 2);
        ctx.fill();

        ctx.beginPath();
        ctx.ellipse(-34, -48, 9, 29, 0.2, 0, Math.PI * 2);
        ctx.fill();

        // Eyes.
        ctx.fillStyle = "#ffffff";

        ctx.beginPath();
        ctx.ellipse(-14, -45, 8, 10, 0, 0, Math.PI * 2);
        ctx.ellipse(14, -45, 8, 10, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#6b4230";

        ctx.beginPath();
        ctx.arc(-13, -44, 4, 0, Math.PI * 2);
        ctx.arc(15, -44, 4, 0, Math.PI * 2);
        ctx.fill();

        // Smile.
        ctx.strokeStyle = "#9b4c54";
        ctx.lineWidth = 3;

        ctx.beginPath();
        ctx.arc(0, -30, 11, 0.15, Math.PI - 0.15);
        ctx.stroke();

        // Chef hat.
        ctx.fillStyle = "#fffaf2";

        roundedRect(-31, -100, 62, 30, 10);
        ctx.fill();

        ctx.beginPath();
        ctx.arc(-18, -100, 17, 0, Math.PI * 2);
        ctx.arc(0, -110, 20, 0, Math.PI * 2);
        ctx.arc(18, -100, 17, 0, Math.PI * 2);
        ctx.fill();

        // Musical note emblem.
        ctx.fillStyle = "#ef87aa";
        ctx.font = "bold 21px Arial";
        ctx.textAlign = "center";
        ctx.fillText("♫", 0, -80);

        ctx.restore();
    }

    /* -----------------------------------------------------
       STAR DECORATION
       ----------------------------------------------------- */

    function drawStar(x, y, radius, color) {

        ctx.fillStyle = color;

        ctx.beginPath();

        for (let i = 0; i < 10; i++) {

            const angle =
                -Math.PI / 2 + i * Math.PI / 5;

            const r = i % 2 === 0
                ? radius
                : radius * 0.45;

            const px = x + Math.cos(angle) * r;
            const py = y + Math.sin(angle) * r;

            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
        }

        ctx.closePath();
        ctx.fill();
    }

    /* -----------------------------------------------------
       SHAPE HELPER
       ----------------------------------------------------- */

    function roundedRect(x, y, width, height, radius) {

        ctx.beginPath();

        ctx.roundRect(
            x,
            y,
            width,
            height,
            radius
        );
    }

    /* -----------------------------------------------------
       PHASE 1 + PHASE 2 RENDER SYSTEM
       ----------------------------------------------------- */

    function render() {

        ctx.clearRect(
            0,
            0,
            CONFIG.width,
            CONFIG.height
        );

        // Phase 2 environment.
        drawKitchen();

        // Phase 2 playable character.
        drawChefBella();

        // Phase 1 pause display.
        if (state.paused) {

            ctx.fillStyle = "rgba(40,30,55,0.55)";
            ctx.fillRect(
                0,
                0,
                CONFIG.width,
                CONFIG.height
            );

            ctx.fillStyle = "#ffffff";
            ctx.font = "bold 42px Arial";
            ctx.textAlign = "center";

            ctx.fillText(
                "GAME PAUSED",
                CONFIG.width / 2,
                CONFIG.height / 2
            );

            ctx.font = "20px Arial";

            ctx.fillText(
                "Press ESC to continue",
                CONFIG.width / 2,
                CONFIG.height / 2 + 45
            );
        }
    }

    /* -----------------------------------------------------
       SINGLE GAME LOOP
       ----------------------------------------------------- */

    function gameLoop(currentTime) {

        if (!state.running) return;

        const deltaTime = Math.min(
            (currentTime - previousTime) / 1000,
            0.05
        );

        previousTime = currentTime;

        update(deltaTime);
        render();

        animationFrame = requestAnimationFrame(gameLoop);
    }

    /* -----------------------------------------------------
       PUBLIC GAME CONTROLS
       ----------------------------------------------------- */

    function pause() {
        state.paused = true;
    }

    function resume() {
        state.paused = false;
    }

    function stop() {

        state.running = false;

        if (animationFrame !== null) {
            cancelAnimationFrame(animationFrame);
            animationFrame = null;
        }
    }

    function start() {

        if (!state.initialized) {
            initialize();
            return;
        }

        if (state.running) return;

        state.running = true;
        state.paused = false;
        previousTime = performance.now();

        animationFrame = requestAnimationFrame(gameLoop);
    }

    /* -----------------------------------------------------
       PUBLIC API
       ----------------------------------------------------- */

    return {
        initialize,
        start,
        stop,
        pause,
        resume,
        state
    };

})();

/* ---------------------------------------------------------
   SINGLE ENTRY POINT
   --------------------------------------------------------- */

// Initialize once the HTML document is ready.
if (document.readyState === "loading") {

    document.addEventListener(
        "DOMContentLoaded",
        RhythmChef.initialize,
        { once: true }
    );

} else {

    RhythmChef.initialize();

}

// Expose one game instance globally.
window.RhythmChef = RhythmChef;

/* =========================================================
   END: RHYTHM CHEF PHASE 1 + PHASE 2
   ========================================================= */
