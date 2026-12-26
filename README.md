# মাঠ কই: চালু করার ধাপ
1. github.com-এ `math-koi` নামে repo বানিয়ে এই ফোল্ডারের ভেতরের সব ফাইল (ফোল্ডারসহ) আপলোড করো।
2. Cloudflare ড্যাশবোর্ড > D1: `mathkoi` নামে ডেটাবেস বানাও। Console-এ `schema.sql`-এর লেখা পেস্ট করে চালাও।
3. Cloudflare > Workers KV: একটা namespace বানাও (যেমন `mathkoi-photos`)।
4. GitHub-এ `wrangler.toml` খুলে `EKHANE_D1_ID` আর `EKHANE_KV_ID`-এর জায়গায় আসল ID বসাও।
5. Cloudflare > Workers & Pages > Create > Import a repository: `math-koi` বেছে Deploy করো।
6. Worker-এর Settings > Variables and Secrets-এ `ADMIN_KEY` নামে Secret বানাও। লম্বা পাসওয়ার্ড দাও, শুধু ইংরেজি অক্ষর আর সংখ্যা।
7. সাইট: `https://math-koi.<তোমার-subdomain>.workers.dev`, অ্যাডমিন: `/admin.html`
