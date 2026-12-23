# Hostinger Deployment Guide (GitHub Release + Approval Gate)

AK Barakah Planner uses a professional **CI/CD pipeline** (`.github/workflows/deploy-hostinger.yml`) so your code stays in GitHub and uploads to your **Hostinger** server **only when a new version is released AND you click Approve**.

---

## How the Release & Approval Flow Works

1. **Develop & Merge PR on GitHub:** All code changes go through Pull Requests with automated tests (`CI Quality Gate`).
2. **Publish a New Release (`v1.x.x`):** Creating a GitHub Release automatically triggers **`Deploy to Hostinger (Approval Required)`**.
3. **Automated Quality Check:** GitHub runs all 15 unit tests (`npm test`) and validates `index.html` JavaScript syntax.
4. **Your Manual Approval:** The workflow **pauses** at the `production-hostinger` environment and notifies you (`ahmedattiakarkar`). Nothing touches your Hostinger server until you click **Review deployments → Approve and deploy**.
5. **Clean FTPS Upload:** Only production web files (`index.html`, `manifest.json`, `sw.js`, `apple-touch-icon.png`, `icons/`, `ios-widget/`, `CHANGELOG.md`) are uploaded via encrypted **FTPS** to your Hostinger subfolder.

---

## One-Time Setup (3 Minutes)

### Step 1 — Get Your FTP Details from Hostinger hPanel
1. Log in to **Hostinger hPanel** → select your Website → **Files → FTP Accounts**.
2. **(Recommended)** Create a dedicated FTP account just for Barakah Planner:
   - **Directory:** `/public_html/barakah` *(or any subfolder you want)*
   - **Username & Password:** Choose a strong password.
   - Note down the **FTP IP / Hostname** shown at the top of the FTP Accounts page (e.g. `ftp.yourdomain.com` or an IP like `145.14.xxx.xxx`).
3. Create the folder `/public_html/barakah` in **hPanel → File Manager** if it does not exist yet.

### Step 2 — Save Secrets in GitHub (`production-hostinger` Environment)
Open: **https://github.com/ahmedattiakarkar/barakah-planner/settings/environments** → click **`production-hostinger`**.

#### Add 3 Environment **Secrets** (encrypted — never stored in code):
| Secret Name | Value from Hostinger hPanel |
| --- | --- |
| `HOSTINGER_FTP_SERVER` | Your FTP Hostname or IP (e.g. `ftp.yourdomain.com` or `145.14.xxx.xxx`) |
| `HOSTINGER_FTP_USERNAME` | Your FTP Username (e.g. `u123456789.barakah` or `u123456789`) |
| `HOSTINGER_FTP_PASSWORD` | Your FTP Password |

#### Set 2 Environment **Variables** (non-secret settings):
| Variable Name | Value |
| --- | --- |
| `HOSTINGER_SERVER_DIR` | `./` *(if using a dedicated FTP account already locked to `/public_html/barakah`)* **OR** `/public_html/barakah/` *(if using your main FTP account)* |
| `HOSTINGER_SITE_URL` | Your live URL, e.g. `https://yourdomain.com/barakah/` |

> **Tip:** If your Hostinger account uses plain FTP instead of FTPS on port 21, you can optionally add variable `HOSTINGER_FTP_PROTOCOL` = `ftp` (default is encrypted `ftps`).

---

## How to Approve a New Version Deployment

Whenever a new version (`v1.x.x`) is released:
1. Open **https://github.com/ahmedattiakarkar/barakah-planner/actions** (or click the email notification from GitHub).
2. Click the waiting **`Deploy to Hostinger (Approval Required)`** run.
3. Click **`Review deployments`** → check **`production-hostinger`** → click **`Approve and deploy`**.
4. In ~15 seconds, your Hostinger subfolder is updated with the new version!

You can also deploy manually anytime via **Actions → Deploy to Hostinger (Approval Required) → Run workflow** (it still requires your approval click!).

---

## ملخص الخطوات بالعربي (نشر الموقع على Hostinger بعد الموافقة)

١) من لوحة **Hostinger hPanel** ← افتح **Files ← FTP Accounts** وأنشئ حساب FTP للمجلد `/public_html/barakah` (أو استخدم حسابك الرئيسي).
٢) من GitHub افتح: **Settings ← Environments ← `production-hostinger`** وأضف الـ 3 أسرار (Secrets):
   - `HOSTINGER_FTP_SERVER` (عنوان السيرفر أو IP)
   - `HOSTINGER_FTP_USERNAME` (اسم مستخدم FTP)
   - `HOSTINGER_FTP_PASSWORD` (كلمة مرور FTP)
٣) وأضف المتغيرين (Variables):
   - `HOSTINGER_SERVER_DIR`: اكتب `./` إذا كان حساب الـ FTP مخصصاً لمجلد `barakah` مباشرة، أو `/public_html/barakah/` إذا كان حساب الـ FTP الرئيسي.
   - `HOSTINGER_SITE_URL`: رابط موقعك مثل `https://yourdomain.com/barakah/`.
٤) عند كل إصدار جديد (`v1.x.x`) سيتوقف GitHub تلقائياً ويسألك الموافقة — اضغط **Approve and deploy** ليتم الرفع فوراً إلى سيرفر Hostinger!
