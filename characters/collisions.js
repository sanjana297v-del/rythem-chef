
/* =====================================
   RHYTHM CHEF - COLLISION SYSTEM
   File: js/collisions.js
===================================== */

"use strict";

window.CollisionSystem = {

    // Kitchen movement boundaries
    boundaries: {
        minX: 2,
        maxX: 88
    },

    // Objects Aria should not walk through
    blockedStations: [
        "refrigerator",
        "chopping",
        "stove",
        "serving"
    ],

    getCharacterBounds: function (x) {
        const kitchen = document.getElementById("kitchen");
        const aria = document.getElementById("aria");

        if (!kitchen || !aria) return null;

        const kitchenRect = kitchen.getBoundingClientRect();

        const width = aria.offsetWidth;
        const height = aria.offsetHeight;

        const left = kitchenRect.left +
            (x / 100) * kitchenRect.width;

        const bottom = kitchenRect.bottom -
            kitchenRect.height * 0.08;

        return {
            left: left,
            right: left + width,
            top: bottom - height,
            bottom: bottom
        };
    },

    isStationBlocked: function (nextX) {
        const aria = document.getElementById("aria");

        if (!aria) return false;

        const currentX = GameState.player.x;

        const ariaWidthPercent =
            (aria.offsetWidth /
                aria.parentElement.offsetWidth) * 100;

        const characterLeft = nextX;
        const characterRight =
            nextX + ariaWidthPercent;

        const stations = document.querySelectorAll(
            ".station[data-station]"
        );

        for (const station of stations) {
            const stationLeft =
                station.offsetLeft /
                station.parentElement.offsetWidth * 100;

            const stationRight =
                stationLeft +
                station.offsetWidth /
                station.parentElement.offsetWidth * 100;

            const overlaps =
                characterRight > stationLeft &&
                characterLeft < stationRight;

            if (overlaps) {
                // Permit movement if already overlapping the same station.
                const alreadyOverlapping =
                    currentX + ariaWidthPercent > stationLeft &&
                    currentX < stationRight;

                if (!alreadyOverlapping) {
                    return true;
                }
            }
        }

        return false;
    },

    canMoveTo: function (nextX) {
        const minX = this.boundaries.minX;
        const maxX = this.boundaries.maxX;

        if (nextX < minX || nextX > maxX) {
            return false;
        }

        if (this.isStationBlocked(nextX)) {
            return false;
        }

        return true;
    },

    clampPosition: function (x) {
        return Math.max(
            this.boundaries.minX,
            Math.min(this.boundaries.maxX, x)
        );
    }
};

console.log("RHYTHM CHEF: Collision system loaded.");
