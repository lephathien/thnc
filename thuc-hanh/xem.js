(() => {
const pageBase = location.hostname === 'lephathien.github.io' ? 'https://raw.githubusercontent.com/lephathien/thnc/b2dc215531c1bca0cd8300ea04bc3c717be1c050/thuc-hanh/trang/' : 'thuc-hanh/trang/';
 const byId = id => document.getElementById('practice-' + id);
 const grid = byId('grid'), catalog = byId('catalog'), reader = byId('reader');
 const W = 1199, H = 1696, PNG_W = 2700;
 let opener, current = null, docIndex = 0, zoom = 1;
 const baseWidth = () => Math.max(320, Math.min(1100, (byId('pages').clientWidth || window.innerWidth) - 8));
 const label = n => n === 'Đề thi' ? '📄 Đề thi' : '✅ ' + n;
 function sizeImages() {
   const w = Math.round(baseWidth() * zoom);
   byId('pages').style.setProperty('--pw', w + 'px');
   byId('pages').querySelectorAll('img').forEach(im => { im.sizes = w + 'px'; });
   byId('zoom-label').textContent = Math.round(zoom * 100) + '%';
   byId('zoom-out').disabled = zoom <= 0.6; byId('zoom-in').disabled = zoom >= 2.5;
 }
 function showDoc(i) {
   docIndex = i;
   const doc = current.docs[i];
   [...byId('links').children].forEach((b, k) => b.setAttribute('aria-selected', String(k === i)));
   byId('doc-title').textContent = doc.name + ' · ' + doc.pages.length + ' trang';
   const box = byId('pages');
   box.replaceChildren(...doc.pages.map((id, k) => {
     const fig = document.createElement('figure'), im = new Image(), cap = document.createElement('figcaption');
     im.width = W; im.height = H; im.alt = doc.name + ' · trang ' + (k + 1);
     im.loading = k < 2 ? 'eager' : 'lazy'; im.decoding = 'async'; im.draggable = false;
     im.srcset = pageBase + id + '.webp ' + W + 'w, thuc-hanh/trang/' + id + '.png ' + PNG_W + 'w';
     im.src = pageBase + id + '.png';
     im.onerror = () => { if (!im.dataset.retry) { im.dataset.retry = 1; im.removeAttribute('srcset'); im.src = pageBase + id + '.webp'; } };
     im.oncontextmenu = e => e.preventDefault();
     cap.textContent = 'Trang ' + (k + 1) + ' / ' + doc.pages.length;
     fig.append(im, cap); return fig;
   }));
   sizeImages(); box.scrollTop = 0;
 }
 function openExam(item, button) {
   opener = button; current = item;
   catalog.hidden = true; reader.hidden = false;
   byId('heading').textContent = bo(item.group) + ' · ' + dn(item);
   byId('links').replaceChildren(...item.docs.map((doc, i) => {
     const b = document.createElement('button');
     b.type = 'button'; b.setAttribute('role', 'tab'); b.textContent = label(doc.name);
     if (i === 0) b.onclick = () => showDoc(0);
     else {
       b.textContent = label(doc.name) + ' ↗';
       b.title = 'Mở ' + doc.name + ' trong tab mới';
       b.onclick = () => {
         const q = new URLSearchParams({ group: item.group, exam: item.name, doc: String(i), ten: bo(item.group) + ' · ' + dn(item) });
         window.open('thuc-hanh/tai-lieu.html?' + q, '_blank', 'noopener');
       };
     }
     return b;
   }));
   const samples = byId('samples');
   samples.href = 'thuc-hanh/du-lieu-mau/' + item.group + '-' + item.name.split(' ').pop() + '.zip';
   samples.download = 'Dữ liệu mẫu - ' + bo(item.group) + ' - ' + dn(item) + '.zip';
   zoom = 1; showDoc(0);               // luôn hiện ĐỀ THI trước
   byId('heading').focus(); window.scrollTo(0, 0);
 }
 const U = x => String(x).toLocaleUpperCase('vi');
 const gKey = g => { const m = /ca(\d+)thnc(?:-(\d+))?/i.exec(g) || []; return [+(m[1] || 99), +(m[2] || 0)]; };
 const nKey = n => +(/\d+/.exec(n) || [999])[0];
 const HIDDEN = new Set(['CA3THNC', 'Ca1THNC-2']); // đề trùng nội dung với CA1THNC và CA1THNC-1
 const groups = [...new Set(practiceExams.map(item => item.group))].filter(g => !HIDDEN.has(g)).sort((x, y) => { const a = gKey(x), b = gKey(y); return a[0] - b[0] || a[1] - b[1]; });
 const bo = g => 'BỘ ĐỀ ' + (groups.indexOf(g) + 1);
 const dn = it => 'ĐỀ ' + String(practiceExams.filter(e => e.group === it.group).sort((x, y) => nKey(x.name) - nKey(y.name)).indexOf(it) + 1).padStart(2, '0');
 for (const group of groups) {
   const card = document.createElement('article'), title = document.createElement('h3');
   title.textContent = bo(group); card.append(title);
   for (const item of practiceExams.filter(e => e.group === group).sort((x, y) => nKey(x.name) - nKey(y.name))) {
     const b = document.createElement('button'); b.type = 'button'; b.textContent = dn(item) + '  →';
     b.setAttribute('aria-label', 'Mở ' + bo(group) + ' ' + dn(item));
     b.onclick = () => openExam(item, b); card.append(b);
   }
   grid.append(card);
 }
 byId('zoom-in').onclick = () => { zoom = Math.min(2.5, +(zoom + 0.25).toFixed(2)); sizeImages(); };
 byId('zoom-out').onclick = () => { zoom = Math.max(0.6, +(zoom - 0.25).toFixed(2)); sizeImages(); };
 byId('fit').onclick = () => { zoom = 1; sizeImages(); };
 window.addEventListener('resize', () => { if (!reader.hidden) sizeImages(); });
 byId('back').onclick = () => { reader.hidden = true; catalog.hidden = false; byId('pages').replaceChildren(); opener && opener.focus(); };
})();
