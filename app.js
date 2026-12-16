// Brandhive Corporate Website — Accessible Navigation & Buzz-Native Form Submission
document.addEventListener('DOMContentLoaded', () => {
  // Preserve the entry point, while allowing the visitor to change subjects.
  const topic = new URLSearchParams(location.search).get('topic');
  const choice = [...document.querySelectorAll('input[name="topic"]')].find(el => el.value === topic);
  if (choice) choice.checked = true;

  // Preserve existing RFQ links without counting a suggested origin as buyer input.
  const params = new URLSearchParams(location.search);
  const origins = new Map([
    ['ZA', 'South Africa'], ['DE', 'Germany and Europe'], ['IN', 'India'], ['CN', 'China'],
  ]);
  const legacyOrigins = new Map([
    ['South Africa National (ZA)', 'ZA'], ['Germany / Europe OEM (DE to ZA)', 'DE'],
    ['India Manufacturing (IN to SADC)', 'IN'], ['China Direct Factory (CN to SADC)', 'CN'],
  ]);
  const origin = origins.get(params.get('origin') || legacyOrigins.get(params.get('corridor')));
  const description = document.getElementById('buyer-desc');
  const originHint = document.getElementById('buyer-origin');
  const context = origin && description && originHint ? `Sourcing option: ${origin}` : '';
  if (context) {
    originHint.textContent = context;
    originHint.hidden = false;
    description.maxLength -= context.length + 1;
  }

  const queryIntakeBase = new URLSearchParams(window.location.search).get('intake_base');
  const isPreview = ['localhost', '127.0.0.1'].includes(location.hostname);
  const DEFAULT_API_BASE = window.BRANDHIVE_INTAKE_BASE
    || (isPreview && queryIntakeBase && /^https?:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/.test(queryIntakeBase) ? queryIntakeBase : null)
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
    const newKey = () => crypto.randomUUID?.()
      || `bh-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
    let idempotencyKey = newKey();
    const categories = Array.from(form.querySelectorAll('[name="categories"]'));
    const desk = form.closest('.story');
    const topics = Array.from(form.querySelectorAll('input[name="topic"]'));
    const progress = desk.querySelector('[role="progressbar"]');
    const percent = desk.querySelector('[id$="-progress-pct"]');
    const controls = Array.from(form.querySelectorAll('input:not([name="website_url_trap"]), textarea, select'))
      .filter(c => c.name !== 'categories' || c === categories[0]);
    const required = controls.filter(c => c.required || c === categories[0]);

    function errorFor(c) {
      if (c === topics[0]) return topics.some(radio => radio.checked) ? '' : 'Choose an enquiry subject.';
      if (c === categories[0] && !categories.some(box => box.checked)) return 'Select at least one supply category.';
      if (c.type === 'checkbox' && c.required && !c.checked) return 'Confirm your consent to send this enquiry.';
      if (c.required && !c.value.trim()) return 'Complete this field.';
      if (c.type === 'email' && c.value && !/^[A-Za-z0-9._%+\-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)+$/.test(c.value)) {
        return 'Enter a full email address, such as name@example.com.';
      }
      const file = c.files?.[0];
      if (file) {
        if (!file.size || file.size > 5 * 1024 * 1024) return 'Choose a non-empty file up to 5 MB.';
        if (!c.accept.split(',').some(ext => file.name.toLowerCase().endsWith(ext))) return 'Choose one of the file types listed above.';
      }
      return c.validationMessage;
    }

    function validate(c) {
      const message = errorFor(c);
      const group = (c === categories[0] || c === topics[0]) ? c.closest('fieldset') : c.closest('.field, label') || c.parentElement;
      let error = group.querySelector('.field-error');
      if (!error && message) {
        error = document.createElement('span');
        error.className = 'field-error';
        group.append(error);
      }
      if (error) {
        error.id = c.id + '-error';
        error.hidden = !message;
        error.textContent = message;
        const ids = (c.getAttribute('aria-describedby') || '').split(' ').filter(id => id && id !== error.id);
        if (message) ids.push(error.id);
        if (ids.length) c.setAttribute('aria-describedby', ids.join(' '));
        else c.removeAttribute('aria-describedby');
      }
      if (message) c.setAttribute('aria-invalid', 'true');
      else c.removeAttribute('aria-invalid');
      return !message;
    }

    function updateProgress() {
      if (!progress) return;
      const completed = required.filter(c => !errorFor(c)).length;
      const value = Math.round(100 * completed / required.length);
      progress.style.width = value + '%';
      progress.setAttribute('aria-valuenow', String(value));
      const label = `${completed} of ${required.length} required fields`;
      progress.setAttribute('aria-valuetext', label);
      percent.textContent = label.toUpperCase();
    }

    form.noValidate = true;
    form.addEventListener('input', e => {
      const c = e.target.name === 'categories' ? categories[0]
        : e.target.name === 'topic' ? topics[0] : e.target;
      if (c.hasAttribute('aria-invalid')) validate(c);
      if (!submitBtn.disabled) {
        if (!statusBox.hidden) idempotencyKey = newKey();
        statusBox.hidden = true;
      }
      updateProgress();
    });
    form.addEventListener('change', e => {
      if (e.target.type === 'file') validate(e.target);
      updateProgress();
    });
    updateProgress();

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (submitBtn.disabled) return;
      statusBox.hidden = true;
      statusBox.removeAttribute('data-state');
      const [invalid] = controls.filter(c => !validate(c));
      if (invalid) {
        invalid.focus({ preventScroll: true });
        invalid.scrollIntoView({ block: 'center', behavior: 'instant' });
        return;
      }

      const originalLabel = submitBtn ? submitBtn.textContent : 'Submit';
      if (submitBtn) {
        form.setAttribute('aria-busy', 'true');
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
        if (context && description.form === form) {
          payload.description = `${context}\n${payload.description}`;
        }
        payload.privacy_consent = form.querySelector('input[name="privacy_consent"]')?.checked === true;
        payload.idempotency_key = idempotencyKey;

        const fileInput = form.querySelector('input[type="file"]');
        const attachment = await readFileAsAttachment(fileInput);
        if (attachment) {
          payload.attachment = attachment;
        }

        const apiBase = form.getAttribute('data-api-base') || DEFAULT_API_BASE;
        if (isPreview && apiBase === 'https://intake.brandhivegroup.com') {
          throw new Error('Local preview only. Your details have not been sent. Use the published website to submit this form.');
        }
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
          const nextStep = {
            '/api/v1/intake/buyer-enquiry': 'We review availability and delivery terms before quoting.',
            '/api/v1/intake/supplier-registration': 'We review your product range and distribution rights. Registration does not guarantee orders.',
            '/api/v1/intake/general-enquiry': 'Our Benoni office will review your enquiry.',
          };
          msg.textContent = (nextStep[endpoint] || result.message) + ' Keep this reference for follow-up. You can reach us on +27 81 455 4743.';
          statusBox.appendChild(tag);
          statusBox.appendChild(msg);
          statusBox.hidden = false;
          statusBox.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth', block: 'nearest' });
        }
        document.title = `Submission Received (${result.receipt_id}) | Brandhive`;
        form.reset();
        idempotencyKey = newKey();
        updateProgress();
      } catch (err) {
        if (statusBox) {
          statusBox.dataset.state = 'error';
          statusBox.textContent = err instanceof Error && !(err instanceof TypeError || err instanceof SyntaxError) ? err.message : 'Network error submitting form. Please try again or email admin@brandhivegroup.com.';
          statusBox.hidden = false;
          statusBox.scrollIntoView({ block: 'nearest' });
        }
      } finally {
        if (submitBtn) {
          form.removeAttribute('aria-busy');
          submitBtn.disabled = false;
          submitBtn.textContent = originalLabel;
        }
      }
    });
  });
});
