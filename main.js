// main.js

document.addEventListener('DOMContentLoaded', () => {
    gsap.registerPlugin(ScrollTrigger);

    const lenis = new Lenis({ duration: 1.2, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time)=>{ lenis.raf(time * 1000) });
    gsap.ticker.lagSmoothing(0);

    if (window.location.hash) {
        setTimeout(() => {
            lenis.scrollTo(window.location.hash, { offset: 0, duration: 1.5, easing: function(t) { return t === 1 ? 1 : 1 - Math.pow(2, -10 * t); } });
        }, 800);
    }

    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const target = this.getAttribute('href');
            if (target !== "#" && target.startsWith("#")) {
                e.preventDefault();
                history.pushState(null, null, target);
                lenis.scrollTo(target, { offset: 0, duration: 1.5, easing: function(t) { return t === 1 ? 1 : 1 - Math.pow(2, -10 * t); } });
            }
        });
    });

    const cursor = document.getElementById('custom-cursor');
    if(cursor) gsap.set(cursor, { opacity: 0 });
    let isCursorVisible = false;
    let mouseX = 0;
    let mouseY = 0;

    document.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
        if(cursor) {
            if (!isCursorVisible) { gsap.to(cursor, { opacity: 1, duration: 0.3 }); isCursorVisible = true; }
            gsap.to(cursor, { x: mouseX, y: mouseY, duration: 0.1, ease: "power2.out" });
        }
    });

    document.querySelectorAll('a, button, .service-item, .exp-item, .btn-group, #theme-toggle, #photo-frame').forEach(el => {
        el.addEventListener('mouseenter', () => document.body.classList.add('hovering'));
        el.addEventListener('mouseleave', () => document.body.classList.remove('hovering'));
    });

    document.querySelectorAll('#footer-bye').forEach(el => {
        el.addEventListener('mouseenter', () => document.body.classList.add('hovering-massive'));
        el.addEventListener('mouseleave', () => document.body.classList.remove('hovering-massive'));
    });

    document.querySelectorAll('.proj-img-wrap').forEach(el => {
         el.addEventListener('mouseenter', () => document.body.classList.add('hovering-view'));
         el.addEventListener('mouseleave', () => document.body.classList.remove('hovering-view'));
    });

    const navbar = document.getElementById('navbar');
    const themeToggle = document.getElementById('theme-toggle');
    let lastScrollTop = 0;
            
    lenis.on('scroll', ({ scroll }) => {
        if (scroll > lastScrollTop && scroll > 50) {
            if(navbar) { navbar.classList.add('nav-hidden'); navbar.classList.remove('nav-visible'); }
            if(themeToggle) { themeToggle.classList.add('theme-hidden'); themeToggle.classList.remove('theme-visible'); }
        } else {
            if(navbar) { navbar.classList.add('nav-visible'); navbar.classList.remove('nav-hidden'); }
            if(themeToggle) { themeToggle.classList.add('theme-visible'); themeToggle.classList.remove('theme-hidden'); }
        }
        lastScrollTop = scroll;
    });

    const clockContainer = document.getElementById('clock-container');
    function updateClock() {
        if(!clockContainer) return;
        const now = new Date();
        const timeString = now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
        const chars = timeString.split('');
        if (clockContainer.children.length !== chars.length) {
            clockContainer.innerHTML = '';
            chars.forEach(char => {
                const wrapper = document.createElement('div');
                wrapper.className = 'relative inline-block overflow-hidden align-top leading-none';
                const safeChar = char === ' ' ? '\u00A0' : char;
                const spacer = document.createElement('span'); spacer.className = 'block opacity-0 pointer-events-none select-none'; spacer.textContent = safeChar;
                const visible = document.createElement('span'); visible.className = 'block absolute top-0 left-0 curr-char text-center w-full'; visible.textContent = safeChar;
                wrapper.appendChild(spacer); wrapper.appendChild(visible); clockContainer.appendChild(wrapper);
            });
            clockContainer.dataset.time = timeString; return;
        }
        const oldTimeString = clockContainer.dataset.time;
        if (timeString !== oldTimeString) {
            const wrappers = clockContainer.children;
            for (let i = 0; i < chars.length; i++) {
                if (chars[i] !== oldTimeString[i]) {
                    const wrapper = wrappers[i];
                    const oldChar = wrapper.querySelector('.curr-char');
                    const safeChar = chars[i] === ' ' ? '\u00A0' : chars[i];
                    wrapper.querySelector('.opacity-0').textContent = safeChar;
                    const newChar = document.createElement('span'); newChar.className = 'block absolute left-0 text-center w-full curr-char'; newChar.textContent = safeChar;
                    gsap.set(newChar, { top: "100%" }); wrapper.appendChild(newChar);
                    gsap.to(oldChar, { top: "-100%", duration: 0.6, ease: "expo.out", onComplete: () => oldChar.remove() });
                    gsap.to(newChar, { top: "0%", duration: 0.6, ease: "expo.out" });
                }
            }
            clockContainer.dataset.time = timeString;
        }
    }
    setInterval(updateClock, 1000); 
    updateClock();

    const themeIcon = document.getElementById('theme-icon');
    if(themeIcon && themeToggle){
        const isDarkNow = document.documentElement.classList.contains('dark');
        themeIcon.textContent = isDarkNow ? '☾' : '☀';

        themeToggle.addEventListener('click', () => {
            gsap.to(themeIcon, {
                scale: 0, rotation: -90, opacity: 0, duration: 0.2,
                onComplete: () => {
                    document.documentElement.classList.toggle('dark');
                    const isDark = document.documentElement.classList.contains('dark');
                    localStorage.setItem('theme', isDark ? 'dark' : 'light');
                    localStorage.setItem('themePhase', window.currentActivePhase);
                    themeIcon.textContent = isDark ? '☾' : '☀';
                    gsap.to(themeIcon, { scale: 1, rotation: 0, opacity: 1, duration: 0.4, ease: "back.out(1.5)" });
                }
            });
        });

        let lastCheckTime = 0;
        gsap.ticker.add((time) => {
            if (time - lastCheckTime > 5) { 
                lastCheckTime = time;
                const h = new Date().getHours();
                const newPhase = (h >= 18 || h < 6) ? 'night' : 'day';
                if (newPhase !== window.currentActivePhase) {
                    window.currentActivePhase = newPhase;
                    const switchDark = newPhase === 'night';
                    if (switchDark !== document.documentElement.classList.contains('dark')) {
                        gsap.to(themeIcon, {
                            scale: 0, rotation: -90, opacity: 0, duration: 0.2,
                            onComplete: () => {
                                if (switchDark) { document.documentElement.classList.add('dark'); } 
                                else { document.documentElement.classList.remove('dark'); }
                                localStorage.setItem('theme', switchDark ? 'dark' : 'light');
                                localStorage.setItem('themePhase', newPhase);
                                themeIcon.textContent = switchDark ? '☾' : '☀';
                                gsap.to(themeIcon, { scale: 1, rotation: 0, opacity: 1, duration: 0.4, ease: "back.out(1.5)" });
                            }
                        });
                    }
                }
            }
        });
    }

    const isMobile = window.innerWidth < 768;

    if(document.getElementById('hello-text')) {
        const tl = gsap.timeline({ onComplete: () => ScrollTrigger.refresh() });

        const helloText = document.getElementById('hello-text');
        const textStr = "hello world";
        helloText.innerHTML = ''; 
        textStr.split('').forEach(char => {
            const span = document.createElement('span');
            span.className = 'char inline-block will-change-transform'; 
            span.innerHTML = char === ' ' ? '&nbsp;' : char; 
            helloText.appendChild(span);
        });

        tl.fromTo(".char", { y: "120%" }, { y: "0%", duration: 1.2, stagger: 0.05, ease: "power4.out" })
        .to(".char", { y: "-120%", duration: 0.8, stagger: 0.03, ease: "power3.in", delay: 0.6 })
        .to(".bio-line", { y: "0%", duration: 1.5, stagger: 0.2, ease: "power4.out" }, "-=0.4") 
        .to("#hero-line-container", { y: 0, opacity: 1, duration: 1.2, ease: "expo.out" }, "-=1.0")
        
        .add(() => {
            if (navbar) {
                navbar.classList.remove('nav-hidden');
                navbar.classList.add('nav-visible');
            }
            if (!isMobile) {
                // Teks nav di desktop stagger in
                gsap.fromTo(".nav-item-home", { y: "100%", opacity: 0 }, { y: "0%", opacity: 1, duration: 1, ease: "expo.out" });
                gsap.fromTo(".nav-item-group", { y: "100%", opacity: 0 }, { y: "0%", opacity: 1, duration: 1, stagger: 0, ease: "expo.out", delay: 0.2 });
            }
        }, "-=1.0")
        .add(() => {
            if(themeToggle) { 
                themeToggle.classList.remove('theme-hidden'); 
                themeToggle.classList.add('theme-visible'); 
            }
        }, "-=0.2");

        gsap.to("#bio-wrapper", { y: "85vh", ease: "none", scrollTrigger: { trigger: "#home", start: "top top", end: "100% top", scrub: true }});

        gsap.utils.toArray('.anim-section-title').forEach(title => {
            gsap.fromTo(title, { y: "120%", skewY: 8, letterSpacing: "0.15em", opacity: 0 }, { y: "0%", skewY: 0, letterSpacing: "normal", opacity: 1, duration: 1.5, ease: "power4.out", scrollTrigger: { trigger: title.parentElement, start: "top 85%", toggleActions: "play none none reset" } });
        });

        gsap.fromTo(".anim-text-up.font-sans", { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 1.5, ease: "power3.out", scrollTrigger: { trigger: "#about p", start: "top 85%", toggleActions: "play none none reset" } });
        gsap.fromTo("#photo-frame", { opacity: 0, scale: 0.8, rotation: -5 }, { opacity: 1, scale: 1, rotation: 0, duration: 1.5, ease: "back.out(1.2)", scrollTrigger: { trigger: "#photo-frame", start: "top 85%", toggleActions: "play none none reset" } });
        gsap.fromTo(".draw-line:first-of-type", { scaleX: 0 }, { scaleX: 1, duration: 1.2, ease: "expo.out", scrollTrigger: { trigger: ".draw-line:first-of-type", start: "top 85%", toggleActions: "play none none reset" } });
        
        document.querySelectorAll('.service-item').forEach((item) => {
            const line = item.querySelector('.draw-line');
            const contents = item.querySelectorAll('.anim-item-typo');
            const tlService = gsap.timeline({ scrollTrigger: { trigger: item, start: "top 85%", toggleActions: "play none none reset" } });
            if(line) { tlService.fromTo(line, { scaleX: 0 }, { scaleX: 1, duration: 1, ease: "expo.inOut" }); }
            tlService.fromTo(contents, { y: 60, skewX: -15, opacity: 0 }, { y: 0, skewX: 0, opacity: 1, duration: 1.2, stagger: 0.1, ease: "expo.out" }, "-=0.7");
        });

        const animateDynamicStagger = (selector, trigger) => {
            gsap.fromTo(selector, { y: 80, opacity: 0, skewY: 5 }, { y: 0, opacity: 1, skewY: 0, duration: 1.5, stagger: { amount: 0.5, ease: "power2.out" }, ease: "expo.out", scrollTrigger: { trigger: trigger, start: "top 85%", toggleActions: "play none none reset" } });
        };
        
        animateDynamicStagger(".exp-item", ".exp-item");         
        animateDynamicStagger(".project-card", ".project-card"); 

        gsap.fromTo("#connect-btn", { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 1.2, ease: "back.out(1.5)", scrollTrigger: { trigger: "#connect-btn", start: "top 90%", toggleActions: "play none none reset" } });
        gsap.fromTo(".exp-btn", { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 1.2, ease: "back.out(1.5)", scrollTrigger: { trigger: ".exp-btn", start: "top 90%", toggleActions: "play none none reset" } });

        const previewImg = document.getElementById('project-preview');
        let isScrolling = false;
        let scrollTimer;
        
        function showPreview(card, x, y) {
            if (isMobile) return; 
            const imgUrl = card.getAttribute('data-image');
            if (previewImg.src !== imgUrl) previewImg.src = imgUrl; 
            if (!previewImg.classList.contains('project-preview-active')) {
                previewImg.classList.add('project-preview-active');
                gsap.set(previewImg, { x: x, y: y, scale: 0.5, opacity: 0 }); 
                gsap.to(previewImg, { opacity: 1, scale: 1, duration: 0.4, ease: "back.out(1.5)", overwrite: "auto" });
            }
        }

        function hidePreview() {
            if (previewImg && previewImg.classList.contains('project-preview-active')) {
                previewImg.classList.remove('project-preview-active');
                gsap.to(previewImg, { opacity: 0, scale: 0.5, duration: 0.3, ease: "power2.in", overwrite: "auto" });
            }
        }

        document.querySelectorAll('.project-card').forEach(card => {
            card.addEventListener('mouseenter', (e) => { if(!isScrolling) showPreview(card, e.clientX, e.clientY); });
            card.addEventListener('mousemove', (e) => {
                if (!isScrolling && previewImg && !previewImg.classList.contains('project-preview-active')) { showPreview(card, e.clientX, e.clientY); }
            });
            card.addEventListener('mouseleave', () => { hidePreview(); });
        });
        
        lenis.on('scroll', () => {
            hidePreview();
            isScrolling = true;
            clearTimeout(scrollTimer);
            scrollTimer = setTimeout(() => {
                isScrolling = false;
                if (!isMobile) {
                    const el = document.elementFromPoint(mouseX, mouseY);
                    const card = el ? el.closest('.project-card') : null;
                    if (card) { showPreview(card, mouseX, mouseY); }
                }
            }, 100); 
        });

        document.addEventListener('mousemove', (e) => {
            if(previewImg && previewImg.classList.contains('project-preview-active') && !isScrolling){
                gsap.to(previewImg, { x: e.clientX, y: e.clientY, duration: 0.4, ease: "power3.out", overwrite: "auto" });
            }
        });
    }

    if(document.querySelector('.project-showcase')) {
        const tlProj = gsap.timeline({ onComplete: () => ScrollTrigger.refresh() });

        tlProj.fromTo(".hero-title", 
            { y: "120%", skewY: 8, letterSpacing: "0.15em", opacity: 0 },
            { y: "0%", skewY: 0, letterSpacing: "normal", opacity: 1, duration: 1.8, ease: "expo.out" }
        )
        .fromTo("#hero-line", { scaleX: 0, opacity: 0 }, { scaleX: 1, opacity: 1, duration: 1.2, ease: "expo.out" }, "-=1.0")
        
        .add(() => {
            if (navbar) {
                navbar.classList.remove('nav-hidden');
                navbar.classList.add('nav-visible');
            }
            if (!isMobile) {
                gsap.fromTo(".nav-item-home", { y: "100%", opacity: 0 }, { y: "0%", opacity: 1, duration: 1, ease: "expo.out" });
                gsap.fromTo(".nav-item-group", { y: "100%", opacity: 0 }, { y: "0%", opacity: 1, duration: 1, stagger: 0, ease: "expo.out", delay: 0.2 });
            }
        }, "-=1.0")
        
        .fromTo(".hero-desc", { y: "100%", opacity: 0 }, { y: "0%", opacity: 1, duration: 1.2, stagger: 0.2, ease: "expo.out" }, "-=1.2")
        .add(() => {
            if(themeToggle) { 
                themeToggle.classList.remove('theme-hidden'); 
                themeToggle.classList.add('theme-visible'); 
            }
        }, "-=0.5");

        document.querySelectorAll('.project-showcase').forEach((section) => {
            const title = section.querySelector('.proj-title');
            if(title) { gsap.fromTo(title, { y: "120%", skewY: 8, letterSpacing: "0.15em", opacity: 0 }, { y: "0%", skewY: 0, letterSpacing: "normal", opacity: 1, duration: 1.5, ease: "power4.out", scrollTrigger: { trigger: section, start: "top 75%", toggleActions: "play none none reverse" } }); }

            const tags = section.querySelectorAll('.proj-tags li');
            if(tags.length) { gsap.fromTo(tags, { y: 20, opacity: 0, scale: 0.8 }, { y: 0, opacity: 1, scale: 1, duration: 0.8, stagger: 0.1, ease: "back.out(1.5)", scrollTrigger: { trigger: section, start: "top 70%", toggleActions: "play none none reverse" } }); }

            const desc = section.querySelector('.proj-desc p');
            if(desc) { gsap.fromTo(desc, { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 1.5, ease: "power3.out", scrollTrigger: { trigger: section, start: "top 65%", toggleActions: "play none none reverse" } }); }
            
            const link = section.querySelector('.proj-link');
            if(link) { gsap.fromTo(link, { y: "120%", skewY: 8, opacity: 0 }, { y: "0%", skewY: 0, opacity: 1, duration: 1.2, ease: "power4.out", scrollTrigger: { trigger: section, start: "top 60%", toggleActions: "play none none reverse" } }); }

            const line = section.querySelector('.section-line');
            if(line) { gsap.fromTo(line, { scaleX: 0 }, { scaleX: 1, duration: 1.5, ease: "expo.out", scrollTrigger: { trigger: section, start: "top 80%", toggleActions: "play none none reverse" } }); }

            const images = section.querySelectorAll('.proj-img-wrap');
            images.forEach((wrap) => {
                gsap.to(wrap, { opacity: 1, duration: 1.5, ease: "power2.out", scrollTrigger: { trigger: wrap, start: "top 80%", toggleActions: "play none none reverse" } });
            });
        });
    }

    if(document.getElementById('contact')) {
        const contactTopTl = gsap.timeline({ scrollTrigger: { trigger: "#contact", start: "top 90%", toggleActions: "play none none reset" } });
        
        contactTopTl.fromTo(".contact-title", 
            { y: "120%", skewY: 8, letterSpacing: "0.15em", opacity: 0 }, 
            { y: "0%", skewY: 0, letterSpacing: "normal", opacity: 1, duration: 1.5, ease: "power4.out" }
        )
        .fromTo(".anim-contact-top", 
            { y: "120%", skewY: 8, letterSpacing: "0.1em", opacity: 0 }, 
            { y: "0%", skewY: 0, letterSpacing: "normal", opacity: 1, duration: 1.2, stagger: { amount: 0.6, from: "start", ease: "power2.out" }, ease: "power4.out" }, 
            "-=1.1" 
        );

        gsap.fromTo(".anim-contact-bottom", 
            { y: "120%", skewY: 8, letterSpacing: "0.1em", opacity: 0 }, 
            { 
                y: "0%", skewY: 0, letterSpacing: "normal", opacity: 1, duration: 1.2, stagger: 0.1, ease: "power4.out", 
                scrollTrigger: { trigger: "#footer-bye", start: "top 85%", toggleActions: "play none none reset" } 
            }
        );

        let dynamicRollTimer;
        let isHoveringFooter = false;

        function rollRandomWord() {
            if (isHoveringFooter) return; 
            const rollers = document.querySelectorAll('.word-roller');
            if (rollers.length === 0) return;
            const randomIndex = Math.floor(Math.random() * rollers.length);
            const target = rollers[randomIndex];

            gsap.fromTo(target, { y: "0%" }, { 
                y: "-100%", duration: 0.8, ease: "back.inOut(1.2)", 
                onComplete: () => {
                    gsap.set(target, { y: "0%" }); 
                    if (!isHoveringFooter) dynamicRollTimer = setTimeout(rollRandomWord, Math.random() * 1500 + 1000);
                }
            });
        }

        gsap.fromTo(".ascend-word", { y: "120%", opacity: 0 }, { 
            y: "0%", opacity: 1, duration: 1.2, stagger: 0.15, ease: "expo.out", 
            scrollTrigger: { 
                trigger: "#footer-bye", start: "top 90%", toggleActions: "play none none reset", 
                onEnter: () => {
                    if(!window.rollingStarted) {
                        window.rollingStarted = true;
                        dynamicRollTimer = setTimeout(rollRandomWord, 1000);
                    }
                },
                onLeaveBack: () => {
                    window.rollingStarted = false;
                    clearTimeout(dynamicRollTimer);
                    gsap.killTweensOf('.word-roller');
                    gsap.set('.word-roller', { y: "0%" });
                }
            } 
        });

        const footerBye = document.getElementById('footer-bye');
        if (footerBye) {
            footerBye.addEventListener('mouseenter', () => {
                isHoveringFooter = true;
                clearTimeout(dynamicRollTimer); 
                gsap.killTweensOf('.word-roller'); 
                gsap.to('.word-roller', { y: "-100%", duration: 0.6, stagger: 0.05, ease: "expo.out" });
            });

            footerBye.addEventListener('mouseleave', () => {
                gsap.to('.word-roller', { 
                    y: "0%", duration: 0.6, stagger: 0.05, ease: "expo.out",
                    onComplete: () => {
                        isHoveringFooter = false;
                        clearTimeout(dynamicRollTimer);
                        dynamicRollTimer = setTimeout(rollRandomWord, 500); 
                    }
                });
            });
        }
    }
});
