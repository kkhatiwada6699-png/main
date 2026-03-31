/**
 * auth.js — Ludo Board Game Authentication
 * Developed for Ludo Board Game v3.0
 * Handles: Login, Signup, Validation, localStorage, Auto-login, Logout
 */

// ─────────────────────────────────────────────
// CONSTANTS
// ─────────────────────────────────────────────
const USERS_KEY   = 'ludoUsers';
const SESSION_KEY = 'ludoSession';
const REMEMBER_KEY = 'ludoRemember';
const GAME_PAGE   = 'index.html';
const AUTH_PAGE   = 'auth.html';

// ─────────────────────────────────────────────
// STORAGE HELPERS
// ─────────────────────────────────────────────

/** Get all registered users from localStorage */
function getUsers() {
    return JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
}

/** Save users array to localStorage */
function saveUsers(users) {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

/** Get currently logged-in session */
function getSession() {
    return JSON.parse(localStorage.getItem(SESSION_KEY) || 'null');
}

/** Save a session (logged-in user) */
function saveSession(user) {
    const session = {
        username: user.username,
        name:     user.name,
        email:    user.email,
        color:    user.color,
        loginTime: Date.now()
    };
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

/** Clear session (logout) */
function clearSession() {
    localStorage.removeItem(SESSION_KEY);
}

// ─────────────────────────────────────────────
// AUTO-LOGIN — redirect if already logged in
// ─────────────────────────────────────────────

/**
 * Call on auth.html load.
 * If a valid session exists, skip login and go to game.
 */
function checkAutoLogin() {
    const session = getSession();
    if (session && session.username) {
        console.log(`[Auth] Auto-login: ${session.username}`);
        window.location.replace(GAME_PAGE); // replace prevents back-button loop
        return;
    }

    // Pre-fill "Remember Me" username
    const remembered = localStorage.getItem(REMEMBER_KEY);
    if (remembered) {
        const loginInput = document.getElementById('loginUser');
        if (loginInput) {
            loginInput.value = remembered;
            const rememberCheckbox = document.getElementById('rememberCheck');
            if (rememberCheckbox) rememberCheckbox.checked = true;
        }
    }
}

// ─────────────────────────────────────────────
// LOGOUT
// ─────────────────────────────────────────────

/**
 * Call from any game page to log the user out.
 * Clears session and redirects to auth page.
 */
function logout() {
    clearSession();
    window.location.href = AUTH_PAGE;
}

/**
 * Call on game page load to protect it.
 * Redirects to auth if no session found.
 * Uses location.replace to prevent back-button/refresh loop.
 */
function requireLogin() {
    const session = getSession();
    if (!session || !session.username) {
        window.location.replace(AUTH_PAGE);
        return null;
    }
    return session;
}

// ─────────────────────────────────────────────
// VALIDATION HELPERS
// ─────────────────────────────────────────────

function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function isValidUsername(username) {
    // 3–20 chars, letters/numbers/underscore only
    return /^[a-zA-Z0-9_]{3,20}$/.test(username);
}

function isStrongPassword(password) {
    return password.length >= 6;
}

/**
 * Returns a strength object: { score: 0-4, label, color }
 * score 0 = empty, 1 = weak, 2 = fair, 3 = good, 4 = strong
 */
function getPasswordStrength(password) {
    if (!password) return { score: 0, label: '', color: '#e0e0ee' };

    let score = 0;
    if (password.length >= 6)  score++;
    if (password.length >= 10) score++;
    if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;

    // Cap to 4
    score = Math.min(score, 4);

    const levels = [
        { label: '',       color: '#e0e0ee' },
        { label: 'Weak',   color: '#e63946' },
        { label: 'Fair',   color: '#f4a716' },
        { label: 'Good',   color: '#3a86ff' },
        { label: 'Strong', color: '#2dc653' },
    ];

    return { score, ...levels[score] };
}

// ─────────────────────────────────────────────
// UI HELPERS
// ─────────────────────────────────────────────

function showMsg(elementId, type, text) {
    const el = document.getElementById(elementId);
    if (!el) return;
    el.textContent = text;
    el.className = 'msg ' + type;  // 'error' or 'success'
}

function clearMsg(elementId) {
    const el = document.getElementById(elementId);
    if (!el) return;
    el.className = 'msg';
    el.textContent = '';
}

function setButtonLoading(btn, loading) {
    if (loading) {
        btn.classList.add('loading');
        btn.disabled = true;
    } else {
        btn.classList.remove('loading');
        btn.disabled = false;
    }
}

/** Toggle password visibility */
function togglePass(inputId, btn) {
    const input = document.getElementById(inputId);
    if (!input) return;
    const isPassword = input.type === 'password';
    input.type = isPassword ? 'text' : 'password';
    btn.textContent = isPassword ? '🙈' : '👁';
}

/** Update the password strength bar in the UI */
function updateStrengthBar(password) {
    const bar   = document.getElementById('strengthBar');
    const label = document.getElementById('strengthLabel');
    if (!bar || !label) return;

    const strength = getPasswordStrength(password);
    const pct = (strength.score / 4) * 100;

    bar.style.width      = pct + '%';
    bar.style.background = strength.color;
    label.textContent    = strength.label;
    label.style.color    = strength.color;
}

// ─────────────────────────────────────────────
// TAB SWITCHER
// ─────────────────────────────────────────────

function switchTab(tab) {
    const tabs   = document.querySelectorAll('.tab-btn');
    const panels = document.querySelectorAll('.form-panel');

    tabs.forEach((btn, i) => {
        btn.classList.toggle('active', (tab === 'login' ? i === 0 : i === 1));
    });
    document.getElementById('loginPanel').classList.toggle('active', tab === 'login');
    document.getElementById('signupPanel').classList.toggle('active', tab === 'signup');

    clearMsg('loginMsg');
    clearMsg('signupMsg');
}

// ─────────────────────────────────────────────
// REMEMBER ME CHECKBOX (custom styled)
// ─────────────────────────────────────────────

let rememberMe = false;

function toggleRemember() {
    rememberMe = !rememberMe;
    const box = document.getElementById('rememberBox');
    if (!box) return;
    box.textContent    = rememberMe ? '✓' : '';
    box.style.background   = rememberMe ? '#3a86ff' : '';
    box.style.borderColor  = rememberMe ? '#3a86ff' : '';
    box.style.color        = '#fff';
}

// AGREE checkbox
let agreedTerms = false;

function toggleAgree() {
    agreedTerms = !agreedTerms;
    const box = document.getElementById('checkBox');
    if (!box) return;
    box.textContent        = agreedTerms ? '✓' : '';
    box.style.background   = agreedTerms ? '#2dc653' : '';
    box.style.borderColor  = agreedTerms ? '#2dc653' : '';
    box.style.color        = '#fff';
}

// ─────────────────────────────────────────────
// LOGIN
// ─────────────────────────────────────────────

function handleLogin(btn) {
    const userInput = document.getElementById('loginUser');
    const passInput = document.getElementById('loginPass');

    if (!userInput || !passInput) return;

    const userVal = userInput.value.trim();
    const passVal = passInput.value;

    // — Validation —
    if (!userVal) {
        showMsg('loginMsg', 'error', '⚠️ Please enter your username or email.');
        userInput.focus();
        return;
    }
    if (!passVal) {
        showMsg('loginMsg', 'error', '⚠️ Please enter your password.');
        passInput.focus();
        return;
    }
    if (passVal.length < 6) {
        showMsg('loginMsg', 'error', '⚠️ Password must be at least 6 characters.');
        passInput.focus();
        return;
    }

    setButtonLoading(btn, true);

    // Simulate async (replace setTimeout with a real API call if needed)
    setTimeout(() => {
        const users = getUsers();
        const found = users.find(u =>
            (u.username === userVal || u.email === userVal) && u.password === passVal
        );

        if (found) {
            // Handle Remember Me
            if (rememberMe) {
                localStorage.setItem(REMEMBER_KEY, userVal);
            } else {
                localStorage.removeItem(REMEMBER_KEY);
            }

            saveSession(found);
            showMsg('loginMsg', 'success', `🎉 Welcome back, ${found.name}! Loading game...`);

            setTimeout(() => {
                window.location.replace(GAME_PAGE); // replace prevents refresh loop
            }, 1200);
        } else {
            setButtonLoading(btn, false);
            showMsg('loginMsg', 'error', '❌ Incorrect username/email or password.');
            passInput.value = '';
            passInput.focus();
        }
    }, 1200);
}

// ─────────────────────────────────────────────
// SIGNUP
// ─────────────────────────────────────────────

function handleSignup(btn) {
    const nameEl    = document.getElementById('signupName');
    const userEl    = document.getElementById('signupUser');
    const emailEl   = document.getElementById('signupEmail');
    const passEl    = document.getElementById('signupPass');
    const confirmEl = document.getElementById('signupConfirm');
    const colorEl   = document.querySelector('input[name="playerColor"]:checked');

    if (!nameEl || !userEl || !emailEl || !passEl || !confirmEl) return;

    const name     = nameEl.value.trim();
    const username = userEl.value.trim();
    const email    = emailEl.value.trim();
    const password = passEl.value;
    const confirm  = confirmEl.value;
    const color    = colorEl ? colorEl.value : 'red';

    // — Validation —
    if (!name) {
        showMsg('signupMsg', 'error', '⚠️ Please enter your full name.');
        nameEl.focus();
        return;
    }
    if (!username) {
        showMsg('signupMsg', 'error', '⚠️ Please choose a username.');
        userEl.focus();
        return;
    }
    if (!isValidUsername(username)) {
        showMsg('signupMsg', 'error', '⚠️ Username: 3–20 chars, letters/numbers/underscore only.');
        userEl.focus();
        return;
    }
    if (!email) {
        showMsg('signupMsg', 'error', '⚠️ Please enter your email address.');
        emailEl.focus();
        return;
    }
    if (!isValidEmail(email)) {
        showMsg('signupMsg', 'error', '⚠️ Please enter a valid email address.');
        emailEl.focus();
        return;
    }
    if (!password) {
        showMsg('signupMsg', 'error', '⚠️ Please create a password.');
        passEl.focus();
        return;
    }
    if (!isStrongPassword(password)) {
        showMsg('signupMsg', 'error', '⚠️ Password must be at least 6 characters long.');
        passEl.focus();
        return;
    }
    if (password !== confirm) {
        showMsg('signupMsg', 'error', '❌ Passwords do not match!');
        confirmEl.focus();
        return;
    }
    if (!agreedTerms) {
        showMsg('signupMsg', 'error', '⚠️ Please accept the Terms of Service to continue.');
        return;
    }

    setButtonLoading(btn, true);

    setTimeout(() => {
        const users = getUsers();

        // Check duplicates
        if (users.find(u => u.username.toLowerCase() === username.toLowerCase())) {
            setButtonLoading(btn, false);
            showMsg('signupMsg', 'error', `❌ Username "${username}" is already taken.`);
            userEl.focus();
            return;
        }
        if (users.find(u => u.email.toLowerCase() === email.toLowerCase())) {
            setButtonLoading(btn, false);
            showMsg('signupMsg', 'error', '❌ This email is already registered. Try logging in.');
            emailEl.focus();
            return;
        }

        // Save new user
        const newUser = { name, username, email, password, color, createdAt: Date.now() };
        users.push(newUser);
        saveUsers(users);

        // Auto-login after signup
        saveSession(newUser);

        showMsg('signupMsg', 'success', `🎉 Account created! Welcome, ${name}! Starting game...`);
        setTimeout(() => {
            window.location.replace(GAME_PAGE); // replace prevents refresh loop
        }, 1400);
    }, 1400);
}

// ─────────────────────────────────────────────
// ENTER KEY SUPPORT
// ─────────────────────────────────────────────

document.addEventListener('keydown', function (e) {
    if (e.key !== 'Enter') return;
    const loginActive = document.getElementById('loginPanel')?.classList.contains('active');
    if (loginActive) {
        const btn = document.querySelector('.btn-login');
        if (btn) handleLogin(btn);
    } else {
        const btn = document.querySelector('.btn-signup');
        if (btn) handleSignup(btn);
    }
});

// ─────────────────────────────────────────────
// FLOATING DICE BACKGROUND (visual)
// ─────────────────────────────────────────────

function initDiceBackground() {
    const container = document.getElementById('diceBg');
    if (!container) return;

    const diceFaces = ['⚀','⚁','⚂','⚃','⚄','⚅'];
    for (let i = 0; i < 14; i++) {
        const d = document.createElement('div');
        d.className = 'dice-item';
        d.textContent = diceFaces[Math.floor(Math.random() * 6)];
        d.style.left = Math.random() * 100 + 'vw';
        d.style.animationDuration = (10 + Math.random() * 15) + 's';
        d.style.animationDelay = -(Math.random() * 20) + 's';
        d.style.fontSize = (1.5 + Math.random() * 2.5) + 'rem';
        container.appendChild(d);
    }
}

// ─────────────────────────────────────────────
// INIT — runs when page loads
// ─────────────────────────────────────────────

document.addEventListener('DOMContentLoaded', function () {
    initDiceBackground();
    checkAutoLogin();

    // Live password strength meter
    const passInput = document.getElementById('signupPass');
    if (passInput) {
        passInput.addEventListener('input', () => updateStrengthBar(passInput.value));
    }
});
