import { findMatches, uniqueNames } from './lookup.js';

const AUTO_REFRESH_MS = 120000;
const API_PATH = '/api/tickets';

let ticketData = { ranges: [], updatedAt: null };
let refreshTimer = null;

const ticketInput = document.getElementById('ticket-input');
const lookupBtn = document.getElementById('lookup-btn');
const refreshBtn = document.getElementById('refresh-btn');
const resultEl = document.getElementById('result');
const statusText = document.getElementById('status-text');
const inputError = document.getElementById('input-error');
const loadingEl = document.getElementById('loading');

lookupBtn.addEventListener('click', runLookup);
refreshBtn.addEventListener('click', () => refreshData(true));

ticketInput.addEventListener('keydown', (event) => {
  if (event.key === 'Enter') {
    event.preventDefault();
    runLookup();
  }
});

ticketInput.addEventListener('input', clearInputError);

function setResult(type, html) {
  resultEl.className = `result result--${type}`;
  resultEl.innerHTML = html;
}

function clearInputError() {
  inputError.hidden = true;
  inputError.textContent = '';
  ticketInput.setAttribute('aria-invalid', 'false');
}

function showInputError(message) {
  inputError.hidden = false;
  inputError.textContent = message;
  ticketInput.setAttribute('aria-invalid', 'true');
  ticketInput.focus();
}

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function runLookup() {
  clearInputError();

  const raw = ticketInput.value.trim();
  if (!raw) {
    showInputError('Please enter a ticket number.');
    setResult('idle', '<p class="result-message">Enter a ticket number above.</p>');
    return;
  }

  if (!/^\d+$/.test(raw)) {
    showInputError('Ticket number must contain digits only.');
    setResult('error', '<p class="result-message">Invalid ticket number.</p>');
    return;
  }

  const number = parseInt(raw, 10);
  if (!ticketData.ranges.length) {
    setResult('warning', '<p class="result-message">No ticket data loaded yet. Tap Refresh.</p>');
    return;
  }

  const matches = findMatches(number, ticketData.ranges);

  if (!matches.length) {
    setResult('error', `<p class="result-message">No ticket found for <strong>${number}</strong>.</p>`);
    ticketInput.select();
    return;
  }

  const distinctNames = uniqueNames(matches);

  if (distinctNames.length > 1) {
    setResult(
      'warning',
      `<p class="result-message"><strong>Overlapping entries</strong> for ticket ${number}: ${distinctNames.join(', ')}. Check the sheet.</p>`
    );
    return;
  }

  const winner = matches[0];
  const contactHtml = winner.contact
    ? `<p class="result-contact">${escapeHtml(winner.contact)}</p>`
    : '<p class="result-contact">No contact on file</p>';

  setResult('success', `<p class="result-name">${escapeHtml(winner.name)}</p>${contactHtml}`);
  ticketInput.select();
}

function formatRelativeTime(isoString) {
  if (!isoString) {
    return 'never';
  }

  const seconds = Math.floor((Date.now() - new Date(isoString).getTime()) / 1000);

  if (seconds < 10) return 'just now';
  if (seconds < 60) return `${seconds} seconds ago`;

  const minutes = Math.floor(seconds / 60);
  if (minutes === 1) return '1 minute ago';
  if (minutes < 60) return `${minutes} minutes ago`;

  const hours = Math.floor(minutes / 60);
  if (hours === 1) return '1 hour ago';
  return `${hours} hours ago`;
}

function updateStatusText() {
  const count = ticketData.ranges.length;
  const relative = formatRelativeTime(ticketData.updatedAt);

  if (!count) {
    statusText.textContent = `No ranges loaded · Last updated ${relative}`;
    return;
  }

  statusText.textContent = `${count} range${count === 1 ? '' : 's'} loaded · Last updated ${relative}`;
}

function setLoading(isLoading) {
  loadingEl.setAttribute('aria-hidden', isLoading ? 'false' : 'true');
  refreshBtn.disabled = isLoading;
  lookupBtn.disabled = isLoading && !ticketData.ranges.length;
}

function applyTicketData(data) {
  ticketData = {
    ranges: data.ranges || [],
    updatedAt: data.updatedAt || new Date().toISOString(),
  };
  updateStatusText();
  lookupBtn.disabled = false;
}

async function refreshData(showErrors) {
  setLoading(true);

  try {
    const response = await fetch(`${API_PATH}?_=${Date.now()}`, { cache: 'no-store' });
    if (!response.ok) {
      const body = await response.json().catch(() => ({}));
      throw new Error(body.error || `Could not load ticket data (HTTP ${response.status})`);
    }

    applyTicketData(await response.json());
  } catch (error) {
    if (showErrors) {
      setResult('warning', `<p class="result-message">Could not refresh: ${escapeHtml(error.message)}</p>`);
    }
    updateStatusText();
  } finally {
    setLoading(false);
  }
}

function startAutoRefresh() {
  if (refreshTimer) {
    clearInterval(refreshTimer);
  }
  refreshTimer = setInterval(() => refreshData(false), AUTO_REFRESH_MS);
}

document.addEventListener('visibilitychange', () => {
  if (!document.hidden) {
    refreshData(false);
  }
});

refreshData(true);
startAutoRefresh();
setInterval(updateStatusText, 15000);
