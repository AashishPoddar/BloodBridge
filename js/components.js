/* ============================================================
   BloodBridge — Shared UI Components
   ============================================================ */

// ── SVG Icons ──
export const icons = {
    bloodDrop: `<svg viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M16 2C16 2 6 14 6 20a10 10 0 0020 0C26 14 16 2 16 2z" fill="#C0392B"/><path d="M12 20a4 4 0 008 0c0-4-4-8-4-8s-4 4-4 8z" fill="#E74C3C" opacity="0.4"/></svg>`,
    dashboard: `<svg viewBox="0 0 20 20" fill="currentColor"><rect x="2" y="2" width="7" height="7" rx="1.5"/><rect x="11" y="2" width="7" height="7" rx="1.5"/><rect x="2" y="11" width="7" height="7" rx="1.5"/><rect x="11" y="11" width="7" height="7" rx="1.5"/></svg>`,
    request: `<svg viewBox="0 0 20 20" fill="currentColor"><path d="M10 2a8 8 0 100 16 8 8 0 000-16zm1 11H9v-2h2v2zm0-4H9V5h2v4z"/></svg>`,
    history: `<svg viewBox="0 0 20 20" fill="currentColor"><path d="M10 2a8 8 0 100 16 8 8 0 000-16zm1 8.41l3.3 3.3-1.42 1.41L9 11.59V6h2v4.41z"/></svg>`,
    profile: `<svg viewBox="0 0 20 20" fill="currentColor"><path d="M10 10a4 4 0 100-8 4 4 0 000 8zm-7 8a7 7 0 0114 0H3z"/></svg>`,
    settings: `<svg viewBox="0 0 20 20" fill="currentColor"><path d="M11.5 2.5l.7 2.1a6 6 0 011.5.9l2.1-.4 1.5 2.6-1.4 1.6a6 6 0 010 1.8l1.4 1.6-1.5 2.6-2.1-.4a6 6 0 01-1.5.9l-.7 2.1h-3l-.7-2.1a6 6 0 01-1.5-.9l-2.1.4-1.5-2.6 1.4-1.6a6 6 0 010-1.8L2.7 7.7l1.5-2.6 2.1.4a6 6 0 011.5-.9l.7-2.1h3zM10 7a3 3 0 100 6 3 3 0 000-6z"/></svg>`,
    logout: `<svg viewBox="0 0 20 20" fill="currentColor"><path d="M3 3h8v2H5v10h6v2H3V3zm10.5 4L17 10l-3.5 3v-2H8v-2h5.5V7z"/></svg>`,
    bell: `<svg viewBox="0 0 20 20" fill="currentColor"><path d="M10 2a6 6 0 00-6 6v3l-2 2v1h16v-1l-2-2V8a6 6 0 00-6-6zm-1 16h2a1 1 0 01-2 0z"/></svg>`,
    hospital: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M12 7v10M7 12h10"/></svg>`,
    bloodBank: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2C12 2 5 10 5 15a7 7 0 0014 0C19 10 12 2 12 2z"/><path d="M12 12v4M10 14h4"/></svg>`,
    donor: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>`,
    check: `<svg viewBox="0 0 20 20" fill="currentColor"><path d="M16.7 5.3a1 1 0 010 1.4l-8 8a1 1 0 01-1.4 0l-4-4a1 1 0 111.4-1.4L8 12.6l7.3-7.3a1 1 0 011.4 0z"/></svg>`,
    x: `<svg viewBox="0 0 20 20" fill="currentColor"><path d="M4.3 4.3a1 1 0 011.4 0L10 8.6l4.3-4.3a1 1 0 111.4 1.4L11.4 10l4.3 4.3a1 1 0 01-1.4 1.4L10 11.4l-4.3 4.3a1 1 0 01-1.4-1.4L8.6 10 4.3 5.7a1 1 0 010-1.4z"/></svg>`,
    plus: `<svg viewBox="0 0 20 20" fill="currentColor"><path d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z"/></svg>`,
    trash: `<svg viewBox="0 0 20 20" fill="currentColor"><path d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z"/></svg>`,
    location: `<svg viewBox="0 0 20 20" fill="currentColor"><path d="M10 2a6 6 0 00-6 6c0 4.5 6 10 6 10s6-5.5 6-10a6 6 0 00-6-6zm0 8a2 2 0 110-4 2 2 0 010 4z"/></svg>`,
    phone: `<svg viewBox="0 0 20 20" fill="currentColor"><path d="M2 3a1 1 0 011-1h2.153a1 1 0 01.986.836l.74 4.435a1 1 0 01-.54 1.06l-1.548.773a11.037 11.037 0 006.105 6.105l.774-1.548a1 1 0 011.059-.54l4.435.74a1 1 0 01.836.986V17a1 1 0 01-1 1h-2C7.82 18 2 12.18 2 5V3z"/></svg>`,
    email: `<svg viewBox="0 0 20 20" fill="currentColor"><path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z"/><path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z"/></svg>`,
    send: `<svg viewBox="0 0 20 20" fill="currentColor"><path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z"/></svg>`,
    arrowRight: `<svg viewBox="0 0 20 20" fill="currentColor"><path d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z"/></svg>`,
    arrowBack: `<svg viewBox="0 0 20 20" fill="currentColor"><path d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010 1.414z"/></svg>`,
    calendar: `<svg viewBox="0 0 20 20" fill="currentColor"><path d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z"/></svg>`,
    inventory: `<svg viewBox="0 0 20 20" fill="currentColor"><path d="M3 3a1 1 0 000 2h11a1 1 0 100-2H3zM3 7a1 1 0 000 2h7a1 1 0 100-2H3zM3 11a1 1 0 100 2h4a1 1 0 100-2H3zM15 8a1 1 0 10-2 0v5.586l-1.293-1.293a1 1 0 00-1.414 1.414l3 3a1 1 0 001.414 0l3-3a1 1 0 00-1.414-1.414L15 13.586V8z"/></svg>`,
    approve: `<svg viewBox="0 0 20 20" fill="currentColor"><path d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.7-9.3a1 1 0 00-1.4-1.4L9 10.6 7.7 9.3a1 1 0 00-1.4 1.4l2 2a1 1 0 001.4 0l4-4z"/></svg>`,
    reports: `<svg viewBox="0 0 20 20" fill="currentColor"><path d="M2 11a1 1 0 011-1h2a1 1 0 011 1v5a1 1 0 01-1 1H3a1 1 0 01-1-1v-5zm6-4a1 1 0 011-1h2a1 1 0 011 1v9a1 1 0 01-1 1H9a1 1 0 01-1-1V7zm6-3a1 1 0 011-1h2a1 1 0 011 1v12a1 1 0 01-1 1h-2a1 1 0 01-1-1V4z"/></svg>`,
    heart: `<svg viewBox="0 0 20 20" fill="currentColor"><path d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z"/></svg>`,
    alert: `<svg viewBox="0 0 20 20" fill="currentColor"><path d="M10 2a8 8 0 100 16 8 8 0 000-16zm1 4a1 1 0 00-2 0v4a1 1 0 002 0V6zm-1 8a1 1 0 100-2 1 1 0 000 2z"/></svg>`,
    shield: `<svg viewBox="0 0 20 20" fill="currentColor"><path d="M10 1l-8 4v5c0 4.5 3.4 8.7 8 9.7 4.6-1 8-5.2 8-9.7V5l-8-4zm-1 13l-3.5-3.5 1.4-1.4L9 11.2l4.1-4.1 1.4 1.4L9 14z"/></svg>`,
    eye: `<svg viewBox="0 0 20 20" fill="currentColor"><path d="M10 12a2 2 0 100-4 2 2 0 000 4z"/><path d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z"/></svg>`,
    star: `<svg viewBox="0 0 20 20" fill="currentColor"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/></svg>`,
    chevronDown: `<svg viewBox="0 0 20 20" fill="currentColor"><path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"/></svg>`,
    info: `<svg viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clip-rule="evenodd"/></svg>`,
    document: `<svg viewBox="0 0 20 20" fill="currentColor"><path d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 6a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h6a1 1 0 100-2H7z"/></svg>`,
};

