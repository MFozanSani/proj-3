(() => {
  'use strict';

  const MIN_MESSAGE_LENGTH = 10;
  const MAX_MESSAGE_LENGTH = 500;
  const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const PHONE_CHARS_REGEX = /^\+?[\d\s\-().]+$/;

  const form = document.getElementById('contactForm');
  const submitBtn = document.getElementById('submitBtn');
  const btnText = submitBtn.querySelector('.btn-text');
  const successBanner = document.getElementById('successBanner');
  const charCounter = document.getElementById('charCounter');

  const fields = {
    name: {
      input: document.getElementById('name'),
      errorEl: document.getElementById('nameError'),
      validate(value) {
        if (!value.trim()) {
          return 'Please enter your full name.';
        }
        return '';
      },
    },
    email: {
      input: document.getElementById('email'),
      errorEl: document.getElementById('emailError'),
      validate(value) {
        const trimmed = value.trim();
        if (!trimmed) {
          return 'Please enter your email address.';
        }
        if (!EMAIL_REGEX.test(trimmed)) {
          return 'Please enter a valid email address (e.g. name@example.com).';
        }
        return '';
      },
    },
    phone: {
      input: document.getElementById('phone'),
      errorEl: document.getElementById('phoneError'),
      validate(value) {
        const trimmed = value.trim();
        if (!trimmed) {
          return 'Please enter your phone number.';
        }
        if (!PHONE_CHARS_REGEX.test(trimmed)) {
          return 'Phone number may only contain digits, spaces, +, -, and parentheses.';
        }
        const digitCount = trimmed.replace(/\D/g, '').length;
        if (digitCount < 7 || digitCount > 15) {
          return 'Phone number must contain between 7 and 15 digits.';
        }
        return '';
      },
    },
    message: {
      input: document.getElementById('message'),
      errorEl: document.getElementById('messageError'),
      validate(value) {
        const trimmedLength = value.trim().length;
        if (trimmedLength === 0) {
          return 'Please enter a message.';
        }
        if (trimmedLength < MIN_MESSAGE_LENGTH) {
          return `Message must be at least ${MIN_MESSAGE_LENGTH} characters (currently ${trimmedLength}).`;
        }
        return '';
      },
    },
  };

  /**
   * Updates the visual error/valid state and accessible attributes for a field.
   */
  function setFieldState(fieldConfig, errorMessage) {
    const { input, errorEl } = fieldConfig;
    const group = input.closest('.form-group');

    errorEl.textContent = errorMessage;

    if (errorMessage) {
      group.classList.add('is-invalid');
      group.classList.remove('is-valid');
      input.setAttribute('aria-invalid', 'true');
    } else {
      group.classList.remove('is-invalid');
      group.classList.add('is-valid');
      input.setAttribute('aria-invalid', 'false');
    }
  }

  /**
   * Validates a single field by key and updates its UI state.
   */
  function validateField(key) {
    const fieldConfig = fields[key];
    const errorMessage = fieldConfig.validate(fieldConfig.input.value);
    setFieldState(fieldConfig, errorMessage);
    return errorMessage === '';
  }

  /**
   * Updates the live character counter for the message textarea.
   */
  function updateCharCounter() {
    const length = fields.message.input.value.length;
    const trimmedLength = fields.message.input.value.trim().length;
    charCounter.textContent = `${length} / ${MAX_MESSAGE_LENGTH}`;

    charCounter.classList.toggle('is-below-min', length > 0 && trimmedLength < MIN_MESSAGE_LENGTH);
    charCounter.classList.toggle('is-valid-length', trimmedLength >= MIN_MESSAGE_LENGTH);
  }

  /**
   * Resets all validation classes, error messages, and the character counter.
   */
  function resetValidationUI() {
    Object.values(fields).forEach(({ input, errorEl }) => {
      const group = input.closest('.form-group');
      group.classList.remove('is-invalid', 'is-valid');
      input.setAttribute('aria-invalid', 'false');
      errorEl.textContent = '';
    });
    updateCharCounter();
  }

  /**
   * Toggles the submit button disabled state during validation/submission.
   */
  function setSubmitting(isSubmitting) {
    submitBtn.disabled = isSubmitting;
    btnText.textContent = isSubmitting ? 'Validating...' : 'Send Message';
  }

  // Attach blur and live input listeners to each field
  Object.entries(fields).forEach(([key, fieldConfig]) => {
    const { input } = fieldConfig;

    input.addEventListener('blur', () => {
      if (input.value.length > 0 || input.closest('.form-group').classList.contains('is-invalid')) {
        validateField(key);
      }
    });

    input.addEventListener('input', () => {
      if (!successBanner.hidden) {
        successBanner.hidden = true;
      }

      if (key === 'message') {
        updateCharCounter();
      }

      // Re-validate live once the field has been marked invalid or valid
      const group = input.closest('.form-group');
      if (group.classList.contains('is-invalid') || group.classList.contains('is-valid')) {
        validateField(key);
      }
    });
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    successBanner.hidden = true;
    setSubmitting(true);

    // Brief async validation cycle so the disabled button state is observable
    setTimeout(() => {
      let firstInvalidInput = null;
      let allValid = true;

      Object.keys(fields).forEach((key) => {
        const isValid = validateField(key);
        if (!isValid) {
          allValid = false;
          if (!firstInvalidInput) {
            firstInvalidInput = fields[key].input;
          }
        }
      });

      if (!allValid) {
        setSubmitting(false);
        firstInvalidInput.focus();
        return;
      }

      form.reset();
      resetValidationUI();
      setSubmitting(false);
      successBanner.hidden = false;
      successBanner.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 250);
  });

  updateCharCounter();
})();
