# Ayesha Zafar – 3D Portfolio

Open `index.html` (or deploy the folder to GitHub Pages / Netlify / Vercel). No build step.
All settings live in **`js/config.js`**.

## 1. CV button (View + Download)
- Default: uses `assets/Ayesha_CV.pdf` (included).
- GitHub link: upload the PDF to a public repo and paste its link as `CV_URL`, e.g.
  `https://github.com/USER/REPO/blob/main/Ayesha_CV.pdf`  (blob or raw both work).
- "View CV" opens it in a new tab. "Download CV" saves it to the visitor's device.

## 2. EmailJS contact form
1. Create a free account at https://www.emailjs.com
2. Email Services → Add service (Gmail etc.) → copy the **Service ID**.
3. Email Templates → Create template. Use these variables:
   - Subject: `{{subject}}`
   - Content: `From: {{from_name}} ({{from_email}})` and `{{message}}`
   - To email: your address. Reply-To: `{{from_email}}`
   Copy the **Template ID**.
4. Account → General → copy your **Public Key**.
5. Paste all three into `js/config.js`.

### If the form shows an error
The red message under the button now shows EmailJS's real reply:
- `412 ... insufficient authentication scopes` → Email Services → your Gmail service → Reconnect and tick the send-email permission.
- `422 ... recipients address is empty` → in the template, fill the **To Email** field (your address).
- `400 ... service/template ID not found` or `The Public Key is invalid` → re-copy the IDs/key.
- `403 ... origin` → EmailJS Account → Security: allow your site's domain.
- `Failed to fetch` → network or ad-blocker problem.
Host the site (GitHub Pages/Netlify) rather than double-clicking index.html.

## 3. Personalise
Set `EMAIL`, `LINKEDIN`, `GITHUB`, `PORTFOLIO` in `js/config.js`.
Colours are the CSS variables at the top of `css/style.css`.
