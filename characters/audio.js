
/* =====================================
   RHYTHM CHEF - AUDIO SYSTEM
   File: js/audio.js
===================================== */

"use strict";

window.AudioSystem = {
    context: null,
    masterGain: null,
    musicGain: null,
    isReady: false,
    isPlaying: false,
    isMuted: false,
    timer: null,
    beatIndex: 0,
    nextBeatTime: 0,
    bpm: 110,

    // Musical notes for an original playful melody
    melody: [
        523.25, 659.25, 783.99, 659.25,
        587.33, 698.46, 880.00, 698.46,
        523.25, 659.25, 783.99, 987.77,
        880.00, 783.99, 659.25, 523.25
    ],

    // Chord notes
    chords: [
        [261.63, 329.63, 392.00],
        [220.00, 261.63, 329.63],
        [174.61, 220.00, 261.63],
        [196.00, 246.94, 293.66]
    ],

    init: function () {
        if (this.context) {
            return true;
        }

        const AudioContextClass =
            window.AudioContext || window.webkitAudioContext;

        if (!AudioContextClass) {
            console.warn("Web Audio API is not supported.");
            return false;
        }

        this.context = new AudioContextClass();

        this.masterGain = this.context.createGain();
        this.musicGain = this.context.createGain();

        this.masterGain.gain.value = 0.65;
        this.musicGain.gain.value = 0.18;

        this.musicGain.connect(this.masterGain);
        this.masterGain.connect(this.context.destination);

        this.isReady = true;
        return true;
    },

    resume: async function () {
        if (!this.init()) {
            return false;
        }

        if (this.context.state === "suspended") {
            await this.context.resume();
        }

        return true;
    },

    playTone: function (
        frequency,
        duration,
        volume,
        waveform,
        startTime
    ) {
        if (!this.isReady || this.isMuted) {
            return;
        }

        const oscillator = this.context.createOscillator();
        const gain = this.context.createGain();

        const start = startTime || this.context.currentTime;

        oscillator.type = waveform || "sine";
        oscillator.frequency.setValueAtTime(frequency, start);

        gain.gain.setValueAtTime(0.001, start);
        gain.gain.exponentialRampToValueAtTime(
            Math.max(0.001, volume),
            start + 0.02
        );

        gain.gain.exponentialRampToValueAtTime(
            0.001,
            start + duration
        );

        oscillator.connect(gain);
        gain.connect(this.masterGain);

        oscillator.start(start);
        oscillator.stop(start + duration + 0.03);
    },

    playMusic: async function () {
        const ready = await this.resume();

        if (!ready || this.isPlaying) {
            return;
        }

        this.isPlaying = true;
        this.beatIndex = 0;

        const beatDuration = 60 / this.bpm;
        this.nextBeatTime = this.context.currentTime + 0.05;

        const schedule = () => {
            if (!this.isPlaying || !this.context) {
                return;
            }

            while (
                this.nextBeatTime <
                this.context.currentTime + 0.15
            ) {
                this.scheduleBeat(this.nextBeatTime);

                this.nextBeatTime += beatDuration;
                this.beatIndex += 1;
            }

            this.timer = window.setTimeout(schedule, 25);
        };

        schedule();
    },

    scheduleBeat: function (time) {
        const beat = this.beatIndex % 4;
        const melodyNote =
            this.melody[this.beatIndex % this.melody.length];

        const chord =
            this.chords[
                Math.floor(this.beatIndex / 4) %
                this.chords.length
            ];

        // Soft piano-like melody
        this.playTone(
            melodyNote,
            0.28,
            0.13,
            "triangle",
            time
        );

        // Gentle chord accompaniment
        if (beat === 0) {
            chord.forEach((frequency) => {
                this.playTone(
                    frequency,
                    0.65,
                    0.045,
                    "sine",
                    time
                );
            });
        }

        // Light marimba-style accent
        if (beat === 1 || beat === 3) {
            this.playTone(
                melodyNote * 2,
                0.12,
                0.035,
                "sine",
                time
            );
        }

        // Low rhythmic pulse
        if (beat === 0 || beat === 2) {
            this.playTone(
                130.81,
                0.12,
                0.045,
                "sine",
                time
            );
        }
    },

    stopMusic: function () {
        this.isPlaying = false;

        if (this.timer !== null) {
            window.clearTimeout(this.timer);
            this.timer = null;
        }
    },

    toggleMute: function () {
        this.isMuted = !this.isMuted;

        if (this.masterGain && this.context) {
            this.masterGain.gain.setTargetAtTime(
                this.isMuted ? 0 : 0.65,
                this.context.currentTime,
                0.03
            );
        }

        return this.isMuted;
    },

    playPerfect: function () {
        if (!this.isReady) return;

        this.playTone(783.99, 0.15, 0.12, "sine");
        this.playTone(1046.50, 0.22, 0.10, "sine",
            this.context.currentTime + 0.1);
    },

    playGood: function () {
        if (!this.isReady) return;

        this.playTone(659.25, 0.18, 0.09, "triangle");
    },

    playMiss: function () {
        if (!this.isReady) return;

        this.playTone(220, 0.2, 0.08, "sawtooth");
    },

    playCollect: function () {
        if (!this.isReady) return;

        this.playTone(659.25, 0.12, 0.09, "sine");
        this.playTone(
            880,
            0.16,
            0.09,
            "sine",
            this.context.currentTime + 0.1
        );
    },

    playClick: function () {
        if (!this.isReady) return;

        this.playTone(440, 0.07, 0.045, "triangle");
    }
};


/* =====================================
   MUSIC BUTTON
===================================== */

document.addEventListener("DOMContentLoaded", function () {
    const musicButton = document.getElementById("music-toggle");

    if (!musicButton) {
        return;
    }

    musicButton.addEventListener("click", async function () {
        const muted = window.AudioSystem.toggleMute();

        musicButton.textContent = muted
            ? "Music: OFF"
            : "Music: ON";

        if (!muted && !window.AudioSystem.isPlaying) {
            await window.AudioSystem.playMusic();
        }
    });
});

console.log("RHYTHM CHEF: Audio system initialized.");
