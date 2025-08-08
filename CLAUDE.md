# iwishBag Store - Project Instructions

## CRITICAL ARCHITECTURE NOTE
**🚨 ALWAYS USE AWS ECOSYSTEM - NEVER SUPABASE OR OTHER PROVIDERS 🚨**

This project is built entirely on AWS infrastructure. Do NOT suggest or implement Supabase, Firebase, or any other third-party database/backend services.

## Tech Stack (AWS-First)
- **Frontend**: Next.js 15 + TypeScript + Tailwind CSS + Shadcn UI
- **Backend**: AWS Amplify Gen 2 
- **Database**: AWS RDS PostgreSQL or AWS DynamoDB
- **Authentication**: AWS Cognito
- **Storage**: AWS S3
- **CDN**: AWS CloudFront
- **Deployment**: AWS S3 + CloudFront
- **Functions**: AWS Lambda
- **API**: AWS AppSync (GraphQL) or AWS API Gateway

## Current Infrastructure
- **Live Website**: https://iwishbag.store/ ✅
- **Alternative URL**: https://d1xtifpqw9nchb.cloudfront.net/
- **S3 Bucket**: iwishbag-store-website
- **CloudFront Distribution**: E2DPLTT26EGL4C
- **SSL Certificate**: arn:aws:acm:us-east-1:597088020156:certificate/5c85b3b0-7476-4cb4-bf5e-9c194b8e6272
- **AWS Region**: ap-southeast-1

## What's Already Implemented
✅ Next.js 15 e-commerce frontend
✅ Complete cart system (Zustand + localStorage)
✅ Product catalog, detail pages, checkout flow
✅ AWS S3 + CloudFront deployment
✅ Static site generation working
✅ Custom domain with SSL certificate (https://iwishbag.store)
✅ Professional DNS configuration via Cloudflare

## What Needs Implementation (AWS ONLY)
- [ ] AWS Amplify Gen 2 backend setup
- [ ] AWS RDS PostgreSQL database with product schema
- [ ] AWS Cognito user authentication
- [ ] AWS S3 product image storage
- [ ] AWS Lambda functions for order processing
- [ ] AWS SES for email notifications
- [ ] AWS AppSync GraphQL API or API Gateway REST API

## Database Requirements
Use AWS RDS PostgreSQL with these tables:
- products (id, name, description, price, category_id, image_urls, stock, etc.)
- categories (id, name, slug, description)
- users (managed by AWS Cognito)
- orders (id, user_id, status, total_amount, items, addresses)
- cart_items (id, user_id, product_id, quantity)

## Commands to Remember
```bash
# Build and deploy
npm run build
aws s3 sync out s3://iwishbag-store-website --delete
aws cloudfront create-invalidation --distribution-id E2DPLTT26EGL4C --paths "/*"

# Site URLs
# Production: https://iwishbag.store/
# CloudFront: https://d1xtifpqw9nchb.cloudfront.net/

# Database setup (AWS RDS)
# Connect to RDS instance and run schema migrations

# Amplify commands
npx ampx sandbox
npx ampx generate
npx ampx deploy
```

## Amplify Configuration
Check amplify/ directory for existing AWS Amplify Gen 2 setup. If missing, initialize with:
```bash
npm create amplify@latest
```

## Important Notes
- Store all images in AWS S3 with CloudFront URLs
- Use AWS Cognito for all authentication
- All serverless functions must use AWS Lambda
- Email notifications via AWS SES
- Never suggest non-AWS alternatives
- Maintain the existing CloudFront deployment setup

## File Structure
```
src/
  lib/
    amplify.ts          # AWS Amplify configuration
    aws-config.ts       # AWS services configuration
  services/
    database.ts         # AWS RDS/DynamoDB operations
    auth.ts             # AWS Cognito operations
    storage.ts          # AWS S3 operations
  stores/
    cartStore.ts        # Local cart state (Zustand)
amplify/                # AWS Amplify Gen 2 configuration
database/
  schema.sql           # PostgreSQL schema for RDS
```

Remember: **AWS ONLY** - no exceptions!