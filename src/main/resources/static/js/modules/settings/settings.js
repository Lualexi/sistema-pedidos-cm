import { fetchConAuth } from '../../app.js';

export function initSettingsModule() {
  let onlyInactive = false;
  const feedback = document.getElementById('setFeedback');

  function showAlert(type, msg) {
    if (!feedback) return;
    feedback.innerHTML = `<div class="alert alert-${type} py-2 small">${msg}</div>`;
  }

  document.getElementById('btnToggleInactive')?.addEventListener('click', async (e) => {
    onlyInactive = !onlyInactive;
    e.currentTarget.textContent = onlyInactive ? 'Mostrar todos' : 'Filtrar inactivos (>1 mes)';
    await loadUsers();
  });

  async function loadUsers() {
    const container = document.getElementById('userListContainer');
    if (!container) return;
    try {
      const users = await fetchConAuth(`/api/settings/users?onlyInactive=${onlyInactive}`);
      if (!Array.isArray(users) || !users.length) {
        container.innerHTML = '<div class="text-muted small">No hay usuarios para mostrar.</div>';
        return;
      }
      container.innerHTML = users
        .map((u) => `
          <div class="border rounded p-2 d-flex justify-content-between align-items-center">
            <div>
              <strong class="small">${u.fullName || u.username}</strong>
              <div class="text-muted" style="font-size: 0.78rem;">@${u.username} · ${u.email || 'Sin correo'}</div>
            </div>
            <span class="badge bg-secondary">${u.role}</span>
          </div>
        `)
        .join('');
    } catch (err) {
      container.innerHTML = `<div class="text-danger small">${err.message}</div>`;
    }
  }

  async function loadSettings() {
    const list = document.getElementById('settingListContainer');
    if (!list) return;
    try {
      const items = await fetchConAuth('/api/settings');
      if (!Array.isArray(items) || !items.length) {
        list.innerHTML = '<li class="list-group-item text-muted">Sin parámetros registrados.</li>';
        return;
      }
      list.innerHTML = items
        .map((s) => `
          <li class="list-group-item px-0 d-flex justify-content-between align-items-center">
            <span>
              <span class="badge bg-light text-dark border me-1">${s.moduleKey}</span>
              <strong>${s.settingKey}</strong>: ${s.settingValue}
            </span>
            <button type="button" class="btn btn-sm btn-outline-danger" data-del-set="${s.id}">
              <i class="bi bi-trash"></i>
            </button>
          </li>
        `)
        .join('');

      list.querySelectorAll('[data-del-set]').forEach((btn) => {
        btn.addEventListener('click', async () => {
          try {
            await fetchConAuth(`/api/settings/${btn.dataset.delSet}`, { method: 'DELETE' });
            await loadSettings();
          } catch (err) {
            showAlert('danger', err.message);
          }
        });
      });
    } catch (err) {
      list.innerHTML = `<li class="list-group-item text-danger">${err.message}</li>`;
    }
  }

  document.getElementById('settingForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      await fetchConAuth('/api/settings', {
        method: 'POST',
        body: JSON.stringify({
          moduleKey: document.getElementById('setModule').value.trim().toUpperCase(),
          settingKey: document.getElementById('setKey').value.trim().toUpperCase(),
          settingValue: document.getElementById('setValue').value.trim()
        })
      });
      e.target.reset();
      showAlert('success', 'Parámetro guardado.');
      await loadSettings();
    } catch (err) {
      showAlert('danger', err.message);
    }
  });

  loadUsers();
  loadSettings();
}