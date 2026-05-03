/* ============================================================
   BloodBridge — Homepage (Redesigned to match reference)
   ============================================================ */
import { renderSidebar, icons } from '../components.js';
import { observeAndAnimate, staggerIn } from '../animations.js';

export function renderHomepage(app) {
    renderSidebar('none');

    app.innerHTML = `
    <!-- ═══ Hero Section ═══ -->
    <section class="hero">
        <div class="hero-particles" id="hero-particles"></div>

        <nav class="hero-nav">
            <div class="hero-logo">
                <div class="hero-logo-icon anim-blood-pulse">${icons.bloodDrop}</div>
                <div class="hero-logo-text"><span>Blood</span>Bridge</div>
            </div>
            <a href="javascript:void(0)" class="btn-get-started" id="btn-get-started">Get Started</a>
        </nav>

        <div class="hero-content">
            <div class="hero-text anim-slide-left">
                <h1 class="hero-title">Every Drop Counts.<br>Every Second Matters.</h1>
                <p class="hero-subtitle">BloodBridge connects donors, hospitals, and blood banks in real-time to save lives faster than ever.</p>
            </div>

            <div class="hero-illustration">
                <div class="hero-blood-drop">
                    <svg viewBox="0 0 220 280" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <defs>
                            <radialGradient id="dropGrad" cx="50%" cy="40%" r="50%">
                                <stop offset="0%" stop-color="#E74C3C"/>
                                <stop offset="100%" stop-color="#96281B"/>
                            </radialGradient>
                            <filter id="dropShadow">
                                <feDropShadow dx="0" dy="4" stdDeviation="12" flood-color="#C0392B" flood-opacity="0.4"/>
                            </filter>
                        </defs>
                        <path d="M110 15C110 15 35 115 35 175a75 75 0 00150 0C185 115 110 15 110 15z"
                              fill="url(#dropGrad)" filter="url(#dropShadow)"/>
                        <ellipse cx="85" cy="150" rx="18" ry="30" fill="white" opacity="0.12" transform="rotate(-15 85 150)"/>
                        <ellipse cx="80" cy="140" rx="8" ry="14" fill="white" opacity="0.2" transform="rotate(-15 80 140)"/>
                    </svg>
                    <div class="hero-ekg-line">
                        <svg viewBox="0 0 200 60" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M0 30 L40 30 L50 10 L60 50 L70 20 L80 40 L90 30 L200 30"
                                  stroke="white" stroke-width="2.5" stroke-linecap="round"
                                  class="anim-ekg-sweep" opacity="0.9"/>
                        </svg>
                    </div>
                </div>
            </div>
        </div>

        <!-- Red cityscape silhouette -->
        <div class="hero-cityscape">
            <svg viewBox="0 0 1440 120" fill="none" preserveAspectRatio="none" style="width:100%;height:100%;">
                <path d="M0 120V85h30V55h15v30h25V45h12v40h20V60h15v25h35V50h12v35h25V40h15v45h30V55h12v30h20V50h15v35h35V40h15v45h25V60h12v25h30V50h15v35h20V40h12v45h35V55h15v30h25V45h12v40h30V50h15v35h20V60h12v25h35V40h15v45h25V55h12v30h30V45h15v40h20V50h12v35h35V60h15v25h25V40h12v45h30V55h15v30h20V45h12v40h35V50h15v35h25V60h12v25h30V40h15v45h20V55h12v30h35V50h15v35h25V45h12v40h30V120z"
                      fill="#96281B" opacity="0.5"/>
                <path d="M0 120V90h40V65h20v25h30V55h15v35h25V70h20v20h40V60h15v30h30V50h20v40h25V65h15v25h35V55h20v35h30V75h15v15h25V60h20v30h40V70h15v20h30V55h20v35h25V65h15v25h35V50h20v40h30V70h15v20h25V55h20v35h40V65h15v25h30V75h20v15h25V60h15v30h35V70h20v20h30V55h15v35h25V75h20v15h40V65h15v25h30V50h20v40h25V70h15v20h35V55h20v35h30V75h15v15h25V60h20v30h40V120z"
                      fill="#7B1A1A" opacity="0.35"/>
            </svg>
        </div>
    </section>

    <!-- ═══ Join Our Network Section ═══ -->
    <section class="network-section" id="network-section">
        <h2 class="network-title"><span class="emoji">👥</span> Join Our Network</h2>
        <p class="network-subtitle">Choose your role and make a difference today</p>

        <div class="role-cards">
            <a href="#/donor" class="role-card donor-card" id="card-donor">
                <div class="role-card-icon">
                    <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.5">
                        <circle cx="24" cy="14" r="8"/>
                        <path d="M8 42c0-8.837 7.163-16 16-16s16 7.163 16 16"/>
                        <path d="M24 30l-3 6h6l-3-6z" fill="currentColor" stroke="none"/>
                    </svg>
                </div>
                <h3>As a Donor</h3>
                <p>Donate blood, save lives. Get alerts for nearby requests and be a real hero.</p>
                <span class="role-card-btn">Register as Donor <span class="arrow">→</span></span>
            </a>

            <a href="#/hospital/register" class="role-card hospital-card" id="card-hospital">
                <div class="role-card-icon">
                    <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.5">
                        <rect x="6" y="10" width="36" height="32" rx="3"/>
                        <path d="M24 18v12M18 24h12"/>
                        <path d="M16 4h16v6H16z" fill="currentColor" opacity="0.15"/>
                        <rect x="16" y="4" width="16" height="6" rx="2"/>
                    </svg>
                </div>
                <h3>As a Hospital</h3>
                <p>Request blood in emergencies and get matched with eligible donors instantly.</p>
                <span class="role-card-btn">Hospital Login <span class="arrow">→</span></span>
            </a>

            <a href="#/bloodbank/register" class="role-card bank-card" id="card-bank">
                <div class="role-card-icon">
                    <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.5">
                        <rect x="8" y="14" width="32" height="28" rx="3"/>
                        <path d="M24 4C24 4 16 14 16 20a8 8 0 0016 0C32 14 24 4 24 4z"/>
                        <path d="M24 18v6M21 21h6"/>
                    </svg>
                </div>
                <h3>As a Blood Bank</h3>
                <p>Manage blood inventory and respond to requests efficiently.</p>
                <span class="role-card-btn">Blood Bank Login <span class="arrow">→</span></span>
            </a>
        </div>
    </section>

    <!-- ═══ How It Works Section ═══ -->
    <section class="how-section" id="how-section">
        <h2 class="how-title">How It Works</h2>
        <p class="how-subtitle">A seamless process that connects help to those who need it most.</p>

        <div class="how-steps">
            <div class="how-connector">
                <div class="how-connector-line" id="how-connector-line"></div>
            </div>

            <div class="how-step" data-step="1">
                <div class="how-step-icon">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/>
                        <polyline points="14 2 14 8 20 8"/>
                        <line x1="16" y1="13" x2="8" y2="13"/>
                        <line x1="16" y1="17" x2="8" y2="17"/>
                    </svg>
                </div>
                <div class="how-step-number">1</div>
                <h4>Create Request</h4>
                <p>Hospitals or blood banks create a blood request in seconds.</p>
            </div>

            <div class="how-step" data-step="2">
                <div class="how-step-icon">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/>
                        <circle cx="12" cy="10" r="3"/>
                    </svg>
                </div>
                <div class="how-step-number">2</div>
                <h4>Find Donors</h4>
                <p>Our system finds nearby eligible donors using smart matching.</p>
            </div>

            <div class="how-step" data-step="3">
                <div class="how-step-icon">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9"/>
                        <path d="M13.73 21a2 2 0 01-3.46 0"/>
                    </svg>
                </div>
                <div class="how-step-number">3</div>
                <h4>Instant Alerts</h4>
                <p>Donors receive real-time alerts and can respond immediately.</p>
            </div>

            <div class="how-step" data-step="4">
                <div class="how-step-icon">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 16.92z"/>
                    </svg>
                </div>
                <div class="how-step-number">4</div>
                <h4>Connect & Save</h4>
                <p>One-tap call or message connects donors and saves lives.</p>
            </div>
        </div>
    </section>

    <!-- ═══ Footer ═══ -->
    <footer class="footer">
        <div class="footer-content">
            <div class="footer-brand">
                <div class="footer-logo">
                    <div class="footer-logo-icon">${icons.bloodDrop}</div>
                    <span class="footer-logo-text">BloodBridge</span>
                </div>
                <p>Connecting donors, hospitals and blood banks to save lives faster than ever.</p>
            </div>

            <div class="footer-col">
                <h4>Quick Links</h4>
                <ul>
                    <li><a href="#/">About Us</a></li>
                    <li><a href="#/">How It Works</a></li>
                    <li><a href="#/">Features</a></li>
                    <li><a href="#/">Impact</a></li>
                </ul>
            </div>

            <div class="footer-col">
                <h4>Resources</h4>
                <ul>
                    <li><a href="#/">FAQs</a></li>
                    <li><a href="#/">Privacy Policy</a></li>
                    <li><a href="#/">Terms of Service</a></li>
                    <li><a href="#/">Contact Us</a></li>
                </ul>
            </div>

            <div class="footer-col">
                <h4>Connect</h4>
                <div class="footer-social">
                    <div class="footer-social-icon">
                        <svg viewBox="0 0 24 24"><path d="M18 2h-3a5 5 0 00-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 011-1h3z"/></svg>
                    </div>
                    <div class="footer-social-icon">
                        <svg viewBox="0 0 24 24"><path d="M23 3a10.9 10.9 0 01-3.14 1.53 4.48 4.48 0 00-7.86 3v1A10.66 10.66 0 013 4s-4 9 5 13a11.64 11.64 0 01-7 2c9 5 20 0 20-11.5a4.5 4.5 0 00-.08-.83A7.72 7.72 0 0023 3z"/></svg>
                    </div>
                    <div class="footer-social-icon">
                        <svg viewBox="0 0 24 24"><rect x="2" y="2" width="20" height="20" rx="5"/><path d="M16 11.37A4 4 0 1112.63 8 4 4 0 0116 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg>
                    </div>
                    <div class="footer-social-icon">
                        <svg viewBox="0 0 24 24"><path d="M16 8a6 6 0 016 6v7h-4v-7a2 2 0 00-2-2 2 2 0 00-2 2v7h-4v-7a6 6 0 016-6z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/></svg>
                    </div>
                </div>
                <div class="footer-contact" style="margin-top:16px;">
                    ${icons.email}
                    <span>support@bloodbridge.app</span>
                </div>
            </div>
        </div>

        <div class="footer-bottom">
            © 2024 BloodBridge. All rights reserved.
        </div>
    </footer>
    `;

    // ── Animations ──
    initHomepageAnimations();
}