// ── Blood Drop + Hands Illustration (SVG) ──
export function bloodDropIllustration(size = 100) {
    return `<div class="blood-drop-illus anim-blood-pulse-fast" style="width:${size}px;height:${size+30}px;margin:0 auto;">
        <svg viewBox="0 0 100 130" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M50 5C50 5 20 45 20 70a30 30 0 0060 0C80 45 50 5 50 5z" fill="#C0392B"/>
            <path d="M38 70a12 12 0 0024 0c0-12-12-28-12-28S38 58 38 70z" fill="#E74C3C" opacity="0.5"/>
            <ellipse cx="42" cy="62" rx="4" ry="6" fill="white" opacity="0.3"/>
            <path d="M25 95C15 100 10 110 10 120c0 3 1 6 3 8h74c2-2 3-5 3-8 0-10-5-20-15-25" stroke="#D4A373" stroke-width="3" fill="none"/>
            <path d="M35 95c-5 3-10 10-10 18" stroke="#D4A373" stroke-width="2.5" fill="none"/>
            <path d="M65 95c5 3 10 10 10 18" stroke="#D4A373" stroke-width="2.5" fill="none"/>
        </svg>
    </div>`;
}

// ── Render Sidebar ──
export function renderSidebar(type, activeItem, context = {}) {
    const shell = document.getElementById('app-shell');
    const sidebar = document.getElementById('sidebar');

    if (type === 'none') {
        shell.className = 'no-sidebar';
        sidebar.setAttribute('aria-hidden', 'true');
        sidebar.innerHTML = '';
        return;
    }

    shell.className = 'has-sidebar';
    sidebar.setAttribute('aria-hidden', 'false');

    let navItems = [];
    let accentClass = '';

    if (type === 'hospital') {
        accentClass = '';
        navItems = [
            { id: 'hospital-reg', label: 'Hospital Registration', icon: 'hospital', route: '#/hospital/register' },
            { id: 'hospital-list', label: 'Registered Hospitals', icon: 'approve', route: '#/hospital/registered' },
            { id: 'back-login', label: 'Back to Login', icon: 'arrowBack', route: '#/' },
        ];
    } else if (type === 'hospital-dashboard') {
        navItems = [
            { id: 'dashboard', label: 'Dashboard', icon: 'dashboard', route: `#/hospital/${context.id}` },
            { id: 'req-history', label: 'Requests History', icon: 'history', route: `#/hospital/${context.id}/history` },
            { id: 'hosp-settings', label: 'Settings', icon: 'settings', route: `#/hospital/${context.id}/settings` },
            { id: 'back-login', label: 'Back to Login', icon: 'arrowBack', route: '#/' },
        ];
    } else if (type === 'bloodbank') {
        navItems = [
            { id: 'bb-reg', label: 'Blood Bank Registration', icon: 'bloodBank', route: '#/bloodbank/register' },
            { id: 'bb-list', label: 'Registered Blood Banks', icon: 'approve', route: '#/bloodbank/registered' },
            { id: 'back-login', label: 'Back to Login', icon: 'arrowBack', route: '#/' },
        ];
    } else if (type === 'bloodbank-dashboard') {
        navItems = [
            { id: 'dashboard', label: 'Dashboard', icon: 'dashboard', route: `#/bloodbank/${context.id}` },
            { id: 'approvals', label: 'Approvals', icon: 'approve', route: `#/bloodbank/${context.id}/approvals` },
            { id: 'bb-settings', label: 'Settings', icon: 'settings', route: `#/bloodbank/${context.id}/settings` },
            { id: 'logout', label: 'Logout', icon: 'logout', route: '#/', isLogout: true },
        ];
    } else if (type === 'donor') {
        accentClass = 'teal-active';
        navItems = [
            { id: 'dashboard', label: 'Dashboard', icon: 'dashboard', route: '#/donor/dashboard' },
            { id: 'alerts', label: 'Alerts', icon: 'alert', route: '#/donor/alerts', badge: context.alertCount || 0 },
            { id: 'don-history', label: 'History', icon: 'history', route: '#/donor/history' },
            { id: 'don-settings', label: 'Settings', icon: 'settings', route: '#/donor/settings' },
            { id: 'logout', label: 'Logout', icon: 'logout', route: '#/', isLogout: true },
        ];
    }

    sidebar.innerHTML = `
        <div class="sidebar-logo">
            <div class="logo-icon anim-blood-pulse">${icons.bloodDrop}</div>
            <div class="logo-text"><span>Blood</span> Bridge</div>
        </div>
        <nav class="sidebar-nav">
            ${navItems.map(item => `
                <a href="${item.route}" class="sidebar-nav-item ${item.id === activeItem ? 'active ' + accentClass : ''} ${item.isLogout ? 'logout-item' : ''}" data-nav-id="${item.id}">
                    <span class="nav-icon">${icons[item.icon] || ''}</span>
                    <span>${item.label}</span>
                    ${item.badge ? `<span class="nav-badge anim-badge-bounce">${item.badge}</span>` : ''}
                </a>
            `).join('')}
        </nav>
        <div class="sidebar-illustration">
            ${bloodDropIllustration(90)}
            <p class="illus-text">Every drop you give<br>can save a life.</p>
        </div>
    `;

    // Animate active nav indicator
    const activeNav = sidebar.querySelector('.sidebar-nav-item.active');
    if (activeNav) activeNav.classList.add('anim-nav-slide');
}

