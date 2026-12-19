// Toast notifications. Usage: toast('Saved!', 'success')
// Types: success | error | info

const ICONS = {
  success: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M20 6L9 17l-5-5"/></svg>',
  error: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="9"/><path d="M12 8v4m0 4h.01"/></svg>',
  info: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="9"/><path d="M12 16v-4m0-4h.01"/></svg>',
};

function root() {
  let el = document.getElementById('toast-root');
  if (!el) {
    el = document.createElement('div');
    el.id = 'toast-root';
    document.body.appendChild(el);
  }
  return el;
}

function removeToast(el) {
  if (!el || !el.isConnected || el.classList.contains('leaving')) return;
  el.classList.add('leaving');
  setTimeout(() => el.remove(), 220);
}

export function toast(message, type = 'info', duration = 3200) {
  const el = document.createElement('div');
  el.className = `toast toast-${type}`;
  el.setAttribute('role', 'status');
  el.innerHTML = `${ICONS[type] || ICONS.info}<span></span>`;
  el.querySelector('span').textContent = message; // textContent = no HTML injection
  root().appendChild(el);

  setTimeout(() => removeToast(el), duration);
}

/**
 * Interactive confirmation toast (used for dashboard back-to-logout prompt).
 * Deduplicates by `id` so repeated presses refresh the timer instead of stacking.
 */
export function confirmToast({
  id = 'confirm-toast',
  message,
  confirmLabel = 'Log out',
  cancelLabel = 'Stay',
  onConfirm,
  duration = 7000,
}) {
  const container = root();
  const existing = container.querySelector(`[data-toast-id="${id}"]`);
  if (existing) existing.remove();

  const el = document.createElement('div');
  el.className = 'toast toast-info toast-confirm';
  el.dataset.toastId = id;
  el.setAttribute('role', 'alertdialog');
  el.setAttribute('aria-live', 'assertive');

  el.innerHTML = `
    <span class="shrink-0">${ICONS.info}</span>
    <span class="toast-message"></span>
    <div class="toast-actions">
      <button type="button" class="toast-action-primary"></button>
      <button type="button" class="toast-action-ghost"></button>
    </div>
  `;

  el.querySelector('.toast-message').textContent = message;
  const confirmBtn = el.querySelector('.toast-action-primary');
  const cancelBtn = el.querySelector('.toast-action-ghost');
  confirmBtn.textContent = confirmLabel;
  cancelBtn.textContent = cancelLabel;

  const dismiss = () => {
    clearTimeout(timer);
    removeToast(el);
  };
  const timer = setTimeout(dismiss, duration);

  cancelBtn.addEventListener('click', dismiss);
  confirmBtn.addEventListener('click', async () => {
    clearTimeout(timer);
    confirmBtn.disabled = true;
    cancelBtn.disabled = true;
    confirmBtn.textContent = 'Logging out…';
    try {
      await onConfirm?.();
    } catch {
      dismiss();
      toast('Could not log out. Please try again.', 'error');
    }
  });

  container.appendChild(el);
  return { dismiss };
}
