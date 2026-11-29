import { fetchConAuth } from '../../app.js';

export function initWarehouseModule() {
  let vehicles = [];
  let tariffs = [];
  const feedback = document.getElementById('whFeedback');

  function showAlert(type, msg) {
    if (!feedback) return;
    feedback.innerHTML = `<div class="alert alert-${type} py-2 small">${msg}</div>`;
  }

  function renderKpis() {
    document.getElementById('kpiVehTotal').textContent = vehicles.length;
    document.getElementById('kpiVehAvail').textContent = vehicles.filter((v) => v.status === 'DISPONIBLE').length;
    document.getElementById('kpiTariffCount').textContent = tariffs.length;
  }

  function renderVehicles() {
    const tbody = document.getElementById('vehicleTableBody');
    if (!tbody) return;
    if (!vehicles.length) {
      tbody.innerHTML = '<tr><td colspan="5" class="text-center text-muted py-3">Sin vehículos registrados.</td></tr>';
      return;
    }
    tbody.innerHTML = vehicles
      .map((v) => {
        const badge = v.status === 'DISPONIBLE' ? 'bg-success' : 'bg-secondary';
        const nextStatus = v.status === 'DISPONIBLE' ? 'EN_RUTA' : 'DISPONIBLE';
        return `
          <tr>
            <td><strong>${v.plate}</strong></td>
            <td>${v.name}</td>
            <td>${v.maxWeightKg} kg · ${v.maxVolumeM3} m³</td>
            <td><span class="badge ${badge}">${v.status}</span></td>
            <td class="text-end">
              <button type="button" class="btn btn-sm btn-outline-secondary" data-status="${v.id}" data-next="${nextStatus}">${nextStatus}</button>
              <button type="button" class="btn btn-sm btn-outline-danger" data-del-veh="${v.id}"><i class="bi bi-trash"></i></button>
            </td>
          </tr>
        `;
      })
      .join('');

    tbody.querySelectorAll('[data-status]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        try {
          await fetchConAuth(`/api/warehouses/vehicles/${btn.dataset.status}/status`, {
            method: 'PATCH',
            body: JSON.stringify({ status: btn.dataset.next })
          });
          await loadAll();
        } catch (err) {
          showAlert('danger', err.message);
        }
      });
    });

    tbody.querySelectorAll('[data-del-veh]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        try {
          await fetchConAuth(`/api/warehouses/vehicles/${btn.dataset.delVeh}`, { method: 'DELETE' });
          await loadAll();
        } catch (err) {
          showAlert('danger', err.message);
        }
      });
    });
  }

  function renderTariffs() {
    const tbody = document.getElementById('tariffTableBody');
    if (!tbody) return;
    if (!tariffs.length) {
      tbody.innerHTML = '<tr><td colspan="4" class="text-center text-muted py-3">Sin tarifas configuradas.</td></tr>';
      return;
    }
    tbody.innerHTML = tariffs
      .map((t) => `
        <tr>
          <td><strong>${t.origin}</strong> → ${t.destination}</td>
          <td>$${Number(t.roundTripCost || 0).toFixed(2)}</td>
          <td>${t.estimatedHours ?? 2}h</td>
          <td class="text-end">
            <button type="button" class="btn btn-sm btn-outline-danger" data-del-tar="${t.id}"><i class="bi bi-trash"></i></button>
          </td>
        </tr>
      `)
      .join('');

    tbody.querySelectorAll('[data-del-tar]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        try {
          await fetchConAuth(`/api/warehouses/tariffs/${btn.dataset.delTar}`, { method: 'DELETE' });
          await loadAll();
        } catch (err) {
          showAlert('danger', err.message);
        }
      });
    });
  }

  document.getElementById('vehicleForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      await fetchConAuth('/api/warehouses/vehicles', {
        method: 'POST',
        body: JSON.stringify({
          plate: document.getElementById('vehPlate').value.trim().toUpperCase(),
          name: document.getElementById('vehName').value.trim(),
          maxWeightKg: Number(document.getElementById('vehWeight').value),
          maxVolumeM3: Number(document.getElementById('vehVolume').value)
        })
      });
      e.target.reset();
      showAlert('success', 'Vehículo agregado.');
      await loadAll();
    } catch (err) {
      showAlert('danger', err.message);
    }
  });

  document.getElementById('tariffForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const hoursVal = Number(document.getElementById('tarHours').value);
    try {
      await fetchConAuth('/api/warehouses/tariffs', {
        method: 'POST',
        body: JSON.stringify({
          origin: document.getElementById('tarOrigin').value.trim(),
          destination: document.getElementById('tarDest').value.trim(),
          roundTripCost: Number(document.getElementById('tarCost').value),
          estimatedHours: hoursVal > 0 ? hoursVal : 2.0
        })
      });
      e.target.reset();
      showAlert('success', 'Tarifa registrada.');
      await loadAll();
    } catch (err) {
      showAlert('danger', err.message);
    }
  });

  async function loadAll() {
    try {
      const [vehData, tarData] = await Promise.all([
        fetchConAuth('/api/warehouses/vehicles'),
        fetchConAuth('/api/warehouses/tariffs')
      ]);
      vehicles = Array.isArray(vehData) ? vehData : [];
      tariffs = Array.isArray(tarData) ? tarData : [];
      renderKpis();
      renderVehicles();
      renderTariffs();
    } catch (err) {
      showAlert('danger', err.message);
    }
  }

  loadAll();
}