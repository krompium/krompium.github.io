// main.js

// 1. Inisialisasi Lenis (Smooth Scroll)
const lenis = new Lenis({ duration: 1.2, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true });
lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add((time)=>{ lenis.raf(time * 1000) });
gsap.ticker.lagSmoothing(0);

// 2. Hash Link Scrolling
window.addEventListener('DOMContentLoaded', () => {
    if (window.location.hash) {
        setTimeout(() => {
            lenis.scrollTo(window.location.hash, { offset: 0, duration: 1.5, easing: function(t) { return t === 1 ? 1 : 1 - Math.pow(2, -10 * t); } });
        }, 800);
    }
});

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

// 3. Custom Cursor Logic
const cursor = document.getElementById('custom-cursor');
gsap.set(cursor, { opacity: 0 });
let isCursorVisible = false;
let mouseX = 0;
let mouseY = 0;

document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    if (!isCursorVisible) { gsap.to(cursor, { opacity: 1, duration: 0.3 }); isCursorVisible = true; }
    gsap.to(cursor, { x: mouseX, y: mouseY, duration: 0.1, ease: "power2.out" });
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

// 4. Navbar & Theme Toggle Hide on Scroll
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

// 5. Digital Clock Logic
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

// 6. Global Theme Logic Initialization
const themeIcon = document.getElementById('theme-icon');
if(themeIcon){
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