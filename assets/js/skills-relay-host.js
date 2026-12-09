/* Branding and accessible controls live outside the unchanged Hairline engine. */
window.hairline = function (figure) {
    var stage = document.querySelector('#skills [data-skills-map]');
    if (!stage || typeof HL === 'undefined') return;
    var panel = stage.parentElement;
    var svg = stage.querySelector('#skills-map-art');
    var output = panel.querySelector('[data-skills-read]');
    var select = panel.querySelector('[data-skills-select]');
    var logos = {
        dotnet: ['Microsoft_.NET-white.svg', true],
        backend: ['backend-data.svg', true, true],
        frontend: ['frontend.svg', true, true],
        integrations: ['integration.svg', true, true],
        tools: ['tools-collaboration.svg', true, true],
        csharp: ['csharp-white.svg', true],
        sql: ['sql-server.svg'],
        hana: ['SapHana-white.png', true],
        angular: ['angular.svg'],
        javascript: ['javascript.svg', true],
        typescript: ['typescript.svg', true],
        jquery: ['jquery.svg'],
        sap: ['SAP-white.svg', true],
        salesforce: ['salesforce-white.svg', true],
        rest: ['rest-api.svg', true],
        github: ['github_dark.svg'],
        azure: ['azure-devops.svg', true],
        postman: ['postman.svg', true]
    };
    HL.inject(document);
    stage.setAttribute('data-hairline', figure.name);
    svg.replaceChildren();
    var read = { set textContent(value) { output.textContent = value === 'rest' ? 'Explora una tecnología' : value; } };
    var handle = figure.mount({ stage: stage, svg: svg, read: read }, figure.range[1]);
    svg.querySelectorAll('[data-tech]').forEach(function (mark) {
        var logo = logos[mark.dataset.tech];
        if (!logo) return;
        var size = mark.dataset.tech === 'dotnet' ? 26 : 17;
        var width = logo[2] ? 46 : size;
        var height = logo[2] ? 24.92 : size;
        var image = HL.mk('image', {
            href: 'assets/imgs/skills/' + logo[0],
            x: -width / 2, y: -height / 2, width: width, height: height,
            class: 'skills-relay__logo' + (logo[1] ? ' skills-relay__logo--contrast' : '') + (logo[2] ? ' skills-relay__logo--branch' : ''),
            preserveAspectRatio: 'xMidYMid meet', 'aria-hidden': 'true',
            transform: 'rotate(-90)'
        }, mark);
        if (logo[2]) {
            // These assets are already isometric; cancel only the parent's linear projection.
            var inverse = mark.transform.baseVal.consolidate().matrix.inverse();
            image.setAttribute('transform', 'rotate(-90) matrix(' + [inverse.a, inverse.b, inverse.c, inverse.d, 0, 0].join(' ') + ')');
        }
    });
    var preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    var tour = null, inView = !('IntersectionObserver' in window), interacting = false, suspended = false;

    function stopTour() {
        var playing = tour;
        tour = null;
        if (playing) playing.stop();
    }
    function syncTour() {
        if (inView && !document.hidden && !preference.matches && !interacting && !suspended) {
            if (!tour) tour = HL.tour(stage, figure.tour);
        } else {
            stopTour();
        }
    }
    var observer = null;
    if ('IntersectionObserver' in window) {
        observer = new IntersectionObserver(function (entries) {
            var entry = entries[entries.length - 1];
            inView = entry.isIntersecting && entry.intersectionRatio >= 0.15;
            syncTour();
        }, { threshold: 0.15 });
        observer.observe(stage);
    }
    stage.addEventListener('pointerenter', function (event) {
        if (!event.isTrusted) return;
        interacting = true;
        syncTour();
    });
    stage.addEventListener('pointerleave', function (event) {
        if (!event.isTrusted) return;
        interacting = false;
        syncTour();
    });
    preference.addEventListener('change', syncTour);
    document.addEventListener('visibilitychange', syncTour);
    select.addEventListener('change', function () {
        stopTour();
        interacting = Boolean(select.value);
        handle.select(select.value);
        syncTour();
    });
    window.addEventListener('pagehide', function (event) {
        suspended = true;
        stopTour();
        if (!event.persisted) {
            if (observer) observer.disconnect();
            handle.destroy();
        }
    });
    window.addEventListener('pageshow', function () {
        suspended = false;
        syncTour();
    });
    syncTour();
};
