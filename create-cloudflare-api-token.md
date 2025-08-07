# 🔑 Create Cloudflare API Token for DNS Management

## Alternative: API Token Approach

If you prefer automated DNS setup, create a custom API token:

### **Step 1: Create API Token**
1. Go to: https://dash.cloudflare.com/profile/api-tokens
2. Click **Create Token**
3. Use **Custom token** template

### **Step 2: Token Permissions**
- **Permissions**: 
  - Zone : Zone : Read
  - Zone : DNS : Edit
- **Zone Resources**: 
  - Include : Specific zone : iwishbag.store
- **Client IP Address Filtering**: (leave blank)
- **TTL**: (leave blank for no expiry)

### **Step 3: Copy Token**
- Click **Continue to summary**
- Click **Create Token**
- **Copy the token** (starts with something like `1234567890abcdef...`)

### **Step 4: Share Token**
Send me the API token and I'll configure the DNS automatically:

```bash
# I'll run this command with your token:
curl -X POST "https://api.cloudflare.com/client/v4/zones/2cd502a70fa04ec1619df21d7eb5e17c/dns_records" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -H "Content-Type: application/json" \
  --data '{
    "type": "CNAME",
    "name": "@", 
    "content": "d1xtifpqw9nchb.cloudfront.net",
    "proxied": false
  }'
```

## 🚀 Choose Your Approach:

**Option 1**: Manual DNS setup (5 minutes, zero risk)
**Option 2**: API token setup (2 minutes, requires token creation)

Both achieve the same result: iwishbag.store → AWS CloudFront → Your e-commerce platform!