// ── Toast Notification System ──
let toastCount = 0;
export function showToast(message, type = 'success', duration = 3500) {
    const container = document.getElementById('toast-container');
    if (!container) return;

    // Limit to 3 toasts
    while (container.children.length >= 3) {
        container.removeChild(container.firstChild);
    }

    const id = `toast-${++toastCount}`;
    const iconMap = {
        success: `<svg class="toast-icon" viewBox="0 0 20 20" fill="#27AE60"><path d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.7-9.3a1 1 0 00-1.4-1.4L9 10.6 7.7 9.3a1 1 0 00-1.4 1.4l2 2a1 1 0 001.4 0l4-4z"/></svg>`,
        error: `<svg class="toast-icon" viewBox="0 0 20 20" fill="#E74C3C"><path d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-5H9v-2h2v2zm0-4H9V5h2v4z"/></svg>`,
        info: `<svg class="toast-icon" viewBox="0 0 20 20" fill="#1A7A8A"><path d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-5H9v-4h2v4zm0-6H9V5h2v2z"/></svg>`,
        warning: `<svg class="toast-icon" viewBox="0 0 20 20" fill="#F39C12"><path d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13H9v-2h2v2zm0-4H9V6h2v3z"/></svg>`,
    };

    const toast = document.createElement('div');
    toast.id = id;
    toast.className = `toast toast-${type} anim-toast-in`;
    toast.innerHTML = `
        ${iconMap[type] || iconMap.info}
        <span class="toast-message">${message}</span>
        <span class="toast-close" onclick="this.closest('.toast').remove()">${icons.x}</span>
        <div class="toast-progress ${type}" style="animation:progressDrain ${duration}ms linear both;"></div>
    `;

    // Pause on hover
    let timeout;
    toast.addEventListener('mouseenter', () => {
        const prog = toast.querySelector('.toast-progress');
        if (prog) prog.style.animationPlayState = 'paused';
        clearTimeout(timeout);
    });
    toast.addEventListener('mouseleave', () => {
        const prog = toast.querySelector('.toast-progress');
        if (prog) prog.style.animationPlayState = 'running';
        timeout = setTimeout(() => removeToast(toast), 1500);
    });

    container.appendChild(toast);

    timeout = setTimeout(() => removeToast(toast), duration);
}

