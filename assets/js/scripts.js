/*-----------------------------------------------------------------------------------

    Theme Name: Hawke
    Theme URI: http://
    Description: Creative Personal & Portfolio
    Author: UI-ThemeZ
    Author URI: http://themeforest.net/user/UI-ThemeZ
    Version: 1.0

-----------------------------------------------------------------------------------*/


$(function () {

    "use strict";

    var wind = $(window);
    var currentYear = document.getElementById('currentYear');

    if (currentYear) {
        currentYear.textContent = new Date().getFullYear();
    }

    var cardRevealGroups = document.querySelectorAll('.resume-education-column, #portfolio .portfolio-grid, #skills, #contact');
    var cardRevealPrefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (cardRevealGroups.length && 'IntersectionObserver' in window && !cardRevealPrefersReducedMotion) {
        var cardRevealObserver = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (!entry.isIntersecting) return;
                entry.target.classList.add('is-revealed');
                cardRevealObserver.unobserve(entry.target);
            });
        }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });

        cardRevealGroups.forEach(function (group) {
            group.querySelectorAll('.education-card, .certification-card, .item, .skills-layout, .contact-layout').forEach(function (card, index) {
                card.style.setProperty('--experience-reveal-delay', Math.min(index * 120, 240) + 'ms');
                card.classList.add('is-pending');
                cardRevealObserver.observe(card);
            });
        });
    }

    var experienceTimeline = document.querySelector('[data-experience-timeline]');
    if (experienceTimeline) {
        var experienceTrack = experienceTimeline.querySelector('.experience-timeline__track');
        var experienceProgress = experienceTimeline.querySelector('.experience-timeline__progress');
        var experienceNodes = experienceTimeline.querySelectorAll('.experience-timeline__node');
        var experienceEntries = experienceTimeline.querySelectorAll('[data-experience-item]');
        var experienceFramePending = false;

        var experiencePrefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if ('IntersectionObserver' in window && !experiencePrefersReducedMotion) {
            var experienceRevealObserver = new IntersectionObserver(function (entries) {
                entries.forEach(function (entry) {
                    if (!entry.isIntersecting) return;
                    entry.target.classList.add('is-revealed');
                    experienceRevealObserver.unobserve(entry.target);
                });
            }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });

            experienceEntries.forEach(function (entry, index) {
                entry.style.setProperty('--experience-reveal-delay', Math.min(index * 120, 240) + 'ms');
                entry.classList.add('is-pending');
                experienceRevealObserver.observe(entry);
            });
        }

        function measureExperienceTrack() {
            if (!experienceNodes.length) return;
            var timelineTop = experienceTimeline.getBoundingClientRect().top;
            var firstNode = experienceNodes[0].getBoundingClientRect();
            var lastNode = experienceNodes[experienceNodes.length - 1].getBoundingClientRect();
            var trackTop = firstNode.top - timelineTop + firstNode.height / 2;
            var trackBottom = lastNode.top - timelineTop + lastNode.height / 2;
            experienceTrack.style.top = trackTop + 'px';
            experienceTrack.style.height = Math.max(1, trackBottom - trackTop) + 'px';
        }

        function updateExperienceProgress() {
            var track = experienceTrack.getBoundingClientRect();
            var readingLine = window.innerHeight * 0.66;
            var progress = track.height ? (readingLine - track.top) / track.height : 0;
            experienceProgress.style.transform = 'scaleY(' + Math.min(1, Math.max(0, progress)) + ')';
            experienceNodes.forEach(function (node) {
                node.classList.toggle('is-active', node.getBoundingClientRect().top + node.offsetHeight / 2 <= readingLine);
            });
            experienceFramePending = false;
        }

        function scheduleExperienceProgress() {
            if (experienceFramePending) return;
            experienceFramePending = true;
            window.requestAnimationFrame(updateExperienceProgress);
        }

        function refreshExperienceProgress() {
            measureExperienceTrack();
            scheduleExperienceProgress();
        }

        window.addEventListener('scroll', scheduleExperienceProgress, { passive: true });
        window.addEventListener('resize', refreshExperienceProgress);
        refreshExperienceProgress();
    }


    /* =============================================================================
    -----------------------------  Smooth Scroll nav   -----------------------------
    ============================================================================= */


    $.scrollIt({
        upKey: 38,                // key code to navigate to the next section
        downKey: 40,              // key code to navigate to the previous section
        easing: 'swing',          // the easing function for animation
        scrollTime: 600,          // how long (in ms) the animation takes
        activeClass: 'active',    // class given to the active nav element
        onPageChange: null,       // function(pageIndex) that is called when page is changed
        topOffset: -100            // offste (in px) for fixed top navigation
    });


    /* =============================================================================
    --------------------------------  Navbar Menu   --------------------------------
    ============================================================================= */

    $(".navbar").on("click", ".navbar-toggler", function () {
        var expanded = $(this).attr("aria-expanded") === "true";
        $(".navbar .navbar-collapse").toggleClass("show", !expanded);
        $(this).attr("aria-expanded", String(!expanded));
    });

    function updateNavbarOnScroll() {

        var bodyScroll = wind.scrollTop(),
            navbar = $(".navbar");

        navbar.toggleClass("nav-scroll", bodyScroll > 300);
        navbar.toggleClass("nav-scrolled", bodyScroll > 8);
    }

    wind.on("scroll", updateNavbarOnScroll);
    updateNavbarOnScroll();

    var navbarProgress = document.querySelector('.navbar-progress span');
    var navbarProgressFramePending = false;

    function updateNavbarProgress() {
        navbarProgressFramePending = false;
        if (!navbarProgress) return;
        var scrollTop = wind.scrollTop();
        var maxScroll = document.documentElement.scrollHeight - window.innerHeight;
        var progress = maxScroll > 0 ? scrollTop / maxScroll : 0;
        progress = Math.min(1, Math.max(0, progress));
        navbarProgress.style.transform = 'scaleX(' + progress + ')';
    }

    function scheduleNavbarProgress() {
        if (navbarProgressFramePending) return;
        navbarProgressFramePending = true;
        window.requestAnimationFrame(updateNavbarProgress);
    }

    if (navbarProgress) {
        wind.on("scroll", scheduleNavbarProgress);
        wind.on("resize", scheduleNavbarProgress);
        wind.on("load", updateNavbarProgress);
        updateNavbarProgress();
    }

});


