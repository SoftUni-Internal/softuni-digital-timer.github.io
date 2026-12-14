// Christmas Easter egg: snow, a Santa hat on the logo and Santa flying by.
// Active 10–25 December every year. Force with ?xmas=true / ?xmas=false.

const SNOWFLAKES = 45;
const SNOW_COLORS = ['#a9cdf5', '#c7b5ee', '#9fe0d2'];
const SANTA_EVERY_MS = 45000;
const SANTA_FLIGHT_MS = 12000;

const HAT_SVG = `
<svg viewBox="0 0 124 100" xmlns="http://www.w3.org/2000/svg">
    <path d="M20 80 C26 40 54 10 84 14 C100 17 110 34 112 54 C102 42 94 38 86 42 C94 54 98 68 98 80 Z" fill="#d9232e"/>
    <path d="M86 42 C94 54 98 68 98 80 L80 80 C82 64 84 52 86 42 Z" fill="#b3141f"/>
    <rect x="8" y="72" width="102" height="24" rx="12" fill="#fff" stroke="#dfe5ee" stroke-width="2"/>
    <circle cx="112" cy="57" r="11" fill="#fff" stroke="#dfe5ee" stroke-width="2"/>
</svg>`;

const CSS = `
.xmas-layer { position: fixed; inset: 0; overflow: hidden; pointer-events: none; z-index: 40; }
.xmas-flake { position: absolute; top: -2em; user-select: none; animation: xmas-fall linear infinite; }
@keyframes xmas-fall {
    to { transform: translate(var(--drift), 110vh) rotate(360deg); }
}
.xmas-santa { position: absolute; left: 0; white-space: nowrap; font-size: clamp(2rem, 6vh, 4rem); line-height: 1; }
.xmas-santa > span { display: inline-block; animation: xmas-bob 1.6s ease-in-out infinite alternate; }
.xmas-santa .sleigh { position: relative; }
.xmas-santa .sleigh i { position: absolute; left: 0.1em; bottom: 0.45em; font-style: normal; font-size: 0.8em; }
@keyframes xmas-bob {
    from { transform: translateY(-0.2em) rotate(-3deg); }
    to { transform: translateY(0.2em) rotate(3deg); }
}
.header-logo.xmas { position: relative; }
.xmas-hat {
    position: absolute;
    left: 50%;
    top: 1em;
    height: calc((100% - 1em) * 0.3);
    transform: translate(-42%, -62%) rotate(12deg);
    transform-origin: 50% 100%;
    cursor: pointer;
    transition: transform 0.3s;
}
.xmas-hat:hover { transform: translate(-42%, -62%) rotate(-8deg); }
.xmas-hat svg { display: block; height: 100%; width: auto; filter: drop-shadow(0 2px 2px rgba(24, 21, 28, 0.25)); }
`;

function isXmasTime(date = new Date()) {
    const override = new URLSearchParams(location.search).get('xmas');
    if (override) { return override === 'true'; }

    return date.getMonth() === 11 && date.getDate() >= 10 && date.getDate() <= 25;
}

const rand = (min, max) => min + Math.random() * (max - min);

function letItSnow(layer) {
    for (let i = 0; i < SNOWFLAKES; i++) {
        const flake = document.createElement('span');
        const duration = rand(8, 20);
        flake.className = 'xmas-flake';
        flake.textContent = Math.random() < 0.5 ? '❄' : '❅';
        flake.style.cssText = `
            left: ${rand(0, 100)}vw;
            font-size: ${rand(0.7, 2)}em;
            color: ${SNOW_COLORS[i % SNOW_COLORS.length]};
            opacity: ${rand(0.5, 1)};
            --drift: ${rand(-10, 10)}vw;
            animation-duration: ${duration}s;
            animation-delay: ${-rand(0, duration)}s;`;
        layer.appendChild(flake);
    }
}

function flySanta(layer) {
    if (layer.querySelector('.xmas-santa')) { return; }

    const santa = document.createElement('div');
    santa.className = 'xmas-santa';
    santa.innerHTML = '<span>🦌🦌🦌<span class="sleigh">🛷<i>🎅</i></span>🎁</span>';
    santa.style.top = `${rand(1, 7)}vh`;
    layer.appendChild(santa);

    santa.animate(
        [{ transform: 'translateX(100vw)' }, { transform: 'translateX(-100%)' }],
        { duration: SANTA_FLIGHT_MS, easing: 'linear' }
    ).onfinish = () => santa.remove();
}

function putHatOnLogo(onClick) {
    const logo = document.querySelector('.header-logo');
    if (!logo) { return; }

    const hat = document.createElement('div');
    hat.className = 'xmas-hat';
    hat.title = 'Ho ho ho!';
    hat.innerHTML = HAT_SVG;
    hat.addEventListener('click', onClick);
    logo.classList.add('xmas');
    logo.appendChild(hat);
}

export function setupXmas() {
    if (!isXmasTime()) { return; }

    const style = document.createElement('style');
    style.textContent = CSS;
    document.head.appendChild(style);

    const layer = document.createElement('div');
    layer.className = 'xmas-layer';
    layer.setAttribute('aria-hidden', 'true');
    document.body.appendChild(layer);

    putHatOnLogo(() => flySanta(layer));

    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { return; }

    letItSnow(layer);
    setTimeout(() => flySanta(layer), 3000);
    setInterval(() => flySanta(layer), SANTA_EVERY_MS);
}