function initHomepageAnimations() {
    // Create hero particles
    createHeroParticles();

    // Get Started button scrolls to role cards
    const getStartedBtn = document.getElementById('btn-get-started');
    if (getStartedBtn) {
        getStartedBtn.addEventListener('click', (e) => {
            e.preventDefault();
            const target = document.getElementById('network-section');
            if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
    }

    // Observe "How It Works" steps for scroll animation
    const steps = document.querySelectorAll('.how-step');
    const connectorLine = document.getElementById('how-connector-line');

    const howObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                steps.forEach((step, i) => {
                    setTimeout(() => {
                        step.classList.add('visible');
                    }, i * 200);
                });

                if (connectorLine) {
                    setTimeout(() => {
                        connectorLine.classList.add('drawn');
                    }, 100);
                }

                howObserver.disconnect();
            }
        });
    }, { threshold: 0.2 });

    const howSection = document.getElementById('how-section');
    if (howSection) howObserver.observe(howSection);

    // Role cards stagger
    observeAndAnimate('.role-card', 'anim-scale-in', { stagger: 120, threshold: 0.1 });
}

function createHeroParticles() {
    const container = document.getElementById('hero-particles');
    if (!container) return;

    for (let i = 0; i < 25; i++) {
        const particle = document.createElement('div');
        particle.className = 'hero-particle';
        const size = 2 + Math.random() * 5;
        particle.style.width = size + 'px';
        particle.style.height = size + 'px';
        particle.style.left = Math.random() * 100 + '%';
        particle.style.top = Math.random() * 100 + '%';
        particle.style.animationDelay = (Math.random() * 6) + 's';
        particle.style.animationDuration = (4 + Math.random() * 4) + 's';
        container.appendChild(particle);
    }
}
