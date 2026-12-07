/**
 * RHYTHM CHEF (G0360) — Complete 4-Level HTML5 Canvas Rhythm Cooking Game
 *
 * Modules inside this file:
 *  - StorageManager : localStorage persistence for best scores, unlocks, sound preference
 *  - AudioEngine    : Web Audio API procedural soundtrack & cooking/judgment SFX
 *  - LEVELS         : 4 progressively challenging levels (Training -> Ultimate Chef)
 *  - RhythmChefApp  : State machine, rhythm scheduler, input handling, Canvas renderer, HUD
 */

(() => {
    'use strict';

    if (typeof CanvasRenderingContext2D !== 'undefined' && !CanvasRenderingContext2D.prototype.roundRect) {
        CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h, r) {
            const radius = Array.isArray(r) ? r[0] : (r || 0);
            this.beginPath();
            this.moveTo(x + radius, y);
            this.lineTo(x + w - radius, y);
            this.quadraticCurveTo(x + w, y, x + w, y + radius);
            this.lineTo(x + w, y + h - radius);
            this.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
            this.lineTo(x + radius, y + h);
            this.quadraticCurveTo(x, y + h, x, y + h - radius);
            this.lineTo(x, y + radius);
            this.quadraticCurveTo(x, y, x + radius, y);
            this.closePath();
            return this;
        };
    }

    const STORAGE_KEY = 'rhythm_chef_g0360_save_v1';

    const KEY_CONFIG = {
        A: { code: 'KeyA', label: 'A', action: 'CHOP', color: '#EF5D6C', icon: '🔪' },
        S: { code: 'KeyS', label: 'S', action: 'STIR', color: '#6C7AF2', icon: '🥣' },
        D: { code: 'KeyD', label: 'D', action: 'FRY', color: '#F59E0B', icon: '🍳' },
        F: { code: 'KeyF', label: 'F', action: 'FLIP', color: '#34B876', icon: '🥞' },
        SPACE: { code: 'Space', label: 'SPACE', action: 'SERVE', color: '#EC4899', icon: '🍽️' }
    };

    const CODE_TO_KEY = {
        KeyA: 'A',
        KeyS: 'S',
        KeyD: 'D',
        KeyF: 'F',
        Space: 'SPACE'
    };

    /* ========================================================================
       LEVEL DEFINITIONS (4 PLAYABLE LEVELS)
       ======================================================================== */
    const LEVELS = [
        {
            id: 1,
            title: 'Kitchen Training',
            difficulty: 'Easy',
            diffClass: 'diff-easy',
            dish: 'Sunny Bistro Pancakes',
            description: 'Learn chopping (A), stirring (S), frying (D), flipping (F), and serving (SPACE) to gentle beats.',
            bpm: 90,
            timeLimitSec: 75,
            requiredSteps: 5,
            maxHealth: 100,
            maxMistakes: 99,
            missDamage: 12,
            wrongKeyDamage: 8,
            cueTravelBeats: 4.0,
            perfectWindowSec: 0.14,
            goodWindowSec: 0.27,
            hasHazards: false,
            hasObstacles: false,
            hasBurnTimer: false,
            hasBonusCues: false,
            burnDurationSec: 0,
            hazardChance: 0,
            bonusChance: 0,
            pattern: [
                { key: 'A', beatsAfter: 2.0, tip: 'Press A to CHOP berries when the cue reaches the gold ring!' },
                { key: 'S', beatsAfter: 2.0, tip: 'Press S to STIR the pancake batter on the beat!' },
                { key: 'D', beatsAfter: 2.0, tip: 'Press D to FRY on the warm skillet!' },
                { key: 'F', beatsAfter: 2.0, tip: 'Press F to FLIP the golden pancake!' },
                { key: 'SPACE', beatsAfter: 2.0, tip: 'Press SPACEBAR to SERVE your dish!' }
            ]
        },
        {
            id: 2,
            title: 'Rush Hour Kitchen',
            difficulty: 'Medium',
            diffClass: 'diff-medium',
            dish: 'Sizzling Herb Pasta',
            description: 'Faster beats, moving kitchen carts, burnt hazard cues (⚠), and an active pan burn countdown!',
            bpm: 112,
            timeLimitSec: 80,
            requiredSteps: 8,
            maxHealth: 100,
            maxMistakes: 99,
            missDamage: 15,
            wrongKeyDamage: 10,
            cueTravelBeats: 3.5,
            perfectWindowSec: 0.12,
            goodWindowSec: 0.23,
            hasHazards: true,
            hasObstacles: true,
            hasBurnTimer: true,
            hasBonusCues: false,
            burnDurationSec: 12.5,
            hazardChance: 0.22,
            bonusChance: 0,
            pattern: [
                { key: 'A', beatsAfter: 1.5, tip: 'Chop garlic & herbs (A)!' },
                { key: 'A', beatsAfter: 1.0 },
                { key: 'S', beatsAfter: 1.5, tip: 'Stir the simmering pasta (S)!' },
                { key: 'D', beatsAfter: 1.5, tip: 'Fry aromatics & watch the Burn Gauge (D)!' },
                { key: 'F', beatsAfter: 1.5, tip: 'Toss & flip the pan (F)!' },
                { key: 'S', beatsAfter: 1.0 },
                { key: 'D', beatsAfter: 1.5 },
                { key: 'SPACE', beatsAfter: 1.5, tip: 'Plate the pasta (SPACE)!' }
            ]
        },
        {
            id: 3,
            title: 'Musical Master Chef',
            difficulty: 'Hard',
            diffClass: 'diff-hard',
            dish: 'Truffle Bistro Steak',
            description: 'Syncopated alternating sequences, faster BPM, hazards, burn pressure, and 2× Golden Bonus cues!',
            bpm: 132,
            timeLimitSec: 90,
            requiredSteps: 12,
            maxHealth: 100,
            maxMistakes: 99,
            missDamage: 18,
            wrongKeyDamage: 12,
            cueTravelBeats: 3.0,
            perfectWindowSec: 0.105,
            goodWindowSec: 0.20,
            hasHazards: true,
            hasObstacles: true,
            hasBurnTimer: true,
            hasBonusCues: true,
            burnDurationSec: 10.0,
            hazardChance: 0.25,
            bonusChance: 0.24,
            pattern: [
                { key: 'A', beatsAfter: 1.0, tip: 'Fast alternating prep — stay sharp!' },
                { key: 'S', beatsAfter: 1.0 },
                { key: 'A', beatsAfter: 0.75 },
                { key: 'D', beatsAfter: 1.25 },
                { key: 'F', beatsAfter: 1.0 },
                { key: 'S', beatsAfter: 1.0 },
                { key: 'D', beatsAfter: 0.75 },
                { key: 'F', beatsAfter: 1.25 },
                { key: 'A', beatsAfter: 1.0 },
                { key: 'D', beatsAfter: 1.0 },
                { key: 'F', beatsAfter: 1.0 },
                { key: 'SPACE', beatsAfter: 1.5, tip: 'Finish with a Master Serve (SPACE)!' }
            ]
        },
        {
            id: 4,
            title: 'Ultimate Chef Challenge',
            difficulty: 'Expert',
            diffClass: 'diff-expert',
            dish: 'Five-Star Grand Tasting',
            description: 'Boss Finale! Blazing 152 BPM, dual-station rush, unpredictable rhythms, and max 5 mistakes allowed!',
            bpm: 152,
            timeLimitSec: 100,
            requiredSteps: 15,
            maxHealth: 80,
            maxMistakes: 5,
            missDamage: 16,
            wrongKeyDamage: 12,
            cueTravelBeats: 2.8,
            perfectWindowSec: 0.095,
            goodWindowSec: 0.18,
            hasHazards: true,
            hasObstacles: true,
            hasBurnTimer: true,
            hasBonusCues: true,
            burnDurationSec: 8.5,
            hazardChance: 0.28,
            bonusChance: 0.28,
            pattern: [
                { key: 'A', beatsAfter: 1.0, tip: 'FINAL BOSS SERVICE! Max 5 mistakes allowed!' },
                { key: 'S', beatsAfter: 0.75 },
                { key: 'D', beatsAfter: 1.0 },
                { key: 'F', beatsAfter: 0.75 },
                { key: 'A', beatsAfter: 1.0 },
                { key: 'D', beatsAfter: 0.75 },
                { key: 'S', beatsAfter: 1.0 },
                { key: 'F', beatsAfter: 0.75 },
                { key: 'A', beatsAfter: 1.0 },
                { key: 'S', beatsAfter: 0.75 },
                { key: 'D', beatsAfter: 0.75 },
                { key: 'F', beatsAfter: 1.0 },
                { key: 'D', beatsAfter: 0.75 },
                { key: 'F', beatsAfter: 0.75 },
                { key: 'SPACE', beatsAfter: 1.25, tip: 'Serve the Five-Star Finale (SPACE)!' }
            ]
        }
    ];

    /* ========================================================================
       STORAGE MANAGER (localStorage)
       ======================================================================== */
    const StorageManager = {
        load() {
            const defaults = {
                unlockedLevel: 1,
                bestScore: 0,
                levelBestScores: { 1: 0, 2: 0, 3: 0, 4: 0 },
                soundEnabled: true
            };
            try {
                const raw = localStorage.getItem(STORAGE_KEY);
                if (!raw) return defaults;
                const parsed = JSON.parse(raw);
                return {
                    unlockedLevel: Math.min(4, Math.max(1, Number(parsed.unlockedLevel) || 1)),
                    bestScore: Number(parsed.bestScore) || 0,
                    levelBestScores: {
                        ...defaults.levelBestScores,
                        ...(parsed.levelBestScores || {})
                    },
                    soundEnabled: parsed.soundEnabled !== false
                };
            } catch (_) {
                return defaults;
            }
        },

        save(data) {
            try {
                localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
            } catch (_) {
                // Ignore storage quota / privacy mode errors gracefully
            }
        }
    };

    /* ========================================================================
       WEB AUDIO API MUSIC & SFX ENGINE
       ======================================================================== */
    class AudioEngine {
        constructor() {
            this.ctx = null;
            this.enabled = true;
            this.musicTimer = null;
            this.musicPlaying = false;
            this.stepIndex = 0;
            this.currentLevelId = 1;
            this.currentBpm = 90;
        }

        setEnabled(flag) {
            this.enabled = Boolean(flag);
            if (!this.enabled) {
                this.stopMusic();
            }
        }

        _ensureCtx() {
            if (!this.enabled) return false;
            if (!this.ctx) {
                const AudioCtx = window.AudioContext || window.webkitAudioContext;
                if (!AudioCtx) return false;
                this.ctx = new AudioCtx();
            }
            if (this.ctx.state === 'suspended') {
                this.ctx.resume().catch(() => { });
            }
            return true;
        }

        startMusic(levelId, bpm) {
            this.currentLevelId = levelId;
            this.currentBpm = bpm;
            this.stopMusic();
            if (!this.enabled || !this._ensureCtx()) return;

            this.musicPlaying = true;
            this.stepIndex = 0;
            const eighthMs = (60 / bpm / 2) * 1000;

            const tick = () => {
                if (!this.musicPlaying || !this.enabled || !this.ctx) return;
                this._playMusicStep(this.stepIndex, this.currentLevelId);
                this.stepIndex += 1;
            };

            tick();
            this.musicTimer = setInterval(tick, eighthMs);
        }

        stopMusic() {
            this.musicPlaying = false;
            if (this.musicTimer) {
                clearInterval(this.musicTimer);
                this.musicTimer = null;
            }
        }

        _playMusicStep(step, levelId) {
            if (!this.ctx) return;
            const now = this.ctx.currentTime;
            const beatInBar = Math.floor(step / 2) % 4;
            const isOffbeat = step % 2 === 1;

            const scalesByLevel = {
                1: [261.63, 293.66, 329.63, 392.0, 440.0, 523.25],          // C Major Pentatonic
                2: [293.66, 329.63, 349.23, 440.0, 523.25, 587.33],          // D Dorian / Jazz
                3: [220.0, 261.63, 329.63, 392.0, 440.0, 493.88, 587.33],    // A Minor Groove
                4: [261.63, 311.13, 349.23, 392.0, 466.16, 523.25, 622.25]   // C Minor Boss Electro
            };
            const scale = scalesByLevel[levelId] || scalesByLevel[1];

            // Bass / kick on downbeats
            if (!isOffbeat) {
                const bassFreq = scale[0] * (beatInBar === 2 ? 0.75 : 0.5);
                this._tone(bassFreq, now, 0.14, 'triangle', 0.08);
                if (beatInBar === 0 || beatInBar === 2) {
                    this._kick(now, 0.12);
                }
            }

            // Snappy snare/clap on 2 & 4
            if (!isOffbeat && (beatInBar === 1 || beatInBar === 3)) {
                this._hat(now, 0.055);
            } else if (isOffbeat && levelId >= 2) {
                this._hat(now, 0.025);
            }

            // Playful melody notes
            if (!isOffbeat || levelId >= 3 || beatInBar === 1) {
                const note = scale[(step * (levelId + 1) + beatInBar) % scale.length];
                this._tone(note, now, 0.11, levelId === 4 ? 'sawtooth' : 'sine', levelId === 4 ? 0.035 : 0.055);
            }
        }

        _tone(freq, when, dur, type, vol) {
            if (!this.ctx) return;
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = type;
            osc.frequency.setValueAtTime(freq, when);
            gain.gain.setValueAtTime(0.001, when);
            gain.gain.exponentialRampToValueAtTime(vol, when + 0.01);
            gain.gain.exponentialRampToValueAtTime(0.001, when + dur);
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start(when);
            osc.stop(when + dur + 0.02);
        }

        _kick(when, vol) {
            if (!this.ctx) return;
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(125, when);
            osc.frequency.exponentialRampToValueAtTime(48, when + 0.09);
            gain.gain.setValueAtTime(vol, when);
            gain.gain.exponentialRampToValueAtTime(0.001, when + 0.1);
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start(when);
            osc.stop(when + 0.12);
        }

        _hat(when, vol) {
            if (!this.ctx) return;
            const size = Math.floor(this.ctx.sampleRate * 0.04);
            const buf = this.ctx.createBuffer(1, size, this.ctx.sampleRate);
            const data = buf.getChannelData(0);
            for (let i = 0; i < size; i += 1) {
                data[i] = (Math.random() * 2 - 1) * (1 - i / size);
            }
            const src = this.ctx.createBufferSource();
            src.buffer = buf;
            const hp = this.ctx.createBiquadFilter();
            hp.type = 'highpass';
            hp.frequency.setValueAtTime(4800, when);
            const gain = this.ctx.createGain();
            gain.gain.setValueAtTime(vol, when);
            gain.gain.exponentialRampToValueAtTime(0.001, when + 0.04);
            src.connect(hp);
            hp.connect(gain);
            gain.connect(this.ctx.destination);
            src.start(when);
        }

        playActionSfx(key, judgment) {
            if (!this.enabled || !this._ensureCtx()) return;
            const now = this.ctx.currentTime;

            if (judgment === 'PERFECT') {
                this._tone(783.99, now, 0.12, 'sine', 0.11);
                this._tone(1046.5, now + 0.045, 0.18, 'sine', 0.12);
            } else if (judgment === 'GOOD') {
                this._tone(587.33, now, 0.12, 'triangle', 0.10);
            } else {
                this._tone(210, now, 0.16, 'sawtooth', 0.07);
                this._tone(155, now + 0.06, 0.16, 'sawtooth', 0.06);
                return;
            }

            // Action-specific kitchen flavor
            if (key === 'A') this._hat(now, 0.08);
            if (key === 'F') this._tone(420, now, 0.09, 'triangle', 0.07);
            if (key === 'SPACE') {
                this._tone(1318.5, now + 0.02, 0.25, 'sine', 0.12);
            }
        }

        playVictory() {
            if (!this.enabled || !this._ensureCtx()) return;
            const now = this.ctx.currentTime;
            [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
                this._tone(f, now + idx * 0.09, 0.28, 'triangle', 0.11);
            });
        }

        playDefeat() {
            if (!this.enabled || !this._ensureCtx()) return;
            const now = this.ctx.currentTime;
            [349.23, 311.13, 261.63, 196.0].forEach((f, idx) => {
                this._tone(f, now + idx * 0.12, 0.26, 'sawtooth', 0.07);
            });
        }
    }

    /* ========================================================================
       MAIN GAME CONTROLLER
       ======================================================================== */
    class RhythmChefApp {
        constructor() {
            this.saveData = StorageManager.load();
            this.audio = new AudioEngine();
            this.audio.setEnabled(this.saveData.soundEnabled);

            // Screen & UI references
            this.screens = {
                menu: document.getElementById('menuScreen'),
                level: document.getElementById('levelScreen'),
                howTo: document.getElementById('howToScreen'),
                credits: document.getElementById('creditsScreen'),
                game: document.getElementById('gameScreen')
            };

            this.canvas = document.getElementById('gameCanvas');
            this.ctx = this.canvas.getContext('2d');

            this.dom = {
                menuBestScore: document.getElementById('menuBestScore'),
                menuUnlockedText: document.getElementById('menuUnlockedText'),
                soundToggleMenuBtn: document.getElementById('soundToggleMenuBtn'),
                soundMenuIcon: document.getElementById('soundMenuIcon'),
                soundMenuLabel: document.getElementById('soundMenuLabel'),
                levelGrid: document.getElementById('levelGrid'),

                hudDifficulty: document.getElementById('hudDifficulty'),
                hudLevelTitle: document.getElementById('hudLevelTitle'),
                hudDishName: document.getElementById('hudDishName'),
                hudTimer: document.getElementById('hudTimer'),
                hudHealthText: document.getElementById('hudHealthText'),
                hudHealthBar: document.getElementById('hudHealthBar'),
                hudProgressText: document.getElementById('hudProgressText'),
                hudProgressBar: document.getElementById('hudProgressBar'),
                hudScore: document.getElementById('hudScore'),
                hudCombo: document.getElementById('hudCombo'),
                hudPerfect: document.getElementById('hudPerfect'),
                hudGood: document.getElementById('hudGood'),
                hudMiss: document.getElementById('hudMiss'),
                soundToggleGameBtn: document.getElementById('soundToggleGameBtn'),

                pauseOverlay: document.getElementById('pauseOverlay'),
                resultOverlay: document.getElementById('resultOverlay'),
                resultBadge: document.getElementById('resultBadge'),
                resultTitle: document.getElementById('resultTitle'),
                resultReason: document.getElementById('resultReason'),
                resultStars: document.getElementById('resultStars'),
                resScore: document.getElementById('resScore'),
                resBest: document.getElementById('resBest'),
                resCombo: document.getElementById('resCombo'),
                resPerfect: document.getElementById('resPerfect'),
                resGood: document.getElementById('resGood'),
                resMiss: document.getElementById('resMiss'),
                unlockNotice: document.getElementById('unlockNotice'),
                nextLevelBtn: document.getElementById('nextLevelBtn')
            };

            // Active game session state
            this.state = {
                screen: 'menu',
                running: false,
                paused: false,
                ended: false,
                levelIndex: 0,
                level: LEVELS[0],
                songTimeSec: 0,
                timeRemainingSec: 75,
                health: 100,
                score: 0,
                combo: 0,
                maxCombo: 0,
                perfectHits: 0,
                goodHits: 0,
                missedBeats: 0,
                completedSteps: 0,
                burnTimerSec: 0,
                nextCueId: 1,
                patternCursor: 0,
                nextCueBeat: 2.5,
                cues: [],
                particles: [],
                popups: [],
                chefAction: 'IDLE',
                chefActionTimer: 0,
                chefTilt: 0,
                pancakeFlipY: 0,
                obstacleX: 400,
                obstacleDir: 1,
                lastTip: '',
                targetPulse: 0
            };

            this.lastFrameMs = performance.now();
            this._bindUIEvents();
            this._bindKeyboardEvents();
            this._refreshMenuStats();
            this._syncSoundButtons();

            requestAnimationFrame((ts) => this._loop(ts));
        }

        /* ----------------------------------------------------------------------
           NAVIGATION & UI EVENTS
           ---------------------------------------------------------------------- */
        _bindUIEvents() {
            document.getElementById('playBtn').addEventListener('click', () => {
                this.startLevel(this.saveData.unlockedLevel);
            });

            document.getElementById('levelSelectBtn').addEventListener('click', () => {
                this._renderLevelGrid();
                this._showScreen('level');
            });

            document.getElementById('howToPlayBtn').addEventListener('click', () => {
                this._showScreen('howTo');
            });

            document.getElementById('creditsBtn').addEventListener('click', () => {
                this._showScreen('credits');
            });

            document.getElementById('levelBackBtn').addEventListener('click', () => this._showScreen('menu'));
            document.getElementById('howToBackBtn').addEventListener('click', () => this._showScreen('menu'));
            document.getElementById('creditsBackBtn').addEventListener('click', () => this._showScreen('menu'));
            document.getElementById('howToPlayStartBtn').addEventListener('click', () => this.startLevel(1));

            this.dom.soundToggleMenuBtn.addEventListener('click', () => this._toggleSound());
            this.dom.soundToggleGameBtn.addEventListener('click', () => this._toggleSound());

            document.getElementById('pauseBtn').addEventListener('click', () => this.togglePause());
            document.getElementById('restartHudBtn').addEventListener('click', () => {
                this.startLevel(this.state.level.id);
            });

            document.getElementById('resumeBtn').addEventListener('click', () => this.togglePause(false));
            document.getElementById('pauseRestartBtn').addEventListener('click', () => {
                this.startLevel(this.state.level.id);
            });
            document.getElementById('pauseMenuBtn').addEventListener('click', () => this._exitToMenu());

            document.getElementById('retryBtn').addEventListener('click', () => {
                this.startLevel(this.state.level.id);
            });
            document.getElementById('nextLevelBtn').addEventListener('click', () => {
                const nextId = Math.min(4, this.state.level.id + 1);
                this.startLevel(nextId);
            });
            document.getElementById('resultMenuBtn').addEventListener('click', () => this._exitToMenu());
        }

        _bindKeyboardEvents() {
            window.addEventListener('keydown', (e) => {
                // Prevent accidental page scrolling during gameplay
                if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
                    if (this.state.screen === 'game') {
                        e.preventDefault();
                    }
                }

                if (e.repeat || this.state.screen !== 'game') return;

                if (e.code === 'KeyP' || e.code === 'Escape') {
                    if (!this.state.ended) {
                        this.togglePause();
                    }
                    return;
                }

                if (e.code === 'KeyR') {
                    this.startLevel(this.state.level.id);
                    return;
                }

                if (!this.state.running || this.state.paused || this.state.ended) return;

                const keyName = CODE_TO_KEY[e.code];
                if (keyName) {
                    this._handleCookingKeyPress(keyName);
                }
            });
        }

        _showScreen(name) {
            this.state.screen = name;
            Object.entries(this.screens).forEach(([key, el]) => {
                el.classList.toggle('active', key === name);
            });
            if (name === 'menu') {
                this._refreshMenuStats();
            }
        }

        _exitToMenu() {
            this.audio.stopMusic();
            this.state.running = false;
            this.state.paused = false;
            this.dom.pauseOverlay.classList.add('hidden');
            this.dom.resultOverlay.classList.add('hidden');
            this._showScreen('menu');
        }

        _toggleSound() {
            this.saveData.soundEnabled = !this.saveData.soundEnabled;
            StorageManager.save(this.saveData);
            this.audio.setEnabled(this.saveData.soundEnabled);

            if (this.state.running && !this.state.paused && !this.state.ended) {
                if (this.saveData.soundEnabled) {
                    this.audio.startMusic(this.state.level.id, this.state.level.bpm);
                } else {
                    this.audio.stopMusic();
                }
            }
            this._syncSoundButtons();
        }

        _syncSoundButtons() {
            const on = this.saveData.soundEnabled;
            this.dom.soundMenuIcon.textContent = on ? '🔊' : '🔇';
            this.dom.soundMenuLabel.textContent = on ? 'Sound: ON' : 'Sound: OFF';
            this.dom.soundToggleMenuBtn.classList.toggle('muted', !on);
            this.dom.soundToggleMenuBtn.setAttribute('aria-pressed', String(on));
            this.dom.soundToggleGameBtn.textContent = on ? '🔊' : '🔇';
        }

        _refreshMenuStats() {
            this.dom.menuBestScore.textContent = String(this.saveData.bestScore);
            this.dom.menuUnlockedText.textContent = `Level ${this.saveData.unlockedLevel} / 4`;
        }

        _renderLevelGrid() {
            this.dom.levelGrid.innerHTML = '';
            LEVELS.forEach((lvl) => {
                const unlocked = lvl.id <= this.saveData.unlockedLevel;
                const best = this.saveData.levelBestScores[lvl.id] || 0;
                const card = document.createElement('article');
                card.className = `level-card ${unlocked ? '' : 'locked'}`;
                card.innerHTML = `
          <div class="level-card-top">
            <span class="diff-badge ${lvl.diffClass}">${lvl.difficulty.toUpperCase()}</span>
            <span class="level-best">${unlocked ? `Best: ${best}` : '🔒 Locked'}</span>
          </div>
          <div>
            <h3>Level ${lvl.id} — ${lvl.title}</h3>
            <p class="level-dish">Dish: ${lvl.dish} (${lvl.requiredSteps} steps · ${lvl.bpm} BPM)</p>
          </div>
          <p class="level-desc">${lvl.description}</p>
          <div class="level-card-foot">
            <span class="level-best">Time Limit: ${lvl.timeLimitSec}s</span>
            <button type="button" class="btn btn-sm ${unlocked ? 'btn-primary' : 'btn-ghost'}" ${unlocked ? '' : 'disabled'}>
              ${unlocked ? '▶ PLAY' : 'LOCKED'}
            </button>
          </div>
        `;
                if (unlocked) {
                    card.querySelector('button').addEventListener('click', () => this.startLevel(lvl.id));
                }
                this.dom.levelGrid.appendChild(card);
            });
        }

        /* ----------------------------------------------------------------------
           GAMEPLAY LIFECYCLE
           ---------------------------------------------------------------------- */
        startLevel(levelId) {
            const idx = Math.max(0, Math.min(LEVELS.length - 1, levelId - 1));
            const lvl = LEVELS[idx];

            this.dom.pauseOverlay.classList.add('hidden');
            this.dom.resultOverlay.classList.add('hidden');
            this._showScreen('game');

            this.state = {
                screen: 'game',
                running: true,
                paused: false,
                ended: false,
                levelIndex: idx,
                level: lvl,
                songTimeSec: 0,
                timeRemainingSec: lvl.timeLimitSec,
                health: lvl.maxHealth,
                score: 0,
                combo: 0,
                maxCombo: 0,
                perfectHits: 0,
                goodHits: 0,
                missedBeats: 0,
                completedSteps: 0,
                burnTimerSec: lvl.hasBurnTimer ? lvl.burnDurationSec : 0,
                nextCueId: 1,
                patternCursor: 0,
                nextCueBeat: 2.2,
                cues: [],
                particles: [],
                popups: [],
                chefAction: 'IDLE',
                chefActionTimer: 0,
                chefTilt: 0,
                pancakeFlipY: 0,
                obstacleX: 430,
                obstacleDir: 1,
                lastTip: lvl.pattern[0].tip || `Prepare ${lvl.dish} on the beat!`,
                targetPulse: 0
            };

            this._seedUpcomingCues();
            this._syncHud();

            if (this.saveData.soundEnabled) {
                this.audio.startMusic(lvl.id, lvl.bpm);
            } else {
                this.audio.stopMusic();
            }
        }

        togglePause(forceState) {
            if (!this.state.running || this.state.ended) return;
            const nextPaused = typeof forceState === 'boolean' ? forceState : !this.state.paused;
            this.state.paused = nextPaused;
            this.dom.pauseOverlay.classList.toggle('hidden', !nextPaused);

            if (nextPaused) {
                this.audio.stopMusic();
            } else if (this.saveData.soundEnabled) {
                this.audio.startMusic(this.state.level.id, this.state.level.bpm);
            }
        }

        /* ----------------------------------------------------------------------
           RHYTHM SCHEDULER & INPUT EVALUATION
           ---------------------------------------------------------------------- */
        _seedUpcomingCues() {
            const s = this.state;
            const lvl = s.level;
            const beatSec = 60 / lvl.bpm;
            const currentBeat = s.songTimeSec / beatSec;
            const horizonBeat = currentBeat + lvl.cueTravelBeats + 3.0;

            while (s.nextCueBeat <= horizonBeat) {
                const pat = lvl.pattern[s.patternCursor % lvl.pattern.length];
                const targetTimeSec = s.nextCueBeat * beatSec;

                // Determine if we insert a hazard cue (Level 2+) before regular cue
                const shouldSpawnHazard =
                    lvl.hasHazards &&
                    s.patternCursor > 1 &&
                    Math.random() < lvl.hazardChance &&
                    s.cues.every((c) => Math.abs(c.targetTimeSec - targetTimeSec) > 0.35);

                if (shouldSpawnHazard) {
                    s.cues.push({
                        id: s.nextCueId++,
                        key: pat.key,
                        targetTimeSec,
                        isHazard: true,
                        isBonus: false,
                        tip: '⚠ HAZARD CUE! Do NOT press any key!',
                        resolved: false
                    });
                    s.nextCueBeat += 1.0;
                    continue;
                }

                const isServeStep = pat.key === 'SPACE';
                const isBonus = !isServeStep && lvl.hasBonusCues && Math.random() < lvl.bonusChance;

                s.cues.push({
                    id: s.nextCueId++,
                    key: pat.key,
                    targetTimeSec,
                    isHazard: false,
                    isBonus,
                    tip: pat.tip || '',
                    resolved: false
                });

                s.patternCursor += 1;
                s.nextCueBeat += pat.beatsAfter;
            }
        }

        _handleCookingKeyPress(keyName) {
            const s = this.state;
            const lvl = s.level;
            const beatSec = 60 / lvl.bpm;

            // Find closest unresolved cue within generous evaluation range
            let candidate = null;
            let bestAbsDiff = Infinity;
            const maxSearchSec = lvl.goodWindowSec + 0.16;

            for (const cue of s.cues) {
                if (cue.resolved) continue;
                const diff = Math.abs(cue.targetTimeSec - s.songTimeSec);
                if (diff <= maxSearchSec && diff < bestAbsDiff) {
                    bestAbsDiff = diff;
                    candidate = cue;
                }
            }

            this.state.targetPulse = 1;

            // No cue nearby -> off-beat wrong input penalty
            if (!candidate) {
                this._registerMistake('OFF BEAT!', '#EF5D6C', lvl.wrongKeyDamage);
                this.audio.playActionSfx(keyName, 'MISS');
                return;
            }

            // Hitting a Hazard cue is a mistake
            if (candidate.isHazard) {
                candidate.resolved = true;
                this._registerMistake('HAZARD HIT!', '#9333EA', lvl.missDamage);
                this.audio.playActionSfx(keyName, 'MISS');
                return;
            }

            // Wrong key pressed for this cue
            if (candidate.key !== keyName) {
                candidate.resolved = true;
                this._registerMistake(`WRONG KEY! (${candidate.key})`, '#EF5D6C', lvl.wrongKeyDamage);
                this.audio.playActionSfx(keyName, 'MISS');
                return;
            }

            // Evaluate timing accuracy
            if (bestAbsDiff <= lvl.perfectWindowSec) {
                candidate.resolved = true;
                this._registerHit(candidate, 'PERFECT', beatSec);
            } else if (bestAbsDiff <= lvl.goodWindowSec) {
                candidate.resolved = true;
                this._registerHit(candidate, 'GOOD', beatSec);
            } else {
                candidate.resolved = true;
                this._registerMistake('TOO EARLY!', '#EF5D6C', lvl.wrongKeyDamage);
                this.audio.playActionSfx(keyName, 'MISS');
            }
        }

        _registerHit(cue, judgment) {
            const s = this.state;
            const lvl = s.level;

            s.combo += 1;
            if (s.combo > s.maxCombo) s.maxCombo = s.combo;

            const base = judgment === 'PERFECT' ? (cue.isBonus ? 200 : 100) : 50;
            const comboBonus = judgment === 'PERFECT' ? s.combo * 15 : s.combo * 5;
            const gained = base + comboBonus;

            s.score += gained;
            s.completedSteps += 1;

            if (judgment === 'PERFECT') {
                s.perfectHits += 1;
                s.health = Math.min(lvl.maxHealth, s.health + 2);
            } else {
                s.goodHits += 1;
            }

            // Cool down pan burn timer on successful action
            if (lvl.hasBurnTimer) {
                s.burnTimerSec = Math.min(lvl.burnDurationSec, s.burnTimerSec + 4.5);
            }

            if (cue.tip) {
                s.lastTip = cue.tip;
            }

            // Trigger chef animation & particles
            s.chefAction = KEY_CONFIG[cue.key].action;
            s.chefActionTimer = 0.42;
            if (cue.key === 'F') {
                s.pancakeFlipY = 1;
            }

            const color = judgment === 'PERFECT' ? '#34B876' : '#F59E0B';
            const label = cue.isBonus && judgment === 'PERFECT'
                ? `★ BONUS PERFECT! +${gained}`
                : `${judgment}! +${gained}`;

            this._spawnPopup(220, 520, label, color);
            this._spawnParticles(220, 585, color, judgment === 'PERFECT' ? 16 : 9);
            this._spawnParticles(640, 320, KEY_CONFIG[cue.key].color, 10);
            this.audio.playActionSfx(cue.key, judgment);

            // Check victory condition
            if (s.completedSteps >= lvl.requiredSteps) {
                this._finishLevel(true, `Served ${lvl.dish} with ${s.perfectHits} Perfect hits!`);
            }
        }

        _registerMistake(label, color, damage) {
            const s = this.state;
            const lvl = s.level;

            s.combo = 0;
            s.missedBeats += 1;
            s.health = Math.max(0, s.health - damage);
            s.chefAction = 'MISS';
            s.chefActionTimer = 0.45;

            this._spawnPopup(220, 520, label, color);
            this._spawnParticles(220, 585, '#EF5D6C', 8);

            if (s.health <= 0) {
                this._finishLevel(false, 'Your kitchen health dropped to zero!');
            } else if (s.missedBeats >= lvl.maxMistakes) {
                this._finishLevel(false, `Exceeded the ${lvl.maxMistakes}-mistake limit!`);
            }
        }

        _finishLevel(won, reason) {
            const s = this.state;
            const lvl = s.level;

            s.ended = true;
            s.running = false;
            this.audio.stopMusic();

            if (won) {
                // Time bonus on win
                s.score += Math.floor(s.timeRemainingSec) * 5;
                this.audio.playVictory();
            } else {
                this.audio.playDefeat();
            }

            // Persist best score and unlock next level
            let newlyUnlocked = false;
            if (s.score > this.saveData.bestScore) {
                this.saveData.bestScore = s.score;
            }
            if (s.score > (this.saveData.levelBestScores[lvl.id] || 0)) {
                this.saveData.levelBestScores[lvl.id] = s.score;
            }
            if (won && lvl.id >= this.saveData.unlockedLevel && lvl.id < 4) {
                this.saveData.unlockedLevel = lvl.id + 1;
                newlyUnlocked = true;
            }
            StorageManager.save(this.saveData);
            this._syncHud();

            // Calculate star rating
            let stars = '☆☆☆';
            if (won) {
                const totalJudged = Math.max(1, s.perfectHits + s.goodHits + s.missedBeats);
                const accuracy = (s.perfectHits + s.goodHits * 0.6) / totalJudged;
                if (accuracy >= 0.85 && s.missedBeats <= 1) stars = '★★★';
                else if (accuracy >= 0.6) stars = '★★☆';
                else stars = '★☆☆';
            }

            this.dom.resultBadge.textContent = won ? '★ SERVICE COMPLETE ★' : '✕ SERVICE FAILED';
            this.dom.resultTitle.textContent = won ? 'ORDER UP!' : 'KITCHEN BURNOUT!';
            this.dom.resultReason.textContent = reason;
            this.dom.resultStars.textContent = stars;
            this.dom.resScore.textContent = String(s.score);
            this.dom.resBest.textContent = String(this.saveData.levelBestScores[lvl.id] || s.score);
            this.dom.resCombo.textContent = `${s.maxCombo}x`;
            this.dom.resPerfect.textContent = String(s.perfectHits);
            this.dom.resGood.textContent = String(s.goodHits);
            this.dom.resMiss.textContent = String(s.missedBeats);

            this.dom.unlockNotice.classList.toggle('hidden', !newlyUnlocked);
            this.dom.nextLevelBtn.classList.toggle('hidden', !(won && lvl.id < 4));
            this.dom.resultOverlay.classList.remove('hidden');
        }

        /* ----------------------------------------------------------------------
           UPDATE & SIMULATION LOOP
           ---------------------------------------------------------------------- */
        _loop(nowMs) {
            const dt = Math.min(0.05, Math.max(0, (nowMs - this.lastFrameMs) / 1000));
            this.lastFrameMs = nowMs;

            if (this.state.screen === 'game') {
                if (this.state.running && !this.state.paused && !this.state.ended) {
                    this._update(dt);
                }
                this._render();
            }

            requestAnimationFrame((ts) => this._loop(ts));
        }

        _update(dt) {
            const s = this.state;
            const lvl = s.level;

            s.songTimeSec += dt;
            s.timeRemainingSec = Math.max(0, s.timeRemainingSec - dt);
            if (s.timeRemainingSec <= 0) {
                this._finishLevel(false, 'Time ran out before the order was served!');
                return;
            }

            // Food-burning countdown (Levels 2-4)
            if (lvl.hasBurnTimer) {
                s.burnTimerSec -= dt;
                if (s.burnTimerSec <= 0) {
                    s.burnTimerSec = Math.max(6, lvl.burnDurationSec * 0.75);
                    s.score = Math.max(0, s.score - 100);
                    this._registerMistake('FOOD BURNED! -100', '#DC2626', 20);
                    if (s.ended) return;
                }
            }

            // Moving obstacle patrol (Levels 2-4)
            if (lvl.hasObstacles) {
                const speed = 120 + lvl.id * 45;
                s.obstacleX += s.obstacleDir * speed * dt;
                if (s.obstacleX > 980) {
                    s.obstacleX = 980;
                    s.obstacleDir = -1;
                } else if (s.obstacleX < 300) {
                    s.obstacleX = 300;
                    s.obstacleDir = 1;
                }
            }

            // Update chef timers & flip animation
            if (s.chefActionTimer > 0) {
                s.chefActionTimer -= dt;
                if (s.chefActionTimer <= 0) {
                    s.chefAction = 'IDLE';
                }
            }
            if (s.pancakeFlipY > 0) {
                s.pancakeFlipY = Math.max(0, s.pancakeFlipY - dt * 2.4);
            }
            if (s.targetPulse > 0) {
                s.targetPulse = Math.max(0, s.targetPulse - dt * 4.5);
            }

            // Expire missed cues that passed the target zone
            for (const cue of s.cues) {
                if (cue.resolved) continue;
                if (s.songTimeSec - cue.targetTimeSec > lvl.goodWindowSec) {
                    cue.resolved = true;
                    if (cue.isHazard) {
                        // Dodged hazard successfully!
                        s.score += 25;
                        this._spawnPopup(220, 520, 'DODGED! +25', '#9333EA');
                    } else {
                        this._registerMistake('MISS!', '#EF5D6C', lvl.missDamage);
                        this.audio.playActionSfx(cue.key, 'MISS');
                        if (s.ended) return;
                    }
                }
            }

            // Clean old resolved cues & refill horizon
            s.cues = s.cues.filter((c) => s.songTimeSec - c.targetTimeSec < 1.2);
            this._seedUpcomingCues();

            // Update particles & popups
            s.particles.forEach((p) => {
                p.x += p.vx * dt;
                p.y += p.vy * dt;
                p.vy += 260 * dt;
                p.life -= dt;
            });
            s.particles = s.particles.filter((p) => p.life > 0);

            s.popups.forEach((pop) => {
                pop.y -= 42 * dt;
                pop.life -= dt;
            });
            s.popups = s.popups.filter((pop) => pop.life > 0);

            this._syncHud();
        }

        _spawnPopup(x, y, text, color) {
            this.state.popups.push({ x, y, text, color, life: 0.85, maxLife: 0.85 });
        }

        _spawnParticles(x, y, color, count) {
            for (let i = 0; i < count; i += 1) {
                const angle = (Math.PI * 2 * i) / count + Math.random() * 0.4;
                const speed = 70 + Math.random() * 140;
                this.state.particles.push({
                    x,
                    y,
                    vx: Math.cos(angle) * speed,
                    vy: Math.sin(angle) * speed - 90,
                    r: 3 + Math.random() * 4,
                    color,
                    life: 0.55 + Math.random() * 0.25
                });
            }
        }

        _syncHud() {
            const s = this.state;
            const lvl = s.level;

            this.dom.hudDifficulty.textContent = lvl.difficulty.toUpperCase();
            this.dom.hudLevelTitle.textContent = `LV ${lvl.id} · ${lvl.title}`;
            this.dom.hudDishName.textContent = lvl.dish;

            const secs = Math.ceil(s.timeRemainingSec);
            const mins = Math.floor(secs / 60);
            const rem = secs % 60;
            this.dom.hudTimer.textContent = `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;

            const hpPct = Math.max(0, Math.round((s.health / lvl.maxHealth) * 100));
            this.dom.hudHealthText.textContent = `${hpPct}%`;
            this.dom.hudHealthBar.style.width = `${hpPct}%`;

            const progPct = Math.min(100, Math.round((s.completedSteps / lvl.requiredSteps) * 100));
            this.dom.hudProgressText.textContent = `${s.completedSteps} / ${lvl.requiredSteps}`;
            this.dom.hudProgressBar.style.width = `${progPct}%`;

            this.dom.hudScore.textContent = String(s.score);
            this.dom.hudCombo.textContent = `${s.combo}x`;
            this.dom.hudPerfect.textContent = String(s.perfectHits);
            this.dom.hudGood.textContent = String(s.goodHits);
            this.dom.hudMiss.textContent = String(s.missedBeats);
        }

        /* ----------------------------------------------------------------------
           HTML5 CANVAS RENDERER (1280 x 680)
           ---------------------------------------------------------------------- */
        _render() {
            const ctx = this.ctx;
            const W = this.canvas.width;
            const H = this.canvas.height;
            const s = this.state;
            const lvl = s.level;
            const beatSec = 60 / lvl.bpm;
            const beatFloat = s.songTimeSec / beatSec;
            const beatPulse = Math.max(0, 1 - (beatFloat - Math.floor(beatFloat)) * 2.2);

            ctx.clearRect(0, 0, W, H);

            this._drawKitchenBackground(ctx, W, H, beatPulse, lvl);
            this._drawKitchenStations(ctx, beatPulse, s);
            this._drawChefCharacter(ctx, beatPulse, s);
            if (lvl.hasObstacles) {
                this._drawMovingObstacle(ctx, s);
            }
            this._drawStageCallouts(ctx, W, s);
            this._drawRhythmTrack(ctx, W, H, beatFloat, beatPulse, s);
            this._drawParticlesAndPopups(ctx, s);
        }

        _drawKitchenBackground(ctx, W, H, beatPulse, lvl) {
            // Warm bistro upper wall
            const wallGrad = ctx.createLinearGradient(0, 0, 0, 420);
            wallGrad.addColorStop(0, '#FFEBF0');
            wallGrad.addColorStop(1, '#FFF6EA');
            ctx.fillStyle = wallGrad;
            ctx.fillRect(0, 0, W, 420);

            // Subtle vertical wallpaper stripes
            ctx.fillStyle = 'rgba(239, 93, 108, 0.06)';
            for (let x = 0; x < W; x += 64) {
                ctx.fillRect(x, 0, 32, 420);
            }

            // Mint lower wainscoting
            ctx.fillStyle = '#CFEFD9';
            ctx.fillRect(0, 290, W, 140);
            ctx.fillStyle = '#FFFFFF';
            ctx.fillRect(0, 284, W, 8);

            // Arched restaurant window
            ctx.save();
            ctx.fillStyle = lvl.id >= 3 ? '#3A234E' : '#CDE8FF';
            ctx.beginPath();
            ctx.roundRect(470, 56, 340, 210, [170, 170, 14, 14]);
            ctx.fill();
            ctx.lineWidth = 8;
            ctx.strokeStyle = '#FFFDF9';
            ctx.stroke();

            // Sun / Moon & clouds inside window
            ctx.fillStyle = lvl.id >= 3 ? '#FFD166' : '#FFF1A8';
            ctx.beginPath();
            ctx.arc(730, 122, 26 + beatPulse * 3, 0, Math.PI * 2);
            ctx.fill();

            // Window mullions
            ctx.fillStyle = '#FFFDF9';
            ctx.fillRect(637, 56, 6, 210);
            ctx.fillRect(470, 166, 340, 6);
            ctx.restore();

            // Fairy lights along top beam
            ctx.fillStyle = '#9C6644';
            ctx.fillRect(0, 0, W, 24);
            for (let x = 50; x < W; x += 95) {
                const glow = (Math.floor(x / 95) % 2 === 0) ? beatPulse : 1 - beatPulse * 0.5;
                ctx.fillStyle = `rgba(255, 209, 102, ${0.45 + glow * 0.55})`;
                ctx.beginPath();
                ctx.arc(x, 32, 8 + glow * 2, 0, Math.PI * 2);
                ctx.fill();
            }

            // Ingredient shelves left & right
            [85, 920].forEach((sx) => {
                ctx.fillStyle = '#C48750';
                ctx.fillRect(sx, 145, 260, 14);
                ctx.fillStyle = '#8F5A30';
                ctx.fillRect(sx, 159, 260, 4);

                // Spice & jam jars
                const jarColors = ['#EF5D6C', '#FFD166', '#6C7AF2', '#52C488'];
                jarColors.forEach((col, i) => {
                    const jx = sx + 22 + i * 60;
                    ctx.fillStyle = '#FFFFFF';
                    ctx.beginPath();
                    ctx.roundRect(jx, 102, 34, 43, 7);
                    ctx.fill();
                    ctx.fillStyle = col;
                    ctx.fillRect(jx + 4, 118, 26, 23);
                    ctx.fillStyle = '#D99B66';
                    ctx.fillRect(jx + 3, 96, 28, 8);
                });
            });

            // Floor
            ctx.fillStyle = '#DFAA72';
            ctx.fillRect(0, 420, W, H - 420);
        }

        _drawKitchenStations(ctx, beatPulse, s) {
            // Main Rosewood Kitchen Counter
            ctx.fillStyle = '#A8643B';
            ctx.fillRect(70, 340, 1140, 22);
            ctx.fillStyle = '#7A4222';
            ctx.fillRect(90, 362, 1100, 145);

            // 1. Chopping Board (Left)
            ctx.fillStyle = '#F6D3A5';
            ctx.beginPath();
            ctx.roundRect(140, 322, 175, 22, 8);
            ctx.fill();
            ctx.strokeStyle = '#9B6435';
            ctx.lineWidth = 2;
            ctx.stroke();
            // Fresh strawberries / herbs on board
            ctx.fillStyle = '#EF5D6C';
            ctx.beginPath();
            ctx.arc(195, 318, 9, 0, Math.PI * 2);
            ctx.arc(220, 318, 9, 0, Math.PI * 2);
            ctx.fill();

            // 2. Mixing Bowl (Center-Left)
            ctx.fillStyle = '#6C7AF2';
            ctx.beginPath();
            ctx.arc(395, 318, 34, 0, Math.PI);
            ctx.fill();
            ctx.fillStyle = '#FFF2D6';
            ctx.fillRect(365, 313, 60, 6);

            // 3. Pink Stove & Skillet (Center-Right)
            ctx.fillStyle = '#F598AC';
            ctx.beginPath();
            ctx.roundRect(720, 348, 210, 156, 12);
            ctx.fill();
            ctx.strokeStyle = '#C93A4B';
            ctx.lineWidth = 3;
            ctx.stroke();

            // Oven glow
            ctx.fillStyle = `rgba(255, 195, 95, ${0.65 + beatPulse * 0.25})`;
            ctx.beginPath();
            ctx.roundRect(755, 392, 140, 82, 10);
            ctx.fill();

            // Frying pan & cooking food evolving with progress
            ctx.fillStyle = '#3C3744';
            ctx.fillRect(760, 325, 115, 15);
            ctx.fillRect(875, 328, 48, 7);

            const prog = s.completedSteps / Math.max(1, s.level.requiredSteps);
            const flipOffset = Math.sin(s.pancakeFlipY * Math.PI) * 78;
            ctx.fillStyle = prog >= 0.6 ? '#E8A838' : '#F8C977';
            ctx.beginPath();
            ctx.ellipse(818, 321 - flipOffset, 38, 10, 0, 0, Math.PI * 2);
            ctx.fill();

            // Dual-burner second pan in Level 4
            if (s.level.id === 4) {
                ctx.fillStyle = '#3C3744';
                ctx.fillRect(940, 326, 75, 13);
                ctx.fillStyle = '#EF5D6C';
                ctx.beginPath();
                ctx.arc(977, 322, 12 + beatPulse * 2, 0, Math.PI * 2);
                ctx.fill();
            }

            // 4. Serving Pass & Plated Dish (Right)
            ctx.fillStyle = '#FFFFFF';
            ctx.beginPath();
            ctx.ellipse(1090, 333, 54, 13, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#E8C089';
            ctx.lineWidth = 3;
            ctx.stroke();

            if (prog > 0.2) {
                ctx.fillStyle = prog >= 0.85 ? '#FFD166' : '#F4B860';
                ctx.beginPath();
                ctx.ellipse(1090, 327, 32, 10, 0, 0, Math.PI * 2);
                ctx.fill();
            }
            if (prog >= 0.85) {
                ctx.fillStyle = '#EF5D6C';
                ctx.beginPath();
                ctx.arc(1090, 316, 7, 0, Math.PI * 2);
                ctx.fill();
            }
        }

        _drawChefCharacter(ctx, beatPulse, s) {
            const cx = 610;
            const bob = Math.sin(s.songTimeSec * 4) * 3 - beatPulse * 5;
            const cy = 285 + bob;
            const blink = Math.sin(s.songTimeSec * 1.4) > 0.96;

            ctx.save();
            ctx.translate(cx, cy);

            if (s.chefAction === 'MISS') {
                ctx.rotate(Math.sin(s.songTimeSec * 36) * 0.08);
            } else if (s.chefAction !== 'IDLE') {
                ctx.scale(1.04, 0.97);
            }

            // Chef coat & pink apron
            ctx.fillStyle = '#FFFFFF';
            ctx.beginPath();
            ctx.roundRect(-42, -10, 84, 85, 18);
            ctx.fill();
            ctx.strokeStyle = '#38252B';
            ctx.lineWidth = 3;
            ctx.stroke();

            // Pastel pink apron
            ctx.fillStyle = '#F6B6C8';
            ctx.beginPath();
            ctx.roundRect(-28, 8, 56, 66, 10);
            ctx.fill();

            // Head
            ctx.fillStyle = '#FFE4D4';
            ctx.beginPath();
            ctx.arc(0, -45, 36, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();

            // Chocolate-brown hair
            ctx.fillStyle = '#5B3424';
            ctx.beginPath();
            ctx.arc(0, -56, 37, Math.PI, Math.PI * 2);
            ctx.fill();

            // Chef Toque Hat
            ctx.fillStyle = '#FFFFFF';
            ctx.beginPath();
            ctx.roundRect(-28, -96, 56, 28, 8);
            ctx.fill();
            ctx.stroke();
            ctx.beginPath();
            ctx.arc(-15, -102, 16, 0, Math.PI * 2);
            ctx.arc(0, -108, 19, 0, Math.PI * 2);
            ctx.arc(15, -102, 16, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();

            // Eyes & expression
            ctx.fillStyle = '#38252B';
            if (blink) {
                ctx.fillRect(-17, -45, 10, 3);
                ctx.fillRect(7, -45, 10, 3);
            } else if (s.chefAction === 'MISS') {
                ctx.font = 'bold 16px Fredoka, sans-serif';
                ctx.fillText('>', -18, -40);
                ctx.fillText('<', 7, -40);
            } else {
                ctx.beginPath();
                ctx.arc(-12, -45, 4.5, 0, Math.PI * 2);
                ctx.arc(12, -45, 4.5, 0, Math.PI * 2);
                ctx.fill();
            }

            // Blush & smile
            ctx.fillStyle = 'rgba(239, 93, 108, 0.4)';
            ctx.beginPath();
            ctx.ellipse(-20, -35, 6, 3.5, 0, 0, Math.PI * 2);
            ctx.ellipse(20, -35, 6, 3.5, 0, 0, Math.PI * 2);
            ctx.fill();

            ctx.strokeStyle = '#C93A4B';
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            if (s.chefAction === 'MISS') {
                ctx.arc(0, -26, 6, Math.PI, Math.PI * 2);
            } else {
                ctx.arc(0, -33, 8, 0.1 * Math.PI, 0.9 * Math.PI);
            }
            ctx.stroke();

            // Action tool prop
            if (s.chefAction !== 'IDLE' && s.chefAction !== 'MISS') {
                ctx.fillStyle = '#FFD166';
                ctx.beginPath();
                ctx.roundRect(38, -22, 48, 22, 10);
                ctx.fill();
                ctx.fillStyle = '#2E181E';
                ctx.font = 'bold 12px Fredoka, sans-serif';
                ctx.textAlign = 'center';
                ctx.fillText(s.chefAction, 62, -7);
            }

            ctx.restore();
        }

        _drawMovingObstacle(ctx, s) {
            const x = s.obstacleX;
            // Moving stainless rush-hour cart along the middle kitchen pass
            ctx.save();
            ctx.fillStyle = 'rgba(71, 85, 105, 0.9)';
            ctx.beginPath();
            ctx.roundRect(x - 42, 418, 84, 52, 10);
            ctx.fill();
            ctx.strokeStyle = '#CBD5E1';
            ctx.lineWidth = 3;
            ctx.stroke();

            ctx.fillStyle = '#FFD166';
            ctx.font = 'bold 12px Fredoka, sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('RUSH CART', x, 448);

            // Wheels
            ctx.fillStyle = '#1E293B';
            ctx.beginPath();
            ctx.arc(x - 24, 474, 7, 0, Math.PI * 2);
            ctx.arc(x + 24, 474, 7, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }

        _drawStageCallouts(ctx, W, s) {
            const lvl = s.level;

            // Instruction banner at top-center of canvas
            ctx.save();
            ctx.fillStyle = 'rgba(46, 24, 30, 0.84)';
            ctx.beginPath();
            ctx.roundRect(W / 2 - 290, 14, 580, 38, 19);
            ctx.fill();
            ctx.fillStyle = '#FFF8EE';
            ctx.font = '700 15px Nunito, sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(s.lastTip, W / 2, 38);
            ctx.restore();

            // Burn countdown gauge (Levels 2-4)
            if (lvl.hasBurnTimer) {
                const ratio = Math.max(0, Math.min(1, s.burnTimerSec / lvl.burnDurationSec));
                const bx = 945;
                const by = 18;
                ctx.save();
                ctx.fillStyle = 'rgba(46, 24, 30, 0.88)';
                ctx.beginPath();
                ctx.roundRect(bx, by, 305, 44, 14);
                ctx.fill();

                ctx.fillStyle = ratio < 0.35 ? '#FCA5A5' : '#FFD166';
                ctx.font = '700 13px Fredoka, sans-serif';
                ctx.fillText(`🔥 PAN BURN TIMER: ${s.burnTimerSec.toFixed(1)}s`, bx + 14, by + 18);

                ctx.fillStyle = '#4A2B33';
                ctx.beginPath();
                ctx.roundRect(bx + 14, by + 26, 277, 10, 5);
                ctx.fill();

                ctx.fillStyle = ratio < 0.35 ? '#EF4444' : '#34B876';
                ctx.beginPath();
                ctx.roundRect(bx + 14, by + 26, 277 * ratio, 10, 5);
                ctx.fill();
                ctx.restore();
            }

            // Level 4 Mistake limit pill
            if (lvl.maxMistakes < 20) {
                const left = Math.max(0, lvl.maxMistakes - s.missedBeats);
                ctx.save();
                ctx.fillStyle = 'rgba(109, 50, 168, 0.9)';
                ctx.beginPath();
                ctx.roundRect(28, 18, 230, 38, 14);
                ctx.fill();
                ctx.fillStyle = '#FFFDF9';
                ctx.font = '700 14px Fredoka, sans-serif';
                ctx.fillText(`⚡ BOSS MISTAKES LEFT: ${left}`, 44, 42);
                ctx.restore();
            }
        }

        _drawRhythmTrack(ctx, W, H, beatFloat, beatPulse, s) {
            const lvl = s.level;
            const trackY = 535;
            const trackH = 122;
            const targetX = 220;
            const spawnX = 1220;
            const laneCenterY = trackY + trackH / 2;

            // Rhythm highway panel
            ctx.save();
            ctx.fillStyle = 'rgba(34, 15, 22, 0.92)';
            ctx.beginPath();
            ctx.roundRect(24, trackY, W - 48, trackH, 24);
            ctx.fill();
            ctx.lineWidth = 3;
            ctx.strokeStyle = '#FFD166';
            ctx.stroke();

            // Guide rails
            ctx.strokeStyle = 'rgba(255, 248, 238, 0.16)';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(targetX, laneCenterY);
            ctx.lineTo(spawnX, laneCenterY);
            ctx.stroke();

            // Beat tick lines moving with music
            const beatSec = 60 / lvl.bpm;
            const pxPerSec = (spawnX - targetX) / (lvl.cueTravelBeats * beatSec);
            const firstBeat = Math.floor(beatFloat);
            for (let b = firstBeat; b <= firstBeat + 6; b += 1) {
                const bx = targetX + (b * beatSec - s.songTimeSec) * pxPerSec;
                if (bx >= targetX && bx <= spawnX) {
                    ctx.strokeStyle = 'rgba(255, 209, 102, 0.18)';
                    ctx.beginPath();
                    ctx.moveTo(bx, trackY + 18);
                    ctx.lineTo(bx, trackY + trackH - 18);
                    ctx.stroke();
                }
            }

            // Target Timing Zone
            const targetRadius = 38 + beatPulse * 4 + s.targetPulse * 8;
            ctx.fillStyle = 'rgba(255, 209, 102, 0.24)';
            ctx.beginPath();
            ctx.arc(targetX, laneCenterY, targetRadius, 0, Math.PI * 2);
            ctx.fill();
            ctx.lineWidth = 4;
            ctx.strokeStyle = '#FFD166';
            ctx.stroke();

            ctx.fillStyle = '#FFF8EE';
            ctx.font = '700 11px Fredoka, sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('HIT ZONE', targetX, trackY + trackH - 10);

            // Moving Beat Cues
            for (const cue of s.cues) {
                if (cue.resolved) continue;
                const timeDiff = cue.targetTimeSec - s.songTimeSec;
                const cx = targetX + timeDiff * pxPerSec;
                if (cx < targetX - 70 || cx > spawnX + 50) continue;

                const cfg = KEY_CONFIG[cue.key];
                const radius = cue.key === 'SPACE' ? 31 : 27;

                // Halo for Bonus or Hazard
                if (cue.isBonus) {
                    ctx.fillStyle = 'rgba(255, 209, 102, 0.4)';
                    ctx.beginPath();
                    ctx.arc(cx, laneCenterY, radius + 9, 0, Math.PI * 2);
                    ctx.fill();
                } else if (cue.isHazard) {
                    ctx.fillStyle = 'rgba(147, 51, 234, 0.35)';
                    ctx.beginPath();
                    ctx.arc(cx, laneCenterY, radius + 9, 0, Math.PI * 2);
                    ctx.fill();
                }

                ctx.fillStyle = cue.isHazard ? '#6B21A8' : cfg.color;
                ctx.beginPath();
                ctx.arc(cx, laneCenterY, radius, 0, Math.PI * 2);
                ctx.fill();
                ctx.lineWidth = 3;
                ctx.strokeStyle = cue.isBonus ? '#FFD166' : '#FFFFFF';
                ctx.stroke();

                ctx.fillStyle = '#FFFFFF';
                ctx.textAlign = 'center';
                ctx.font = cue.key === 'SPACE' && !cue.isHazard
                    ? '700 12px Fredoka, sans-serif'
                    : '700 17px Fredoka, sans-serif';
                ctx.fillText(cue.isHazard ? '⚠' : cfg.label, cx, laneCenterY + 4);

                ctx.font = '700 11px Nunito, sans-serif';
                ctx.fillStyle = '#FFF8EE';
                ctx.fillText(
                    cue.isHazard ? 'AVOID!' : cue.isBonus ? `★ ${cfg.action}` : cfg.action,
                    cx,
                    laneCenterY + radius + 14
                );
            }

            ctx.restore();
        }

        _drawParticlesAndPopups(ctx, s) {
            ctx.save();
            for (const p of s.particles) {
                ctx.globalAlpha = Math.max(0, p.life);
                ctx.fillStyle = p.color;
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
                ctx.fill();
            }

            for (const pop of s.popups) {
                ctx.globalAlpha = Math.max(0, pop.life / pop.maxLife);
                ctx.font = '700 22px Fredoka, sans-serif';
                ctx.textAlign = 'center';
                ctx.strokeStyle = '#FFFFFF';
                ctx.lineWidth = 4;
                ctx.strokeText(pop.text, pop.x, pop.y);
                ctx.fillStyle = pop.color;
                ctx.fillText(pop.text, pop.x, pop.y);
            }
            ctx.restore();
        }
    }

    window.addEventListener('DOMContentLoaded', () => {
        window.rhythmChefApp = new RhythmChefApp();
    });
})();
