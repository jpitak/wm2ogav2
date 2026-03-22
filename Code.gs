// ============================================================
//  WM2 OGA International — Google Apps Script Backend
//  Version: 2.2 FIXED
//  วิธีใช้: Deploy → New deployment → Web app
//           Execute as: Me | Who can access: Anyone
// ============================================================

var SHEET_ID = ''; // ← ใส่ ID ของ Google Sheet (จาก URL)

// ── MAIN ENTRY POINTS ──────────────────────────────────────

function doGet(e) {
  var action = e.parameter.action;
  var sheet  = e.parameter.sheet || 'Inventory';

  if (!action || action === 'ui') {
    return HtmlService.createHtmlOutputFromFile('index')
      .setTitle('WM2 OGA International')
      .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
  }

  var ss = getSpreadsheet();
  var sh = ss.getSheetByName(sheet);
  if (!sh) return jsonResponse({status:'error', message:'Sheet not found: ' + sheet});

  try {
    if (action === 'read')   return jsonResponse(readData(sh));
    if (action === 'delete') return jsonResponse(deleteData(sh, e.parameter.id));
    return jsonResponse({status:'error', message:'Unknown GET action'});
  } catch(err) {
    return jsonResponse({status:'error', message:err.toString()});
  }
}

function doPost(e) {
  var body   = {};
  var sheet  = 'Inventory';
  var action = '';

  try {
    body   = JSON.parse(e.postData.contents);
    action = body.action || e.parameter.action || '';
    sheet  = body.sheet  || e.parameter.sheet  || 'Inventory';
  } catch(ex) {
    action = e.parameter.action || '';
    sheet  = e.parameter.sheet  || 'Inventory';
  }

  var ss = getSpreadsheet();
  var sh = ss.getSheetByName(sheet);
  if (!sh) return jsonResponse({status:'error', message:'Sheet not found: ' + sheet});

  try {
    if (action === 'create') return jsonResponse(createRow(sh, body, sheet));
    if (action === 'update') return jsonResponse(updateRow(sh, body, sheet));
    if (action === 'delete') return jsonResponse(deleteData(sh, body.id));
    if (action === 'bulkCreate') return jsonResponse(bulkCreate(sh, body.rows, sheet));
    return jsonResponse({status:'error', message:'Unknown action: ' + action});
  } catch(err) {
    return jsonResponse({status:'error', message:err.toString()});
  }
}

// ── HELPERS ────────────────────────────────────────────────

function getSpreadsheet() {
  if (SHEET_ID && SHEET_ID !== '') {
    return SpreadsheetApp.openById(SHEET_ID);
  }
  return SpreadsheetApp.getActiveSpreadsheet();
}

function jsonResponse(obj) {
  var output = ContentService.createTextOutput(JSON.stringify(obj));
  output.setMimeType(ContentService.MimeType.JSON);
  return output;
}

// ── CRUD ───────────────────────────────────────────────────

function readData(sheet) {
  var data    = sheet.getDataRange().getValues();
  if (data.length < 2) return {status:'success', data:[]};
  var headers = data[0];
  var rows    = [];
  for (var i = 1; i < data.length; i++) {
    var row = {};
    for (var j = 0; j < headers.length; j++) {
      row[headers[j]] = data[i][j];
    }
    rows.push(row);
  }
  return {status:'success', data:rows, count:rows.length};
}

function createRow(sheet, body, sheetName) {
  var headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
  var newId   = generateId(sheet);
  var row     = [];

  for (var i = 0; i < headers.length; i++) {
    var h = headers[i];
    if (h === 'ID')          row.push(newId);
    else if (h === 'DateUpdated' || h === 'Timestamp') row.push(new Date().toLocaleString('th-TH'));
    else row.push(body[h] !== undefined ? body[h] : '');
  }

  sheet.appendRow(row);
  return {status:'success', message:'Created', id: newId};
}

function updateRow(sheet, body, sheetName) {
  var headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
  var data    = sheet.getDataRange().getValues();
  var idCol   = headers.indexOf('ID');
  if (idCol < 0) return {status:'error', message:'No ID column'};

  for (var i = 1; i < data.length; i++) {
    if (String(data[i][idCol]) === String(body.id || body.ID)) {
      var newRow = [];
      for (var j = 0; j < headers.length; j++) {
        var h = headers[j];
        if (h === 'DateUpdated') newRow.push(new Date().toLocaleString('th-TH'));
        else newRow.push(body[h] !== undefined ? body[h] : data[i][j]);
      }
      sheet.getRange(i + 1, 1, 1, headers.length).setValues([newRow]);
      return {status:'success', message:'Updated'};
    }
  }
  return {status:'error', message:'ID not found'};
}

