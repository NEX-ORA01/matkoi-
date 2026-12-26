function card(g) {
  const el = (t, text) => { const e = document.createElement(t); if (text) e.textContent = text; return e; };
  const a = el("article"), img = el("img"), d = el("div");
  img.src = "/photo/" + g.photo; img.alt = g.name; img.loading = "lazy";
  const map = el("a", "ম্যাপ দেখুন"), call = el("a", "কল করুন"), msg = el("a", "ম্যাচ চ্যালেঞ্জ");
  map.href = g.map; map.target = "_blank"; map.rel = "noopener";
  call.href = "tel:" + g.phone;
  msg.href = "https://wa.me/88" + g.phone + "?text=" + encodeURIComponent("আপনাদের সাথে " + g.sport + " ম্যাচ খেলতে চাই।");
  [map, call, msg].forEach(x => x.className = "btn");
  d.append(el("h3", g.name), el("p", g.sport + ", " + g.area + ", " + g.district), el("p", "ফাঁকা সময়: " + (g.free_time || "ফোনে জেনে নিন")), el("p", g.phone), map, " ", call, " ", msg);
  a.append(img, d);
  return a;
}
