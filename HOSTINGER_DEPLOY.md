# Hostinger VPS Deployment Guide (`barakah.ahmedkarkar.com` • aaPanel + SSH + Approval)

AK Barakah Planner deploys automatically from GitHub to your **Hostinger Ubuntu VPS (`72.62.35.212` • aaPanel)** via **encrypted SSH (`rsync`)** — **only when a new version is released AND you click Approve**.

---

## One-Time Setup (3 Minutes)

### Step 1 — GoDaddy DNS (`ahmedkarkar.com`)
In **GoDaddy → My Products → DNS (`ahmedkarkar.com`)**, add an **`A` record**:
- **Type:** `A`
- **Name:** `barakah`
- **Value:** `72.62.35.212`
- **TTL:** Default

### Step 2 — Create Site in aaPanel
1. Open your **aaPanel** → **Website** → **Add Site**.
2. **Domain:** `barakah.ahmedkarkar.com`
3. **Root directory:** `/www/wwwroot/barakah.ahmedkarkar.com`
4. **PHP Version:** `Static`
5. Click **Submit**, then click **SSL → Let's Encrypt → Apply** and turn on **Force HTTPS**.

### Step 3 — Generate SSH Deploy Key on Your VPS & Save in GitHub
1. In Hostinger **Web console** (`root@72.62.35.212`), run:
   ```bash
   ssh-keygen -t ed25519 -f /root/.ssh/github_deploy_key -N "" -C "github-actions-deploy"
   cat /root/.ssh/github_deploy_key.pub >> /root/.ssh/authorized_keys
   chmod 600 /root/.ssh/authorized_keys
   cat /root/.ssh/github_deploy_key
   ```
2. Copy the printed private key (from `-----BEGIN OPENSSH PRIVATE KEY-----` to `-----END OPENSSH PRIVATE KEY-----`).
3. Open **https://github.com/ahmedattiakarkar/barakah-planner/settings/environments** → click **`production-hostinger`** → **Environment secrets** → **Add environment secret**:
   - **Name:** `VPS_SSH_KEY`
   - **Value:** paste the private key → **Add secret**.
4. *(Already configured for you under Environment variables)*:
   - `VPS_HOST` = `72.62.35.212`
   - `VPS_USER` = `root`
   - `VPS_PORT` = `22`
   - `VPS_TARGET_DIR` = `/www/wwwroot/barakah.ahmedkarkar.com/`
   - `VPS_SITE_URL` = `https://barakah.ahmedkarkar.com/`

### Step 4 — Approve & Deploy
Open **Actions → Deploy to Hostinger VPS (Approval Required)** → click **Review deployments → Approve and deploy**!
