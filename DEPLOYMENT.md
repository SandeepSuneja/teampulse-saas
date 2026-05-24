# Deployment — S3 (`saas-dashboard-bucket`)

CI/CD deploys the Angular production build to **s3://saas-dashboard-bucket** on every push to `main` or `master`.

## Pipelines

| Workflow | Trigger | Action |
|----------|---------|--------|
| [ci.yml](.github/workflows/ci.yml) | PR + push to main | Build only, upload artifact |
| [deploy-s3.yml](.github/workflows/deploy-s3.yml) | Push to main + manual | Build + sync to S3 |

## One-time AWS setup

### 1. S3 bucket

Create the bucket (if it does not exist):

```bash
aws s3 mb s3://saas-dashboard-bucket --region us-east-1
```

Enable static website hosting (for direct S3 website URL):

```bash
aws s3 website s3://saas-dashboard-bucket \
  --index-document index.html \
  --error-document index.html
```

Or apply the config file:

```bash
aws s3api put-bucket-website \
  --bucket saas-dashboard-bucket \
  --website-configuration file://infra/s3-website-config.json
```

**Public access:** Either use a bucket policy for public read, or (recommended) put **CloudFront** in front of the bucket and keep the bucket private.

Example bucket policy (public read — use only if not using CloudFront OAC):

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "PublicReadGetObject",
      "Effect": "Allow",
      "Principal": "*",
      "Action": "s3:GetObject",
      "Resource": "arn:aws:s3:::saas-dashboard-bucket/*"
    }
  ]
}
```

### 2. IAM user or OIDC role for GitHub Actions

Attach [infra/iam-deploy-policy.json](infra/iam-deploy-policy.json) to an IAM user or role used by the pipeline.

**Option A — Access keys (simplest)**

1. Create IAM user `github-actions-teampulse-deploy`
2. Attach the deploy policy
3. Create access keys

**Option B — OIDC (recommended for production)**

1. Create an IAM OIDC identity provider for `token.actions.githubusercontent.com`
2. Create a role that trusts your GitHub repo
3. Attach the deploy policy
4. Set `AWS_ROLE_ARN` secret to the role ARN (no access keys needed)

### 3. GitHub repository secrets

In **Settings → Secrets and variables → Actions**, add:

| Secret | Required | Description |
|--------|----------|-------------|
| `AWS_ACCESS_KEY_ID` | Yes* | IAM access key |
| `AWS_SECRET_ACCESS_KEY` | Yes* | IAM secret key |
| `AWS_REGION` | No | Default `us-east-1` |
| `AWS_ROLE_ARN` | No | OIDC role ARN (use instead of keys) |
| `CLOUDFRONT_DISTRIBUTION_ID` | No | Invalidate cache after deploy |

\* Not required if using `AWS_ROLE_ARN` with OIDC.

### 4. GitHub environment (optional)

The deploy workflow uses the `production` environment. Create it under **Settings → Environments** to add approval gates or environment-specific secrets.

## Local deploy

**Windows (PowerShell):**

```powershell
.\scripts\deploy-s3.ps1
```

**macOS / Linux:**

```bash
chmod +x scripts/deploy-s3.sh
./scripts/deploy-s3.sh
```

Requires [AWS CLI](https://aws.amazon.com/cli/) configured (`aws configure`).

## CloudFront (recommended)

For HTTPS and reliable Angular route handling:

1. Create a CloudFront distribution with origin `saas-dashboard-bucket`
2. Set **Default root object** to `index.html`
3. Add custom error response: **404 → /index.html** with response code **200**
4. Add `CLOUDFRONT_DISTRIBUTION_ID` to GitHub secrets
5. Attach [infra/iam-cloudfront-invalidation.json](infra/iam-cloudfront-invalidation.json) to the deploy role (update ARNs)

## Verify deployment

```bash
aws s3 ls s3://saas-dashboard-bucket/
```

Website endpoint (if static hosting enabled):

```
http://saas-dashboard-bucket.s3-website-us-east-1.amazonaws.com
```
