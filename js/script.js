/* ============================================
   Main JavaScript
   Template 2: Celestial Bookshelf
   ============================================ */

// Configuration
const CONFIG = {
  modalDelay: 5000,
  storageKey: 'newsletter_modal_dismissed'
};

/* ============================================
   Utility Functions
   ============================================ */

/**
 * Validate email address format
 * @param {string} email - Email address to validate
 * @returns {boolean} - True if valid email format
 */
function validateEmail(email) {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return regex.test(email);
}

/**
 * Find the error element for an input. Some forms keep it outside the input's wrapper, so fall back to the form.
 * @param {HTMLInputElement} input
 * @returns {HTMLElement|null}
 */
function findErrorElement(input) {
  return input.parentElement.querySelector('.error-message') || (input.form ? input.form.querySelector('.error-message') : null);
}

/**
 * Display error message for form input
 * @param {HTMLElement} input - Input element
 * @param {string} message - Error message to display
 */
function showError(input, message) {
  const errorElement = findErrorElement(input);
  if (errorElement) {
    // Use translation if available
    const translatedMessage = window.languageManager ? window.languageManager.translate(message) : message;
    errorElement.textContent = translatedMessage;
    errorElement.style.display = 'block';
    input.classList.add('error');
    input.setAttribute('aria-invalid', 'true');
  }
}

/**
 * Clear error message for form input
 * @param {HTMLElement} input - Input element
 */
function clearError(input) {
  const errorElement = findErrorElement(input);
  if (errorElement) {
    errorElement.textContent = '';
    errorElement.style.display = 'none';
    input.classList.remove('error');
    input.removeAttribute('aria-invalid');
  }
}

/**
 * Set localStorage item
 * @param {string} key - Storage key
 * @param {string} value - Storage value
 */
function setStorage(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch (e) {
    console.warn('localStorage not available:', e);
  }
}

/**
 * Get localStorage item
 * @param {string} key - Storage key
 * @returns {string|null} - Storage value or null
 */
function getStorage(key) {
  try {
    return localStorage.getItem(key);
  } catch (e) {
    console.warn('localStorage not available:', e);
    return null;
  }
}

/**
 * Translate a key with a fallback when the language manager is not ready.
 * @param {string} key @param {string} fallback @param {Object} [params]
 */
function tr(key, fallback, params = {}) {
  if (window.languageManager) return window.languageManager.translate(key, params);
  return Object.keys(params).reduce((text, p) => text.replace('{' + p + '}', params[p]), fallback);
}

/**
 * Escape text for use inside an HTML template string
 * @param {*} value
 */
function escapeHtml(value) {
  return String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

/**
 * Show a status message under a form. Errors use the .error modifier.
 * @param {HTMLElement} el @param {string} text @param {boolean} isError @param {number} hideAfterMs
 */
function showFormStatus(el, text, isError, hideAfterMs) {
  el.textContent = text;
  el.className = isError ? 'success-message error' : 'success-message success';
  el.style.display = 'block';
  setTimeout(() => { el.style.display = 'none'; el.textContent = ''; }, hideAfterMs);
}

/** Map an HTTP status from our API to a translation key */
function statusToErrorKey(status) {
  if (status === 429) return 'form.error.rate';
  if (status === 400) return 'form.error.invalid';
  if (status === 503) return 'form.error.unavailable';
  return 'form.error.server';
}

/* ============================================
   Component Initialization Functions
   ============================================ */

/**
 * Initialize mobile menu toggle functionality
 */
function initMobileMenu() {
  const navToggle = document.querySelector('.nav-toggle');
  const mainNav = document.querySelector('.main-nav');
  
  if (!navToggle || !mainNav) return;
  
  // Toggle menu on button click
  navToggle.addEventListener('click', () => {
    const isExpanded = navToggle.getAttribute('aria-expanded') === 'true';
    navToggle.setAttribute('aria-expanded', !isExpanded);
    mainNav.classList.toggle('active');
    document.body.classList.toggle('menu-open');
  });
  
  // Close menu on ESC key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && mainNav.classList.contains('active')) {
      navToggle.setAttribute('aria-expanded', 'false');
      mainNav.classList.remove('active');
      document.body.classList.remove('menu-open');
      navToggle.focus();
    }
  });
  
  // Close menu when clicking outside
  document.addEventListener('click', (e) => {
    if (!navToggle.contains(e.target) && !mainNav.contains(e.target) && mainNav.classList.contains('active')) {
      navToggle.setAttribute('aria-expanded', 'false');
      mainNav.classList.remove('active');
      document.body.classList.remove('menu-open');
    }
  });
}

