
'use strict';


window.addEventListener('load', () => {
  const loader = document.getElementById('loader');
  if (!loader) return;

  document.body.classList.add('loading');


  setTimeout(() => {
    loader.classList.add('hidden');
    document.body.classList.remove('loading');


    document.querySelectorAll('.fade-up').forEach(el => {
      el.style.animationPlayState = 'running';
    });
  }, 2400);
});


/* ─── NAVBAR ──────────────────────────────────────────────── */
const navbar = document.getElementById('navbar');
const hamburger = document.getElementById('hamburger');
const mobileMenu = document.getElementById('mobileMenu');

// Add 'scrolled' class on scroll for blur/bg effect
if (navbar) {
  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 60);
  }, { passive: true });
}

// Hamburger toggle
if (hamburger) {
  hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('active');
    mobileMenu.classList.toggle('open');
    document.body.style.overflow = mobileMenu.classList.contains('open') ? 'hidden' : '';
  });
}

// Close mobile menu on link click
document.querySelectorAll('.mob-link').forEach(link => {
  link.addEventListener('click', () => {
    hamburger.classList.remove('active');
    mobileMenu.classList.remove('open');
    document.body.style.overflow = '';
  });
});

// Smooth scroll for all anchor links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', e => {
    const target = document.querySelector(anchor.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    const offset = navbar ? navbar.offsetHeight : 76;
    const top = target.getBoundingClientRect().top + window.scrollY - offset;
    window.scrollTo({ top, behavior: 'smooth' });
  });
});


/* ─── HERO PARTICLES ──────────────────────────────────────── */
const particlesContainer = document.getElementById('particles');

function createParticles() {
  if (!particlesContainer) return;
  const count = 40;

  for (let i = 0; i < count; i++) {
    const p = document.createElement('div');
    p.classList.add('particle');

    // Random position, size, and timing
    const left = Math.random() * 100;
    const delay = Math.random() * 12;
    const duration = 8 + Math.random() * 12;
    const size = 1 + Math.random() * 2;

    p.style.cssText = `
      left: ${left}%;
      width: ${size}px;
      height: ${size}px;
      animation-delay: ${delay}s;
      animation-duration: ${duration}s;
    `;

    particlesContainer.appendChild(p);
  }
}

createParticles();


/* ─── SCROLL REVEAL (Intersection Observer) ───────────────── */
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      revealObserver.unobserve(entry.target); // Reveal once
    }
  });
}, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));


/* ─── COUNTER ANIMATION (About stats) ────────────────────── */
function animateCounter(el, target, duration = 1600) {
  const start = performance.now();
  const step = (now) => {
    const progress = Math.min((now - start) / duration, 1);
    // Ease out cubic
    const eased = 1 - Math.pow(1 - progress, 3);
    el.textContent = Math.floor(eased * target);
    if (progress < 1) requestAnimationFrame(step);
    else el.textContent = target;
  };
  requestAnimationFrame(step);
}

// Observe stat numbers
const statNums = document.querySelectorAll('.stat-num');

if (statNums.length > 0) {
  const statObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const target = parseInt(entry.target.dataset.target);
        animateCounter(entry.target, target);
        statObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  statNums.forEach(el => statObserver.observe(el));
}


/* ─── TESTIMONIALS SLIDER ─────────────────────────────────── */
const testiTrack = document.getElementById('testiTrack');
const testiPrev  = document.getElementById('testiPrev');
const testiNext  = document.getElementById('testiNext');
const testiDots  = document.getElementById('testiDots');

