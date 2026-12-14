// O'quvchi simulyatsiyasi — Excel fayllar: o'qish (.xlsx / .csv), yasash (.xlsx) va Admin «Импорт» ga haqiqiy fayl tanlash.
// Admin skriptlari va sim-ombor.js dan KEYIN ulanadi. Faqat o'quvchi sahifasida ishlaydi (video sahifasi bu faylni ulamaydi).
//   - SimExcel.oqi(File) → { nom, ustunlar, qatorlar }   (birinchi bo'sh bo'lmagan qator — sarlavha)
//   - SimExcel.yasa(ustunlar, qatorlar) → Blob (.xlsx, siqilmagan zip);  SimExcel.yukla(nom, ustunlar, qatorlar) — brauzerda yuklab olish
//   - AdminSim.excelImport (kirim «Импорт»): o'quvchi rejimida kompyuterdagi fayl tanlanadi (video rejimidagi namunaviy «Загрузки» oynasi o'rniga),
//     o'qilgan fayl D.excel ga qo'shiladi va «Определение Excel» ochiladi.
//   - SIM.FAYLLAR[vazifa] — vazifa panelida yuklab olinadigan fayllar ({ nom, ol(D) → { ustunlar, qatorlar } }).
(function () {
  // ---------- zip (o'qish) ----------
  const u16 = (b, i) => b[i] | (b[i + 1] << 8), u32 = (b, i) => (b[i] | (b[i + 1] << 8) | (b[i + 2] << 16) | (b[i + 3] << 24)) >>> 0;
  async function inflate(data) {
    if (typeof DecompressionStream === 'undefined') throw new Error('DecompressionStream yo\'q');
    const s = new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
    return new Uint8Array(await new Response(s).arrayBuffer());
  }
  async function unzip(buf) {
    const b = new Uint8Array(buf); let e = -1;
    for (let i = b.length - 22; i >= Math.max(0, b.length - 65600); i--) if (u32(b, i) === 0x06054b50) { e = i; break; }
    if (e < 0) throw new Error('zip emas');
    const n = u16(b, e + 10); let p = u32(b, e + 16); const out = {};
    for (let k = 0; k < n; k++) {
      if (u32(b, p) !== 0x02014b50) break;
      const usul = u16(b, p + 10), csz = u32(b, p + 20), nl = u16(b, p + 28), xl = u16(b, p + 30), cl = u16(b, p + 32), lo = u32(b, p + 42);
      const nom = new TextDecoder().decode(b.subarray(p + 46, p + 46 + nl));
      const d0 = lo + 30 + u16(b, lo + 26) + u16(b, lo + 28), raw = b.subarray(d0, d0 + csz);
      out[nom] = { usul, raw };
      p += 46 + nl + xl + cl;
    }
    return async nom => { const f = out[nom]; if (!f) return null; const d = f.usul === 8 ? await inflate(f.raw) : f.raw; return new TextDecoder().decode(d); };
  }
  const xml = s => new DOMParser().parseFromString(s, 'application/xml');
  const ustunN = r => { let n = 0; for (const c of String(r).replace(/\d+$/, '')) n = n * 26 + (c.charCodeAt(0) - 64); return n - 1; };
  async function xlsxOqi(buf) {
    const ol = await unzip(buf);
    const ss = []; const sx = await ol('xl/sharedStrings.xml');
    if (sx) [...xml(sx).getElementsByTagName('si')].forEach(si => ss.push([...si.getElementsByTagName('t')].map(t => t.textContent).join('')));
    // birinchi varaq: workbook.xml dagi 1-sheet → rels; topilmasa sheet1.xml
    let yol = 'xl/worksheets/sheet1.xml';
    try {
      const wb = xml(await ol('xl/workbook.xml')), rl = xml(await ol('xl/_rels/workbook.xml.rels'));
      const sh = wb.getElementsByTagName('sheet')[0], rid = sh && (sh.getAttribute('r:id') || sh.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships', 'id'));
      const r = rid && [...rl.getElementsByTagName('Relationship')].find(x => x.getAttribute('Id') === rid);
      if (r) { const t = r.getAttribute('Target'); yol = t.startsWith('/') ? t.slice(1) : 'xl/' + t.replace(/^\.\//, ''); }
    } catch (e) {}
    const sxml = await ol(yol); if (!sxml) throw new Error('varaq topilmadi');
    const rows = [];
    [...xml(sxml).getElementsByTagName('row')].forEach(row => {
      const r = [];
      [...row.getElementsByTagName('c')].forEach((c, j) => {
        const i = c.getAttribute('r') ? ustunN(c.getAttribute('r')) : j, t = c.getAttribute('t'), v = c.getElementsByTagName('v')[0];
        let x = '';
        if (t === 's') x = v ? ss[+v.textContent] || '' : '';
        else if (t === 'inlineStr') x = [...c.getElementsByTagName('t')].map(z => z.textContent).join('');
        else x = v ? v.textContent : '';
        r[i] = x;
      });
      rows.push([...r].map(x => x == null ? '' : x));
    });
    return rows;
  }
  function csvOqi(matn) {
    matn = matn.replace(/^﻿/, '');
    const bir = matn.split(/\r?\n/)[0] || '';
    const ajr = [';', '\t', ','].map(c => [c, bir.split(c).length]).sort((a, b) => b[1] - a[1])[0][0];
    const rows = []; let r = [], f = '', q = false;
    for (let i = 0; i < matn.length; i++) {
      const c = matn[i];
      if (q) { if (c === '"') { if (matn[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; continue; }
      if (c === '"') q = true; else if (c === ajr) { r.push(f); f = ''; } else if (c === '\n' || c === '\r') { if (c === '\r' && matn[i + 1] === '\n') i++; r.push(f); rows.push(r); r = []; f = ''; } else f += c;
    }
    if (f || r.length) { r.push(f); rows.push(r); }
    return rows;
  }
  async function oqi(file) {
    const buf = await file.arrayBuffer(), b = new Uint8Array(buf);
    let rows;
    if (b[0] === 0x50 && b[1] === 0x4b) rows = await xlsxOqi(buf);
    else {
      let m = new TextDecoder('utf-8').decode(b);
      if (m.includes('�')) m = new TextDecoder('windows-1251').decode(b);
      rows = csvOqi(m);
    }
    rows = rows.map(r => r.map(x => String(x == null ? '' : x).trim())).filter(r => r.some(Boolean));
    if (rows.length < 2) throw new Error('jadval bo\'sh');
    const w = Math.max(...rows.map(r => r.length));
    rows = rows.map(r => { const z = r.slice(); while (z.length < w) z.push(''); return z; });
    return { nom: file.name, ustunlar: rows[0].map((x, i) => x || 'Столбец ' + (i + 1)), qatorlar: rows.slice(1) };
  }

  // ---------- zip / xlsx (yasash) ----------
  const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  const crc32 = d => { let c = 0xFFFFFFFF; for (let i = 0; i < d.length; i++) c = CRC[(c ^ d[i]) & 0xFF] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
  function zip(fayllar) {   // [[nom, matn]] — siqilmagan (stored)
    const enc = new TextEncoder(), loc = [], cen = []; let off = 0;
    fayllar.forEach(([nom, matn]) => {
      const n = enc.encode(nom), d = enc.encode(matn), c = crc32(d);
      const h = new DataView(new ArrayBuffer(30)); h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint32(14, c, true);
      h.setUint32(18, d.length, true); h.setUint32(22, d.length, true); h.setUint16(26, n.length, true);
      loc.push(new Uint8Array(h.buffer), n, d);
      const g = new DataView(new ArrayBuffer(46)); g.setUint32(0, 0x02014b50, true); g.setUint16(4, 20, true); g.setUint16(6, 20, true); g.setUint16(8, 0x0800, true); g.setUint32(16, c, true);
      g.setUint32(20, d.length, true); g.setUint32(24, d.length, true); g.setUint16(28, n.length, true); g.setUint32(42, off, true);
      cen.push(new Uint8Array(g.buffer), n);
      off += 30 + n.length + d.length;
    });
    const csz = cen.reduce((s, x) => s + x.length, 0);
    const e = new DataView(new ArrayBuffer(22)); e.setUint32(0, 0x06054b50, true); e.setUint16(8, fayllar.length, true); e.setUint16(10, fayllar.length, true); e.setUint32(12, csz, true); e.setUint32(16, off, true);
    return new Blob([...loc, ...cen, new Uint8Array(e.buffer)], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  }
  const ex = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const harf = i => { let s = ''; i++; while (i) { const m = (i - 1) % 26; s = String.fromCharCode(65 + m) + s; i = Math.floor((i - 1) / 26); } return s; };
  function yasa(ustunlar, qatorlar) {
    const cell = (v, r, i) => typeof v === 'number' ? `<c r="${harf(i)}${r}"><v>${v}</v></c>` : `<c r="${harf(i)}${r}" t="inlineStr"><is><t>${ex(v == null ? '' : v)}</t></is></c>`;
    const rows = [ustunlar].concat(qatorlar).map((r, k) => `<row r="${k + 1}">${r.map((v, i) => cell(v, k + 1, i)).join('')}</row>`).join('');
    const cols = ustunlar.map((u, i) => `<col min="${i + 1}" max="${i + 1}" width="${Math.min(60, Math.max(12, String(u).length + 2))}" customWidth="1"/>`).join('');
    return zip([
      ['[Content_Types].xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>'],
      ['_rels/.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>'],
      ['xl/workbook.xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="Лист1" sheetId="1" r:id="rId1"/></sheets></workbook>'],
      ['xl/_rels/workbook.xml.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/></Relationships>'],
      ['xl/worksheets/sheet1.xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><cols>${cols}</cols><sheetData>${rows}</sheetData></worksheet>`],
    ]);
  }
  function yukla(nom, ustunlar, qatorlar) {
    const url = URL.createObjectURL(yasa(ustunlar, qatorlar));
    const a = document.createElement('a'); a.href = url; a.download = nom; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  }
  window.SimExcel = { oqi, yasa, yukla, csvOqi };

  // ---------- Admin «Импорт» (kirim): kompyuterdan fayl tanlash ----------
  const asl = AdminSim.excelImport;
  AdminSim.excelImport = function (A, k) {
    if (window.SIM_TALABA !== true) return asl.apply(this, arguments);
    const inp = document.createElement('input'); inp.type = 'file'; inp.accept = '.xlsx,.csv,.txt'; inp.style.display = 'none'; inp.dataset.t = 'excel-fayl';
    document.body.appendChild(inp);
    inp.onchange = async () => {
      const f = inp.files && inp.files[0]; inp.remove(); if (!f) return;
      if (/\.xls$/i.test(f.name)) return A.xabar('Формат .xls не поддерживается — сохраните файл как .xlsx', 'e');
      try {
        const F = await SimExcel.oqi(f); const L = A.D.excel = A.D.excel || [];
        const i0 = L.findIndex(x => x.nom === F.nom); if (i0 >= 0) L[i0] = F; else L.push(F);
        A.saqla(); A.och('excelOpr', k.id + '|' + L.indexOf(F));
      } catch (e) { console.warn(e); A.xabar('Не удалось прочитать файл (' + e.message + ')', 'e'); }
    };
    inp.click();
    return { el: inp, yop: () => inp.remove() };
  };

  // ---------- vazifa paneli: yuklab olinadigan fayllar ----------
  const fa0412 = D => ({ ustunlar: ['Маҳсулот номи (хизматлар)', 'Серия', 'Миқдор', 'Етказиб берувчининг ҚҚСни ҳисобга олган ҳолда қиймати'], qatorlar: D.edo.find(e => e.id === 'e1').qatorlar.map(q => [q.nom, q.seriya, q.soni, q.soni * q.narx]) });
  const F = SIM.FAYLLAR = SIM.FAYLLAR || {};
  F['2.9-mijoz'] = F['2.9-xodim'] = [{ nom: 'faktura FA-0412.xlsx', ol: fa0412 }];
})();