function removeToast(toast) {
    if (!toast || !toast.parentNode) return;
    toast.classList.remove('anim-toast-in');
    toast.classList.add('anim-toast-out');
    setTimeout(() => toast.remove(), 300);
}

// ── Modal System ──
export function showModal(contentHTML) {
    const overlay = document.getElementById('modal-overlay');
    const content = document.getElementById('modal-content');
    if (!overlay || !content) return;
    content.innerHTML = contentHTML;
    overlay.classList.add('visible');
    overlay.setAttribute('aria-hidden', 'false');
    content.classList.add('anim-alert-slide-up');

    overlay.onclick = (e) => {
        if (e.target === overlay) hideModal();
    };
}

export function hideModal() {
    const overlay = document.getElementById('modal-overlay');
    const content = document.getElementById('modal-content');
    if (!overlay) return;
    content.classList.remove('anim-alert-slide-up');
    content.classList.add('anim-page-exit');
    setTimeout(() => {
        overlay.classList.remove('visible');
        overlay.setAttribute('aria-hidden', 'true');
        content.classList.remove('anim-page-exit');
        content.innerHTML = '';
    }, 200);
}

// ── Bell Icon with Badge ──
export function renderBell(count = 0) {
    return `<div class="bell-wrapper" id="bell-wrapper">
        <span class="bell-icon">${icons.bell}</span>
        ${count > 0 ? `<span class="bell-badge anim-badge-bounce">${count}</span>` : ''}
    </div>`;
}