if (testiTrack) {
  const cards = testiTrack.querySelectorAll('.testi-card');
  let current = 0;
  let autoplay;

  // Build dots
  cards.forEach((_, i) => {
    const dot = document.createElement('button');
    dot.classList.add('testi-dot');
    if (i === 0) dot.classList.add('active');
    dot.setAttribute('aria-label', `Testimonial ${i + 1}`);
    dot.addEventListener('click', () => goTo(i));
    testiDots.appendChild(dot);
  });

  function goTo(index) {
    current = (index + cards.length) % cards.length;
    testiTrack.style.transform = `translateX(-${current * 100}%)`;
    // Update dots
    testiDots.querySelectorAll('.testi-dot').forEach((d, i) => {
      d.classList.toggle('active', i === current);
    });
  }

  testiPrev.addEventListener('click', () => { goTo(current - 1); resetAutoplay(); });
  testiNext.addEventListener('click', () => { goTo(current + 1); resetAutoplay(); });

  // Autoplay
  function startAutoplay() { autoplay = setInterval(() => goTo(current + 1), 5000); }
  function resetAutoplay() { clearInterval(autoplay); startAutoplay(); }
  startAutoplay();

  // Swipe support
  let touchStartX = 0;
  testiTrack.addEventListener('touchstart', e => { touchStartX = e.touches[0].clientX; }, { passive: true });
  testiTrack.addEventListener('touchend', e => {
    const delta = touchStartX - e.changedTouches[0].clientX;
    if (Math.abs(delta) > 50) delta > 0 ? goTo(current + 1) : goTo(current - 1);
    resetAutoplay();
  });
}


/* ─── CONTACT FORM ────────────────────────────────────────── */
const contactForm = document.getElementById('contactForm');

if (contactForm) {
  contactForm.addEventListener('submit', e => {
    e.preventDefault();
    const name    = document.getElementById('cName').value.trim();
    const email   = document.getElementById('cEmail').value.trim();
    const message = document.getElementById('cMessage').value.trim();
    const msgEl   = document.getElementById('contactMsg');

    // Basic validation
    if (!name || !email) {
      msgEl.textContent = 'Please fill in your name and email.';
      msgEl.className = 'form-msg error';
      return;
    }

    if (!isValidEmail(email)) {
      msgEl.textContent = 'Please enter a valid email address.';
      msgEl.className = 'form-msg error';
      return;
    }

    // Simulate submission
    const btn = contactForm.querySelector('button[type="submit"]');
    btn.textContent = 'Sending…';
    btn.disabled = true;

    setTimeout(() => {
      msgEl.textContent = '✦ Thank you. We will be in touch shortly.';
      msgEl.className = 'form-msg success';
      contactForm.reset();
      btn.textContent = 'Send Message';
      btn.disabled = false;
    }, 1200);
  });
}


/* ─── ADD TO CART ─────────────────────────────────────────── */
document.querySelectorAll('.btn-add').forEach(btn => {
  btn.addEventListener('click', function () {
    const card = this.closest('.product-card');
    const name  = card.querySelector('h3')?.textContent || 'Item';
    showToast(`${name} added to your bag ✦`, 'success');

    // Button feedback
    this.textContent = 'Added ✓';
    this.style.background = 'var(--gold)';
    this.style.color = 'var(--black)';
    setTimeout(() => {
      this.textContent = 'Add to Cart';
      this.style.background = '';
      this.style.color = '';
    }, 2000);
  });
});


/* ─── TOAST NOTIFICATION ──────────────────────────────────── */
function showToast(message, type = 'success') {
  // Remove existing toasts
  document.querySelectorAll('.toast').forEach(t => t.remove());

  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.textContent = message;
  document.body.appendChild(toast);

  // Trigger animation
  requestAnimationFrame(() => {
    requestAnimationFrame(() => toast.classList.add('show'));
  });

  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => toast.remove(), 400);
  }, 3500);
}


/* ─── UTILITY ─────────────────────────────────────────────── */
function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function isStrongPassword(pw) {
  // At least 8 chars, one uppercase, one number
  return pw.length >= 8 && /[A-Z]/.test(pw) && /[0-9]/.test(pw);
}

