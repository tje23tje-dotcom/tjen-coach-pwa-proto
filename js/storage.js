const STORAGE_LOGS_KEY = 'tjen_proto_workout_logs';
const STORAGE_CLIENTS_KEY = 'tjen_proto_pt_clients';

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : fallback;
  } catch (err) {
    console.error('Gagal membaca data lokal:', err);
    return fallback;
  }
}

function writeJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (err) {
    console.error('Gagal menyimpan data lokal:', err);
    return false;
  }
}

export function getWorkoutLogs() {
  return readJson(STORAGE_LOGS_KEY, []);
}

export function addWorkoutLog(entry) {
  const logs = getWorkoutLogs();
  const nextItem = {
    id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
    createdAt: new Date().toISOString(),
    ...entry
  };
  const updated = [nextItem, ...logs];
  writeJson(STORAGE_LOGS_KEY, updated);
  return updated;
}

export function getPtClients() {
  return readJson(STORAGE_CLIENTS_KEY, []);
}

export function addPtClient(client) {
  const clients = getPtClients();
  const nextClient = {
    id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
    createdAt: new Date().toISOString(),
    ...client
  };
  const updated = [nextClient, ...clients];
  writeJson(STORAGE_CLIENTS_KEY, updated);
  return updated;
}
