// Brandhive Corporate Website — Accessible Navigation & Buzz-Native Form Submission
document.addEventListener('DOMContentLoaded', () => {
  // 1. Mobile Navigation Drawer
  const menuBtn = document.getElementById('menu-toggle');
  const drawer = document.getElementById('mobile-drawer');
  if (menuBtn && drawer) {
    menuBtn.addEventListener('click', () => {
      const open = menuBtn.getAttribute('aria-expanded') === 'true';
      menuBtn.setAttribute('aria-expanded', open ? 'false' : 'true');
      drawer.hidden = open;
      menuBtn.textContent = open ? 'Menu' : 'Close';
    });
  }

  // Keep the topic editable when a partner arrives from Governance.
  const credentials = document.getElementById('top-cred');
  if (credentials && new URLSearchParams(location.search).get('topic') === 'credentials_request') {
    credentials.checked = true;
  }

  // 2. Progressive Enhancement for Buzz-Native Intake Forms
  const queryIntakeBase = new URLSearchParams(window.location.search).get('intake_base');
  const DEFAULT_API_BASE = window.BRANDHIVE_INTAKE_BASE
    || (queryIntakeBase && /^https?:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/.test(queryIntakeBase) ? queryIntakeBase : null)
    || 'https://intake.brandhivegroup.com';

  const readFileAsAttachment = (fileInput) => new Promise((resolve, reject) => {
    const file = fileInput && fileInput.files && fileInput.files[0];
    if (!file) {
      resolve(null);
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      reject(new Error('Supporting document must be 5 MB or smaller.'));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || '');
      const comma = result.indexOf(',');
      resolve({
        filename: file.name,
        mime_type: file.type || 'application/octet-stream',
        content_base64: comma >= 0 ? result.slice(comma + 1) : result,
      });
    };
    reader.onerror = () => reject(new Error('Could not read the selected file.'));
    reader.readAsDataURL(file);
  });

  document.querySelectorAll('form[data-intake-endpoint]').forEach((form) => {
    const endpoint = form.getAttribute('data-intake-endpoint');
    const statusBox = form.querySelector('[data-form-status]');
    const submitBtn = form.querySelector('button[type="submit"]');
    const idempotencyKey = (crypto && crypto.randomUUID)
      ? crypto.randomUUID()
      : `bh-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;

    const setFieldError = (control, message) => {
      const container = control.closest('.field, .fieldset-group');
      const errEl = container ? container.querySelector('.field-error') : null;
      if (message) {
        control.setAttribute('aria-invalid', 'true');
        if (errEl) {
          errEl.textContent = message;
          errEl.hidden = false;
        }
      } else {
        control.removeAttribute('aria-invalid');
        if (errEl) {
          errEl.textContent = '';
          errEl.hidden = true;
        }
      }
    };

    // Validate on blur (once edited), clear on input (Modern Web Guidance Validation Timing Matrix)
    form.querySelectorAll('input, textarea, select').forEach((ctrl) => {
      let touched = false;
      ctrl.addEventListener('input', () => {
        touched = true;
        if (ctrl.validity.valid) {
          setFieldError(ctrl, '');
        }
      });
      ctrl.addEventListener('blur', () => {
        if (touched && !ctrl.validity.valid) {
          setFieldError(ctrl, ctrl.validationMessage || 'Please check this field.');
        }
      });
    });

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (statusBox) {
        statusBox.hidden = true;
        statusBox.removeAttribute('data-state');
      }

      // Check constraints and route focus to first invalid field
      let firstInvalid = null;
      form.querySelectorAll('input, textarea, select').forEach((ctrl) => {
        if (!ctrl.validity.valid) {
          setFieldError(ctrl, ctrl.validationMessage || 'Please complete this required field.');
          if (!firstInvalid) firstInvalid = ctrl;
        } else {
          setFieldError(ctrl, '');
        }
      });

      // For supplier categories multi-checkbox group: require at least one checked if present
      const catBoxes = Array.from(form.querySelectorAll('input[name="categories"][type="checkbox"]'));
      if (catBoxes.length > 0 && !catBoxes.some((cb) => cb.checked)) {
        const fs = catBoxes[0].closest('.fieldset-group');
        const errEl = fs ? fs.querySelector('.field-error') : null;
        if (errEl) {
          errEl.textContent = 'Please select at least one product or service category.';
          errEl.hidden = false;
        }
        if (!firstInvalid) firstInvalid = catBoxes[0];
      }

      if (firstInvalid) {
        firstInvalid.focus();
        return;
      }

      const originalLabel = submitBtn ? submitBtn.textContent : 'Submit';
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Submitting…';
      }

      try {
        const fd = new FormData(form);
        const payload = {};
        fd.forEach((val, key) => {
          if (val instanceof File) return;
          if (key === 'categories') {
            if (!Array.isArray(payload.categories)) payload.categories = [];
            payload.categories.push(String(val));
          } else {
            payload[key] = String(val);
          }
        });
        payload.privacy_consent = form.querySelector('input[name="privacy_consent"]')?.checked === true;
        payload.idempotency_key = idempotencyKey;

        const fileInput = form.querySelector('input[type="file"]');
        const attachment = await readFileAsAttachment(fileInput);
        if (attachment) {
          payload.attachment = attachment;
        }

        const apiBase = form.getAttribute('data-api-base') || DEFAULT_API_BASE;
        const resp = await fetch(`${apiBase}${endpoint}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            'X-Idempotency-Key': idempotencyKey,
          },
          body: JSON.stringify(payload),
        });

        const result = await resp.json();
        if (!resp.ok || !result.ok) {
          throw new Error(result.message || 'Your submission could not be completed. Please check your entries and try again.');
        }

        if (statusBox) {
          statusBox.innerHTML = '';
          const tag = document.createElement('div');
          tag.className = 'eyebrow';
          tag.style.color = '#131313';
          tag.textContent = `SUBMISSION ACKNOWLEDGED · REF ${result.receipt_id}`;
          const msg = document.createElement('p');
          msg.style.color = '#131313';
          msg.style.margin = '0';
          msg.textContent = result.message;
          statusBox.appendChild(tag);
          statusBox.appendChild(msg);
          statusBox.hidden = false;
          statusBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
        document.title = `Submission Received (${result.receipt_id}) | Brandhive`;
        form.reset();
      } catch (err) {
        if (statusBox) {
          statusBox.dataset.state = 'error';
          statusBox.textContent = err instanceof Error ? err.message : 'Network error submitting form. Please try again or email admin@brandhivegroup.com.';
          statusBox.hidden = false;
        }
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = originalLabel;
        }
      }
    });
  });
});
