import {
  getWorkoutLogs,
  addWorkoutLog,
  getPtClients,
  addPtClient
} from './storage.js';

const STORAGE_THEME_KEY = 'tjen_proto_theme';
let activeTab = 'journal';

function getPreferredTheme() {
  const saved = localStorage.getItem(STORAGE_THEME_KEY);
  if (saved === 'light' || saved === 'dark') {
    return saved;
  }
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem(STORAGE_THEME_KEY, theme);

  const toggleBtn = document.getElementById('themeToggle');
  if (toggleBtn) {
    toggleBtn.textContent = theme === 'dark' ? 'Mode Terang' : 'Mode Gelap';
  }

  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) {
    metaTheme.setAttribute('content', theme === 'dark' ? '#111613' : '#f5ede3');
  }
}

function renderJournalView(container) {
  const logs = getWorkoutLogs();

  container.innerHTML = `
    <section class="card">
      <h2 style="margin: 0 0 12px; font-size: 1.05rem;">Catat Sesi Latihan</h2>
      <form id="journalForm">
        <div class="field">
          <label for="sessionFocus">Fokus Sesi / Split</label>
          <input id="sessionFocus" name="sessionFocus" type="text" placeholder="Contoh: Lower A / Hack Squat & Leg Press" required />
        </div>
        <div class="field">
          <label for="bodyWeight">Berat Badan (kg)</label>
          <input id="bodyWeight" name="bodyWeight" type="number" step="0.1" placeholder="Contoh: 58.4" required />
        </div>
        <button class="btn btn-primary" type="submit">Simpan Sesi</button>
      </form>
    </section>

    <section class="card">
      <h2 style="margin: 0 0 8px; font-size: 1.05rem;">Riwayat Latihan (${logs.length})</h2>
      ${
        logs.length === 0
          ? '<p class="muted" style="margin: 0;">Belum ada catatan latihan tersimpan.</p>'
          : logs
              .map(
                (item) => `
                <div class="list-item">
                  <strong>${item.sessionFocus}</strong>
                  <div class="muted">BB: ${item.bodyWeight} kg · ${new Date(item.createdAt).toLocaleDateString('id-ID')}</div>
                </div>
              `
              )
              .join('')
      }
    </section>
  `;

  const form = document.getElementById('journalForm');
  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    const sessionFocus = document.getElementById('sessionFocus').value.trim();
    const bodyWeight = document.getElementById('bodyWeight').value.trim();
    if (!sessionFocus || !bodyWeight) return;

    addWorkoutLog({ sessionFocus, bodyWeight });
    render();
  });
}

function renderClientsView(container) {
  const clients = getPtClients();

  container.innerHTML = `
    <section class="card">
      <h2 style="margin: 0 0 12px; font-size: 1.05rem;">Tambah Klien PT</h2>
      <form id="clientForm">
        <div class="field">
          <label for="clientName">Nama Klien</label>
          <input id="clientName" name="clientName" type="text" placeholder="Contoh: Klien A" required />
        </div>
        <div class="field">
          <label for="clientGoal">Target / Catatan</label>
          <input id="clientGoal" name="clientGoal" type="text" placeholder="Contoh: Rekomposisi & protein harian" required />
        </div>
        <button class="btn btn-primary" type="submit">Simpan Klien</button>
      </form>
    </section>

    <section class="card">
      <h2 style="margin: 0 0 8px; font-size: 1.05rem;">Daftar Klien (${clients.length})</h2>
      ${
        clients.length === 0
          ? '<p class="muted" style="margin: 0;">Belum ada klien PT tersimpan.</p>'
          : clients
              .map(
                (c) => `
                <div class="list-item">
                  <strong>${c.clientName}</strong>
                  <div class="muted">${c.clientGoal}</div>
                </div>
              `
              )
              .join('')
      }
    </section>
  `;

  const form = document.getElementById('clientForm');
  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    const clientName = document.getElementById('clientName').value.trim();
    const clientGoal = document.getElementById('clientGoal').value.trim();
    if (!clientName || !clientGoal) return;

    addPtClient({ clientName, clientGoal });
    render();
  });
}

function updateTabButtons() {
  const tabJournal = document.getElementById('tabJournal');
  const tabClients = document.getElementById('tabClients');

  tabJournal?.classList.toggle('is-active', activeTab === 'journal');
  tabClients?.classList.toggle('is-active', activeTab === 'clients');
}

function render() {
  updateTabButtons();
  const root = document.getElementById('appRoot');
  if (!root) return;

  if (activeTab === 'clients') {
    renderClientsView(root);
  } else {
    renderJournalView(root);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  applyTheme(getPreferredTheme());
  render();

  document.getElementById('themeToggle')?.addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme');
    applyTheme(current === 'dark' ? 'light' : 'dark');
  });

  document.getElementById('tabJournal')?.addEventListener('click', () => {
    activeTab = 'journal';
    render();
  });

  document.getElementById('tabClients')?.addEventListener('click', () => {
    activeTab = 'clients';
    render();
  });
});

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch((err) => {
      console.error('SW registration failed:', err);
    });
  });
}