/**
 * Initialize newsletter modal functionality
 */
function initNewsletterModal() {
  const modal = document.getElementById('newsletterModal');
  if (!modal) return;
  
  const closeBtn = modal.querySelector('.modal-close');
  const modalOverlay = modal.querySelector('.modal-overlay') || modal;
  const modalForm = modal.querySelector('form');
  
  // Check if modal was already dismissed or user submitted
  if (getStorage(CONFIG.storageKey)) return;
  
  let modalShown = false;
  let lastFocus = null;
  
  // Function to show modal
  const showModal = () => {
    if (modalShown) return;
    modalShown = true;
    lastFocus = document.activeElement;
    
    modal.style.display = 'flex';
    modal.setAttribute('aria-hidden', 'false');
    modal.setAttribute('aria-modal', 'true');
    document.body.classList.add('modal-open');
    
    // Focus on first input
    const firstInput = modal.querySelector('input[type="email"]');
    if (firstInput) firstInput.focus();
  };
  
  // Show modal after delay (5 seconds)
  setTimeout(() => {
    showModal();
  }, CONFIG.modalDelay);
  
  // Show modal on scroll to 50% of page
  const handleScroll = () => {
    const scrollPercent = (window.scrollY / (document.documentElement.scrollHeight - window.innerHeight)) * 100;
    if (scrollPercent >= 50) {
      showModal();
      window.removeEventListener('scroll', handleScroll);
    }
  };
  
  window.addEventListener('scroll', handleScroll);
  
  // Close modal function
  const closeModal = () => {
    modal.style.display = 'none';
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');
    setStorage(CONFIG.storageKey, 'true');
    window.removeEventListener('scroll', handleScroll);
    if (lastFocus && typeof lastFocus.focus === 'function') lastFocus.focus();
  };

  // Keep Tab inside the dialog while it is open
  modal.addEventListener('keydown', (e) => {
    if (e.key !== 'Tab' || modal.style.display !== 'flex') return;
    const focusable = [...modal.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])')]
      .filter(el => !el.disabled && el.offsetParent !== null);
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });
  
  // Close on button click
  if (closeBtn) {
    closeBtn.addEventListener('click', closeModal);
  }
  
  // Close on ESC key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.style.display === 'flex') {
      closeModal();
    }
  });
  
  // Close when clicking outside modal content
  modalOverlay.addEventListener('click', (e) => {
    if (e.target === modalOverlay) {
      closeModal();
    }
  });
  
  // Close the modal a moment after a successful signup (fired by submitNewsletterForm)
  if (modalForm) {
    modalForm.addEventListener('newsletter:subscribed', () => setTimeout(closeModal, 3000));
  }
}

/**
 * Initialize form validation
 */
function initForms() {
  const forms = document.querySelectorAll('form');
  
  forms.forEach(form => {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      
      let isValid = true;
      const inputs = form.querySelectorAll('input[required], textarea[required]');
      
      // Validate each required field
      inputs.forEach(input => {
        clearError(input);
        
        if (!input.value.trim()) {
          showError(input, 'form.error.required');
          isValid = false;
        } else if (input.type === 'email' && !validateEmail(input.value)) {
          showError(input, 'form.error.email');
          isValid = false;
        }
      });
      
      // If valid, submit to backend
      if (isValid) {
        // Check if this is the contact form (has name, email, and message fields)
        const isContactForm = form.querySelector('#name') && form.querySelector('#email') && form.querySelector('#message');
        
        if (isContactForm) {
          // Submit contact form to API
          submitContactForm(form);
        } else {
          // Newsletter form - submit to API
          await submitNewsletterForm(form);
        }
      }
    });
    
    // Clear errors on input
    const inputs = form.querySelectorAll('input, textarea');
    inputs.forEach(input => {
      input.addEventListener('input', () => {
        if (input.classList.contains('error')) {
          clearError(input);
        }
      });
    });
  });
}

