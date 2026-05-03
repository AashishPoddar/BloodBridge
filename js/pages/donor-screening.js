/* ============================================================
   BloodBridge — Donor Screening
   Multi-step health check form overlay.
   Only reachable by profile-eligible donors (gate enforced by
   computeDonorEligibility before this function is called).
   ============================================================ */
import { icons, showToast } from '../components.js';
import DataStore from '../data-store.js';
import { computeDonorEligibility } from '../eligibility.js';

export function openDonorScreening(donor, onComplete) {
    // ── Eligibility guard — safety net ──
    const elig = computeDonorEligibility(donor);
    if (!elig.isEligible) {
        showToast(elig.reason, 'error');
        if (onComplete) onComplete(false);
        return;
    }

    const container = document.createElement('div');
    container.className = 'screening-overlay anim-fade-in';
    document.body.appendChild(container);

    let currentStep = 1;
    const answers = {
        age: '', weight: '', donatedRecent: null,
        majorIllness: null, hepatitisHIV: null,
        tattoos: null, transfusion: null, highRisk: null,
        voluntary: null, testAware: null
    };

    function render() {
        container.innerHTML = `
        <div class="screening-layout">
            <!-- Left Sidebar -->
            <div class="screening-sidebar">
                <div class="sidebar-logo" style="margin-bottom:var(--space-8);">
                    <div class="logo-icon anim-blood-pulse">${icons.bloodDrop}</div>
                    <div class="logo-text"><span>Blood</span> Bridge<br><span style="font-size:10px;font-weight:400;color:var(--grey-400);">Saving Lives, Together</span></div>
                </div>

                <div class="stepper">
                    ${renderStepIndicator(1, 'Basic Information', 'Eligibility details')}
                    <div class="stepper-line ${currentStep > 1 ? 'active' : ''}"></div>
                    ${renderStepIndicator(2, 'Health History', 'Medical background')}
                    <div class="stepper-line ${currentStep > 2 ? 'active' : ''}"></div>
                    ${renderStepIndicator(3, 'Risk Check', 'Risk factors')}
                    <div class="stepper-line ${currentStep > 3 ? 'active' : ''}"></div>
                    ${renderStepIndicator(4, 'Consent', 'Consent & awareness')}
                </div>

                <div class="safety-card">
                    <div style="color:var(--teal-primary);margin-bottom:var(--space-2);">${icons.shield}</div>
                    <h4>Your safety is our priority</h4>
                    <p>All information is confidential and used only for donor screening purposes.</p>
                </div>

                <div class="screening-sidebar-illus">
                    <div class="illus-icon" style="color:var(--red-primary);">${icons.heart}</div>
                    <div class="illus-pulse"></div>
                </div>
            </div>

            <!-- Right Content -->
            <div class="screening-content">
                <div class="screening-header">
                    <div class="screening-header-left">
                        <div style="width:32px;height:32px;color:var(--red-primary);background:rgba(192,57,43,0.1);border-radius:50%;display:flex;align-items:center;justify-content:center;margin-right:var(--space-3);">
                            ${icons.bloodDrop}
                        </div>
                        <div>
                            <h2 style="font-family:var(--font-display);font-weight:700;">Donor Screening</h2>
                            <p style="color:var(--grey-600);font-size:var(--text-sm);">Please answer the following questions honestly.</p>
                        </div>
                    </div>
                    <div class="screening-secure">
                        ${icons.shield} Secure & Confidential
                    </div>
                </div>

                <div class="screening-progress-wrap">
                    <div class="screening-progress-bar" style="width: ${currentStep * 25}%;"></div>
                </div>
                <div class="screening-step-count">Step ${currentStep} of 4</div>

                <div class="screening-form-area">
                    ${renderFormStep()}
                </div>

                <div class="screening-footer">
                    <button class="btn-outline btn-back">${icons.arrowBack} Back</button>
                    <button class="btn-primary btn-next">${currentStep === 4 ? 'Submit →' : 'Next →'}</button>
                </div>
            </div>
        </div>
        `;

        bindEvents();
    }

    function renderStepIndicator(num, title, sub) {
        let stateClass = '';
        if (num < currentStep) stateClass = 'completed';
        else if (num === currentStep) stateClass = 'active';
        
        return `
        <div class="step-item ${stateClass}">
            <div class="step-circle">${num < currentStep ? '✓' : num}</div>
            <div class="step-text">
                <div class="step-title">${title}</div>
                <div class="step-sub">${sub}</div>
            </div>
        </div>
        `;
    }

    function renderFormStep() {
        if (currentStep === 1) {
            return `
            <div class="form-section anim-slide-up">
                <div class="section-header">
                    <div class="section-icon" style="color:var(--red-primary);background:rgba(192,57,43,0.1);">${icons.profile}</div>
                    <div>
                        <h3>1. Basic Information</h3>
                        <p>Please enter your basic details to check eligibility.</p>
                    </div>
                </div>
                <div class="form-grid-3">
                    <div class="form-group">
                        <label>Age (years) <span style="color:var(--red-primary);">*</span></label>
                        <input type="number" id="f-age" placeholder="e.g. 25" value="${answers.age}">
                        <div class="error-msg"></div>
                    </div>
                    <div class="form-group">
                        <label>Weight (kg) <span style="color:var(--red-primary);">*</span></label>
                        <input type="number" id="f-weight" placeholder="e.g. 60" value="${answers.weight}">
                        <div class="error-msg"></div>
                    </div>
                    <div class="form-group">
                        <label>Have you donated blood in the last 3 months? <span style="color:var(--red-primary);">*</span></label>
                        <div class="radio-group" id="f-donated">
                            <label class="radio-btn ${answers.donatedRecent === true ? 'selected' : ''}"><input type="radio" name="donated" value="yes" ${answers.donatedRecent === true ? 'checked' : ''}> Yes</label>
                            <label class="radio-btn ${answers.donatedRecent === false ? 'selected' : ''}"><input type="radio" name="donated" value="no" ${answers.donatedRecent === false ? 'checked' : ''}> No</label>
                        </div>
                        <div class="error-msg"></div>
                    </div>
                </div>
                <div class="info-banner">
                    <div class="info-icon">${icons.info}</div>
                    <div>You must be between 18–65 years and weigh at least 50 kg to donate.</div>
                </div>
            </div>`;
        } else if (currentStep === 2) {
            return `
            <div class="form-section anim-slide-up">
                <div class="section-header">
                    <div class="section-icon" style="color:var(--teal-primary);background:rgba(26,122,138,0.1);">${icons.heart}</div>
                    <div>
                        <h3>2. Health History</h3>
                        <p>Your health is important for your safety and the recipient's safety.</p>
                    </div>
                </div>
                <div class="form-grid-2">
                    <div class="form-group">
                        <label>Do you have any major illness?<br><span style="font-size:11px;font-weight:400;color:var(--grey-500);">(e.g. Heart disease, Diabetes, High BP)</span></label>
                        <div class="radio-group" id="f-illness">
                            <label class="radio-btn ${answers.majorIllness === true ? 'selected' : ''}"><input type="radio" name="illness" value="yes" ${answers.majorIllness === true ? 'checked' : ''}> Yes</label>
                            <label class="radio-btn ${answers.majorIllness === false ? 'selected' : ''}"><input type="radio" name="illness" value="no" ${answers.majorIllness === false ? 'checked' : ''}> No</label>
                        </div>
                        <div class="error-msg"></div>
                    </div>
                    <div class="form-group">
                        <label>Have you ever had Hepatitis B or C, or HIV/AIDS?</label>
                        <div class="radio-group" id="f-hephiv">
                            <label class="radio-btn ${answers.hepatitisHIV === true ? 'selected' : ''}"><input type="radio" name="hephiv" value="yes" ${answers.hepatitisHIV === true ? 'checked' : ''}> Yes</label>
                            <label class="radio-btn ${answers.hepatitisHIV === false ? 'selected' : ''}"><input type="radio" name="hephiv" value="no" ${answers.hepatitisHIV === false ? 'checked' : ''}> No</label>
                        </div>
                        <div class="error-msg"></div>
                    </div>
                </div>
            </div>`;
        } else if (currentStep === 3) {
            return `
            <div class="form-section anim-slide-up">
                <div class="section-header">
                    <div class="section-icon" style="color:var(--amber);background:rgba(243,156,18,0.1);">${icons.shield}</div>
                    <div>
                        <h3>3. Risk Check</h3>
                        <p>These questions help us ensure safe blood for everyone.</p>
                    </div>
                </div>
                <div class="form-grid-3">
                    <div class="form-group">
                        <label>Had tattoos or piercings in the last 6 months?</label>
                        <div class="radio-group" id="f-tattoos">
                            <label class="radio-btn ${answers.tattoos === true ? 'selected' : ''}"><input type="radio" name="tattoos" value="yes" ${answers.tattoos === true ? 'checked' : ''}> Yes</label>
                            <label class="radio-btn ${answers.tattoos === false ? 'selected' : ''}"><input type="radio" name="tattoos" value="no" ${answers.tattoos === false ? 'checked' : ''}> No</label>
                        </div>
                        <div class="error-msg"></div>
                    </div>
                    <div class="form-group">
                        <label>Received a blood transfusion in the last 6 months?</label>
                        <div class="radio-group" id="f-transfusion">
                            <label class="radio-btn ${answers.transfusion === true ? 'selected' : ''}"><input type="radio" name="transfusion" value="yes" ${answers.transfusion === true ? 'checked' : ''}> Yes</label>
                            <label class="radio-btn ${answers.transfusion === false ? 'selected' : ''}"><input type="radio" name="transfusion" value="no" ${answers.transfusion === false ? 'checked' : ''}> No</label>
                        </div>
                        <div class="error-msg"></div>
                    </div>
                    <div class="form-group">
                        <label>Engaged in any high-risk behavior?</label>
                        <div class="radio-group" id="f-highrisk">
                            <label class="radio-btn ${answers.highRisk === true ? 'selected' : ''}"><input type="radio" name="highrisk" value="yes" ${answers.highRisk === true ? 'checked' : ''}> Yes</label>
                            <label class="radio-btn ${answers.highRisk === false ? 'selected' : ''}"><input type="radio" name="highrisk" value="no" ${answers.highRisk === false ? 'checked' : ''}> No</label>
                        </div>
                        <div class="error-msg"></div>
                    </div>
                </div>
            </div>`;
        } else if (currentStep === 4) {
            return `
            <div class="form-section anim-slide-up">
                <div class="section-header">
                    <div class="section-icon" style="color:#8E44AD;background:rgba(142,68,173,0.1);">${icons.document}</div>
                    <div>
                        <h3>4. Consent & Awareness</h3>
                        <p>Your consent is necessary to proceed.</p>
                    </div>
                </div>
                <div class="form-grid-2">
                    <div class="form-group">
                        <label>Do you agree to donate blood voluntarily? <span style="color:var(--red-primary);">*</span></label>
                        <div class="radio-group" id="f-voluntary">
                            <label class="radio-btn ${answers.voluntary === true ? 'selected' : ''}"><input type="radio" name="voluntary" value="yes" ${answers.voluntary === true ? 'checked' : ''}> Yes</label>
                            <label class="radio-btn ${answers.voluntary === false ? 'selected' : ''}"><input type="radio" name="voluntary" value="no" ${answers.voluntary === false ? 'checked' : ''}> No</label>
                        </div>
                        <div class="error-msg"></div>
                    </div>
                    <div class="form-group">
                        <label>Do you understand that your blood will be tested for infections? <span style="color:var(--red-primary);">*</span></label>
                        <div class="radio-group" id="f-testaware">
                            <label class="radio-btn ${answers.testAware === true ? 'selected' : ''}"><input type="radio" name="testaware" value="yes" ${answers.testAware === true ? 'checked' : ''}> Yes</label>
                            <label class="radio-btn ${answers.testAware === false ? 'selected' : ''}"><input type="radio" name="testaware" value="no" ${answers.testAware === false ? 'checked' : ''}> No</label>
                        </div>
                        <div class="error-msg"></div>
                    </div>
                </div>
                
                <div class="motivational-banner">
                    <div class="motivational-icon">${icons.shield}</div>
                    <div class="motivational-text">
                        <strong>Thank you for being a lifesaver!</strong><br>
                        Your small act of kindness can save up to 3 lives.
                    </div>
                    <div class="motivational-graphic">
                        <svg viewBox="0 0 100 40" width="100" height="40" stroke="rgba(255,255,255,0.8)" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round">
                            <path d="M0,20 L20,20 L25,10 L35,35 L45,5 L55,25 L60,20 L100,20"/>
                        </svg>
                    </div>
                </div>
            </div>`;
        }
    }

    function bindEvents() {
        // Radio buttons logic
        container.querySelectorAll('input[type="radio"]').forEach(r => {
            r.addEventListener('change', (e) => {
                const group = e.target.closest('.radio-group');
                group.querySelectorAll('.radio-btn').forEach(btn => btn.classList.remove('selected'));
                e.target.closest('.radio-btn').classList.add('selected');
                
                // Clear error visually
                const err = group.nextElementSibling;
                if (err && err.classList.contains('error-msg')) err.textContent = '';
            });
        });

        // Inputs clear error logic
        container.querySelectorAll('input[type="number"]').forEach(input => {
            input.addEventListener('input', (e) => {
                const err = e.target.nextElementSibling;
                if (err && err.classList.contains('error-msg')) err.textContent = '';
                e.target.classList.remove('error-shake');
            });
        });

        // Back
        container.querySelector('.btn-back').addEventListener('click', () => {
            if (currentStep === 1) {
                closeScreening();
            } else {
                saveCurrentAnswers();
                currentStep--;
                render();
            }
        });

        // Next / Submit
        container.querySelector('.btn-next').addEventListener('click', () => {
            saveCurrentAnswers();
            if (validateStep()) {
                if (currentStep === 4) {
                    submitScreening();
                } else {
                    currentStep++;
                    render();
                }
            }
        });
    }

    function saveCurrentAnswers() {
        if (currentStep === 1) {
            answers.age = container.querySelector('#f-age').value;
            answers.weight = container.querySelector('#f-weight').value;
            const d = container.querySelector('input[name="donated"]:checked');
            if (d) answers.donatedRecent = d.value === 'yes';
        } else if (currentStep === 2) {
            const i = container.querySelector('input[name="illness"]:checked');
            if (i) answers.majorIllness = i.value === 'yes';
            const h = container.querySelector('input[name="hephiv"]:checked');
            if (h) answers.hepatitisHIV = h.value === 'yes';
        } else if (currentStep === 3) {
            const t = container.querySelector('input[name="tattoos"]:checked');
            if (t) answers.tattoos = t.value === 'yes';
            const tr = container.querySelector('input[name="transfusion"]:checked');
            if (tr) answers.transfusion = tr.value === 'yes';
            const hr = container.querySelector('input[name="highrisk"]:checked');
            if (hr) answers.highRisk = hr.value === 'yes';
        } else if (currentStep === 4) {
            const v = container.querySelector('input[name="voluntary"]:checked');
            if (v) answers.voluntary = v.value === 'yes';
            const ta = container.querySelector('input[name="testaware"]:checked');
            if (ta) answers.testAware = ta.value === 'yes';
        }
    }

    function validateStep() {
        let valid = true;
        
        function showError(selector, msg) {
            const el = container.querySelector(selector);
            if (!el) return;
            const err = el.nextElementSibling;
            if (err && err.classList.contains('error-msg')) err.textContent = msg;
            el.classList.add('error-shake');
            setTimeout(() => el.classList.remove('error-shake'), 400);
            valid = false;
        }

        if (currentStep === 1) {
            if (!answers.age) showError('#f-age', 'Required');
            if (!answers.weight) showError('#f-weight', 'Required');
            if (answers.donatedRecent === null) showError('#f-donated', 'Please select an option');
        } else if (currentStep === 2) {
            if (answers.majorIllness === null) showError('#f-illness', 'Required');
            if (answers.hepatitisHIV === null) showError('#f-hephiv', 'Required');
        } else if (currentStep === 3) {
            if (answers.tattoos === null) showError('#f-tattoos', 'Required');
            if (answers.transfusion === null) showError('#f-transfusion', 'Required');
            if (answers.highRisk === null) showError('#f-highrisk', 'Required');
        } else if (currentStep === 4) {
            if (answers.voluntary === null) showError('#f-voluntary', 'Required');
            if (answers.testAware === null) showError('#f-testaware', 'Required');
        }

        return valid;
    }

    function submitScreening() {
        // Profile-level checks (age, weight, 90-day cooldown) are already
        // enforced by the eligibility gate. The screening form only
        // evaluates health history and consent.
        let eligible = true;
        let reason = '';

        if (answers.donatedRecent) { eligible = false; reason = 'You indicated you donated within the last 3 months.'; }
        else if (answers.majorIllness) { eligible = false; reason = 'Major illness recorded.'; }
        else if (answers.hepatitisHIV) { eligible = false; reason = 'History of Hepatitis or HIV.'; }
        else if (answers.tattoos) { eligible = false; reason = 'Recent tattoos or piercings (within 6 months).'; }
        else if (answers.transfusion) { eligible = false; reason = 'Recent blood transfusion (within 6 months).'; }
        else if (answers.highRisk) { eligible = false; reason = 'High risk behavior recorded.'; }
        else if (!answers.voluntary || !answers.testAware) { eligible = false; reason = 'Consent is required to proceed.'; }

        // Save screening result — does NOT update profile-level eligibility
        // Screening ineligibility is temporary and request-specific
        DataStore.updateDonor(donor.id, {
            screening_passed: eligible,
            screening_date: new Date().toISOString(),
            screening_reason: eligible ? 'Passed' : reason
        });

        showResultScreen(eligible, reason);
    }

    function showResultScreen(eligible, reason) {
        if (eligible) {
            container.innerHTML = `
            <div class="result-screen anim-fade-in" style="background:var(--white);">
                <div class="success-anim">
                    <svg class="checkmark" viewBox="0 0 52 52">
                        <circle class="checkmark-circle" cx="26" cy="26" r="25" fill="none"/>
                        <path class="checkmark-check" fill="none" d="M14.1 27.2l7.1 7.2 16.7-16.8"/>
                    </svg>
                </div>
                <h2 style="font-family:var(--font-display);margin-top:var(--space-6);color:var(--green);">You are eligible to donate!</h2>
                <p style="color:var(--grey-600);margin-top:var(--space-2);">Redirecting you to the blood bank route...</p>
            </div>`;
            setTimeout(() => {
                closeScreening();
                if (onComplete) onComplete(true);
            }, 2000);
        } else {
            container.innerHTML = `
            <div class="result-screen anim-fade-in" style="background:var(--white);">
                <div style="width:80px;height:80px;background:rgba(231,76,60,0.1);color:var(--red-primary);border-radius:50%;display:flex;align-items:center;justify-content:center;margin:0 auto var(--space-6);">
                    <svg viewBox="0 0 24 24" width="40" height="40" fill="currentColor"><path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm0 10.99h7c-.53 4.12-3.28 7.79-7 8.94V12H5V6.3l7-3.11v8.8z"/></svg>
                </div>
                <h2 style="font-family:var(--font-display);color:var(--grey-900);">Thank you for your honesty</h2>
                <p style="color:var(--grey-600);margin-top:var(--space-4);max-width:400px;line-height:1.6;">Based on your answers, you are currently not eligible to donate. Please consult a doctor and try again when your health condition improves.<br><br><span style="font-size:12px;">Reason: ${reason}</span></p>
                <button class="btn-primary" id="btn-back-dash" style="margin-top:var(--space-8);padding:12px 32px;">Back to Dashboard</button>
            </div>`;
            container.querySelector('#btn-back-dash').addEventListener('click', () => {
                closeScreening();
                if (onComplete) onComplete(false);
            });
        }
    }

    function closeScreening() {
        container.classList.remove('anim-fade-in');
        container.classList.add('anim-fade-out');
        setTimeout(() => container.remove(), 300);
    }

    // Initial render
    render();
}
