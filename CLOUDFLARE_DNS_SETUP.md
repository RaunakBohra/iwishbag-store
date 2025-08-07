# 🌐 Cloudflare DNS Configuration Guide

## Manual DNS Setup Required

Since the API token has limited permissions, please manually configure the DNS record:

### **Step 1: Login to Cloudflare Dashboard**
Go to: https://dash.cloudflare.com/

### **Step 2: Select iwishbag.store Domain**
Click on your `iwishbag.store` domain

### **Step 3: Go to DNS Records**
Navigate to **DNS > Records**

### **Step 4: Update/Add CNAME Record**

**If iwishbag.store record exists:**
- Click **Edit** on the existing record
- Update the **Content** to: `d1xtifpqw9nchb.cloudfront.net`
- Set **Proxy status**: DNS only (gray cloud ☁️)
- Click **Save**

**If no iwishbag.store record exists:**
- Click **Add record**
- **Type**: CNAME
- **Name**: @ (or leave blank for root domain)
- **Content**: `d1xtifpqw9nchb.cloudfront.net`
- **Proxy status**: DNS only (gray cloud ☁️)
- **TTL**: Auto
- Click **Save**

### **Step 5: Also Add www Subdomain (Optional)**
- **Type**: CNAME
- **Name**: www
- **Content**: `d1xtifpqw9nchb.cloudfront.net`
- **Proxy status**: DNS only (gray cloud ☁️)
- Click **Save**

## ⚠️ Important Settings

- **Proxy Status**: Must be **DNS only (gray cloud)** ☁️
- **Do NOT use orange cloud** 🟠 as it will proxy through Cloudflare instead of AWS CloudFront
- **Content**: `d1xtifpqw9nchb.cloudfront.net` (CloudFront domain)

## 🕐 DNS Propagation

- Changes take **5-15 minutes** to propagate
- Test with: `nslookup iwishbag.store` or `dig iwishbag.store`

## ✅ Verification

Once DNS propagates, your website will be accessible at:
- https://iwishbag.store
- https://www.iwishbag.store (if configured)

Both will serve your professional e-commerce platform through AWS CloudFront!

## 🎯 Next: AWS SES Production Access Application

With your complete AWS infrastructure live at iwishbag.store, you can apply for SES production access with strong evidence of legitimate business operations.