/* ============================================
   Initialize on DOM Ready
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {
  initMobileMenu();
  initNewsletterModal();
  initForms();
});

/**
 * Submit a newsletter signup form to the API and show a translated result
 * @param {HTMLFormElement} form
 */
async function submitNewsletterForm(form) {
  const emailInput = form.querySelector('input[type="email"]');
  const statusEl = form.querySelector('.success-message');
  const button = form.querySelector('button[type="submit"]');
  if (!emailInput || !statusEl) return;

  const source = form.closest('#newsletterModal') ? 'modal' : form.closest('footer') ? 'footer' : 'page';
  const honeypot = form.querySelector('[name="hp_contact"]');

  if (button) button.disabled = true;
  try {
    const res = await fetch('/api/newsletter-subscribe', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: emailInput.value, source, hp_contact: honeypot ? honeypot.value : '' })
    });
    if (!res.ok) {
      showFormStatus(statusEl, tr(statusToErrorKey(res.status), 'Something went wrong. Please try again.'), true, 5000);
      return;
    }
    showFormStatus(statusEl, tr('form.newsletter.success', 'Check your email to confirm your subscription!'), false, 8000);
    form.reset();
    form.dispatchEvent(new CustomEvent('newsletter:subscribed', { bubbles: true }));
  } catch (err) {
    console.error('Newsletter signup failed:', err);
    showFormStatus(statusEl, tr('form.error.network', 'Network error. Please check your connection and try again.'), true, 5000);
  } finally {
    if (button) button.disabled = false;
  }
}

/**
 * Submit contact form to API
 * @param {HTMLFormElement} form - Contact form element
 */
async function submitContactForm(form) {
  const submitButton = form.querySelector('button[type="submit"]');
  const successMessage = form.querySelector('.success-message');
  const originalButtonText = submitButton.textContent;
  
  try {
    // Disable button and show loading state
    submitButton.disabled = true;
    submitButton.textContent = window.languageManager ? window.languageManager.translate('form.sending') : 'Sending...';
    
    // Get form data
    const topicEl = form.querySelector('#topic');
    const formData = {
      name: form.querySelector('#name').value,
      email: form.querySelector('#email').value,
      message: form.querySelector('#message').value,
      topic: topicEl ? topicEl.value : '',
      hp_contact: (form.querySelector('[name="hp_contact"]') || {}).value || ''
    };
    
    // Send to API
    const response = await fetch('/api/contact', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(formData)
    });
    
    if (response.ok) {
      // Show success message
      if (successMessage) {
        const translatedSuccess = window.languageManager ? window.languageManager.translate('form.success') : 'Thank you! Your message has been sent successfully.';
        successMessage.textContent = translatedSuccess;
        successMessage.style.display = 'block';
        successMessage.className = 'success-message success';
        form.reset();
        
        // Hide success message after 5 seconds
        setTimeout(() => {
          successMessage.style.display = 'none';
        }, 5000);
      }
    } else {
      // Show error message
      if (successMessage) {
        const translatedError = tr(statusToErrorKey(response.status), 'Sorry, there was an error sending your message. Please try again.');
        successMessage.textContent = translatedError;
        successMessage.style.display = 'block';
        successMessage.className = 'success-message error';
      }
    }
  } catch (error) {
    console.error('Error submitting form:', error);
    
    // Show error message
    if (successMessage) {
      const translatedError = window.languageManager ? window.languageManager.translate('form.error.network') : 'Network error. Please check your connection and try again.';
      successMessage.textContent = translatedError;
      successMessage.style.display = 'block';
      successMessage.className = 'success-message error';
    }
  } finally {
    // Re-enable button
    submitButton.disabled = false;
    submitButton.textContent = originalButtonText;
  }
}

