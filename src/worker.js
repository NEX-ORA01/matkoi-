const json = (d, s = 200) => Response.json(d, { status: s });
const SPORTS = ["ক্রিকেট", "শর্টপিচ ক্রিকেট", "ফুটবল", "মিনিবার ফুটবল", "ব্যাডমিন্টন"];
const MAP_HOSTS = ["maps.app.goo.gl", "goo.gl", "maps.google.com", "www.google.com", "google.com"];

export default {
  async fetch(req, env) {
    const url = new URL(req.url), p = url.pathname;

    if (p === "/api/grounds" && req.method === "GET") {
      const { results } = await env.DB.prepare("SELECT * FROM grounds WHERE approved=1 ORDER BY id DESC LIMIT 200").all();
      return json(results);
    }

    if (p === "/api/grounds" && req.method === "POST") {
      const f = await req.formData();
      const get = k => String(f.get(k) || "").trim().slice(0, 300);
      const [name, sport, district, area, map, phone, free] = ["name", "sport", "district", "area", "map", "phone", "free_time"].map(get);
      const photo = f.get("photo");
      let host = "";
      try { const u = new URL(map); if (u.protocol === "https:") host = u.hostname; } catch {}
      if (!name || !district || !area || !SPORTS.includes(sport)) return json({ error: "সব ঘর ঠিকভাবে পূরণ করুন।" }, 400);
      if (!MAP_HOSTS.includes(host)) return json({ error: "Google Map-এর শেয়ার লিংক দিন।" }, 400);
      if (!/^01[3-9]\d{8}$/.test(phone)) return json({ error: "১১ সংখ্যার মোবাইল নম্বর ইংরেজি সংখ্যায় দিন।" }, 400);
      if (!photo || !photo.size || photo.size > 500000) return json({ error: "মাঠের একটি ছবি দিন।" }, 400);
      const bytes = await photo.arrayBuffer();
      const h = new Uint8Array(bytes.slice(0, 3));
      if (h[0] !== 255 || h[1] !== 216 || h[2] !== 255) return json({ error: "ছবিটি পড়া যায়নি।" }, 400);
      const key = crypto.randomUUID();
      await env.PHOTOS.put(key, bytes);
      await env.DB.prepare("INSERT INTO grounds (name,sport,district,area,map,phone,free_time,photo) VALUES (?,?,?,?,?,?,?,?)")
        .bind(name, sport, district, area, map, phone, free, key).run();
      return json({ ok: true });
    }

    if (p.startsWith("/photo/")) {
      const img = await env.PHOTOS.get(p.slice(7), "arrayBuffer");
      return img ? new Response(img, { headers: { "content-type": "image/jpeg", "cache-control": "public, max-age=86400" } }) : new Response("Not found", { status: 404 });
    }

    if (p.startsWith("/api/admin")) {
      if (!env.ADMIN_KEY || req.headers.get("x-key") !== env.ADMIN_KEY) return json({ error: "পাসওয়ার্ড ভুল" }, 401);
      if (req.method === "GET") {
        const { results } = await env.DB.prepare("SELECT * FROM grounds ORDER BY approved, id DESC LIMIT 200").all();
        return json(results);
      }
      const { id, action } = await req.json();
      if (action === "approve") await env.DB.prepare("UPDATE grounds SET approved=1 WHERE id=?").bind(id).run();
      if (action === "delete") {
        const row = await env.DB.prepare("SELECT photo FROM grounds WHERE id=?").bind(id).first();
        if (row) await env.PHOTOS.delete(row.photo);
        await env.DB.prepare("DELETE FROM grounds WHERE id=?").bind(id).run();
      }
      return json({ ok: true });
    }
    return new Response("Not found", { status: 404 });
  }
};
