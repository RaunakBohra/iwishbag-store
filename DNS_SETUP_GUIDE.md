# DNS Setup Guide for iwishbag.store

## Current Status
✅ **AWS S3 Website Deployed**: Your e-commerce platform is live at:
```
http://iwishbag-store-website.s3-website.ap-southeast-1.amazonaws.com
```

## Manual DNS Configuration Required

### Option 1: CNAME Record (Recommended)
Login to your Cloudflare dashboard and add this CNAME record:

```
Type: CNAME
Name: @ (or iwishbag.store)
Content: iwishbag-store-website.s3-website.ap-southeast-1.amazonaws.com
TTL: Auto
```

### Option 2: A Record with IP (Alternative)
If CNAME doesn't work, you can use the A record:

```
Type: A 
Name: @ (or iwishbag.store)
Content: [S3 Website IP - needs to be resolved]
TTL: Auto
```

## SSL/HTTPS Setup
After DNS propagates, you may want to:
1. Enable Cloudflare's "Full (strict)" SSL mode
2. Add an SSL certificate for HTTPS access
3. Set up redirects from HTTP to HTTPS

## Verification
After DNS updates (takes 5-15 minutes), verify at:
```
https://iwishbag.store
```

## For AWS SES Production Access
Once the domain is live, you can reference:
- **Live E-commerce Platform**: https://iwishbag.store  
- **Professional AWS Infrastructure**: S3 + (Future CloudFront)
- **Legitimate Business Operations**: Product catalog, admin panel, order management