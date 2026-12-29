/* First-visit home intro: lets the FT logo draw, then lifts the curtain and hero entrance. */
(function () {
    'use strict';

    var root = document.documentElement;
    var overlay = document.querySelector('.home-intro');
    var PENDING = 'home-intro-pending';
    var LEAVING = 'home-intro-leaving';
    var MIN_VISIBLE = 1400;
    var READY_CAP = 2500;
    var FADE_FALLBACK = 420;
    var finished = false;
    var fadeTimer = 0;
    var startedAt = performance.now();

    if (!overlay || !root.classList.contains(PENDING)) return;

    var motionQuery = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;

    function clearFallback() {
        if (!window.__homeIntroFallback) return;
        window.clearTimeout(window.__homeIntroFallback);
        window.__homeIntroFallback = 0;
    }

    function finish() {
        if (finished) return;
        finished = true;
        clearFallback();
        if (fadeTimer) {
            window.clearTimeout(fadeTimer);
            fadeTimer = 0;
        }
        root.classList.remove(PENDING, LEAVING);
    }

    function reveal() {
        if (finished) return;
        if (!root.classList.contains(PENDING)) {
            finish();
            return;
        }
        if (motionQuery && motionQuery.matches) {
            finish();
            return;
        }

        root.classList.add(LEAVING);
        overlay.addEventListener('transitionend', function onEnd(event) {
            if (event.target !== overlay || event.propertyName !== 'opacity') return;
            overlay.removeEventListener('transitionend', onEnd);
            finish();
        });
        fadeTimer = window.setTimeout(finish, FADE_FALLBACK);
    }

    function waitForReady() {
        var checks = [];
        var loaded = new Promise(function (resolve) {
            if (document.readyState === 'complete') resolve();
            else window.addEventListener('load', resolve, { once: true });
        });
        checks.push(loaded);

        if (document.fonts && document.fonts.ready) {
            checks.push(document.fonts.ready.catch(function () { }));
        }

        var cap = new Promise(function (resolve) {
            window.setTimeout(resolve, READY_CAP);
        });

        return Promise.race([Promise.all(checks), cap]);
    }

    if (motionQuery && motionQuery.matches) {
        finish();
        return;
    }

    if (motionQuery) {
        var onMotionChange = function (event) {
            if (event.matches) finish();
        };
        if (motionQuery.addEventListener) motionQuery.addEventListener('change', onMotionChange);
        else if (motionQuery.addListener) motionQuery.addListener(onMotionChange);
    }

    window.addEventListener('pageshow', function (event) {
        if (event.persisted) finish();
    });

    var minimum = new Promise(function (resolve) {
        var elapsed = Math.max(0, performance.now() - startedAt);
        window.setTimeout(resolve, Math.max(0, MIN_VISIBLE - elapsed));
    });

    Promise.all([waitForReady(), minimum]).then(reveal).catch(reveal);
})();
