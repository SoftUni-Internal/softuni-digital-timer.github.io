import { elements } from './elements.js';

import {
    formatTimeContent,
    getMinutesToSet,
    parseQueryString,
} from './utils.js';

// The countdown is based on a wall-clock end time instead of counting frames,
// because browsers pause requestAnimationFrame (and throttle timers) in
// background tabs. Computing the remaining time from Date.now() keeps the
// timer accurate no matter how long the tab was hidden.
let intervalId = null;
let endTime = 0;

function readDisplayedSeconds() {
    return (Number(elements.time.minutes().textContent) * 60) + Number(elements.time.seconds().textContent);
}

function render(totalSeconds) {
    elements.time.minutes().textContent = formatTimeContent(Math.floor(totalSeconds / 60));
    elements.time.seconds().textContent = formatTimeContent(totalSeconds % 60);
}

function tick() {
    let remaining = Math.max(0, Math.ceil((endTime - Date.now()) / 1000));

    if (remaining === 0 && parseQueryString(location.search)?.prep) {
        remaining = getMinutesToSet() * 60;
        endTime = Date.now() + remaining * 1000;
    }

    render(remaining);
}

function start() {
    if (intervalId !== null) { return; }
    endTime = Date.now() + readDisplayedSeconds() * 1000;
    intervalId = setInterval(tick, 200);
    tick();
}

function stop() {
    if (intervalId === null) { return; }
    tick();
    clearInterval(intervalId);
    intervalId = null;
}

// Refresh immediately when the tab becomes visible again.
document.addEventListener('visibilitychange', () => {
    if (!document.hidden && intervalId !== null) { tick(); }
});

export const animationFrame = {
    startUpdateSeconds: start,
    stopUpdateSeconds: stop
};
