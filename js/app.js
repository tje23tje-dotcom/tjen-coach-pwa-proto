import {
  getWorkoutLogs,
  addWorkoutLog,
  getPtClients,
  addPtClient
} from './storage.js';

const STORAGE_THEME_KEY = 'tjen_proto_theme';
const STORAGE_LOGS_KEY = 'tjen_proto_workout_logs';
let activeTab = 'journal';

function saveWorkoutLogs(logs) {
  localStorage.setItem(STORAGE_LOGS_KEY, JSON.stringify(logs));
}

function deleteWorkoutLog(id) {
  const nextLogs = getWorkoutLogs().filter((item) => item.id !== id);
  saveWorkoutLogs(nextLogs);
  return nextLogs;
}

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

  const brandLogo = document.getElementById('brandLogo');
  if (brandLogo) {
    brandLogo.src = theme === 'dark'
      ? './Tjen-line-white.jpeg'
      : './Tjen-line-black.jpeg';
  }
}
const brandLogo = document.getElementById('brandLogo');
  if (brandLogo) {
    brandLogo.src = theme === 'dark'
      ? './tjen-line-white.jpeg'
      : './tjen-line-black.jpeg';
  }

function renderJournalView(container) {
  const logs = getWorkoutLogs();

  container.innerHTML = `
    <section class="card">
      <h2 style="margin: 0 0 12px; font-size: 1.05rem;">Catat Sesi Latihan</h2>
      <form id="journalForm">
        <div class="field">
          <label for="splitPreset">Template Split / Sesi</label>
          <select id="splitPreset" name="splitPreset" style="min-height: var(--tap-min); padding: 10px 12px; border-radius: 10px; border: 1px solid var(--border-subtle); background: var(--bg-elevated); color: var(--text-primary); font-size: 1rem;">
            <option value="Lower A">Lower A</option>
            <option value="Upper + Cardio">Upper + Cardio</option>
            <option value="Mobility & Cardio">Mobility & Cardio</option>
            <option value="Lower B">Lower B</option>
            <option value="Full Body + Cardio">Full Body + Cardio</option>
            <option value="Push">Push</option>
            <option value="Pull">Pull</option>
            <option value="Legs">Legs</option>
          </select>
        </div>

        <div class="field">
          <label for="exerciseName">Gerakan Utama / Catatan Sesi</label>
          <input id="exerciseName" name="exerciseName" type="text" placeholder="Contoh: Hack Squat & Leg Press" required />
        </div>

        <div class="field">
          <label for="setDetail">Set × Reps & Beban (kg)</label>
          <input id="setDetail" name="setDetail" type="text" placeholder="Contoh: 3x10 @ 60 kg" required />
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
                <div class="list-item" style="display: flex; align-items: flex-start; justify-content: space-between; gap: 12px;">
                  <div>
                    <strong>${item.splitPreset || 'Sesi'} — ${item.exerciseName || item.sessionFocus || ''}</strong>
                    <div class="muted">${item.setDetail ? `${item.setDetail} · ` : ''}BB: ${item.bodyWeight} kg · ${new Date(item.createdAt).toLocaleDateString('id-ID')}</div>
                  </div>
                  <button class="btn" type="button" data-delete-log="${item.id}" style="min-height: 36px; padding: 6px 10px; font-size: 0.8rem; background: transparent; color: var(--text-secondary);">Hapus</button>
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
    const splitPreset = document.getElementById('splitPreset').value;
    const exerciseName = document.getElementById('exerciseName').value.trim();
    const setDetail = document.getElementById('setDetail').value.trim();
    const bodyWeight = document.getElementById('bodyWeight').value.trim();
    if (!exerciseName || !setDetail || !bodyWeight) return;

    addWorkoutLog({ splitPreset, exerciseName, setDetail, bodyWeight });
    render();
  });

  container.querySelectorAll('[data-delete-log]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-delete-log');
      if (!id) return;
      deleteWorkoutLog(id);
      render();
    });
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
