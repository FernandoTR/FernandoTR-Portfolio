(function () {
    'use strict';

    const core = document.querySelector('[data-project-core]');
    if (!core) return;

    const toggle = core.querySelector('.project-core-toggle');
    const cards = core.querySelector('.project-core-cards');
    const motion = core.querySelector('.project-core-motion');
    const scene = core.querySelector('.project-core-scene');
    const art = core.querySelector('.project-core-art');
    const hero = core.closest('#home');
    cards.querySelectorAll('a').forEach((link, index) => {
        const plate = art.querySelector(`[data-plate="${index}"]`);
        if (!plate) return;
        const hot = () => plate.classList.add('is-hot');
        const cool = () => plate.classList.remove('is-hot');
        link.addEventListener('pointerenter', hot);
        link.addEventListener('pointerleave', cool);
        link.addEventListener('focus', hot);
        link.addEventListener('blur', cool);
    });
    const floorLight = hero.querySelector('.hero-floor-light');
    const floor = hero.querySelector('.hero-floor');
    const litGrid = floor.querySelector('.hero-floor-lit');
    const floorObserver = new ResizeObserver(() => {
        floor.style.setProperty('--hero-viewport-width', `${document.documentElement.clientWidth}px`);
        const bounds = floor.getBoundingClientRect();
        const coreBounds = scene.getBoundingClientRect();
        litGrid.style.width = `${bounds.width}px`;
        litGrid.style.height = `${bounds.height}px`;
        // Only the resting grid is confined to the orbital band; pointer light can reveal the full hero.
        floor.style.setProperty('--core-grid-x', `${coreBounds.left - bounds.left + coreBounds.width / 2}px`);
        floor.style.setProperty('--core-grid-y', `${coreBounds.top - bounds.top + coreBounds.height / 2 + scene.clientHeight * (365 / 840 - .5)}px`);
        floor.style.setProperty('--core-grid-rx', `${scene.clientWidth * .49}px`);
        floor.style.setProperty('--core-grid-ry', `${scene.clientHeight * 300 / 840}px`);
    });
    floorObserver.observe(floor);
    floorObserver.observe(scene);
    floorObserver.observe(document.documentElement);
    let lightFrame = 0;
    const plates = Array.from(core.querySelectorAll('[data-plate]')).reverse();
    const destinations = [140, 262, 372, 506, 628];
    const scales = [.96, .97, 1.04, .94, .95];
    const restScales = [.91, .91, 1.36, 1.51, 1.51];
    const restHeights = [297, 303, 309, 343, 358];
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const mouse = matchMedia('(hover: hover) and (pointer: fine)');
    const connection = navigator.connection;
    let inView = true;
    let paused = false;
    let hovered = false;
    let pinned = false;
    let open = false;
    let orbitStarted = false;
    let progress = 0;
    let velocity = 0;
    let frame = 0;
    let lastTime = 0;

    const clamp = value => Math.max(0, Math.min(1, value));
    const fade = value => {
        const phase = clamp(value);
        return phase * phase * (3 - 2 * phase);
    };
    const staticMotion = () => reduced.matches || paused || Boolean(connection?.saveData);

    function dimFloor() {
        cancelAnimationFrame(lightFrame);
        floorLight.classList.remove('is-lit');
    }

    document.addEventListener('pointermove', event => {
        if (event.pointerType !== 'mouse' || !mouse.matches || staticMotion()) return dimFloor();
        const area = floor.getBoundingClientRect();
        if (event.clientY < area.top || event.clientY > area.bottom) return dimFloor();
        cancelAnimationFrame(lightFrame);
        lightFrame = requestAnimationFrame(() => {
            const bounds = floor.getBoundingClientRect();
            const x = event.clientX - bounds.left - 170;
            const y = event.clientY - bounds.top - 170;
            // Opposite transforms move the light window without sliding or repainting the grid.
            floorLight.style.transform = `translate3d(${x}px, ${y}px, 0)`;
            litGrid.style.transform = `translate3d(${-x}px, ${-y}px, 0)`;
            floorLight.classList.add('is-lit');
        });
    }, { passive: true });
    document.addEventListener('pointerleave', dimFloor);
    document.addEventListener('pointercancel', dimFloor);

    function resetTilt() {
        for (const property of ['--orbit-x', '--orbit-y', '--tilt-x', '--tilt-y']) art.style.removeProperty(property);
    }

    function render() {
        const opening = clamp(progress);
        plates.forEach((plate, index) => {
            // A continuous phase offset keeps the outer plates from breaking away abruptly.
            const lag = Math.abs(index - 2) * .18;
            const phase = opening - lag * opening * (1 - opening);
            const start = restHeights[index];
            const y = start + (destinations[index] - start) * phase;
            const scale = restScales[index] + (scales[index] - restScales[index]) * phase;
            plate.setAttribute('transform', `translate(500 ${y}) scale(${scale})`);
        });
        core.style.setProperty('--opening', opening);
        core.style.setProperty('--card-opacity', fade((opening - .4) / .5));
        core.style.setProperty('--route-opacity', fade((opening - .55) / .4));
    }

    function tick(time) {
        const elapsed = Math.min((time - (lastTime || time)) / 1000, .032);
        const target = Number(open);
        const stiffness = open ? 240 : 360;
        const damping = open ? 32 : 39;
        lastTime = time;

        // Small integration steps preserve the spring's velocity if the direction reverses.
        for (let remaining = elapsed; remaining > 0;) {
            const step = Math.min(remaining, .004);
            velocity += (stiffness * (target - progress) - damping * velocity) * step;
            progress += velocity * step;
            remaining -= step;
        }
        if (Math.abs(target - progress) < .001 && Math.abs(velocity) < .01) {
            progress = target;
            velocity = frame = lastTime = 0;
        } else {
            frame = requestAnimationFrame(tick);
        }
        render();
    }

    function syncMotion() {
        const running = inView && !document.hidden && !staticMotion();
        core.classList.toggle('is-running', running);
        motion.hidden = reduced.matches || Boolean(connection?.saveData);
        motion.textContent = paused ? 'Reanudar animación' : 'Pausar animación';
        if (!running || open) {
            art.pauseAnimations?.();
        } else {
            art.unpauseAnimations?.();
            if (!orbitStarted) {
                // Each clipped half needs live particles; SVG <use> instances don't share scripted SMIL start times.
                const [back, front] = art.querySelectorAll('.project-core-orbits');
                front.append(back.querySelector('.core-orbital-dots').cloneNode(true));
                const orbits = Array.from(art.querySelectorAll('.core-orbital-dots animateMotion'));
                const durations = orbits.map(animation => animation.getSimpleDuration());
                // Start the SVG clock far enough ahead for all phase offsets to fall on its timeline.
                art.setCurrentTime(Math.max(...durations));
                orbits.forEach((animation, index) => {
                    animation.beginElementAt(-durations[index] * Number(animation.dataset.phase));
                });
                orbitStarted = true;
                core.classList.add('has-orbits');
            }
        }
        if (!running) {
            dimFloor();
            cancelAnimationFrame(frame);
            velocity = frame = lastTime = 0;
            progress = Number(open);
            resetTilt();
            render();
        } else if (progress !== Number(open) && !frame) {
            frame = requestAnimationFrame(tick);
        }
    }

    function update() {
        open = pinned || hovered || cards.contains(document.activeElement);
        if (open) resetTilt();
        core.classList.toggle('is-open', open);
        toggle.setAttribute('aria-expanded', String(open));
        if (open) toggle.setAttribute('aria-label', 'Proyectos del núcleo .NET');
        else toggle.removeAttribute('aria-label');
        cards.inert = !open;
        cards.setAttribute('aria-hidden', String(!open));
        syncMotion();
    }

    function close() {
        pinned = hovered = false;
        art.querySelectorAll('[data-plate].is-hot').forEach(plate => plate.classList.remove('is-hot'));
        if (cards.contains(document.activeElement)) toggle.focus();
        update();
    }

    toggle.addEventListener('pointerenter', event => {
        if (event.pointerType !== 'mouse' || !mouse.matches || staticMotion()) return;
        hovered = true;
        update();
    });
    toggle.addEventListener('click', () => {
        if (open) {
            close();
        } else {
            pinned = true;
            update();
        }
    });
    core.addEventListener('pointerleave', () => {
        hovered = false;
        resetTilt();
        update();
    });
    core.addEventListener('focusout', event => {
        if (!core.contains(event.relatedTarget)) queueMicrotask(update);
    });
    document.addEventListener('keydown', event => {
        if (event.key === 'Escape' && open) close();
    });
    scene.addEventListener('pointermove', event => {
        if (open || event.pointerType !== 'mouse' || !mouse.matches || !core.classList.contains('is-running')) return;
        const bounds = scene.getBoundingClientRect();
        const x = (event.clientX - bounds.left) / bounds.width - .5;
        const y = (event.clientY - bounds.top) / bounds.height - .5;
        art.style.setProperty('--tilt-x', `${-7 * y}deg`);
        art.style.setProperty('--tilt-y', `${7 * x}deg`);
        art.style.setProperty('--orbit-x', `${12 * x}px`);
        art.style.setProperty('--orbit-y', `${12 * y}px`);
    }, { passive: true });
    scene.addEventListener('pointerleave', resetTilt);
    motion.addEventListener('click', () => {
        paused = !paused;
        syncMotion();
    });
    reduced.addEventListener('change', syncMotion);
    connection?.addEventListener?.('change', syncMotion);
    document.addEventListener('visibilitychange', syncMotion);
    if ('IntersectionObserver' in window) {
        new IntersectionObserver(([entry]) => {
            inView = entry.isIntersecting;
            syncMotion();
        }).observe(core);
    }

    core.classList.add('is-enhanced');
    toggle.hidden = false;
    update();

    document.querySelectorAll('.navbar a[href^="#"]').forEach(link => {
        link.addEventListener('click', () => {
            if (window.innerWidth < 992) {
                document.getElementById('navbarSupportedContent').classList.remove('show');
                document.querySelector('.navbar-toggler').setAttribute('aria-expanded', 'false');
            }
        });
    });
})();

