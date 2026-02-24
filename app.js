/**
 * Contact Form — client-side logic
 * Handles: validation, character counter, submit simulation, success state.
 */

(function () {
  'use strict';

  /* ── DOM refs ─────────────────────────────────────── */
  const form        = document.getElementById('contactForm');
  const successState= document.getElementById('successState');
  const resetBtn    = document.getElementById('resetBtn');
  const submitBtn   = document.getElementById('submitBtn');
  const btnLabel    = submitBtn.querySelector('.btn__label');
  const btnSpinner  = submitBtn.querySelector('.btn__spinner');
  const charCountEl = document.getElementById('charCount');
  const messageEl   = document.getElementById('message');
  const consentErr  = document.getElementById('consentError');

  /* ── Validation rules ────────────────────────────── */
  const rules = {
    fullName: {
      validate: v => v.trim().length >= 2,
      message:  'נא להזין שם מלא (לפחות 2 תווים)',
    },
    email: {
      validate: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()),
      message:  'נא להזין כתובת דוא"ל תקינה',
    },
    phone: {
      validate: v => v === '' || /^[\d\s\-\+\(\)]{7,15}$/.test(v.trim()),
      message:  'נא להזין מספר טלפון תקין',
    },
    subject: {
      validate: v => v !== '',
      message:  'נא לבחור נושא',
    },
    message: {
      validate: v => v.trim().length >= 10,
      message:  'נא לכתוב הודעה (לפחות 10 תווים)',
    },
  };

  /* ── Helpers ─────────────────────────────────────── */
  function getError(fieldName) {
    const el = document.getElementById(fieldName);
    return el ? el.parentElement.parentElement.querySelector('.field__error') : null;
  }

  function setFieldState(input, valid, msg) {
    const errorEl = input.closest('.field').querySelector('.field__error');
    input.classList.toggle('is-valid',   valid);
    input.classList.toggle('is-invalid', !valid);
    if (errorEl) errorEl.textContent = valid ? '' : msg;
  }

  function validateField(input) {
    const name = input.name;
    if (!rules[name]) return true;
    const valid = rules[name].validate(input.value);
    setFieldState(input, valid, rules[name].message);
    return valid;
  }

  /* ── Character counter ───────────────────────────── */
  messageEl.addEventListener('input', () => {
    charCountEl.textContent = messageEl.value.length;
  });

  /* ── Live validation on blur ─────────────────────── */
  form.querySelectorAll('.field__input').forEach(input => {
    input.addEventListener('blur', () => {
      if (input.value !== '' || input.required) {
        validateField(input);
      }
    });
    input.addEventListener('input', () => {
      if (input.classList.contains('is-invalid')) {
        validateField(input);
      }
    });
  });

  /* ── Submit ──────────────────────────────────────── */
  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    // Validate all fields
    let allValid = true;
    form.querySelectorAll('.field__input').forEach(input => {
      if (!validateField(input)) allValid = false;
    });

    // Consent checkbox
    const consent = document.getElementById('consent');
    if (!consent.checked) {
      consentErr.textContent = 'נא לאשר את תנאי השימוש';
      allValid = false;
    } else {
      consentErr.textContent = '';
    }

    if (!allValid) {
      // Scroll to first error
      const firstInvalid = form.querySelector('.is-invalid');
      if (firstInvalid) firstInvalid.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    // Show loading state
    setLoading(true);

    try {
      await simulateSubmit();
      showSuccess();
    } catch (err) {
      // In a real app you'd show a server error message here
      console.error('Submission failed:', err);
      setLoading(false);
    }
  });

  /* ── Simulate async form submission ──────────────── */
  function simulateSubmit() {
    return new Promise((resolve) => setTimeout(resolve, 1500));
  }

  /* ── Loading state toggle ────────────────────────── */
  function setLoading(loading) {
    submitBtn.disabled = loading;
    btnLabel.hidden    = loading;
    btnSpinner.hidden  = !loading;
  }

  /* ── Show success screen ─────────────────────────── */
  function showSuccess() {
    form.hidden         = true;
    successState.hidden = false;
  }

  /* ── Reset back to form ──────────────────────────── */
  resetBtn.addEventListener('click', () => {
    form.reset();
    form.querySelectorAll('.field__input').forEach(input => {
      input.classList.remove('is-valid', 'is-invalid');
    });
    form.querySelectorAll('.field__error').forEach(el => { el.textContent = ''; });
    charCountEl.textContent = '0';
    setLoading(false);
    form.hidden         = false;
    successState.hidden = true;
  });

  /* ── Consent checkbox live feedback ──────────────── */
  document.getElementById('consent').addEventListener('change', () => {
    consentErr.textContent = '';
  });

})();
