// Brandhive Group — Accessible Client Interactions (Zero External Dependencies)
document.addEventListener('DOMContentLoaded', () => {
  // 1. Interactive 3-Engine Pillar Accordion (Click + Keyboard)
  const pillarCards = Array.from(document.querySelectorAll('.pillar-card'));

  const activatePillar = (targetIndex) => {
    pillarCards.forEach((card, idx) => {
      const isActive = idx === targetIndex;
      card.dataset.active = isActive ? 'true' : 'false';
      const btn = card.querySelector('.pillar-trigger');
      if (btn) {
        btn.setAttribute('aria-expanded', isActive ? 'true' : 'false');
      }
    });
  };

  pillarCards.forEach((card, idx) => {
    const btn = card.querySelector('.pillar-trigger');
    if (btn) {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        activatePillar(idx);
      });
    }
    card.addEventListener('click', (e) => {
      if (e.target.closest('a, button')) return;
      activatePillar(idx);
    });
  });

  // 2. WCAG 2.2.2 Pause / Play control for corridor marquee
  const tickerTrack = document.getElementById('marquee-track');
  const tickerBtn = document.getElementById('marquee-toggle');
  if (tickerTrack && tickerBtn) {
    tickerBtn.addEventListener('click', () => {
      const paused = tickerTrack.dataset.paused === 'true';
      tickerTrack.dataset.paused = paused ? 'false' : 'true';
      tickerBtn.textContent = paused ? 'Pause' : 'Play';
    });
  }

  // 3. One-click copy chips for email addresses & CSD number
  document.querySelectorAll('[data-copy]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const value = btn.getAttribute('data-copy') || '';
      const original = btn.textContent;
      try {
        await navigator.clipboard.writeText(value);
        btn.textContent = 'Copied ✓';
        setTimeout(() => {
          btn.textContent = original;
        }, 1800);
      } catch {
        window.location.href = value.includes('@') ? `mailto:${value}` : '#verification';
      }
    });
  });

  // 4. Native <dialog> Partner & Supplier Desk Enquiry Composer
  const dialog = document.getElementById('enquiry-dialog');
  const cancelBtn = document.getElementById('dialog-cancel');
  const deskSelect = document.getElementById('enquiry-desk');
  const form = document.getElementById('enquiry-form');

  if (cancelBtn && dialog) {
    cancelBtn.addEventListener('click', () => dialog.close());
  }

  document.querySelectorAll('[data-open-enquiry]').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      if (!dialog) return;
      const preset = trigger.getAttribute('data-open-enquiry');
      if (preset && deskSelect) {
        deskSelect.value = preset;
      }
      dialog.showModal();
    });
  });

  if (form && dialog) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const data = new FormData(form);
      const route = String(data.get('desk') || 'admin');
      const name = String(data.get('name') || '').trim();
      const org = String(data.get('organization') || '').trim();
      const email = String(data.get('email') || '').trim();
      const message = String(data.get('message') || '').trim();

      const recipient = route === 'rfq'
        ? 'rfq@brandhivegroup.com'
        : 'admin@brandhivegroup.com';

      const subjectLabel = route === 'rfq'
        ? 'Supplier / RFQ Desk Enquiry'
        : 'Commercial Partnership & Operations Enquiry';

      const subject = encodeURIComponent(`${subjectLabel}${org ? ` — ${org}` : ''}`);
      const body = encodeURIComponent(
        `Good day Brandhive team,\n\n` +
        `${message}\n\n` +
        `---\n` +
        `Name: ${name}\n` +
        `Organisation: ${org || 'N/A'}\n` +
        `Reply Email: ${email}\n`
      );

      dialog.close();
      window.location.href = `mailto:${recipient}?subject=${subject}&body=${body}`;
    });
  }
});