(function () {
    'use strict';

    const marquee = document.querySelector('[data-stack-marquee]');
    if (!marquee || !('ResizeObserver' in window)) return;

    const viewport = marquee.querySelector('.stack-marquee__viewport');
    const track = marquee.querySelector('.stack-marquee__track');
    const list = track.firstElementChild;
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
    const pixelsPerSecond = 55;
    let inView = !('IntersectionObserver' in window);
    let hovered = false;
    let distance = 0;
    let offset = 0;
    let speed = 0;
    let frame = 0;
    let lastTime = 0;

    function render() {
        track.style.transform = `translate3d(${-offset}px, 0, 0)`;
    }

    function tick(time) {
        const elapsed = Math.min((time - (lastTime || time)) / 1000, .05);
        const target = hovered ? 0 : pixelsPerSecond;
        lastTime = time;
        speed += (target - speed) * (1 - Math.exp(-elapsed / .25));
        offset = (offset + speed * elapsed) % distance;
        render();

        if (hovered && speed < .1) {
            frame = lastTime = speed = 0;
        } else {
            frame = requestAnimationFrame(tick);
        }
    }

    function syncMotion() {
        const running = !reducedMotion.matches && inView && !document.hidden && distance > 0;
        marquee.classList.toggle('is-running', running);
        if (!running) {
            cancelAnimationFrame(frame);
            frame = lastTime = speed = 0;
        } else if (!frame && !hovered) {
            frame = requestAnimationFrame(tick);
        }
    }

    function measure() {
        if (reducedMotion.matches) return;
        distance = list.getBoundingClientRect().width;
        if (!distance) {
            syncMotion();
            return;
        }

        // Include enough copies to fill the viewport even at the end of a loop.
        const count = Math.ceil(viewport.clientWidth / distance) + 1;
        while (track.childElementCount < count) {
            const copy = list.cloneNode(true);
            copy.setAttribute('aria-hidden', 'true');
            track.append(copy);
        }
        while (track.childElementCount > count) track.lastElementChild.remove();
        offset %= distance;
        render();
        syncMotion();
    }

    function applyPreference() {
        const reduced = reducedMotion.matches;
        marquee.classList.toggle('is-animated', !reduced);
        if (reduced) track.style.removeProperty('transform');
        measure();
        syncMotion();
    }

    viewport.addEventListener('pointerenter', event => {
        if (event.pointerType === 'mouse') hovered = true;
    });
    viewport.addEventListener('pointerleave', event => {
        if (event.pointerType !== 'mouse') return;
        hovered = false;
        syncMotion();
    });
    reducedMotion.addEventListener('change', applyPreference);
    document.addEventListener('visibilitychange', syncMotion);

    const resizeObserver = new ResizeObserver(measure);
    resizeObserver.observe(viewport);
    resizeObserver.observe(list);
    if ('IntersectionObserver' in window) {
        new IntersectionObserver(([entry]) => {
            inView = entry.isIntersecting;
            syncMotion();
        }).observe(marquee);
    }
    applyPreference();
})();
