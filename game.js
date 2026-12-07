"use strict";

/* =========================================
   RHYTHM CHEF - PHASE 1
   Main Game Architecture
========================================= */

/* =========================================
   A. GAME NAMESPACE
========================================= */

const RhythmChef = (() => {

    /* =====================================
       B. GAME CONFIGURATION
    ===================================== */

    const CONFIG = {
        width: 960,
        height: 540,

        initialScore: 0,
        initialTime: 0,

        maxDeltaTime: 0.05,

        colors: {
            coral: "#FF8C9B",
            mint: "#42CFC2",
            yellow: "#FFD45C",
            purple: "#8064C9",

            wall: "#FFE7DC",
            floor: "#E9BCA0",
            counter: "#C88E6A",
            dark: "#493C63"
        },

        levels: {
            1: {
                name: "Sunny Starter Kitchen",
                difficulty: "Beginner"
            },

            2: {
                name: "Crazy Kitchen",
                difficulty: "Intermediate"
            },

            3: {
                name: "Neon Rhythm Kitchen",
                difficulty: "Advanced"
            },

            4: {
                name: "Grand Chef Arena",
                difficulty: "Expert"
            }
        }
    };


    /* =====================================
       C. GAME STATE MANAGER
    ===================================== */

    const STATES = Object.freeze({
        MENU: "MENU",
        READY: "READY",
        PLAYING: "PLAYING",
        PAUSED: "PAUSED",
        LEVEL_COMPLETE: "LEVEL_COMPLETE",
        GAME_OVER: "GAME_OVER"
    });

    let currentState = STATES.MENU;

    function changeState(newState) {

        if (!Object.values(STATES).includes(newState)) {
            return false;
        }

        const allowedTransitions = {
            MENU: [STATES.READY],
            READY: [STATES.PLAYING, STATES.MENU],
            PLAYING: [STATES.PAUSED],
            PAUSED: [STATES.PLAYING, STATES.MENU],
            LEVEL_COMPLETE: [STATES.MENU],
            GAME_OVER: [STATES.MENU]
        };

        const allowed = allowedTransitions[currentState];

        if (!allowed || !allowed.includes(newState)) {
            return false;
        }

        currentState = newState;

        updateScreenVisibility();
        updateStatus();

        return true;
    }

    function getState() {
        return currentState;
    }


    /* =====================================
       D. DOM MANAGER
    ===================================== */

    const elements = {};

    function initializeDOM() {

        const requiredElements = [
            "gameCanvas",
            "startScreen",
            "startButton",
            "restartButton",
            "scoreDisplay",
            "timerDisplay",
            "levelDisplay",
            "hudLevelDisplay",
            "gameStatus"
        ];

        for (const id of requiredElements) {

            const element = document.getElementById(id);

            if (!element) {
                console.error(
                    `Rhythm Chef: Required HTML element #${id} is missing.`
                );

                return false;
            }

            elements[id] = element;
        }

        return true;
    }


    /* =====================================
       E. CANVAS MANAGER
    ===================================== */

    let canvas = null;
    let ctx = null;

    function initializeCanvas() {

        canvas = elements.gameCanvas;

        if (!canvas) {
            return false;
        }

        ctx = canvas.getContext("2d");

        if (!ctx) {
            console.error(
                "Rhythm Chef: Canvas 2D context is unavailable."
            );

            return false;
        }

        canvas.width = CONFIG.width;
        canvas.height = CONFIG.height;

        return true;
    }

    function clearCanvas() {

        ctx.clearRect(
            0,
            0,
            CONFIG.width,
            CONFIG.height
        );
    }


    /* =====================================
       F. GAME DATA
    ===================================== */

    const gameData = {
        score: CONFIG.initialScore,
        time: CONFIG.initialTime,
        level: 1
    };


    /* =====================================
       G. HUD MANAGER
    ===================================== */

    function initializeHUD() {

        gameData.score = CONFIG.initialScore;
        gameData.time = CONFIG.initialTime;
        gameData.level = 1;

        updateHUD();
    }

    function updateHUD() {

        elements.scoreDisplay.textContent =
            String(gameData.score);

        elements.timerDisplay.textContent =
            formatTime(gameData.time);

        elements.levelDisplay.textContent =
            String(gameData.level);

        elements.hudLevelDisplay.textContent =
            `Level ${gameData.level}`;
    }

    function formatTime(seconds) {

        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = Math.floor(seconds % 60);

        return (
            String(minutes).padStart(2, "0") +
            ":" +
            String(remainingSeconds).padStart(2, "0")
        );
    }

    function updateStatus() {

        const messages = {
            MENU: "Welcome, Chef!",
            READY: "Get ready to cook!",
            PLAYING: "Let's cook!",
            PAUSED: "Game paused!",
            LEVEL_COMPLETE: "Level complete!",
            GAME_OVER: "Game over!"
        };

        elements.gameStatus.textContent =
            messages[currentState] || "Welcome, Chef!";
    }


    /* =====================================
       H. SCREEN MANAGER
    ===================================== */

    function updateScreenVisibility() {

        const isMenu = currentState === STATES.MENU;

        elements.startScreen.hidden = !isMenu;

        elements.restartButton.hidden = isMenu;
    }


    /* =====================================
       I. INPUT MANAGER
    ===================================== */

    const input = {
        pressedKeys: new Set(),
        initialized: false
    };

    function handleKeyDown(event) {

        const supportedKeys = [
            "ArrowUp",
            "ArrowDown",
            "ArrowLeft",
            "ArrowRight",
            " ",
            "Enter",
            "Escape"
        ];

        if (!supportedKeys.includes(event.key)) {
            return;
        }

        event.preventDefault();

        if (event.repeat) {
            return;
        }

        input.pressedKeys.add(event.key);

        if (event.key === "Escape") {

            if (currentState === STATES.PLAYING) {
                pauseGame();

            } else if (currentState === STATES.PAUSED) {
                resumeGame();
            }
        }

        if (
            event.key === "Enter" &&
            currentState === STATES.MENU
        ) {
            startGame();
        }
    }

    function handleKeyUp(event) {

        input.pressedKeys.delete(event.key);
    }

    function clearInput() {

        input.pressedKeys.clear();
    }

    function initializeInput() {

        if (input.initialized) {
            return;
        }

        document.addEventListener(
            "keydown",
            handleKeyDown
        );

        document.addEventListener(
            "keyup",
            handleKeyUp
        );

        window.addEventListener(
            "blur",
            clearInput
        );

        input.initialized = true;
    }


    /* =====================================
       J. KITCHEN RENDERING
    ===================================== */

    function drawBackground() {

        const colors = CONFIG.colors;

        // Kitchen wall
        ctx.fillStyle = colors.wall;

        ctx.fillRect(
            0,
            0,
            CONFIG.width,
            420
        );

        // Wall decorative stripes
        ctx.fillStyle = "#FFD9D0";

        for (let x = 0; x < CONFIG.width; x += 80) {

            ctx.fillRect(
                x,
                0,
                3,
                420
            );
        }

        // Floor
        ctx.fillStyle = colors.floor;

        ctx.fillRect(
            0,
            420,
            CONFIG.width,
            120
        );

        // Floor tiles
        ctx.strokeStyle = "#DCA78B";
        ctx.lineWidth = 2;

        for (let x = 0; x <= CONFIG.width; x += 80) {

            ctx.beginPath();
            ctx.moveTo(x, 420);
            ctx.lineTo(x, CONFIG.height);
            ctx.stroke();
        }

        for (let y = 450; y <= CONFIG.height; y += 30) {

            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(CONFIG.width, y);
            ctx.stroke();
        }
    }


    /* =====================================
       K. WINDOW DRAWING
    ===================================== */

    function drawWindow() {

        // Window frame
        ctx.fillStyle = "#FFFFFF";

        ctx.fillRect(350, 65, 260, 180);

        // Window background
        ctx.fillStyle = "#A9E9E9";

        ctx.fillRect(360, 75, 240, 160);

        // Sky
        ctx.fillStyle = "#B8E9FF";

        ctx.fillRect(360, 75, 240, 90);

        // Sun
        ctx.beginPath();

        ctx.arc(
            555,
            115,
            24,
            0,
            Math.PI * 2
        );

        ctx.fillStyle = CONFIG.colors.yellow;
        ctx.fill();

        // Clouds
        ctx.fillStyle = "#FFFFFF";

        drawCloud(410, 115);
        drawCloud(490, 145);

        // Window dividers
        ctx.strokeStyle = "#FFFFFF";
        ctx.lineWidth = 8;

        ctx.beginPath();
        ctx.moveTo(480, 75);
        ctx.lineTo(480, 235);

        ctx.moveTo(360, 155);
        ctx.lineTo(600, 155);

        ctx.stroke();

        // Window outline
        ctx.strokeStyle = "#C18C73";
        ctx.lineWidth = 8;

        ctx.strokeRect(350, 65, 260, 180);
    }

    function drawCloud(x, y) {

        ctx.beginPath();

        ctx.arc(x, y, 14, 0, Math.PI * 2);
        ctx.arc(x + 18, y - 9, 18, 0, Math.PI * 2);
        ctx.arc(x + 38, y, 14, 0, Math.PI * 2);

        ctx.fill();
    }


    /* =====================================
       L. SHELF DRAWING
    ===================================== */

    function drawShelves() {

        // Upper shelf
        ctx.fillStyle = "#B77D5B";

        ctx.fillRect(80, 145, 200, 13);

        // Lower shelf
        ctx.fillRect(680, 145, 200, 13);

        // Shelf brackets
        ctx.fillStyle = "#8D6049";

        ctx.fillRect(95, 158, 10, 32);
        ctx.fillRect(255, 158, 10, 32);

        ctx.fillRect(695, 158, 10, 32);
        ctx.fillRect(855, 158, 10, 32);

        drawJar(115, 112, "#FF8C9B");
        drawJar(170, 112, "#42CFC2");
        drawJar(225, 112, "#FFD45C");

        drawJar(715, 112, "#8064C9");
        drawJar(770, 112, "#42CFC2");
        drawJar(825, 112, "#FF8C9B");
    }

    function drawJar(x, y, color) {

        ctx.fillStyle = color;

        ctx.fillRect(x, y, 28, 32);

        ctx.fillStyle = "#FFFFFF";

        ctx.fillRect(x + 5, y + 10, 18, 8);

        ctx.fillStyle = "#9B705B";

        ctx.fillRect(x + 4, y - 5, 20, 6);
    }


    /* =====================================
       M. KITCHEN EQUIPMENT
    ===================================== */

    function drawEquipment() {

        // Stove
        ctx.fillStyle = "#F4F0F0";

        ctx.fillRect(710, 300, 155, 100);

        ctx.fillStyle = "#B3AAB6";

        ctx.fillRect(720, 310, 135, 20);

        // Stove burners
        ctx.fillStyle = "#5C5366";

        ctx.beginPath();
        ctx.arc(755, 320, 12, 0, Math.PI * 2);
        ctx.arc(820, 320, 12, 0, Math.PI * 2);
        ctx.fill();

        // Oven
        ctx.fillStyle = "#9E94A3";

        ctx.fillRect(735, 345, 105, 45);

        ctx.fillStyle = "#4E4658";

        ctx.fillRect(747, 353, 81, 29);

        // Oven window
        ctx.fillStyle = "#B7E5E5";

        ctx.fillRect(753, 358, 69, 19);

        // Oven knobs
        ctx.fillStyle = "#FFFFFF";

        ctx.beginPath();
        ctx.arc(750, 338, 5, 0, Math.PI * 2);
        ctx.arc(825, 338, 5, 0, Math.PI * 2);
        ctx.fill();

        // Hanging pan
        ctx.strokeStyle = "#655B70";
        ctx.lineWidth = 5;

        ctx.beginPath();
        ctx.moveTo(675, 170);
        ctx.lineTo(675, 205);
        ctx.stroke();

        ctx.fillStyle = "#655B70";

        ctx.beginPath();
        ctx.ellipse(675, 215, 25, 8, 0, 0, Math.PI * 2);
        ctx.fill();
    }


    /* =====================================
       N. COUNTER DRAWING
    ===================================== */

    function drawCounter() {

        // Counter surface
        ctx.fillStyle = CONFIG.colors.counter;

        ctx.fillRect(
            70,
            390,
            820,
            32
        );

        // Counter front
        ctx.fillStyle = "#AA7159";

        ctx.fillRect(
            70,
            422,
            820,
            78
        );

        // Counter highlight
        ctx.fillStyle = "#E3B18B";

        ctx.fillRect(
            70,
            390,
            820,
            7
        );

        // Cabinet divisions
        ctx.strokeStyle = "#8F5C4D";
        ctx.lineWidth = 4;

        ctx.beginPath();

        ctx.moveTo(340, 422);
        ctx.lineTo(340, 500);

        ctx.moveTo(620, 422);
        ctx.lineTo(620, 500);

        ctx.stroke();

        // Cabinet handles
        ctx.fillStyle = "#FFD45C";

        ctx.fillRect(300, 450, 20, 5);
        ctx.fillRect(390, 450, 20, 5);

        ctx.fillRect(570, 450, 20, 5);
        ctx.fillRect(670, 450, 20, 5);
    }


    /* =====================================
       O. DECORATIVE DETAILS
    ===================================== */

    function drawDecorations() {

        // Wall clock
        ctx.beginPath();

        ctx.arc(160, 65, 28, 0, Math.PI * 2);

        ctx.fillStyle = "#FFFFFF";
        ctx.fill();

        ctx.strokeStyle = CONFIG.colors.purple;
        ctx.lineWidth = 4;
        ctx.stroke();

        ctx.strokeStyle = CONFIG.colors.dark;
        ctx.lineWidth = 3;

        ctx.beginPath();

        ctx.moveTo(160, 65);
        ctx.lineTo(160, 48);

        ctx.moveTo(160, 65);
        ctx.lineTo(174, 72);

        ctx.stroke();

        // Hanging decoration
        ctx.fillStyle = CONFIG.colors.coral;

        ctx.beginPath();
        ctx.arc(790, 245, 12, 0, Math.PI * 2);
        ctx.arc(820, 245, 12, 0, Math.PI * 2);
        ctx.arc(805, 265, 12, 0, Math.PI * 2);
        ctx.fill();

        // Wall plant
        ctx.fillStyle = "#9C704F";

        ctx.fillRect(100, 350, 55, 40);

        ctx.fillStyle = CONFIG.colors.mint;

        ctx.beginPath();

        ctx.ellipse(115, 335, 13, 25, -0.5, 0, Math.PI * 2);
        ctx.ellipse(140, 335, 13, 25, 0.5, 0, Math.PI * 2);

        ctx.fill();
    }


    /* =====================================
       P. CHEF BELLA PLACEHOLDER
    ===================================== */

    function drawChefBella() {

        const x = 475;
        const y = 285;

        ctx.save();

        // Body
        ctx.fillStyle = "#FF8C9B";

        ctx.beginPath();

        ctx.roundRect(
            x - 34,
            y + 55,
            68,
            95,
            18
        );

        ctx.fill();

        // Neck
        ctx.fillStyle = "#F2BEA1";

        ctx.fillRect(
            x - 12,
            y + 35,
            24,
            30
        );

        // Head
        ctx.fillStyle = "#F5C5A9";

        ctx.beginPath();

        ctx.ellipse(
            x,
            y + 15,
            39,
            47,
            0,
            0,
            Math.PI * 2
        );

        ctx.fill();

        // Hair
        ctx.fillStyle = "#493C63";

        ctx.beginPath();

        ctx.arc(
            x,
            y - 3,
            40,
            Math.PI,
            Math.PI * 2
        );

        ctx.fill();

        ctx.fillRect(
            x - 39,
            y - 8,
            10,
            40
        );

        ctx.fillRect(
            x + 29,
            y - 8,
            10,
            40
        );

        // Chef hat
        ctx.fillStyle = "#FFFFFF";

        ctx.beginPath();

        ctx.roundRect(
            x - 38,
            y - 55,
            76,
            27,
            10
        );

        ctx.fill();

        ctx.beginPath();

        ctx.arc(x - 20, y - 52, 18, 0, Math.PI * 2);
        ctx.arc(x, y - 62, 21, 0, Math.PI * 2);
        ctx.arc(x + 20, y - 52, 18, 0, Math.PI * 2);

        ctx.fill();

        // Eyes
        ctx.fillStyle = "#493C63";

        ctx.beginPath();

        ctx.arc(x - 13, y + 10, 3, 0, Math.PI * 2);
        ctx.arc(x + 13, y + 10, 3, 0, Math.PI * 2);

        ctx.fill();

        // Smile
        ctx.strokeStyle = "#A65F63";
        ctx.lineWidth = 2;

        ctx.beginPath();

        ctx.arc(
            x,
            y + 20,
            10,
            0.2,
            Math.PI - 0.2
        );

        ctx.stroke();

        // Apron
        ctx.fillStyle = "#FFFFFF";

        ctx.beginPath();

        ctx.roundRect(
            x - 23,
            y + 75,
            46,
            55,
            8
        );

        ctx.fill();

        // Apron pocket
        ctx.strokeStyle = CONFIG.colors.purple;
        ctx.lineWidth = 2;

        ctx.strokeRect(
            x - 12,
            y + 94,
            24,
            17
        );

        // Arms
        ctx.strokeStyle = "#F5C5A9";
        ctx.lineWidth = 14;
        ctx.lineCap = "round";

        ctx.beginPath();

        ctx.moveTo(x - 30, y + 75);
        ctx.lineTo(x - 48, y + 112);

        ctx.moveTo(x + 30, y + 75);
        ctx.lineTo(x + 48, y + 112);

        ctx.stroke();

        ctx.restore();
    }


    /* =====================================
       Q. MAIN SCENE RENDERER
    ===================================== */

    function renderKitchen() {

        if (!ctx) {
            return;
        }

        clearCanvas();

        drawBackground();
        drawWindow();
        drawShelves();
        drawDecorations();
        drawEquipment();
        drawCounter();

        drawChefBella();
    }


    /* =====================================
       R. GAME LOOP
    ===================================== */

    const loop = {
        animationId: null,
        lastFrameTime: 0,
        running: false
    };

    function update(deltaTime) {

        // Future phases will implement:
        // Rhythm engine
        // Character movement
        // Cooking mechanics
        // Timer and scoring
        // Level progression

        void deltaTime;
    }

    function render() {

        renderKitchen();
    }

    function gameLoop(timestamp) {

        if (!loop.running) {
            return;
        }

        let deltaTime = 0;

        if (loop.lastFrameTime !== 0) {

            deltaTime = (
                timestamp - loop.lastFrameTime
            ) / 1000;
        }

        deltaTime = Math.min(
            deltaTime,
            CONFIG.maxDeltaTime
        );

        loop.lastFrameTime = timestamp;

        update(deltaTime);
        render();

        loop.animationId = requestAnimationFrame(gameLoop);
    }

    function startLoop() {

        if (loop.running) {
            return;
        }

        loop.running = true;
        loop.lastFrameTime = 0;

        loop.animationId = requestAnimationFrame(gameLoop);
    }

    function stopLoop() {

        if (!loop.running) {
            return;
        }

        loop.running = false;

        if (loop.animationId !== null) {

            cancelAnimationFrame(loop.animationId);

            loop.animationId = null;
        }

        loop.lastFrameTime = 0;
    }


    /* =====================================
       S. GAME CONTROLS
    ===================================== */

    function startGame() {

        if (currentState !== STATES.MENU) {
            return;
        }

        if (!changeState(STATES.READY)) {
            return;
        }

        clearInput();

        if (!changeState(STATES.PLAYING)) {
            changeState(STATES.MENU);
            return;
        }

        startLoop();
    }

    function pauseGame() {

        if (currentState !== STATES.PLAYING) {
            return;
        }

        stopLoop();
        clearInput();

        changeState(STATES.PAUSED);
    }

    function resumeGame() {

        if (currentState !== STATES.PAUSED) {
            return;
        }

        clearInput();

        if (changeState(STATES.PLAYING)) {
            startLoop();
        }
    }

    function restartGame() {

        stopLoop();
        clearInput();

        gameData.score = CONFIG.initialScore;
        gameData.time = CONFIG.initialTime;
        gameData.level = 1;

        updateHUD();

        currentState = STATES.MENU;

        updateScreenVisibility();
        updateStatus();

        renderKitchen();
    }


    /* =====================================
       T. EVENT LISTENERS
    ===================================== */

    function initializeEvents() {

        elements.startButton.addEventListener(
            "click",
            startGame
        );

        elements.restartButton.addEventListener(
            "click",
            restartGame
        );

        initializeInput();
    }


    /* =====================================
       U. GAME INITIALIZATION
    ===================================== */

    let initialized = false;

    function initialize() {

        if (initialized) {
            return;
        }

        if (!initializeDOM()) {
            return;
        }

        if (!initializeCanvas()) {
            return;
        }

        initializeHUD();
        initializeEvents();

        updateScreenVisibility();
        updateStatus();

        renderKitchen();

        initialized = true;
    }


    /* =====================================
       V. PUBLIC GAME INTERFACE
    ===================================== */

    return Object.freeze({

        initialize,

        startGame,
        pauseGame,
        resumeGame,
        restartGame,

        getState,

        getConfig: () => CONFIG,

        getData: () => ({ ...gameData })
    });

})();


/* =========================================
   W. APPLICATION STARTUP
========================================= */

if (document.readyState === "loading") {

    document.addEventListener(
        "DOMContentLoaded",
        RhythmChef.initialize,
        { once: true }
    );

} else {

    RhythmChef.initialize();
}