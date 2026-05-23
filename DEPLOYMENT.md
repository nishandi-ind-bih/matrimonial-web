# Deployment Guide

Two deployment targets:

| Target | Profile | Infrastructure |
|---|---|---|
| **Dev** | `development` | Local Node dev server + Docker backend |
| **Production** | `production` | AWS S3 + CloudFront (static), same ALB as the backend |

---

## Dev — Local

### Prerequisites

- Node.js 18+ and npm 9+
- Backend running at `http://localhost:8080` (see [SETUP.md](SETUP.md))

### Run

```bash
npm install
npm run dev
```

App: **http://localhost:5173**

The Vite dev server proxies `/api` and `/ws` to the backend — no CORS config
needed. Hot module replacement is enabled.

### Build and preview locally

```bash
# Build with dev env vars
npm run build -- --mode development

# Serve the bundle
npm run preview
# → http://localhost:4173
```

---

## Production — AWS

The frontend is a static SPA. The production build is a folder of HTML/JS/CSS
files uploaded to S3 and served via CloudFront.

### Architecture

```
Browser
  │
  ▼
CloudFront distribution
  ├── /api/*  → ALB → ECS Fargate (Spring Boot backend)
  ├── /ws/*   → ALB → ECS Fargate (WebSocket upgrade)
  └── /*      → S3 origin (static SPA assets)
                  index.html served for all 404s (SPA routing)
```

This means the frontend and backend share one domain
(`https://app.yourdomain.com`), eliminating all CORS complexity.

---

### One-time AWS setup

#### 1. S3 bucket for static assets

```bash
aws s3api create-bucket \
  --bucket matrimonial-web-prod \
  --region ap-south-1 \
  --create-bucket-configuration LocationConstraint=ap-south-1

# Block all public access — CloudFront OAC serves the files
aws s3api put-public-access-block \
  --bucket matrimonial-web-prod \
  --public-access-block-configuration \
    "BlockPublicAcls=true,IgnorePublicAcls=true,BlockPublicPolicy=true,RestrictPublicBuckets=true"
```

#### 2. CloudFront distribution

Create via the AWS console or CDK with these settings:

| Setting | Value |
|---|---|
| Origin 1 | S3 bucket (OAC — Origin Access Control) |
| Origin 2 | ALB DNS name |
| Behaviour `/api/*` | Route to ALB origin, ALL HTTP methods, no cache |
| Behaviour `/ws/*` | Route to ALB origin, ALL HTTP methods, no cache |
| Default behaviour `/*` | Route to S3 origin, GET/HEAD only |
| Default root object | `index.html` |
| Custom error pages | 403 → `/index.html` (status 200) — required for SPA routing |
| Price class | PriceClass_100 (US/EU/India) |
| Alternate domain | `app.yourdomain.com` |
| SSL certificate | ACM certificate for `yourdomain.com` (must be in `us-east-1`) |

#### 3. Route 53

Add a CNAME (or Alias) record:
```
app.yourdomain.com → <cloudfront-distribution>.cloudfront.net
```

#### 4. GitHub Actions secrets

Add to your repository → Settings → Secrets and variables → Actions:

| Secret | Value |
|---|---|
| `AWS_ACCESS_KEY_ID` | IAM user key (S3 + CloudFront permissions only) |
| `AWS_SECRET_ACCESS_KEY` | IAM user secret |
| `CLOUDFRONT_DISTRIBUTION_ID` | Distribution ID from CloudFront console |
| `S3_BUCKET_WEB` | `matrimonial-web-prod` |

#### 5. IAM policy for the CI user

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": ["s3:PutObject", "s3:DeleteObject", "s3:ListBucket"],
      "Resource": [
        "arn:aws:s3:::matrimonial-web-prod",
        "arn:aws:s3:::matrimonial-web-prod/*"
      ]
    },
    {
      "Effect": "Allow",
      "Action": "cloudfront:CreateInvalidation",
      "Resource": "arn:aws:cloudfront::ACCOUNT_ID:distribution/DISTRIBUTION_ID"
    }
  ]
}
```

---

### GitHub Actions — CI/CD

#### CI (on every PR and push to main)

`.github/workflows/ci-web.yml`:

```yaml
name: CI — Web

on:
  push:
    branches: [main]
    paths: ['matrimonial-web/**']
  pull_request:
    paths: ['matrimonial-web/**']

