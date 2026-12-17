/* Shared loading behaviour for project case-study pages. */
(function () {
    'use strict';

    var root = document.documentElement;
    var section = document.querySelector('.project-case-study');
    var progress = document.querySelector('.project-progress');
    var progressHideTimer;
    var revealed = false;

    function completeProgress() {
        if (!progress || progress.classList.contains('is-complete')) return;
        progress.classList.add('is-complete');
        window.clearTimeout(progressHideTimer);
        progressHideTimer = window.setTimeout(function () {
            progress.classList.add('is-hidden');
        }, 320);
    }

    function reveal() {
        if (revealed) return;
        revealed = true;
        window.clearTimeout(window.__projectLoadingFallback);
        window.clearTimeout(progressHideTimer);
        completeProgress();
        root.classList.remove('project-loading');
        if (section) section.removeAttribute('aria-busy');
    }

    function heroImage() {
        return document.querySelector('.project-hero-slide.is-active img') ||
            document.querySelector('.project-hero-slide:not([hidden]) img') ||
            document.querySelector('.project-case-study .img img');
    }

    function waitForAssets() {
        var checks = [];
        var loaded = new Promise(function (resolve) {
            if (document.readyState === 'complete') resolve();
            else window.addEventListener('load', resolve, { once: true });
        });
        checks.push(loaded);

        if (document.fonts && document.fonts.ready) {
            checks.push(document.fonts.ready.catch(function () { }));
        }

        var image = heroImage();
        if (image) {
            if (!(image.complete && image.naturalWidth) && image.decode) {
                checks.push(image.decode().catch(function () { }));
            } else if (!(image.complete && image.naturalWidth)) {
                checks.push(new Promise(function (resolve) {
                    image.addEventListener('load', resolve, { once: true });
                    image.addEventListener('error', resolve, { once: true });
                }));
            }
        }

        var cap = new Promise(function (resolve) {
            window.setTimeout(resolve, 6000);
        });

        return Promise.race([Promise.all(checks), cap]);
    }

    function start() {
        if (section) section.setAttribute('aria-busy', 'true');

        var reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        var logoDelay = reducedMotion ? 0 : Math.max(0, 1400 - performance.now());
        var logo = new Promise(function (resolve) {
            window.setTimeout(resolve, logoDelay);
        });

        Promise.all([waitForAssets(), logo]).then(reveal);
    }

    if (progress) {
        if (document.readyState === 'complete') completeProgress();
        else window.addEventListener('load', completeProgress, { once: true });

        document.addEventListener('click', function (event) {
            if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

            var link = event.target.closest && event.target.closest('a[href]');
            if (!link) return;
            if (link.target && link.target !== '_self') return;
            if (link.hasAttribute('download')) return;

            var href = link.getAttribute('href');
            if (!href || href.charAt(0) === '#' || /^(mailto:|tel:|javascript:)/i.test(href)) return;

            var url;
            try {
                url = new URL(link.href, window.location.href);
            } catch (error) {
                return;
            }

            if (url.origin !== window.location.origin) return;
            if (url.pathname === window.location.pathname && url.search === window.location.search) return;

            progress.classList.remove('is-complete', 'is-hidden');
            progress.classList.add('is-navigating');
        });
    }

    window.addEventListener('pageshow', function (event) {
        if (event.persisted) reveal();
    });

    start();
})();
