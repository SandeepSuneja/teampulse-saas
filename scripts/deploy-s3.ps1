# Local deploy to S3 (requires AWS CLI configured)
param(
    [string]$Bucket = "saas-dashboard-bucket",
    [string]$Region = "us-east-1",
    [string]$BuildOutput = "dist/teampulse-saas/browser"
)

$ErrorActionPreference = "Stop"

Write-Host "Building production bundle..."
npm run build -- --configuration production

if (-not (Test-Path $BuildOutput)) {
    throw "Build output not found at $BuildOutput"
}

Write-Host "Syncing assets to s3://$Bucket ..."
aws s3 sync $BuildOutput "s3://$Bucket" `
    --delete `
    --exclude "index.html" `
    --cache-control "public, max-age=31536000, immutable" `
    --region $Region

Write-Host "Uploading index.html..."
aws s3 cp "$BuildOutput/index.html" "s3://$Bucket/index.html" `
    --cache-control "no-cache, no-store, must-revalidate" `
    --content-type "text/html" `
    --region $Region

Write-Host "Deploy complete: s3://$Bucket"