/* =============================================================================
-----------------------------  Cursor / Rolling Text  -----------------------------
============================================================================= */

(function () {
    const cursor = document.querySelector('.cursor');
    const editCursor = e => {
        if (!cursor) return;
        cursor.style.left = e.clientX + 'px';
        cursor.style.top = e.clientY + 'px';
    };
    if (cursor) {
        window.addEventListener('mousemove', editCursor);
        $("a, .cursor-pointer").hover(
            function () {
                $(".cursor").addClass("cursor-active");
            }, function () {
                $(".cursor").removeClass("cursor-active");
            }
        );
    }

    let elements = document.querySelectorAll(".rolling-text");

    elements.forEach((element) => {
        let innerText = element.innerText;
        element.innerHTML = "";

        let textContainer = document.createElement("div");
        textContainer.classList.add("block");

        for (let letter of innerText) {
            let span = document.createElement("span");
            span.innerText = letter.trim() === "" ? "\xa0" : letter;
            span.classList.add("letter");
            textContainer.appendChild(span);
        }

        element.appendChild(textContainer);
        element.appendChild(textContainer.cloneNode(true));
    });

    elements.forEach((element) => {
        element.addEventListener("mouseover", () => {
            element.classList.remove("play");
        });
    });
})();


/* =============================================================================
-----------------------------  Button scroll up   ------------------------------
============================================================================= */

$(document).ready(function () {

    "use strict";

    var progressPath = document.querySelector('.progress-wrap path');
    if (!progressPath) return;

    var pathLength = progressPath.getTotalLength();
    progressPath.style.transition = progressPath.style.WebkitTransition = 'none';
    progressPath.style.strokeDasharray = pathLength + ' ' + pathLength;
    progressPath.style.strokeDashoffset = pathLength;
    progressPath.getBoundingClientRect();
    progressPath.style.transition = progressPath.style.WebkitTransition = 'stroke-dashoffset 10ms linear';
    var updateProgress = function () {
        var scroll = $(window).scrollTop();
        var height = $(document).height() - $(window).height();
        var progress = pathLength - (scroll * pathLength / height);
        progressPath.style.strokeDashoffset = progress;
    }
    updateProgress();
    $(window).scroll(updateProgress);
    var offset = 150;
    var duration = 550;
    jQuery(window).on('scroll', function () {
        if (jQuery(this).scrollTop() > offset) {
            jQuery('.progress-wrap').addClass('active-progress');
        } else {
            jQuery('.progress-wrap').removeClass('active-progress');
        }
    });
    jQuery('.progress-wrap').on('click', function (event) {
        event.preventDefault();
        jQuery('html, body').animate({ scrollTop: 0 }, duration);
        return false;
    });

});
