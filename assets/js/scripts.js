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

    var orbSvg = document.querySelector('.thinking-orb-loader');
    if (orbSvg && orbSvg.namespaceURI) {
        var orbReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        var orbDots = [];
        for (var index = 0; index < 320; index++) {
            var sphereY = 1 - 2 * (index + .5) / 320;
            var ringRadius = Math.sqrt(1 - sphereY * sphereY);
            var angle = index * Math.PI * (3 - Math.sqrt(5));
            orbDots.push({
                x: Math.cos(angle) * ringRadius,
                y: sphereY,
                z: Math.sin(angle) * ringRadius,
                index: index,
                node: document.createElementNS('http://www.w3.org/2000/svg', 'circle')
            });
        }
        orbDots.forEach(function (dot) {
            dot.node.setAttribute('fill', '#bbbaa6');
            orbSvg.appendChild(dot.node);
        });
        var orbFrame = function (time) {
            var center = 48;
            var phase = orbReducedMotion ? .4 : time * .00055;
            var pulse = orbReducedMotion ? 0 : Math.pow(Math.max(0, Math.sin(time * .003)), 8);
            orbDots.forEach(function (dot) {
                var rotatedX = dot.x * Math.cos(phase) + dot.z * Math.sin(phase);
                var depth = dot.z * Math.cos(phase) - dot.x * Math.sin(phase);
                var x = center + (rotatedX * .94 - dot.y * .34) * 38;
                var y = center + (rotatedX * .34 + dot.y * .94) * 38;
                var front = (depth + 1) / 2;
                var highlight = dot.index === 120 && depth > 0 ? pulse : 0;
                dot.node.setAttribute('cx', x.toFixed(2));
                dot.node.setAttribute('cy', y.toFixed(2));
                dot.node.setAttribute('r', (.65 + front * .95 + highlight * 1.6).toFixed(2));
                dot.node.setAttribute('fill', highlight > .05 ? '#fff' : '#aaa');
                dot.node.setAttribute('fill-opacity', (highlight > .05 ? .8 + highlight * .2 : .04 + front * .48).toFixed(2));
            });
            if (!orbReducedMotion && getComputedStyle(orbSvg.closest('.loader-wrap')).display !== 'none') window.requestAnimationFrame(orbFrame);
        };
        window.requestAnimationFrame(orbFrame);
    }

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
    -----------------------------  Color Switch   -----------------------------
    ============================================================================= */

    $(".setting-switch .switch-color li").on("click", function () {
        $(":root").css("--maincolor", $(this).data("color"));
        $(".setting-switch .switch-color li").removeClass("active")
        $(this).addClass("active");
    });

    $(".setting-switch .icon").on("click", function () {
        $(".setting-switch ").toggleClass("open");
    });

    $("main").on("click", function () {
        $(".setting-switch ").removeClass("open");
    });


    /* =============================================================================
    --------------------------------  Navbar Menu   --------------------------------
    ============================================================================= */

    $('.navbar .dropdown').hover(function () {
        $(this).find('.dropdown-menu').addClass('show');
    }, function () {
        $(this).find('.dropdown-menu').removeClass('show')
    });

    $('.navbar .dropdown-item').hover(function () {
        $(this).find('.dropdown-side').addClass('show');
    }, function () {
        $(this).find('.dropdown-side').removeClass('show')
    });

    $(".navbar .search-form").on("click", ".search-icon", function () {

        $(".navbar .search-form").toggleClass("open");

        if ($(".navbar .search-form").hasClass('open')) {

            $(".search-form .close-search").slideDown();

        } else {

            $(".search-form .close-search").slideUp();
        }
    });

    $(".navbar").on("click", ".navbar-toggler", function () {
        var expanded = $(this).attr("aria-expanded") === "true";
        $(".navbar .navbar-collapse").toggleClass("show", !expanded);
        $(this).attr("aria-expanded", String(!expanded));
    });

    function updateNavbarOnScroll() {

        var bodyScroll = wind.scrollTop(),
            navbar = $(".navbar"),
            logo = $(".navbar.change .logo> img");

        navbar.toggleClass("nav-scroll", bodyScroll > 300);
        navbar.toggleClass("nav-scrolled", bodyScroll > 8);
        logo.attr('src', bodyScroll > 300 ? 'assets/imgs/logo-dark.png' : 'assets/imgs/logo-light.png');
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

    function noScroll() {
        window.scrollTo(0, 0);
    }


    /* =============================================================================
    ------------------------------  Services active   ------------------------------
    ============================================================================= */

    $('.services .item').on('mouseenter', function () {
        $('.services .item').removeClass('active');
        $(this).addClass('active');

        if ($(this).hasClass('active')) {
            return false;
        }
    });


    /* =============================================================================
    ------------------------------  Data Background   ------------------------------
    ============================================================================= */

    var pageSection = $(".bg-img, section");
    pageSection.each(function (indx) {

        if ($(this).attr("data-background")) {
            $(this).css("background-image", "url(" + $(this).data("background") + ")");
        }
    });


    /* =============================================================================
    -----------------------------------  Tabs  -------------------------------------
    ============================================================================= */

    $('#tabs .tab-links').on('click', '.item-link', function () {

        var tab_id = $(this).attr('data-tab');

        $('#tabs .tab-links .item-link').removeClass('current');
        $(this).addClass('current');

        $('.tab-content').hide();
        $("#" + tab_id).show();

    });

    $('#tabs-fade .tab-links').on('click', '.item-link', function () {

        var tab2_id = $(this).attr('data-tab');

        $('#tabs-fade .tab-links .item-link').removeClass('current');
        $(this).addClass('current');

        $('.tab-content').fadeOut();
        $("#" + tab2_id).fadeIn();

    });


    /* =============================================================================
    --------------------------------  Accordion  -----------------------------------
    ============================================================================= */

    $(".accordion").on("click", ".title", function () {

        $(this).next().slideDown();

        $(".accordion-info").not($(this).next()).slideUp();

    });

    $(".accordion").on("click", ".item", function () {

        $(this).addClass("active").siblings().removeClass("active");

    });


    /* =============================================================================
    ---------------------------------  Tolltip  ------------------------------------
    ============================================================================= */

    $('[data-tooltip-tit]').hover(function () {
        $('<div class="div-tooltip-tit"></div>').text($(this).attr('data-tooltip-tit')).appendTo('body').fadeIn('slow');
    }, function () {
        $('.div-tooltip-tit').remove();
    }).mousemove(function (e) {
        $('.div-tooltip-tit').css({ top: e.pageY + 10, left: e.pageX + 20 })
    });

    $('[data-tooltip-sub]').hover(function () {
        $('<div class="div-tooltip-sub"></div>').text($(this).attr('data-tooltip-sub')).appendTo('body').fadeIn('slow');
    }, function () {
        $('.div-tooltip-sub').remove();
    }).mousemove(function (e) {
        $('.div-tooltip-sub').css({ top: e.pageY + (-15), left: e.pageX + 30 })
    });


    /* =============================================================================
    -----------------------------  Trigger Plugins  --------------------------------
    ============================================================================= */


    /* ========== Sticky ========== */

    $("#sticky_item").stick_in_parent();


});


