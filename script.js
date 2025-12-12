const timeEl = document.getElementById('time');
const statusEl = document.getElementById('status');

const startPauseBtn = document.getElementById('startPauseBtn');
const lapBtn = document.getElementById('lapBtn');
const resetBtn = document.getElementById('resetBtn');
const clearLapsBtn = document.getElementById('clearLapsBtn');
const exportCsvBtn = document.getElementById('exportCsvBtn');

const lapsListEl = document.getElementById('lapsList');
const lapsEmptyEl = document.getElementById('lapsEmpty');

const bestLapEl = document.getElementById('bestLap');
const worstLapEl = document.getElementById('worstLap');
const avgLapEl = document.getElementById('avgLap');

let isRunning = false;
let startPerfMs = 0;
let accumulatedMs = 0;
let rafId = null;

let lastLapTotalMs = 0;
let lapCount = 0;

const STORAGE_KEY = 'task02_stopwatch_v1';

/** @type {{ idx: number, splitMs: number, totalMs: number }[]} */
let laps = [];

function pad2(n) {
  return String(n).padStart(2, '0');
}

function pad3(n) {
  return String(n).padStart(3, '0');
}

function formatMs(ms) {
  const clamped = Math.max(0, Math.floor(ms));
  const hours = Math.floor(clamped / 3600000);
  const minutes = Math.floor((clamped % 3600000) / 60000);
  const seconds = Math.floor((clamped % 60000) / 1000);
  const millis = clamped % 1000;
  return `${pad2(hours)}:${pad2(minutes)}:${pad2(seconds)}.${pad3(millis)}`;
}

function getTotalElapsedMs(nowPerfMs) {
  if (!isRunning) return accumulatedMs;
  return accumulatedMs + (nowPerfMs - startPerfMs);
}

function render(nowPerfMs) {
  const total = getTotalElapsedMs(nowPerfMs);
  timeEl.textContent = formatMs(total);
  rafId = requestAnimationFrame(render);
}

function setStatsValues() {
  if (laps.length === 0) {
    bestLapEl.textContent = '—';
    worstLapEl.textContent = '—';
    avgLapEl.textContent = '—';
    return;
  }

  let best = Infinity;
  let worst = 0;
  let sum = 0;

  for (const lap of laps) {
    best = Math.min(best, lap.splitMs);
    worst = Math.max(worst, lap.splitMs);
    sum += lap.splitMs;
  }

  const avg = sum / laps.length;
  bestLapEl.textContent = formatMs(best);
  worstLapEl.textContent = formatMs(worst);
  avgLapEl.textContent = formatMs(avg);
}

function setExportState() {
  exportCsvBtn.disabled = laps.length === 0;
}

function persistState() {
  const total = getTotalElapsedMs(performance.now());

  const payload = {
    accumulatedMs: isRunning ? total : accumulatedMs,
    lastLapTotalMs: lastLapTotalMs,
    laps: laps,
    updatedAt: Date.now(),
  };

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // ignore
  }
}

function rebuildLapsDom() {
  lapsListEl.innerHTML = '';
  for (let i = laps.length - 1; i >= 0; i -= 1) {
    const lap = laps[i];

    const li = document.createElement('li');
    li.className = 'lap';

    const idx = document.createElement('div');
    idx.className = 'lap__idx';
    idx.textContent = `Lap ${lap.idx}`;

    const splitEl = document.createElement('div');
    splitEl.className = 'lap__split';
    splitEl.textContent = formatMs(lap.splitMs);

    const totalEl = document.createElement('div');
    totalEl.className = 'lap__total';
    totalEl.textContent = formatMs(lap.totalMs);

    li.appendChild(idx);
    li.appendChild(splitEl);
    li.appendChild(totalEl);

    lapsListEl.appendChild(li);
  }
}

function restoreState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const data = JSON.parse(raw);

    if (typeof data?.accumulatedMs === 'number') accumulatedMs = data.accumulatedMs;
    if (Array.isArray(data?.laps)) laps = data.laps;

    if (typeof data?.lastLapTotalMs === 'number') {
      lastLapTotalMs = data.lastLapTotalMs;
    } else if (laps.length > 0 && typeof laps[laps.length - 1]?.totalMs === 'number') {
      lastLapTotalMs = laps[laps.length - 1].totalMs;
    }

    lapCount = laps.length;
    rebuildLapsDom();
    timeEl.textContent = formatMs(accumulatedMs);
  } catch {
    // ignore
  }
}

