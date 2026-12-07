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
"use strict";

/* =========================================
   RHYTHM CHEF - PHASE 2
   GAME ARCHITECTURE AND KITCHEN RENDERING
========================================= */


/* =========================================
   A. MAIN GAME NAMESPACE
========================================= */

const rythemchef = (() => {


    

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

            cream: "#FFF9F0",
            peach: "#FFD6C5",

            dark: "#493C63",
            brown: "#AA7159",
            lightBrown: "#D9A17E"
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

            READY: [
                STATES.PLAYING,
                STATES.MENU
            ],

            PLAYING: [STATES.PAUSED],

            PAUSED: [
                STATES.PLAYING,
                STATES.MENU
            ],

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
       J. CANVAS DRAWING HELPERS
    ===================================== */

    function drawRoundedRect(
        x,
        y,
        width,
        height,
        radius,
        fillColor,
        strokeColor = null,
        lineWidth = 2
    ) {

        const r = Math.min(
            radius,
            width / 2,
            height / 2
        );

        ctx.beginPath();

        ctx.moveTo(x + r, y);

        ctx.lineTo(x + width - r, y);

        ctx.quadraticCurveTo(
            x + width,
            y,
            x + width,
            y + r
        );

        ctx.lineTo(
            x + width,
            y + height - r
        );

        ctx.quadraticCurveTo(
            x + width,
            y + height,
            x + width - r,
            y + height
        );

        ctx.lineTo(
            x + r,
            y + height
        );

        ctx.quadraticCurveTo(
            x,
            y + height,
            x,
            y + height - r
        );

        ctx.lineTo(
            x,
            y + r
        );

        ctx.quadraticCurveTo(
            x,
            y,
            x + r,
            y
        );

        ctx.closePath();

        if (fillColor) {

            ctx.fillStyle = fillColor;
            ctx.fill();

        }

        if (strokeColor) {

            ctx.strokeStyle = strokeColor;
            ctx.lineWidth = lineWidth;
            ctx.stroke();

        }
    }

    function drawCircle(
        x,
        y,
        radius,
        color,
        strokeColor = null
    ) {

        ctx.beginPath();

        ctx.arc(
            x,
            y,
            radius,
            0,
            Math.PI * 2
        );

        ctx.fillStyle = color;
        ctx.fill();

        if (strokeColor) {

            ctx.strokeStyle = strokeColor;
            ctx.lineWidth = 2;
            ctx.stroke();

        }
    }

    function drawCloud(x, y, scale = 1) {

        ctx.save();

        ctx.translate(x, y);
        ctx.scale(scale, scale);

        ctx.fillStyle = "#FFFFFF";

        ctx.beginPath();

        ctx.arc(0, 0, 15, 0, Math.PI * 2);

        ctx.arc(
            20,
            -10,
            19,
            0,
            Math.PI * 2
        );

        ctx.arc(
            42,
            0,
            15,
            0,
            Math.PI * 2
        );

        ctx.fill();

        ctx.restore();
    }


    /* =====================================
       K. KITCHEN BACKGROUND
    ===================================== */

    function drawKitchenBackground() {

        // Main wall
        ctx.fillStyle = CONFIG.colors.wall;

        ctx.fillRect(
            0,
            0,
            CONFIG.width,
            420
        );

        // Decorative wall stripes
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
        ctx.fillStyle = CONFIG.colors.floor;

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
       L. KITCHEN WALL
    ===================================== */

    function drawKitchenWall() {

        // Window frame
        drawRoundedRect(
            350,
            65,
            260,
            180,
            8,
            "#FFFFFF",
            "#C18C73",
            7
        );

        // Window sky
        ctx.fillStyle = "#A9E9F5";

        ctx.fillRect(
            360,
            75,
            240,
            160
        );

        // Distant landscape
        ctx.fillStyle = "#B6E9CB";

        ctx.beginPath();

        ctx.moveTo(360, 200);
        ctx.quadraticCurveTo(410, 150, 470, 195);
        ctx.quadraticCurveTo(520, 150, 600, 200);

        ctx.lineTo(600, 235);
        ctx.lineTo(360, 235);

        ctx.closePath();
        ctx.fill();

        // Sun
        drawCircle(
            555,
            115,
            24,
            CONFIG.colors.yellow
        );

        // Clouds
        drawCloud(405, 120, 0.8);
        drawCloud(475, 145, 0.7);

        // Window dividers
        ctx.strokeStyle = "#FFFFFF";
        ctx.lineWidth = 8;

        ctx.beginPath();

        ctx.moveTo(480, 75);
        ctx.lineTo(480, 235);

        ctx.moveTo(360, 155);
        ctx.lineTo(600, 155);

        ctx.stroke();

        // Window sill
        drawRoundedRect(
            337,
            240,
            286,
            12,
            5,
            "#C18C73"
        );

        // Framed kitchen decoration
        drawRoundedRect(
            55,
            45,
            80,
            85,
            7,
            "#FFFFFF",
            "#D7A38A",
            5
        );

        drawCircle(
            95,
            84,
            23,
            "#FFE9AA"
        );

        // Decorative leaf inside frame
        ctx.strokeStyle = "#42A88D";
        ctx.lineWidth = 5;

        ctx.beginPath();

        ctx.moveTo(95, 103);
        ctx.quadraticCurveTo(65, 77, 95, 65);
        ctx.quadraticCurveTo(125, 77, 95, 103);

        ctx.stroke();

        // Wall clock
        drawCircle(
            175,
            75,
            29,
            "#FFFFFF",
            CONFIG.colors.purple
        );

        ctx.strokeStyle = CONFIG.colors.dark;
        ctx.lineWidth = 3;

        ctx.beginPath();

        ctx.moveTo(175, 75);
        ctx.lineTo(175, 55);

        ctx.moveTo(175, 75);
        ctx.lineTo(190, 83);

        ctx.stroke();

    }


    /* =====================================
       M. KITCHEN SHELVES
    ===================================== */

    function drawKitchenShelves() {

        // Left shelf
        drawRoundedRect(
            75,
            160,
            215,
            13,
            4,
            "#B77D5B"
        );

        // Right shelf
        drawRoundedRect(
            675,
            160,
            215,
            13,
            4,
            "#B77D5B"
        );

        // Shelf brackets
        ctx.fillStyle = "#8D6049";

        ctx.fillRect(90, 172, 9, 28);
        ctx.fillRect(265, 172, 9, 28);

        ctx.fillRect(690, 172, 9, 28);
        ctx.fillRect(865, 172, 9, 28);

        // Left shelf jars
        drawJar(110, 122, "#FF8C9B");
        drawJar(170, 122, "#42CFC2");
        drawJar(230, 122, "#FFD45C");

        // Right shelf jars
        drawJar(710, 122, "#8064C9");
        drawJar(770, 122, "#42CFC2");
        drawJar(830, 122, "#FF8C9B");

        // Hanging cups
        drawCup(315, 185, "#FFFFFF");
        drawCup(645, 185, "#FFD45C");

        // Decorative plates
        drawPlate(300, 145, "#FFB5C0");
        drawPlate(660, 145, "#B5EDE4");

    }

    function drawJar(x, y, color) {

        // Jar body
        drawRoundedRect(
            x,
            y,
            29,
            34,
            5,
            color,
            "#B98C7A",
            2
        );

        // Jar lid
        drawRoundedRect(
            x + 3,
            y - 7,
            23,
            8,
            3,
            "#A77A60"
        );

        // Jar label
        drawRoundedRect(
            x + 6,
            y + 12,
            17,
            9,
            2,
            "#FFFFFF"
        );

    }

    function drawCup(x, y, color) {

        drawRoundedRect(
            x,
            y,
            25,
            28,
            4,
            color,
            "#B98C7A",
            2
        );

        ctx.strokeStyle = "#B98C7A";
        ctx.lineWidth = 4;

        ctx.beginPath();

        ctx.arc(
            x + 27,
            y + 13,
            8,
            -Math.PI / 2,
            Math.PI / 2
        );

        ctx.stroke();

    }

    function drawPlate(x, y, color) {

        ctx.beginPath();

        ctx.ellipse(
            x,
            y,
            18,
            9,
            0,
            0,
            Math.PI * 2
        );

        ctx.fillStyle = color;
        ctx.fill();

        ctx.strokeStyle = "#FFFFFF";
        ctx.lineWidth = 3;
        ctx.stroke();

    }


    /* =====================================
       N. INGREDIENT STATION - LEFT
    ===================================== */

    function drawIngredientStation() {

        // Ingredient table section
        drawRoundedRect(
            35,
            305,
            210,
            82,
            12,
            "#F4C99F",
            "#B77D5B",
            3
        );

        // Vegetable basket
        drawRoundedRect(
            48,
            310,
            120,
            72,
            12,
            "#D49B62",
            "#9B704F",
            3
        );

        // Basket weaving
        ctx.strokeStyle = "#B77D4F";
        ctx.lineWidth = 3;

        for (let y = 325; y <= 370; y += 13) {

            ctx.beginPath();

            ctx.moveTo(50, y);
            ctx.lineTo(165, y);

            ctx.stroke();

        }

        // Tomatoes
        drawTomato(72, 310);
        drawTomato(110, 315);

        // Carrots
        drawCarrot(145, 320, -0.4);
        drawCarrot(174, 325, 0.4);

        // Lettuce
        drawLettuce(203, 320);

        // Chopping board
        drawRoundedRect(
            175,
            355,
            70,
            27,
            8,
            "#E9C28E",
            "#A77A60",
            2
        );

        // Chopping board handle
        drawCircle(
            237,
            368,
            4,
            "#A77A60"
        );

    }

    function drawTomato(x, y) {

        drawCircle(
            x,
            y,
            15,
            "#F15E64",
            "#C74750"
        );

        // Tomato highlight
        drawCircle(
            x - 5,
            y - 5,
            4,
            "#FFAAAA"
        );

        // Green leaf
        ctx.fillStyle = "#398C57";

        ctx.beginPath();

        ctx.moveTo(x, y - 12);
        ctx.lineTo(x - 7, y - 20);
        ctx.lineTo(x, y - 17);
        ctx.lineTo(x + 7, y - 20);
        ctx.closePath();

        ctx.fill();

    }

    function drawCarrot(x, y, rotation = 0) {

        ctx.save();

        ctx.translate(x, y);
        ctx.rotate(rotation);

        ctx.fillStyle = "#F28C38";

        ctx.beginPath();

        ctx.moveTo(-9, -10);
        ctx.lineTo(9, -10);
        ctx.lineTo(0, 29);

        ctx.closePath();
        ctx.fill();

        ctx.strokeStyle = "#D8752A";
        ctx.lineWidth = 2;

        ctx.beginPath();

        ctx.moveTo(-4, -3);
        ctx.lineTo(3, -3);

        ctx.moveTo(-2, 7);
        ctx.lineTo(2, 7);

        ctx.stroke();

        // Leaves
        ctx.strokeStyle = "#4AAB65";
        ctx.lineWidth = 4;

        ctx.beginPath();

        ctx.moveTo(0, -10);
        ctx.lineTo(-9, -23);

        ctx.moveTo(0, -10);
        ctx.lineTo(0, -27);

        ctx.moveTo(0, -10);
        ctx.lineTo(9, -23);

        ctx.stroke();

        ctx.restore();

    }

    function drawLettuce(x, y) {

        drawCircle(
            x,
            y,
            17,
            "#73C96D"
        );

        drawCircle(
            x - 9,
            y - 5,
            10,
            "#90D982"
        );

        drawCircle(
            x + 9,
            y - 5,
            10,
            "#5DBB62"
        );

        drawCircle(
            x,
            y - 12,
            10,
            "#A3E38B"
        );

    }


    /* =====================================
       O. COOKING COUNTER
    ===================================== */

    function drawCookingCounter() {

        // Counter shadow
        ctx.fillStyle = "rgba(91, 57, 48, 0.15)";

        ctx.fillRect(
            25,
            405,
            910,
            12
        );

        // Main worktop
        drawRoundedRect(
            25,
            390,
            910,
            30,
            8,
            "#DCA27D",
            "#A96D54",
            3
        );

        // Counter front
        drawRoundedRect(
            30,
            415,
            900,
            93,
            8,
            "#B77B5E",
            "#945D4D",
            3
        );

        // Counter highlight
        ctx.fillStyle = "#F1C39B";

        ctx.fillRect(
            40,
            416,
            880,
            5
        );

        // Cabinet sections
        ctx.strokeStyle = "#915B4D";
        ctx.lineWidth = 4;

        ctx.beginPath();

        ctx.moveTo(325, 425);
        ctx.lineTo(325, 503);

        ctx.moveTo(630, 425);
        ctx.lineTo(630, 503);

        ctx.stroke();

        // Cabinet handles
        drawRoundedRect(
            160,
            453,
            35,
            6,
            3,
            "#FFD45C"
        );

        drawRoundedRect(
            455,
            453,
            35,
            6,
            3,
            "#FFD45C"
        );

        drawRoundedRect(
            760,
            453,
            35,
            6,
            3,
            "#FFD45C"
        );

    }


    /* =====================================
       P. COOKING STATION - RIGHT
    ===================================== */

    function drawCookingStation() {

        // Stove body
        drawRoundedRect(
            720,
            285,
            165,
            115,
            12,
            "#F1E9ED",
            "#A99CAA",
            3
        );

        // Stove top
        drawRoundedRect(
            715,
            278,
            175,
            24,
            8,
            "#D9D2DE",
            "#9C92A4",
            3
        );

        // Burner rings
        ctx.strokeStyle = "#6C6178";
        ctx.lineWidth = 5;

        ctx.beginPath();

        ctx.ellipse(
            755,
            290,
            22,
            8,
            0,
            0,
            Math.PI * 2
        );

        ctx.ellipse(
            845,
            290,
            22,
            8,
            0,
            0,
            Math.PI * 2
        );

        ctx.stroke();

        // Oven window
        drawRoundedRect(
            745,
            322,
            115,
            62,
            8,
            "#5E5368",
            "#A99CAA",
            3
        );

        drawRoundedRect(
            755,
            331,
            95,
            43,
            5,
            "#A8DFE4"
        );

        // Oven reflection
        ctx.strokeStyle = "#FFFFFF";
        ctx.lineWidth = 3;

        ctx.beginPath();

        ctx.moveTo(765, 337);
        ctx.lineTo(790, 337);

        ctx.stroke();

        // Oven knobs
        drawCircle(750, 312, 5, "#8064C9");
        drawCircle(785, 312, 5, "#8064C9");
        drawCircle(820, 312, 5, "#8064C9");
        drawCircle(855, 312, 5, "#8064C9");

        // Frying pan
        drawRoundedRect(
            680,
            250,
            75,
            14,
            7,
            "#554C60"
        );

        drawRoundedRect(
            744,
            254,
            48,
            8,
            4,
            "#554C60"
        );

        // Cooking pot
        drawRoundedRect(
            800,
            238,
            65,
            42,
            8,
            "#8E9AAE",
            "#586477",
            3
        );

        // Pot lid
        drawRoundedRect(
            796,
            230,
            73,
            10,
            5,
            "#BFC8D4",
            "#586477",
            2
        );

        drawCircle(
            832,
            226,
            5,
            "#586477"
        );

        // Pot handles
        drawRoundedRect(
            786,
            247,
            13,
            8,
            3,
            "#586477"
        );

        drawRoundedRect(
            866,
            247,
            13,
            8,
            3,
            "#586477"
        );

    }


    /* =====================================
       Q. MUSICAL DECORATIONS
    ===================================== */

    function drawMusicNote(x, y, color, size = 1) {

        ctx.save();

        ctx.translate(x, y);
        ctx.scale(size, size);

        ctx.fillStyle = color;

        // Note stem
        ctx.fillRect(
            10,
            -28,
            5,
            29
        );

        // Note head
        ctx.beginPath();

        ctx.ellipse(
            5,
            1,
            9,
            6,
            -0.3,
            0,
            Math.PI * 2
        );

        ctx.fill();

        // Flag
        ctx.beginPath();

        ctx.moveTo(15, -28);
        ctx.quadraticCurveTo(35, -22, 23, -8);
        ctx.lineTo(18, -12);
        ctx.quadraticCurveTo(28, -20, 15, -21);

        ctx.fill();

        ctx.restore();

    }

    function drawKitchenDecorations() {

        // Hanging musical notes
        drawMusicNote(
            300,
            95,
            CONFIG.colors.purple,
            0.9
        );

        drawMusicNote(
            645,
            100,
            CONFIG.colors.coral,
            0.8
        );

        drawMusicNote(
            905,
            190,
            CONFIG.colors.mint,
            0.7
        );

        // Small speaker
        drawRoundedRect(
            850,
            55,
            65,
            90,
            10,
            "#8064C9",
            "#6046A7",
            3
        );

        drawCircle(
            882,
            88,
            17,
            "#DCCFFF"
        );

        drawCircle(
            882,
            88,
            8,
            "#8064C9"
        );

        drawCircle(
            882,
            123,
            8,
            "#FFD45C"
        );

        // Decorative light bulbs
        const lights = [
            [250, 210],
            [290, 210],
            [330, 210]
        ];

        for (const light of lights) {

            drawCircle(
                light[0],
                light[1],
                7,
                CONFIG.colors.yellow
            );

        }

        // Hanging strings
        ctx.strokeStyle = "#B77D5B";
        ctx.lineWidth = 2;

        ctx.beginPath();

        ctx.moveTo(250, 180);
        ctx.lineTo(250, 203);

        ctx.moveTo(290, 180);
        ctx.lineTo(290, 203);

        ctx.moveTo(330, 180);
        ctx.lineTo(330, 203);

        ctx.stroke();

        // Small decorative stars
        drawCircle(320, 290, 5, CONFIG.colors.yellow);
        drawCircle(640, 300, 5, CONFIG.colors.coral);

    }


    /* =====================================
       R. WALL PLANT
    ===================================== */

    function drawKitchenPlant() {

        // Plant pot
        drawRoundedRect(
            55,
            350,
            50,
            38,
            5,
            "#C68A69"
        );

        // Leaves
        ctx.fillStyle = "#59B875";

        ctx.beginPath();

        ctx.ellipse(
            65,
            333,
            11,
            24,
            -0.5,
            0,
            Math.PI * 2
        );

        ctx.ellipse(
            90,
            330,
            12,
            25,
            0.5,
            0,
            Math.PI * 2
        );

        ctx.ellipse(
            78,
            320,
            11,
            25,
            0,
            0,
            Math.PI * 2
        );

        ctx.fill();

    }


    /* =====================================
       S. CHEF BELLA PLACEHOLDER
    ===================================== */

    function drawChefBella() {

        const x = 475;
        const y = 270;

        ctx.save();

        // Body
        drawRoundedRect(
            x - 34,
            y + 55,
            68,
            95,
            18,
            CONFIG.colors.coral
        );

        // Neck
        drawRoundedRect(
            x - 12,
            y + 35,
            24,
            30,
            5,
            "#F2BEA1"
        );

        // Head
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

        ctx.fillStyle = "#F5C5A9";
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

        drawRoundedRect(
            x - 38,
            y - 55,
            76,
            27,
            10,
            "#FFFFFF"
        );

        drawCircle(
            x - 20,
            y - 52,
            18,
            "#FFFFFF"
        );

        drawCircle(
            x,
            y - 62,
            21,
            "#FFFFFF"
        );

        drawCircle(
            x + 20,
            y - 52,
            18,
            "#FFFFFF"
        );

        // Eyes
        drawCircle(
            x - 13,
            y + 10,
            3,
            CONFIG.colors.dark
        );

        drawCircle(
            x + 13,
            y + 10,
            3,
            CONFIG.colors.dark
        );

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
        drawRoundedRect(
            x - 23,
            y + 75,
            46,
            55,
            8,
            "#FFFFFF"
        );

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
       T. KITCHEN FOREGROUND
    ===================================== */

    function drawKitchenForeground() {

        // Small countertop decorations
        drawRoundedRect(
            270,
            374,
            65,
            14,
            5,
            "#F1D0A5"
        );

        // Small seasoning bottle
        drawRoundedRect(
            280,
            343,
            17,
            31,
            4,
            "#FFD45C",
            "#A77A60",
            2
        );

        drawRoundedRect(
            284,
            337,
            9,
            8,
            2,
            "#A77A60"
        );

        // Decorative countertop bowl
        ctx.beginPath();

        ctx.moveTo(340, 374);

        ctx.quadraticCurveTo(
            375,
            410,
            410,
            374
        );

        ctx.closePath();

        ctx.fillStyle = "#42CFC2";
        ctx.fill();

        ctx.strokeStyle = "#2AA99F";
        ctx.lineWidth = 2;

        ctx.stroke();

        // Bowl highlight
        ctx.strokeStyle = "#FFFFFF";
        ctx.lineWidth = 2;

        ctx.beginPath();

        ctx.moveTo(355, 380);
        ctx.quadraticCurveTo(375, 390, 395, 380);

        ctx.stroke();

    }


    /* =====================================
       U. COMPLETE KITCHEN RENDERER
    ===================================== */

    function renderKitchen() {

        if (!ctx) {
            return;
        }

        clearCanvas();

        // Background layer
        drawKitchenBackground();

        // Wall layer
        drawKitchenWall();

        // Environment layer
        drawKitchenShelves();
        drawKitchenDecorations();
        drawKitchenPlant();

        // Kitchen stations
        drawIngredientStation();
        drawCookingStation();

        // Worktop and cabinets
        drawCookingCounter();

        // Character placeholder
        drawChefBella();

        // Foreground decorations
        drawKitchenForeground();

    }


    /* =====================================
       V. MAIN GAME LOOP
    ===================================== */

    const loop = {

        animationId: null,

        lastFrameTime: 0,

        running: false

    };

    function update(deltaTime) {

        // Phase 2 intentionally does not implement:
        // Cooking actions
        // Rhythm synchronization
        // Scoring
        // Countdown
        // Character animation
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

        loop.animationId = requestAnimationFrame(
            gameLoop
        );

    }

    function startLoop() {

        if (loop.running) {
            return;
        }

        loop.running = true;

        loop.lastFrameTime = 0;

        loop.animationId = requestAnimationFrame(
            gameLoop
        );

    }

    function stopLoop() {

        if (!loop.running) {
            return;
        }

        loop.running = false;

        if (loop.animationId !== null) {

            cancelAnimationFrame(
                loop.animationId
            );

            loop.animationId = null;

        }

        loop.lastFrameTime = 0;

    }


    /* =====================================
       W. GAME CONTROLS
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
       X. EVENT LISTENERS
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

        // Phase 2 action buttons are intentionally
        // visual-only and have no event listeners.

    }


    /* =====================================
       Y. GAME INITIALIZATION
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

        // Display the kitchen behind the start screen.
        renderKitchen();

        initialized = true;

    }


    /* =====================================
       Z. PUBLIC GAME INTERFACE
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
   APPLICATION STARTUP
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