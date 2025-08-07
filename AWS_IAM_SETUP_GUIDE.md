# AWS IAM Setup Guide for CloudFront Access

## Option 1: Create New IAM User with CloudFront Permissions

### Step 1: Login to AWS Console
- Go to https://console.aws.amazon.com/iam/
- Login with your main AWS account (root or admin user)

### Step 2: Create New IAM User
1. Navigate to **IAM > Users > Create User**
2. **User name**: `iwishbag-cloudfront-admin`
3. **Select AWS access type**: ✅ Programmatic access
4. Click **Next: Permissions**

### Step 3: Attach Policies
Attach these managed policies:
- ✅ **CloudFrontFullAccess**
- ✅ **AmazonS3FullAccess** 
- ✅ **IAMReadOnlyAccess** (for checking permissions)
- ✅ **AWSCertificateManagerFullAccess** (for SSL certificates)

### Step 4: Get Access Keys
1. Complete user creation
2. **Download the CSV file** with Access Key ID and Secret Access Key
3. **Copy the credentials** to update our local AWS CLI

### Step 5: Update Local AWS Credentials
Run this command and enter the new credentials:
```bash
aws configure --profile cloudfront-admin
```

Or update the existing profile:
```bash
aws configure
# Enter new Access Key ID
# Enter new Secret Access Key  
# Region: ap-southeast-1
# Output format: json
```

## Option 2: Add Permissions to Existing User

### Step 1: Find Current User
- Go to **IAM > Users**
- Find user: `iwishbag-ses`

### Step 2: Add CloudFront Policy
1. Click on the user
2. Go to **Permissions** tab
3. Click **Add permissions > Attach existing policies**
4. Search and select: **CloudFrontFullAccess**
5. Click **Add permissions**

## Option 3: Create Custom Policy (Minimal Permissions)
If you prefer minimal permissions, create a custom policy:

```json
{
    "Version": "2012-10-17",
    "Statement": [
        {
            "Effect": "Allow",
            "Action": [
                "cloudfront:CreateDistribution",
                "cloudfront:GetDistribution", 
                "cloudfront:UpdateDistribution",
                "cloudfront:ListDistributions",
                "s3:GetBucketLocation",
                "s3:ListBucket",
                "acm:ListCertificates"
            ],
            "Resource": "*"
        }
    ]
}
```

## Once Setup is Complete
Send me the new AWS credentials or confirm you've updated the existing user, then I can:

1. ✅ Create CloudFront distribution
2. ✅ Configure custom domain with SSL
3. ✅ Set up professional CDN caching
4. ✅ Complete the AWS infrastructure for SES approval

## Security Note
- Create the user with **minimum required permissions**
- **Delete or deactivate** the user after setup is complete
- Consider using **temporary credentials** with AWS STS if available