function deleteData(sheet, id) {
  var data  = sheet.getDataRange().getValues();
  var idCol = 0;
  for (var i = 1; i < data.length; i++) {
    if (String(data[i][idCol]) === String(id)) {
      sheet.deleteRow(i + 1);
      return {status:'success', message:'Deleted'};
    }
  }
  return {status:'error', message:'ID not found'};
}

function bulkCreate(sheet, rows, sheetName) {
  if (!rows || rows.length === 0) return {status:'error', message:'No rows'};
  var headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
  var created = 0;
  for (var k = 0; k < rows.length; k++) {
    createRow(sheet, rows[k], sheetName);
    created++;
  }
  return {status:'success', message:'Bulk created', count: created};
}

function generateId(sheet) {
  var data = sheet.getDataRange().getValues();
  if (data.length < 2) return 1001;
  var maxId = 1000;
  for (var i = 1; i < data.length; i++) {
    var v = parseInt(data[i][0]);
    if (!isNaN(v) && v > maxId) maxId = v;
  }
  return maxId + 1;
}

// ── SHEET SETUP UTILITY ────────────────────────────────────
// รันฟังก์ชันนี้ครั้งเดียวเพื่อสร้าง tabs และ headers

function setupSheets() {
  var ss = getSpreadsheet();

  var tabs = {
    'Inventory':    ['ID','ProductName','Quantity','Location','Status','DateUpdated'],
    'Transactions': ['ID','Type','ProductID','Qty','User','Timestamp'],
    'Users':        ['ID','Name','Role','LastLogin']
  };

  for (var tabName in tabs) {
    var sh = ss.getSheetByName(tabName);
    if (!sh) sh = ss.insertSheet(tabName);
    var headers = tabs[tabName];
    sh.getRange(1, 1, 1, headers.length).setValues([headers]);
    sh.getRange(1, 1, 1, headers.length)
      .setBackground('#1e40af')
      .setFontColor('#ffffff')
      .setFontWeight('bold');
    sh.setFrozenRows(1);
  }

  // Seed sample data
  var invSheet = ss.getSheetByName('Inventory');
  if (invSheet.getLastRow() < 2) {
    var sampleData = [
      [1001,'น้ำมันเครื่อง 5W-30',150,'A-01','OK',new Date().toLocaleString('th-TH')],
      [1002,'ฟิลเตอร์อากาศ Toyota',12,'B-03','Low',new Date().toLocaleString('th-TH')],
      [1003,'เบรคแพด Honda',0,'C-Shelf-2','Out',new Date().toLocaleString('th-TH')],
      [1004,'หัวเทียน NGK',88,'A-05','OK',new Date().toLocaleString('th-TH')],
      [1005,'ยางรถ 195/65R15',25,'D-01','OK',new Date().toLocaleString('th-TH')]
    ];
    invSheet.getRange(2, 1, sampleData.length, 6).setValues(sampleData);
  }

  var txSheet = ss.getSheetByName('Transactions');
  if (txSheet.getLastRow() < 2) {
    txSheet.getRange(2,1,2,6).setValues([
      [1,'IN',1001,50,'Admin',new Date().toLocaleString('th-TH')],
      [2,'OUT',1002,3,'สมชาย',new Date().toLocaleString('th-TH')]
    ]);
  }

  var userSheet = ss.getSheetByName('Users');
  if (userSheet.getLastRow() < 2) {
    userSheet.getRange(2,1,2,4).setValues([
      [1,'Admin','Admin',new Date().toLocaleString('th-TH')],
      [2,'สมชาย ใจดี','Operator',new Date().toLocaleString('th-TH')]
    ]);
  }

  SpreadsheetApp.getUi().alert('Setup สำเร็จ! Tabs: Inventory, Transactions, Users พร้อมข้อมูลตัวอย่าง');
}

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('WM2 Tools')
    .addItem('Setup Sheets', 'setupSheets')
    .addToUi();
}