jobs:
  build:
    runs-on: ubuntu-latest
    defaults:
      run:
        working-directory: matrimonial-web
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: npm
          cache-dependency-path: matrimonial-web/package-lock.json
      - run: npm ci
      - run: npm run lint
      - run: npm run build
```

#### Deploy to production (manual trigger)

`.github/workflows/deploy-web-prod.yml`:

```yaml
name: Deploy Web — Production

on:
  workflow_dispatch:
    inputs:
      confirm:
        description: 'Type DEPLOY to confirm'
        required: true

jobs:
  deploy:
    runs-on: ubuntu-latest
    environment: production
    if: github.event.inputs.confirm == 'DEPLOY'
    defaults:
      run:
        working-directory: matrimonial-web
    steps:
      - uses: actions/checkout@v4

      - uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: npm
          cache-dependency-path: matrimonial-web/package-lock.json

      - run: npm ci

      - name: Build production bundle
        run: npm run build
        # .env.production is committed; no secrets needed at build time

      - name: Sync to S3
        env:
          AWS_ACCESS_KEY_ID: ${{ secrets.AWS_ACCESS_KEY_ID }}
          AWS_SECRET_ACCESS_KEY: ${{ secrets.AWS_SECRET_ACCESS_KEY }}
          AWS_DEFAULT_REGION: ap-south-1
        run: |
          # Upload everything except index.html with long-lived cache
          aws s3 sync dist/ s3://${{ secrets.S3_BUCKET_WEB }} \
            --delete \
            --exclude "index.html" \
            --cache-control "public,max-age=31536000,immutable"

          # Upload index.html with no-cache so new deployments take effect immediately
          aws s3 cp dist/index.html s3://${{ secrets.S3_BUCKET_WEB }}/index.html \
            --cache-control "no-cache,no-store,must-revalidate"

      - name: Invalidate CloudFront cache
        env:
          AWS_ACCESS_KEY_ID: ${{ secrets.AWS_ACCESS_KEY_ID }}
          AWS_SECRET_ACCESS_KEY: ${{ secrets.AWS_SECRET_ACCESS_KEY }}
          AWS_DEFAULT_REGION: ap-south-1
        run: |
          aws cloudfront create-invalidation \
            --distribution-id ${{ secrets.CLOUDFRONT_DISTRIBUTION_ID }} \
            --paths "/*"
```

---

### Deployment flow

```
Push to main
  └─► ci-web.yml: lint + build check

Manual trigger: deploy-web-prod.yml
  Enter DEPLOY
  GitHub Environment "production" reviewer approves
      │
      └─► npm run build  (mode=production, uses .env.production)
          aws s3 sync dist/ → S3
          CloudFront invalidation → cache cleared globally
          App live at https://app.yourdomain.com
```

### Manual deploy (without CI)

```bash
# Build
npm run build

# Upload
aws s3 sync dist/ s3://matrimonial-web-prod \
  --delete \
  --exclude "index.html" \
  --cache-control "public,max-age=31536000,immutable"

aws s3 cp dist/index.html s3://matrimonial-web-prod/index.html \
  --cache-control "no-cache,no-store,must-revalidate"

# Invalidate
aws cloudfront create-invalidation \
  --distribution-id <DISTRIBUTION_ID> \
  --paths "/*"
```

---

### Rollback

CloudFront caches the previous `index.html` for at most a few minutes (it has
`no-cache`). To roll back to the previous bundle:

```bash
# Re-upload the previous dist/ from a known-good git commit
git checkout <previous-sha> -- dist/   # or re-run the build for that SHA

aws s3 sync dist/ s3://matrimonial-web-prod --delete
aws cloudfront create-invalidation \
  --distribution-id <DISTRIBUTION_ID> \
  --paths "/*"
```

The safest rollback is to re-run the deploy workflow with the previous git SHA.

---

## Profile summary

| Setting | `development` | `production` |
|---|---|---|
| Build command | `npm run dev` | `npm run build` |
| API routing | Vite proxy → `localhost:8080` | CloudFront behaviour → ALB |
| Source maps | Yes | No |
| Bundle splitting | No | Yes (vendor/query/radix chunks) |
| Cache headers | n/a | JS/CSS: immutable 1yr; HTML: no-cache |
| Environment file | `.env.development` | `.env.production` |
| Secrets needed | None | None (all secrets stay in the backend) |
