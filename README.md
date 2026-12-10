# DEEPAK.DEV – Setup guide (simple steps)

## Folder map
- `index.html`, `project.html` – public pages (structure only)
- `admin/index.html` – private dashboard (/admin)
- `css/` – all styling and animations
- `js/` – all behaviour (`config.js` = your Supabase keys, `admin-schema.js` = dashboard fields)
- `assets/images/avatar.svg` – illustrated avatar; `original-photo.jpeg` – your original photo (kept for replacing later)
- `supabase/schema.sql` – database tables and security rules

## 1. Create Supabase project (free)
1. Go to supabase.com, sign up, click **New project**.
2. **SQL Editor → New query**, paste all of `supabase/schema.sql`, click **Run**.
3. **Authentication → Users → Add user**: use your email + a strong password (tick auto-confirm).
4. **Authentication → Sign In / Providers**: turn **OFF** "Allow new users to sign up" (no public registration).
5. In the SQL Editor run: `insert into admins (email) values ('your-email');` (the same email as step 3).
6. **Project Settings → API**: copy the Project URL and the **anon** key into `js/config.js`. Never use the service_role key.
7. **Authentication → URL Configuration**: add your website address (needed for password reset).

## 2. Run locally
Install VS Code + the "Live Server" extension, right-click `index.html` → Open with Live Server.

## 3. Deploy (free)
Upload the folder to Netlify (drag and drop at app.netlify.com/drop), or GitHub Pages / Vercel. No build step needed.

## 4. Using the dashboard
Open `yoursite/admin/`, log in, choose a section, click **Add new**, fill the form, tick **Publish**, click **Save**. Untick Publish to keep it as a draft. Upload images with the file picker, wait for "Uploaded", then Save.
Write the About text under **About, Profile & Settings** with keys: `hero_text, about_intro, about_who, about_code, about_ai, about_tm, about_now, about_next`.
Skills: add Programming → Python, Database → MySQL, etc. (a default list shows until you add some).

## Notes
- Do not commit secret keys. Only the public anon key is used, and database rules (RLS) protect your data.
- Fill in the empty sections yourself; nothing is invented.