function setUiState() {
  startPauseBtn.textContent = isRunning ? 'Pause' : accumulatedMs > 0 ? 'Resume' : 'Start';
  statusEl.textContent = isRunning ? 'Running' : accumulatedMs > 0 ? 'Paused' : 'Ready';

  const hasTime = accumulatedMs > 0 || isRunning;

  lapBtn.disabled = !isRunning;
  resetBtn.disabled = !hasTime;
  clearLapsBtn.disabled = lapCount === 0;

  lapsEmptyEl.style.display = lapCount === 0 ? 'block' : 'none';

  setStatsValues();
  setExportState();
}

function start() {
  if (isRunning) return;
  isRunning = true;
  startPerfMs = performance.now();
  rafId = requestAnimationFrame(render);
  setUiState();
  persistState();
}

function pause() {
  if (!isRunning) return;
  const now = performance.now();
  accumulatedMs = getTotalElapsedMs(now);
  isRunning = false;
  if (rafId) {
    cancelAnimationFrame(rafId);
    rafId = null;
  }
  timeEl.textContent = formatMs(accumulatedMs);
  setUiState();
  persistState();
}

function reset() {
  isRunning = false;
  if (rafId) {
    cancelAnimationFrame(rafId);
    rafId = null;
  }

  startPerfMs = 0;
  accumulatedMs = 0;

  lastLapTotalMs = 0;
  lapCount = 0;
  laps = [];
  lapsListEl.innerHTML = '';

  timeEl.textContent = formatMs(0);
  setUiState();

  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
}

function addLap() {
  if (!isRunning) return;

  const now = performance.now();
  const total = getTotalElapsedMs(now);
  const split = total - lastLapTotalMs;
  lastLapTotalMs = total;

  lapCount += 1;

  const lapData = { idx: lapCount, splitMs: split, totalMs: total };
  laps.push(lapData);

  const li = document.createElement('li');
  li.className = 'lap';

  const idx = document.createElement('div');
  idx.className = 'lap__idx';
  idx.textContent = `Lap ${lapCount}`;

  const splitEl = document.createElement('div');
  splitEl.className = 'lap__split';
  splitEl.textContent = formatMs(split);

  const totalEl = document.createElement('div');
  totalEl.className = 'lap__total';
  totalEl.textContent = formatMs(total);

  li.appendChild(idx);
  li.appendChild(splitEl);
  li.appendChild(totalEl);

  lapsListEl.prepend(li);
  setUiState();
  persistState();
}

function clearLaps() {
  lapsListEl.innerHTML = '';
  lapCount = 0;
  laps = [];

  const total = getTotalElapsedMs(performance.now());
  lastLapTotalMs = total;

  setUiState();
  persistState();
}

function exportCsv() {
  if (laps.length === 0) return;

  const rows = [['Lap', 'Split', 'Total']];
  for (const lap of laps) {
    rows.push([String(lap.idx), formatMs(lap.splitMs), formatMs(lap.totalMs)]);
  }

  const csv = rows
    .map((r) => r.map((v) => `"${String(v).replaceAll('"', '""')}"`).join(','))
    .join('\n');

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'stopwatch-laps.csv';
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

startPauseBtn.addEventListener('click', () => {
  if (isRunning) pause();
  else start();
});

lapBtn.addEventListener('click', addLap);
resetBtn.addEventListener('click', reset);
clearLapsBtn.addEventListener('click', clearLaps);
exportCsvBtn.addEventListener('click', exportCsv);

window.addEventListener('keydown', (e) => {
  const tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : '';
  const isTypingTarget = tag === 'input' || tag === 'textarea' || e.target.isContentEditable;
  if (isTypingTarget) return;

  if (e.code === 'Space') {
    e.preventDefault();
    if (isRunning) pause();
    else start();
    return;
  }

  if (e.code === 'KeyL') {
    e.preventDefault();
    addLap();
    return;
  }

  if (e.code === 'KeyR') {
    e.preventDefault();
    reset();
  }
});

restoreState();
setUiState();

window.addEventListener('beforeunload', () => {
  persistState();
});
