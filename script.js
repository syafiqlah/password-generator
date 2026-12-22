(() => {
  'use strict';

  const CHAR_SETS = {
    uppercase: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
    lowercase: 'abcdefghijklmnopqrstuvwxyz',
    numbers: '0123456789',
    symbols: '!@#$%^&*()-_=+[]{};:,.<>?/'
  };

  const MIN_LENGTH = 8;
  const MAX_LENGTH = 64;
  const DEFAULT_LENGTH = 16;

  const passwordOutput = document.getElementById('password-output');
  const copyBtn = document.getElementById('copy-btn');
  const copyLabel = document.getElementById('copy-label');
  const generateBtn = document.getElementById('generate-btn');
  const lengthSlider = document.getElementById('length-slider');
  const lengthInput = document.getElementById('length-input');
  const strengthMeter = document.getElementById('strength-meter');
  const strengthLabel = document.getElementById('strength-label');
  const strengthEntropy = document.getElementById('strength-entropy');
  const validationHint = document.getElementById('validation-hint');

  const checkboxes = {
    uppercase: document.getElementById('include-uppercase'),
    lowercase: document.getElementById('include-lowercase'),
    numbers: document.getElementById('include-numbers'),
    symbols: document.getElementById('include-symbols')
  };

  let copyTimeoutId = null;
  let hintTimeoutId = null;

  /**
   * Returns a cryptographically secure random integer in [0, max).
   * Uses rejection sampling to avoid modulo bias.
   */
  function randomInt(max) {
    if (max <= 0) return 0;
    const range = 0x100000000; // 2^32
    const limit = range - (range % max);
    const buffer = new Uint32Array(1);
    let value;
    do {
      window.crypto.getRandomValues(buffer);
      value = buffer[0];
    } while (value >= limit);
    return value % max;
  }

  function shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i -= 1) {
      const j = randomInt(i + 1);
      [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
  }

  function clampLength(value) {
    const parsed = parseInt(value, 10);
    if (Number.isNaN(parsed)) return DEFAULT_LENGTH;
    return Math.min(MAX_LENGTH, Math.max(MIN_LENGTH, parsed));
  }

  function updateSliderProgress(length) {
    const percent = ((length - MIN_LENGTH) / (MAX_LENGTH - MIN_LENGTH)) * 100;
    lengthSlider.style.setProperty('--slider-progress', `${percent}%`);
  }

  function getSelectedSets() {
    return Object.keys(CHAR_SETS).filter((key) => checkboxes[key].checked);
  }

  function showHint(message) {
    validationHint.textContent = message;
    clearTimeout(hintTimeoutId);
    hintTimeoutId = setTimeout(() => {
      validationHint.textContent = '';
    }, 2600);
  }

  function generatePassword(length, selectedKeys) {
    const pools = selectedKeys.map((key) => CHAR_SETS[key]);
    const combinedPool = pools.join('');
    const chars = [];

    // Guarantee at least one character from each selected character set.
    pools.forEach((pool) => {
      chars.push(pool[randomInt(pool.length)]);
    });

    // Fill the remaining length from the combined pool.
    for (let i = chars.length; i < length; i += 1) {
      chars.push(combinedPool[randomInt(combinedPool.length)]);
    }

    return shuffleArray(chars).join('');
  }

  /**
   * Calculates estimated password entropy in bits and maps it to Weak / Medium / Strong.
   */
  function evaluateStrength(length, selectedKeys) {
    const poolSize = selectedKeys.reduce((total, key) => total + CHAR_SETS[key].length, 0);
    const entropy = poolSize > 0 ? Math.round(length * Math.log2(poolSize)) : 0;

    if (entropy < 52 || length < 10 || selectedKeys.length === 1 && length < 14) {
      return { level: 'weak', label: 'Weak', value: 1, entropy };
    }
    if (entropy < 76 || selectedKeys.length < 3 && length < 16) {
      return { level: 'medium', label: 'Medium', value: 2, entropy };
    }
    return { level: 'strong', label: 'Strong', value: 3, entropy };
  }

  function updateStrengthUI(length, selectedKeys) {
    const { level, label, value, entropy } = evaluateStrength(length, selectedKeys);
    strengthMeter.dataset.level = level;
    strengthMeter.setAttribute('aria-valuenow', String(value));
    strengthLabel.dataset.level = level;
    strengthLabel.textContent = label;
    strengthEntropy.textContent = `~${entropy} bits`;
  }

  function resetCopyFeedback() {
    clearTimeout(copyTimeoutId);
    copyBtn.classList.remove('is-copied');
    copyLabel.textContent = 'Copy';
  }

  function renderNewPassword({ animate = false } = {}) {
    const length = clampLength(lengthSlider.value);
    const selectedKeys = getSelectedSets();

    if (selectedKeys.length === 0) return;

    const password = generatePassword(length, selectedKeys);
    resetCopyFeedback();

    if (animate) {
      passwordOutput.classList.add('is-updating');
      requestAnimationFrame(() => {
        passwordOutput.textContent = password;
        passwordOutput.classList.remove('is-updating');
      });
    } else {
      passwordOutput.textContent = password;
    }

    updateStrengthUI(length, selectedKeys);
  }

  async function copyPassword() {
    const password = passwordOutput.textContent;
    if (!password) return;

    let copied = false;
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(password);
        copied = true;
      } catch {
        copied = false;
      }
    }

    if (!copied) {
      const textarea = document.createElement('textarea');
      textarea.value = password;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        copied = document.execCommand('copy');
      } catch {
        copied = false;
      }
      document.body.removeChild(textarea);
    }

    if (copied) {
      copyBtn.classList.add('is-copied');
      copyLabel.textContent = 'Copied';
      clearTimeout(copyTimeoutId);
      copyTimeoutId = setTimeout(resetCopyFeedback, 1800);
    } else {
      showHint('Unable to copy automatically. Select the password and copy manually.');
    }
  }

  // Event listeners
  lengthSlider.addEventListener('input', () => {
    const length = clampLength(lengthSlider.value);
    lengthInput.value = String(length);
    updateSliderProgress(length);
    renderNewPassword();
  });

  lengthInput.addEventListener('input', () => {
    const parsed = parseInt(lengthInput.value, 10);
    if (!Number.isNaN(parsed) && parsed >= MIN_LENGTH && parsed <= MAX_LENGTH) {
      lengthSlider.value = String(parsed);
      updateSliderProgress(parsed);
      renderNewPassword();
    }
  });

  lengthInput.addEventListener('blur', () => {
    const clamped = clampLength(lengthInput.value);
    lengthInput.value = String(clamped);
    lengthSlider.value = String(clamped);
    updateSliderProgress(clamped);
    renderNewPassword();
  });

  Object.values(checkboxes).forEach((checkbox) => {
    checkbox.addEventListener('change', () => {
      if (getSelectedSets().length === 0) {
        checkbox.checked = true;
        showHint('Keep at least one character set selected.');
        return;
      }
      validationHint.textContent = '';
      renderNewPassword({ animate: true });
    });
  });

  generateBtn.addEventListener('click', () => {
    generateBtn.classList.remove('is-spinning');
    // Force reflow so rapid clicks re-trigger the icon rotation.
    void generateBtn.offsetWidth;
    generateBtn.classList.add('is-spinning');
    renderNewPassword({ animate: true });
  });

  copyBtn.addEventListener('click', copyPassword);

  // Initialize on load
  lengthSlider.value = String(DEFAULT_LENGTH);
  lengthInput.value = String(DEFAULT_LENGTH);
  updateSliderProgress(DEFAULT_LENGTH);
  renderNewPassword();
})();
