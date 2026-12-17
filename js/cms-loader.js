/* SetuBro CMS loader — add ONE line before </body> on any page:
   <script src="/js/cms-loader.js" defer></script>
   Renders announcement bar + fills [data-cms="apps"] / [data-cms="news"] if present.
   Falls back silently to static content if JSON is unavailable. */
(async () => {
  try {
    const r = await fetch('/content/site.json?v=' + Date.now());
    if (!r.ok) return;
    const d = await r.json(), s = d.settings || {};
    if (s.announcementOn && s.announcement) {
      const bar = document.createElement('a');
      bar.href = s.announcementLink || '#';
      bar.textContent = s.announcement;
      bar.style.cssText = 'display:block;text-align:center;background:#d4a24e;color:#111;font:600 14px Inter,system-ui,sans-serif;padding:10px 16px;text-decoration:none;letter-spacing:.04em';
      document.body.prepend(bar);
    }
    const esc = t => (t || '').replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
    const apps = document.querySelector('[data-cms="apps"]');
    if (apps) apps.innerHTML = (d.apps || []).filter(a => a.on).map(a =>
      `<a href="${esc(a.link)}" style="display:block;padding:16px;border:1px solid #2a3a5c;border-radius:12px;margin:10px 0;color:inherit;text-decoration:none"><strong>${esc(a.name)}</strong> <em>${esc(a.badge)}</em><br>${esc(a.desc)}</a>`).join('');
    const news = document.querySelector('[data-cms="news"]');
    if (news) news.innerHTML = (d.news || []).filter(n => n.on).map(n =>
      `<article style="padding:14px 0;border-bottom:1px solid #22304d"><small>${esc(n.date)}</small><h3 style="margin:4px 0"><a href="${esc(n.link)}" style="color:inherit">${esc(n.title)}</a></h3><p style="margin:0">${esc(n.text)}</p></article>`).join('');
    document.querySelectorAll('[data-cms="offer"]').forEach(el => el.textContent = s.offer || el.textContent);
  } catch (e) { /* static fallback stays */ }
})();