function getPasswordStrength(pw) {
  if (!pw) return { score: 0, label: '', color: 'transparent' };
  if (pw.length < 6) return { score: 20, label: 'Too short', color: '#e07070' };
  if (pw.length < 8 || !/[A-Z]/.test(pw)) return { score: 45, label: 'Fair', color: '#e8a870' };
  if (!isStrongPassword(pw)) return { score: 65, label: 'Good', color: '#e8c870' };
  if (pw.length >= 12 && /[!@#$%^&*]/.test(pw)) return { score: 100, label: 'Excellent', color: '#7ecb98' };
  return { score: 80, label: 'Strong', color: '#a8d88a' };
}


/* ─── PASSWORD SHOW/HIDE ──────────────────────────────────── */
document.querySelectorAll('.toggle-pw').forEach(btn => {
  btn.addEventListener('click', function () {
    const input = document.getElementById(this.dataset.target);
    if (!input) return;
    const isText = input.type === 'text';
    input.type = isText ? 'password' : 'text';
    this.textContent = isText ? 'Show' : 'Hide';
  });
});


/* ─── PASSWORD STRENGTH METER ─────────────────────────────── */
const signupPassword = document.getElementById('signupPassword');

if (signupPassword) {
  signupPassword.addEventListener('input', function () {
    const fill  = document.getElementById('pwStrengthFill');
    const label = document.getElementById('pwStrengthLabel');
    if (!fill || !label) return;

    const { score, label: lbl, color } = getPasswordStrength(this.value);
    fill.style.width = score + '%';
    fill.style.background = color;
    label.textContent = lbl;
    label.style.color = color;
  });
}


/* ═══════════════════════════════════════════════════════════
   AUTH SYSTEM — LocalStorage simulation
   ═══════════════════════════════════════════════════════════ */

/* ── Signup ─────────────────────────────────────────────── */
const signupForm = document.getElementById('signupForm');

if (signupForm) {
  signupForm.addEventListener('submit', e => {
    e.preventDefault();

    // Clear previous errors
    clearErrors(['signupFirstErr','signupLastErr','signupEmailErr','signupPassErr','signupConfirmErr','signupTermsErr']);

    const first    = document.getElementById('signupFirst').value.trim();
    const last     = document.getElementById('signupLast').value.trim();
    const email    = document.getElementById('signupEmail').value.trim();
    const password = document.getElementById('signupPassword').value;
    const confirm  = document.getElementById('signupConfirm').value;
    const terms    = document.getElementById('signupTerms').checked;
    const msgEl    = document.getElementById('signupMsg');

    let valid = true;

    if (!first) { showFieldError('signupFirstErr', 'First name is required'); valid = false; }
    if (!last)  { showFieldError('signupLastErr', 'Last name is required'); valid = false; }

    if (!email) {
      showFieldError('signupEmailErr', 'Email is required'); valid = false;
    } else if (!isValidEmail(email)) {
      showFieldError('signupEmailErr', 'Please enter a valid email'); valid = false;
    }

    if (!password) {
      showFieldError('signupPassErr', 'Password is required'); valid = false;
    } else if (!isStrongPassword(password)) {
      showFieldError('signupPassErr', 'Min 8 characters, one uppercase & one number'); valid = false;
    }

    if (password !== confirm) {
      showFieldError('signupConfirmErr', 'Passwords do not match'); valid = false;
    }

    if (!terms) {
      showFieldError('signupTermsErr', 'You must agree to the terms'); valid = false;
    }

    if (!valid) return;

    // Check if email already exists
    const users = getUsers();
    if (users.find(u => u.email.toLowerCase() === email.toLowerCase())) {
      showFieldError('signupEmailErr', 'An account with this email already exists');
      return;
    }

    // Save user (password hashing not available in browser without libs, but noted)
    const newUser = { id: Date.now(), firstName: first, lastName: last, email: email.toLowerCase(), password, joinedAt: new Date().toISOString() };
    users.push(newUser);
    localStorage.setItem('aurum_users', JSON.stringify(users));

    // Show success, then redirect
    msgEl.textContent = '✦ Account created successfully. Welcome to AURUM.';
    msgEl.className = 'auth-msg success';

    // Auto-login
    setSession(newUser);

    setTimeout(() => { window.location.href = 'index.html'; }, 1800);
  });
}


/* ── Login ──────────────────────────────────────────────── */
const loginForm = document.getElementById('loginForm');

if (loginForm) {
  loginForm.addEventListener('submit', e => {
    e.preventDefault();

    clearErrors(['loginEmailErr', 'loginPassErr']);

    const email    = document.getElementById('loginEmail').value.trim();
    const password = document.getElementById('loginPassword').value;
    const remember = document.getElementById('rememberMe').checked;
    const msgEl    = document.getElementById('loginMsg');

    let valid = true;

    if (!email) { showFieldError('loginEmailErr', 'Email is required'); valid = false; }
    else if (!isValidEmail(email)) { showFieldError('loginEmailErr', 'Please enter a valid email'); valid = false; }

    if (!password) { showFieldError('loginPassErr', 'Password is required'); valid = false; }

    if (!valid) return;

    // Find user
    const users = getUsers();
    const user  = users.find(u => u.email.toLowerCase() === email.toLowerCase() && u.password === password);

    if (!user) {
      msgEl.textContent = 'Invalid email or password. Please try again.';
      msgEl.className = 'auth-msg error-msg';
      return;
    }

    // Success
    setSession(user, remember);
    msgEl.textContent = `✦ Welcome back, ${user.firstName}. Redirecting…`;
    msgEl.className = 'auth-msg success';

    setTimeout(() => { window.location.href = 'index.html'; }, 1400);
  });
}


/* ── Session / LocalStorage helpers ────────────────────── */

function getUsers() {
  try { return JSON.parse(localStorage.getItem('aurum_users')) || []; }
  catch { return []; }
}

function setSession(user, remember = true) {
  const session = { id: user.id, firstName: user.firstName, lastName: user.lastName, email: user.email };
  const storage = remember ? localStorage : sessionStorage;
  storage.setItem('aurum_session', JSON.stringify(session));
}

function getSession() {
  try {
    const ls = localStorage.getItem('aurum_session');
    const ss = sessionStorage.getItem('aurum_session');
    return ls ? JSON.parse(ls) : ss ? JSON.parse(ss) : null;
  } catch { return null; }
}

function logout() {
  localStorage.removeItem('aurum_session');
  sessionStorage.removeItem('aurum_session');
  window.location.href = 'index.html';
}


/* ── Navbar personalisation if logged in ──────────────── */
(function updateNavForUser() {
  const session = getSession();
  if (!session) return;

  const authArea = document.querySelector('.nav-auth');
  if (!authArea) return;

  // Replace Sign In / Join with user name + logout
  authArea.innerHTML = `
    <span class="btn-ghost" style="color: var(--gold)">✦ ${session.firstName}</span>
    <button class="btn-gold" onclick="logout()">Sign Out</button>
  `;
})();


/* ── Field error helpers ────────────────────────────────── */
function showFieldError(id, msg) {
  const el = document.getElementById(id);
  if (el) el.textContent = msg;

  // Mark input red
  const input = el?.previousElementSibling;
  if (input && input.tagName === 'INPUT') input.classList.add('error-input');
}

function clearErrors(ids) {
  ids.forEach(id => {
    const el = document.getElementById(id);
    if (el) el.textContent = '';
  });
}

// Clear error styling on input
document.querySelectorAll('.auth-form-group input').forEach(input => {
  input.addEventListener('input', function () {
    this.classList.remove('error-input');
  });
});


/* ─── NAVBAR ACTIVE SECTION HIGHLIGHT ────────────────────── */
(function initActiveNav() {
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-links a');

  if (!sections.length || !navLinks.length) return;

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        navLinks.forEach(link => {
          link.style.color = link.getAttribute('href') === `#${entry.target.id}`
            ? 'var(--gold)'
            : '';
        });
      }
    });
  }, { rootMargin: '-40% 0px -40% 0px' });

  sections.forEach(s => observer.observe(s));
})();
