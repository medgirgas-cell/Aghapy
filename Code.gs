const KEY = 'CHANGE-ME';   // غيّرها لكلمة سر طويلة خاصة بيك
const HEAD = ['id','date','type','amount','category','note','updatedAt','deleted'];

function doGet() {
  // لو أضفت ملف HTML باسم Index يفتح التطبيق من نفس الرابط
  return HtmlService.createHtmlOutputFromFile('Index')
    .setTitle('خدمة مارمينا')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const req = JSON.parse(e.postData.contents);
    if (req.key !== KEY) return out({ error: 'كلمة السر غلط' });
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sh = ss.getSheetByName('data') || ss.insertSheet('data');
    const map = {};
    sh.getDataRange().getValues().slice(1).forEach(r => {
      const o = {};
      HEAD.forEach((h, i) => o[h] = r[i]);
      o.amount = Number(o.amount);
      o.updatedAt = Number(o.updatedAt);
      o.deleted = String(o.deleted) === 'true';
      if (o.id) map[o.id] = o;
    });
    (req.records || []).forEach(n => {
      if (!map[n.id] || n.updatedAt > map[n.id].updatedAt) map[n.id] = n;
    });
    const all = Object.values(map);
    const rows = [HEAD].concat(all.map(o => HEAD.map(h => String(o[h]).replace(/^=+/, ''))));
    sh.clearContents();
    sh.getRange(1, 1, rows.length, HEAD.length).setNumberFormat('@').setValues(rows);
    return out({ records: all });
  } finally {
    lock.releaseLock();
  }
}

function out(o) {
  return ContentService.createTextOutput(JSON.stringify(o))
    .setMimeType(ContentService.MimeType.JSON);
}