/* =============================================================================
-----------------------------  Parallax Animation  -----------------------------
============================================================================= */

(function () {
    const link = document.querySelectorAll('.hover-this');
    const cursor = document.querySelector('.cursor');
    const animateit = function (e) {
        const hoverAnim = this.querySelector('.hover-anim');
        const { offsetX: x, offsetY: y } = e,
            { offsetWidth: width, offsetHeight: height } = this,
            move = 25,
            xMove = x / width * (move * 2) - move,
            yMove = y / height * (move * 2) - move;
        hoverAnim.style.transform = `translate(${xMove}px, ${yMove}px)`;
        if (e.type === 'mouseleave') hoverAnim.style.transform = '';
    };
    const editCursor = e => {
        const { clientX: x, clientY: y } = e;
        cursor.style.left = x + 'px';
        cursor.style.top = y + 'px';
    };
    link.forEach(b => b.addEventListener('mousemove', animateit));
    link.forEach(b => b.addEventListener('mouseleave', animateit));
    window.addEventListener('mousemove', editCursor);

    $("a, .cursor-pointer").hover(
        function () {
            $(".cursor").addClass("cursor-active");
        }, function () {
            $(".cursor").removeClass("cursor-active");
        }
    );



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
////////////////////////////////////////////////////////////////////////////////
============================================================================= */

$(window).on("load", function () {


    /* =============================================================================
    ---------------------------------  Preloader  ----------------------------------
    ============================================================================= */

    var body = $('body');
    if ($('.loader-wrap').length) {
        body.addClass('loaded');
        setTimeout(function () {
            body.removeClass('loaded');
        }, 1500);
    }


    /* =============================================================================
    -----------------------------  isotope Masonery   ------------------------------
    ============================================================================= */

    $('.gallery').isotope({
        itemSelector: '.items'
    });

    var $gallery = $('.gallery').isotope();

    $('.filtering').on('click', 'span', function () {
        var filterValue = $(this).attr('data-filter');
        $gallery.isotope({ filter: filterValue });
    });

    $('.filtering').on('click', 'span', function () {
        $(this).addClass('active').siblings().removeClass('active');
    });

});


/* =============================================================================
-----------------------------  Button scroll up   ------------------------------
============================================================================= */

$(document).ready(function () {

    "use strict";

    var progressPath = document.querySelector('.progress-wrap path');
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
    })

});



