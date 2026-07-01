var SHEET_NAME = 'Tickets';

/**
 * Finds overlapping ticket numbers across all ranges.
 * @returns {{overlaps: Array<{ticket: number, entries: Array<{name: string, row: number}>}>}}
 */
function findOverlaps() {
  var sheet = getTicketsSheet_();
  var values = sheet.getDataRange().getValues();

  if (values.length < 2) {
    return { overlaps: [] };
  }

  var headers = normalizeHeaders_(values[0]);
  var nameIdx = findColumnIndex_(headers, ['name']);
  var startIdx = findColumnIndex_(headers, ['start']);
  var endIdx = findColumnIndex_(headers, ['end']);

  var ticketMap = {};

  for (var i = 1; i < values.length; i++) {
    var row = values[i];
    var name = String(row[nameIdx] || '').trim();
    var start = parseTicketNumber_(row[startIdx]);
    var end = parseTicketNumber_(row[endIdx]);

    if (!name || start === null || end === null) {
      continue;
    }

    if (start > end) {
      var swap = start;
      start = end;
      end = swap;
    }

    for (var ticket = start; ticket <= end; ticket++) {
      if (!ticketMap[ticket]) {
        ticketMap[ticket] = [];
      }
      ticketMap[ticket].push({ name: name, row: i + 1 });
    }
  }

  var overlaps = [];
  var tickets = Object.keys(ticketMap).map(Number).sort(function(a, b) { return a - b; });

  tickets.forEach(function(ticket) {
    var entries = ticketMap[ticket];
    if (entries.length > 1) {
      overlaps.push({ ticket: ticket, entries: entries });
    }
  });

  return { overlaps: overlaps };
}

/**
 * Custom menu for spreadsheet data checks.
 */
function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('Raffle Checker')
    .addItem('Check for overlaps', 'showOverlapReport')
    .addToUi();
}

/**
 * Shows overlap results in a dialog.
 */
function showOverlapReport() {
  var result = findOverlaps();
  var ui = SpreadsheetApp.getUi();

  if (!result.overlaps.length) {
    ui.alert('No overlaps found', 'All ticket ranges look good.', ui.ButtonSet.OK);
    return;
  }

  var lines = result.overlaps.slice(0, 20).map(function(overlap) {
    var names = overlap.entries.map(function(entry) {
      return entry.name + ' (row ' + entry.row + ')';
    }).join(', ');
    return 'Ticket ' + overlap.ticket + ': ' + names;
  });

  var message = lines.join('\n');
  if (result.overlaps.length > 20) {
    message += '\n\n...and ' + (result.overlaps.length - 20) + ' more overlaps.';
  }

  ui.alert('Overlapping tickets found', message, ui.ButtonSet.OK);
}

function getTicketsSheet_() {
  var spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = spreadsheet.getSheetByName(SHEET_NAME);

  if (!sheet) {
    throw new Error('Sheet "' + SHEET_NAME + '" not found. Add a tab named Tickets with columns: name, contact, start, end.');
  }

  return sheet;
}

function normalizeHeaders_(row) {
  return row.map(function(cell) {
    return String(cell || '').trim().toLowerCase();
  });
}

function findColumnIndex_(headers, names) {
  for (var i = 0; i < names.length; i++) {
    var idx = headers.indexOf(names[i]);
    if (idx !== -1) {
      return idx;
    }
  }
  return -1;
}

function parseTicketNumber_(value) {
  if (value === '' || value === null || value === undefined) {
    return null;
  }

  var number = Number(value);
  if (!isFinite(number) || number < 0 || Math.floor(number) !== number) {
    return null;
  }

  return number;
}