// Theme toggle (the saved theme itself is applied earlier by js/theme-init.js)
(function() {
  const root = document.documentElement;
  const nav = document.querySelector('.nav-actions') || document.querySelector('.language-toggle')?.parentElement;
  if (!nav) return;
  const t = (key, fallback) => (window.languageManager ? window.languageManager.translate(key) : fallback);
  const btn = document.createElement('button');
  btn.className = 'theme-toggle';
  btn.setAttribute('data-i18n-aria', 'aria.theme.toggle');
  btn.setAttribute('aria-label', t('aria.theme.toggle', 'Toggle light/dark mode'));
  function render() {
    const isLight = root.getAttribute('data-theme') === 'light';
    btn.setAttribute('aria-pressed', String(isLight));
    btn.textContent = isLight ? t('theme.dark', 'Dark') : t('theme.light', 'Light');
  }
  btn.addEventListener('click', () => {
    const next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
    root.setAttribute('data-theme', next);
    try { localStorage.setItem('theme', next); } catch {}
    render();
  });
  document.querySelectorAll('.lang-btn').forEach(b => b.addEventListener('click', () => setTimeout(render, 0)));
  render();
  nav.insertBefore(btn, nav.firstChild);
})();

// R10: Back to top
(function() {
  const btn = document.createElement('button');
  btn.className = 'back-to-top';
  btn.setAttribute('data-i18n-aria', 'aria.back.top');
  btn.setAttribute('aria-label', tr('aria.back.top', 'Back to top'));
  btn.innerHTML = '&#8593;';
  document.body.appendChild(btn);
  let ticking = false;
  window.addEventListener('scroll', () => {
    if (!ticking) { ticking = true; requestAnimationFrame(() => { btn.classList.toggle('visible', window.scrollY > 400); ticking = false; }); }
  });
  btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
})();

// R10 #12-13: Currently reading + reading challenge
(function() {
  const crEl = document.getElementById('currentlyReading');
  const rcEl = document.getElementById('readingChallenge');
  if (!crEl && !rcEl) return;
  fetch('data/reading-status.json').then(r => r.json()).then(data => {
    if (crEl && data.currentlyReading) {
      const b = data.currentlyReading;
      const progress = Math.max(0, Math.min(100, Number(b.progress) || 0));
      crEl.innerHTML = `<img src="${escapeHtml(b.cover)}" alt="${escapeHtml(b.title)}" width="60" height="90"><div class="currently-reading-info"><h3>${escapeHtml(b.title)}</h3><p>${escapeHtml(b.author)}</p><div class="progress-bar"><div class="progress-fill" style="width:0%"></div></div><div class="progress-label" data-i18n="reading.complete" data-i18n-params='{"progress":${progress}}'>${progress}% complete</div></div>`;
      requestAnimationFrame(() => { crEl.querySelector('.progress-fill').style.width = progress + '%'; });
    }
    if (rcEl && data.readingChallenge) {
      const c = data.readingChallenge;
      const read = Number(c.read) || 0;
      const goal = Number(c.goal) || 1;
      const year = Number(c.year) || '';
      const pct = Math.min(100, Math.round(read / goal * 100));
      rcEl.innerHTML = `<h3 data-i18n="reading.challenge" data-i18n-params='{"year":"${year}"}'>${year} Reading Challenge</h3><div class="challenge-bar"><div class="challenge-fill" style="width:0%"></div></div><div class="challenge-label" data-i18n="reading.books" data-i18n-params='{"read":${read},"goal":${goal},"pct":${pct}}'>${read} of ${goal} books (${pct}%)</div>`;
      requestAnimationFrame(() => { rcEl.querySelector('.challenge-fill').style.width = pct + '%'; });
    }
    if (window.languageManager) window.languageManager.updatePageLanguage();
  }).catch(() => {});
})();

// R10 #14: Image blur-up
(function() {
  document.querySelectorAll('img[loading="lazy"]').forEach(img => {
    if (img.complete) { img.classList.add('loaded'); return; }
    img.addEventListener('load', () => img.classList.add('loaded'), { once: true });
  });
})();
