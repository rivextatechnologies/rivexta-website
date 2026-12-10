# Free Hosting & AWS Migration Guide (`rivexta.com`)

Since your AWS free plan has ended, you can host this entire static website (`c:\rivextanew`) for **₹0 / $0 forever** with **free HTTPS (SSL)** and your custom domain (`rivexta.com` / `www.rivexta.com`).

> **Best choice for this site:** **Cloudflare Pages** — it gives unlimited free bandwidth, free SSL, automatic DDoS protection, and automatically applies your `_headers` security file and `404.html` page.

---

## Step 1: Deploy Your Website to Cloudflare Pages (Free)

1. Create a free account at [dash.cloudflare.com](https://dash.cloudflare.com).
2. In the left sidebar, go to **Workers & Pages** → **Create** → **Pages** → **Upload assets**.
3. Give the project a name (for example, `rivexta-website`).
4. Drag and drop the entire `c:\rivextanew` folder (make sure `index.html`, `about.html`, `services.html`, `pricing.html`, `careers.html`, `contact.html`, `404.html`, `_headers`, `styles.css`, `script.js`, and `assets/` are inside).
5. Click **Deploy site**. You will get a preview link like `https://rivexta-website.pages.dev` to verify everything looks good.

---

## Step 2: Shift `rivexta.com` from AWS to Cloudflare

### Case A: You bought `rivexta.com` on GoDaddy / Namecheap / Hostinger (and pointed DNS to AWS)
1. In Cloudflare Pages, open your project → **Custom domains** → **Set up a custom domain**.
2. Add **`www.rivexta.com`** and **`rivexta.com`**.
3. **Option 1 (Easiest — Free DNS + Auto SSL):** Add `rivexta.com` as a Free site in Cloudflare, copy the 2 Cloudflare nameservers, and paste them into your domain registrar (GoDaddy/Namecheap/Hostinger) replacing the old AWS nameservers.
4. **Option 2 (Keep existing DNS):** In your registrar's DNS panel, **delete** the old AWS `A` / `CNAME` / `CloudFront` records and add the `CNAME` record Cloudflare Pages shows you.

### Case B: Your DNS is on AWS Route 53
- AWS Route 53 charges a monthly fee per hosted zone after the free tier.
- To make DNS **100% free too**, add `rivexta.com` to **Cloudflare (Free Plan)**, copy Cloudflare's 2 nameservers, and update the nameservers in **AWS Route 53 → Registered domains → rivexta.com** (or at your domain registrar).

---

## Step 3: Post-Migration Checklist

1. **Test your live domain:** Open `https://www.rivexta.com` and `https://rivexta.com` in an incognito window (DNS changes usually take 5–30 minutes, up to 24 hours).
2. **Activate email forms (One-time):**
   - Submit one test inquiry on `https://www.rivexta.com/contact.html`.
   - Open `rivextatechnologies@gmail.com` and click **Activate Form** in the email from FormSubmit.
   - Do the same once for `https://www.rivexta.com/careers.html` if prompted.
3. **Stop AWS billing:** Once `www.rivexta.com` is confirmed working on Cloudflare Pages, log in to your **AWS Console** and **terminate/delete** your old EC2 instance, Elastic IP, Load Balancer, S3 bucket, or Route 53 hosted zone so AWS does not charge you anymore.

---

## Alternative Free Option: Netlify Drop
If you ever want an alternative, drag and drop `c:\rivextanew` onto [app.netlify.com/drop](https://app.netlify.com/drop), add `www.rivexta.com` under **Domain management**, and update your DNS `CNAME` record to point to Netlify (Netlify also supports `_headers` and `404.html`).
