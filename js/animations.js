/* ============================================================
   BloodBridge — Animation Controller
   ============================================================ */

// ── Count Up Animation (60fps) ──
export function countUp(element, target, duration = 1200) {
    if (!element) return;
    const start = performance.now();
    const from = 0;

    function tick(now) {
        const elapsed = now - start;
        const progress = Math.min(elapsed / duration, 1);
        // Ease-out cubic
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = Math.round(from + (target - from) * eased);
        element.textContent = current;
        if (progress < 1) requestAnimationFrame(tick);
    }

    element.classList.add('anim-count-up');
    requestAnimationFrame(tick);
}

// ── Stagger In Elements ──
export function staggerIn(elements, delayMs = 60, animClass = 'anim-page-enter') {
    if (!elements || !elements.length) return;
    Array.from(elements).forEach((el, i) => {
        el.style.opacity = '0';
        setTimeout(() => {
            el.style.opacity = '';
            el.classList.add(animClass);
        }, i * delayMs);
    });
}

// ── IntersectionObserver animation trigger ──
export function observeAndAnimate(selector, animClass = 'anim-slide-up', options = {}) {
    const els = document.querySelectorAll(selector);
    if (!els.length) return;

    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry, i) => {
            if (entry.isIntersecting) {
                const delay = (options.stagger || 0) * i;
                setTimeout(() => {
                    entry.target.classList.add(animClass);
                    entry.target.style.opacity = '1';
                }, delay);
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: options.threshold || 0.15 });

    els.forEach(el => {
        if (!options.noHide) el.style.opacity = '0';
        observer.observe(el);
    });

    return observer;
}

// ── Bell Shake Manager ──
let bellInterval = null;
export function startBellShake(bellElement, hasUnread = true) {
    if (!bellElement) return;
    if (bellInterval) clearInterval(bellInterval);

    if (hasUnread) {
        bellElement.classList.add('anim-bell-shake');
        bellElement.addEventListener('animationend', () => {
            bellElement.classList.remove('anim-bell-shake');
        }, { once: true });

        bellInterval = setInterval(() => {
            bellElement.classList.add('anim-bell-shake');
            bellElement.addEventListener('animationend', () => {
                bellElement.classList.remove('anim-bell-shake');
            }, { once: true });
        }, 30000);
    }
}

export function stopBellShake() {
    if (bellInterval) { clearInterval(bellInterval); bellInterval = null; }
}

// ── Confetti Burst ──
export function confettiBurst() {
    const container = document.getElementById('confetti-container');
    if (!container) return;

    const colors = ['#C0392B', '#27AE60', '#F39C12', '#1A7A8A', '#E74C3C', '#3498DB'];
    const pieces = 30;

    for (let i = 0; i < pieces; i++) {
        const piece = document.createElement('div');
        piece.className = 'confetti-piece';
        piece.style.left = (30 + Math.random() * 40) + '%';
        piece.style.bottom = '40%';
        piece.style.background = colors[Math.floor(Math.random() * colors.length)];
        piece.style.animationDelay = (Math.random() * 400) + 'ms';
        piece.style.animationDuration = (1000 + Math.random() * 1000) + 'ms';
        piece.style.transform = `rotate(${Math.random()*360}deg)`;
        piece.style.width = (6 + Math.random() * 6) + 'px';
        piece.style.height = (10 + Math.random() * 12) + 'px';
        container.appendChild(piece);
    }

    setTimeout(() => { container.innerHTML = ''; }, 3000);
}

// ── FLIP Animation Helper ──
export function flipAnimate(parent, duration = 400) {
    const children = Array.from(parent.children);
    // Record old positions
    const oldRects = children.map(c => c.getBoundingClientRect());

    return () => {
        const newRects = children.map(c => c.getBoundingClientRect());
        children.forEach((child, i) => {
            const dx = oldRects[i].left - newRects[i].left;
            const dy = oldRects[i].top - newRects[i].top;
            if (dx === 0 && dy === 0) return;
            child.style.transform = `translate(${dx}px, ${dy}px)`;
            child.style.transition = 'none';
            requestAnimationFrame(() => {
                child.style.transition = `transform ${duration}ms var(--ease-out)`;
                child.style.transform = '';
            });
        });
    };
}

// ── Page Transition ──
export async function pageTransition(container, renderFn) {
    // Exit animation
    container.classList.add('anim-page-exit');
    await new Promise(r => setTimeout(r, 200));
    container.classList.remove('anim-page-exit');

    // Render new content
    await renderFn();

    // Enter animation
    container.classList.add('anim-page-enter');
    container.addEventListener('animationend', () => {
        container.classList.remove('anim-page-enter');
    }, { once: true });
}

// ── Skeleton Loader ──
export function showSkeleton(container, count = 3, type = 'card') {
    let html = '';
    for (let i = 0; i < count; i++) {
        if (type === 'card') {
            html += `<div class="skeleton skeleton-card" style="height:120px;margin-bottom:16px;"></div>`;
        } else if (type === 'row') {
            html += `<div style="display:flex;gap:16px;margin-bottom:16px;">
                <div class="skeleton skeleton-avatar"></div>
                <div style="flex:1;">
                    <div class="skeleton skeleton-text w-60"></div>
                    <div class="skeleton skeleton-text w-80"></div>
                </div>
            </div>`;
        }
    }
    container.innerHTML = html;
}