/* =============================================================================
-------------------------------  Wow Animation   -------------------------------
============================================================================= */

wow = new WOW({
    animateClass: 'animated',
    offset: 100
});
wow.init();


/* =============================================================================
////////////////////////////////////////////////////////////////////////////////
============================================================================= */

$(function () {


    "use strict";



    /* =============================================================================
    ----------------------------  Swiper Data Controls   ---------------------------
    ============================================================================= */

    $('[data-carousel="swiper"]').each(function () {

        var containe = $(this).find('[data-swiper="container"]').attr('id');
        var pagination = $(this).find('[data-swiper="pagination"]').attr('id');
        var prev = $(this).find('[data-swiper="prev"]').attr('id');
        var next = $(this).find('[data-swiper="next"]').attr('id');
        var items = $(this).data('items');
        var autoplay = $(this).data('autoplay');
        var iSlide = $(this).data('initial');
        var loop = $(this).data('loop');
        var parallax = $(this).data('parallax');
        var space = $(this).data('space');
        var speed = $(this).data('speed');
        var center = $(this).data('center');
        var effect = $(this).data('effect');
        var direction = $(this).data('direction');
        var mousewheel = $(this).data('mousewheel');

        // Configuration
        var conf = {

        };

        // Responsive
        if ($(this).hasClass('swiper5')) {
            var conf = {

                breakpoints: {
                    0: {
                        slidesPerView: 2,
                    },
                    640: {
                        slidesPerView: 3,
                    },
                    768: {
                        slidesPerView: 3,
                    },
                    1024: {
                        slidesPerView: 5,
                    },
                }
            };
        };

        if ($(this).hasClass('swiper4')) {
            var conf = {

                breakpoints: {
                    0: {
                        slidesPerView: 1,
                        spaceBetween: 10,
                    },
                    640: {
                        slidesPerView: 2,
                        spaceBetween: 30,
                    },
                    768: {
                        slidesPerView: 3,
                    },
                    1024: {
                        slidesPerView: 4,
                    },
                }
            };
        };

        if ($(this).hasClass('work-swiper')) {
            var conf = {

                pagination: {
                    el: '.swiper-pagination',
                    clickable: true,
                },

                navigation: {
                    nextEl: '.work-controls .swiper-button-next',
                    prevEl: '.work-controls .swiper-button-prev'
                },

                breakpoints: {
                    0: {
                        slidesPerView: 1,
                    },
                    640: {
                        slidesPerView: 1,
                    },
                    768: {
                        slidesPerView: 2,
                    },
                    1024: {
                        slidesPerView: 2,
                    },
                }
            };
        };

       if ($(this).hasClass('testim-swiper')) {
            var conf = {

                pagination: {
                    el: '.swiper-pagination',
                    clickable: true,
                },

                navigation: {
                    nextEl: '.testim-controls .swiper-button-next',
                    prevEl: '.testim-controls .swiper-button-prev'
                },

                

                breakpoints: {
                    0: {
                        slidesPerView: 1,
                        spaceBetween: 12,
                    },
                    640: {
                        slidesPerView: 1,
                        spaceBetween: 15,
                    },
                    768: {
                        slidesPerView: 2,
                        spaceBetween: 20,
                    },
                    1024: {
                        slidesPerView: 3,
                        spaceBetween: 20,
                    },
                }
            };
        };

        if ($(this).hasClass('pagination')) {
            var conf = {

                pagination: {
                    el: '.swiper-pagination',
                    clickable: true,
                },
            };
        };

        if (items) {
            conf.slidesPerView = items
        };
        if (autoplay) {
            conf.autoplay = autoplay
        };
        if (iSlide) {
            conf.initialSlide = iSlide
        };
        if (center) {
            conf.centeredSlides = center
        };
        if (loop) {
            conf.loop = loop
        };
        if (parallax) {
            conf.parallax = parallax
        };
        if (space) {
            conf.spaceBetween = space
        };
        if (speed) {
            conf.speed = speed
        };
        if (mousewheel) {
            conf.mousewheel = mousewheel
        };
        if (effect) {
            conf.effect = effect
        };
        if (direction) {
            conf.direction = direction
        };
        if (prev) {
            conf.prevButton = '#' + prev
        };
        if (next) {
            conf.nextButton = '#' + next
        };
        if (pagination) {
            conf.pagination = '#' + pagination,
                conf.paginationClickable = true
        };
       

        // Initialization
        if (containe) {
            var initID = '#' + containe;
            var init = new Swiper(initID, conf);

            
        };

       

    });


    /* =============================================================================
    -------------------------------  Preloader svg   -------------------------------
    ============================================================================= */

    const svg = document.getElementById("svg");
    if (svg && document.querySelector(".loader-wrap")) {
    const tl = gsap.timeline();
    const curve = "M0 502S175 272 500 272s500 230 500 230V0H0Z";
    const flat = "M0 2S175 1 500 1s500 1 500 1V0H0Z";

    tl.to(".loader-wrap-heading .loader-status, .loader-wrap-heading .load-text, .loader-wrap-heading .cont", {
        delay: 0.5,
        y: -100,
        opacity: 0,
    });
    tl.to(svg, {
        duration: 0.5,
        attr: { d: curve },
        ease: "power2.easeIn",
    }).to(svg, {
        duration: 0.5,
        attr: { d: flat },
        ease: "power2.easeOut",
    });
    tl.to(".loader-wrap", {
        y: -1500,
    });
    tl.to(".loader-wrap", {
        zIndex: -1,
        display: "none",
    });
    tl.call(function () {
        document.body.classList.add('hero-handwriting-ready');

        var handwritingTitle = document.querySelector('#home h1 .hero-title-handwriting');
        if (!handwritingTitle || (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) return;

        handwritingTitle.classList.add('is-playing');
        window.setInterval(function () {
            handwritingTitle.classList.remove('is-playing');
            void handwritingTitle.offsetWidth;
            handwritingTitle.classList.add('is-playing');
        }, 5000);
    });
    tl.from(
        "header",
        {
            y: 200,
        },
        "-=1.5"
    );
    tl.from(
        "header .container",
        {
            y: 40,
            opacity: 0,
            delay: 0.3,
        },
        "-=1.5"
    );
    }

});

$(function () {
    var width = $(window).width();
    if (width < 991) {

        "use strict";

        $(".navbar .navbar-nav").on("click", ".nav-link", function () {

            $(".navbar .navbar-nav .dropdown .dropdown-menu").removeClass("show");

            $(this).parent().find(".dropdown-menu").addClass("show");
        });
    }
});
