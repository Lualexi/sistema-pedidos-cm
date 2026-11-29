import { fetchConAuth } from '../../app.js';

export function initPurchaseModule() {
  let orders = [];
  let suppliers = [];
  let products = [];
  let page = 1;
  const pageSize = 8;

  const feedback = document.getElementById('poFeedback');
  const formCard = document.getElementById('poFormCard');
  const searchInput = document.getElementById('poSearch');

  function showAlert(type, msg) {
    if (!feedback) return;
    feedback.innerHTML = `<div class="alert alert-${type} py-2 small">${msg}</div>`;
  }

  document.getElementById('btnTogglePoForm')?.addEventListener('click', () => {
    formCard?.classList.toggle('d-none');
  });

  document.getElementById('btnCancelPo')?.addEventListener('click', () => {
    formCard?.classList.add('d-none');
  });

  searchInput?.addEventListener('input', () => {
    page = 1;
    renderOrders();
  });

  document.getElementById('poPrevPage')?.addEventListener('click', () => {
    if (page > 1) {
      page--;
      renderOrders();
    }
  });

  document.getElementById('poNextPage')?.addEventListener('click', () => {
    const filtered = getFilteredOrders();
    if (page * pageSize < filtered.length) {
      page++;
      renderOrders();
    }
  });

  function getFilteredOrders() {
    const q = (searchInput?.value || '').toLowerCase().trim();
    if (!q) return orders;
    return orders.filter((o) =>
      String(o.referenceCode || '').toLowerCase().includes(q) ||
      String(o.supplier?.name || '').toLowerCase().includes(q) ||
      String(o.status || '').toLowerCase().includes(q)
    );
  }

  function renderKpis() {
    document.getElementById('kpiPoCount').textContent = orders.length;
    document.getElementById('kpiPoPending').textContent = orders.filter((o) => o.status !== 'RECIBIDA').length;
    document.getElementById('kpiSupplierCount').textContent = suppliers.length;
  }

  function renderSelects() {
    const supSel = document.getElementById('poSupplierSelect');
    const prodSel = document.getElementById('poProductSelect');

    if (supSel) {
      supSel.innerHTML = suppliers.map((s) => `<option value="${s.id}">${s.name}</option>`).join('');
    }
    if (prodSel) {
      prodSel.innerHTML = products.map((p) => `<option value="${p.id}">${p.name}</option>`).join('');
    }
  }

  function renderSuppliers() {
    const list = document.getElementById('supplierList');
    if (!list) return;
    if (!suppliers.length) {
      list.innerHTML = '<li class="list-group-item text-muted">Sin proveedores aún.</li>';
      return;
    }
    list.innerHTML = suppliers
      .map((s) => `<li class="list-group-item px-0 d-flex justify-content-between"><span><strong>${s.name}</strong><br><span class="text-muted">${s.email || s.phone || ''}</span></span></li>`)
      .join('');
  }

  function renderOrders() {
    const tbody = document.getElementById('poTableBody');
    const info = document.getElementById('poPageInfo');
    if (!tbody) return;

    const filtered = getFilteredOrders();
    const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
    if (page > totalPages) page = totalPages;

    const start = (page - 1) * pageSize;
    const slice = filtered.slice(start, start + pageSize);

    if (!slice.length) {
      tbody.innerHTML = '<tr><td colspan="5" class="text-center text-muted py-3">No hay órdenes de compra.</td></tr>';
    } else {
      tbody.innerHTML = slice
        .map((o) => {
          const isReceived = o.status === 'RECIBIDA';
          const badgeClass = isReceived ? 'bg-success' : 'bg-warning text-dark';
          const actionBtn = isReceived
            ? '<span class="text-muted small">Ingresado</span>'
            : `<button type="button" class="btn btn-sm btn-outline-success" data-receive="${o.id}">Recibir</button>`;
          return `
            <tr>
              <td><strong>${o.referenceCode || ('#' + o.id)}</strong></td>
              <td>${o.supplier?.name || '-'}</td>
              <td>$${Number(o.totalAmount || 0).toFixed(2)}</td>
              <td><span class="badge ${badgeClass}">${o.status || 'PENDIENTE'}</span></td>
              <td class="text-end">${actionBtn}</td>
            </tr>
          `;
        })
        .join('');
    }

    if (info) info.textContent = `Página ${page} de ${totalPages} (${filtered.length} registros)`;

    tbody.querySelectorAll('[data-receive]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        try {
          await fetchConAuth(`/api/purchases/orders/${btn.dataset.receive}/receive`, { method: 'PATCH' });
          showAlert('success', 'Orden recibida y stock actualizado.');
          await loadAll();
        } catch (err) {
          showAlert('danger', err.message);
        }
      });
    });
  }

  document.getElementById('supplierForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      await fetchConAuth('/api/purchases/suppliers', {
        method: 'POST',
        body: JSON.stringify({
          name: document.getElementById('supName').value.trim(),
          contact: document.getElementById('supContact').value.trim() || null,
          phone: document.getElementById('supPhone').value.trim() || null,
          email: document.getElementById('supEmail').value.trim() || null
        })
      });
      e.target.reset();
      showAlert('success', 'Proveedor registrado.');
      await loadAll();
    } catch (err) {
      showAlert('danger', err.message);
    }
  });

  document.getElementById('poForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const supplierId = Number(document.getElementById('poSupplierSelect').value);
    const productId = Number(document.getElementById('poProductSelect').value);
    const quantity = Number(document.getElementById('poQty').value);
    const unitPrice = Number(document.getElementById('poPrice').value);

    try {
      await fetchConAuth('/api/purchases/orders', {
        method: 'POST',
        body: JSON.stringify({
          referenceCode: document.getElementById('poRefCode').value.trim(),
          docType: 'ORDEN_COMPRA',
          supplier: { id: supplierId },
          items: [{ product: { id: productId }, quantity, unitPrice }]
        })
      });
      e.target.reset();
      formCard?.classList.add('d-none');
      showAlert('success', 'Orden de compra creada.');
      await loadAll();
    } catch (err) {
      showAlert('danger', err.message);
    }
  });

  async function loadAll() {
    try {
      const [poData, supData, prodData] = await Promise.all([
        fetchConAuth('/api/purchases/orders'),
        fetchConAuth('/api/purchases/suppliers'),
        fetchConAuth('/api/products')
      ]);
      orders = Array.isArray(poData) ? poData : [];
      suppliers = Array.isArray(supData) ? supData : [];
      products = Array.isArray(prodData) ? prodData : [];
      renderKpis();
      renderSelects();
      renderSuppliers();
      renderOrders();
    } catch (err) {
      showAlert('danger', err.message);
    }
  }

  loadAll();
}