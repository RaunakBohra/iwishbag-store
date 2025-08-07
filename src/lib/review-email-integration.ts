// Review Email Integration
// Handles automatic email sending for review-related events

import { emailService, type ReviewEmailData } from './email';
import { logInfo, logError } from './logger';
import type { ProductReview } from './reviews';

export class ReviewEmailService {
  /**
   * Send thank you email when user submits a review
   */
  static async sendReviewSubmittedEmail(
    review: ProductReview, 
    productName: string,
    productUrl: string,
    userEmail: string,
    userName?: string
  ): Promise<void> {
    try {
      const emailData: ReviewEmailData = {
        recipientEmail: userEmail,
        recipientName: userName,
        productName,
        productUrl,
        reviewTitle: review.title,
        rating: review.rating,
      };

      const result = await emailService.sendReviewSubmitted(emailData);
      
      if (result.success) {
        logInfo('Review submitted email sent', { 
          reviewId: review.id, 
          productName, 
          userEmail,
          rating: review.rating 
        });
      } else {
        logError(`Failed to send review submitted email: ${result.error}`, undefined, { 
          reviewId: review.id, 
          userEmail 
        });
      }
    } catch (error) {
      logError('Error sending review submitted email', error as Error, { 
        reviewId: review.id, 
        userEmail 
      });
    }
  }

  /**
   * Send email to admin when a review needs moderation
   */
  static async sendReviewModerationEmail(
    review: ProductReview,
    productName: string,
    userName?: string
  ): Promise<void> {
    try {
      const adminEmail = process.env.ADMIN_EMAIL || 'admin@iwishbag.com';
      
      const emailData = {
        recipientEmail: adminEmail,
        recipientName: 'Admin',
        subject: `New Review Needs Moderation - ${productName}`,
        body: `
A new review has been submitted and requires moderation:

Product: ${productName}
Rating: ${review.rating}/5 stars
Title: ${review.title}
Comment: ${review.comment}
Reviewer: ${userName || 'Anonymous'}
Review ID: ${review.id}
Submitted: ${new Date(review.createdAt).toLocaleString()}

Please review and approve/reject this review in the admin panel.
        `,
        htmlBody: `
<h3>New Review Needs Moderation</h3>
<p>A new review has been submitted and requires moderation:</p>
<ul>
  <li><strong>Product:</strong> ${productName}</li>
  <li><strong>Rating:</strong> ${'⭐'.repeat(review.rating)} (${review.rating}/5 stars)</li>
  <li><strong>Title:</strong> ${review.title}</li>
  <li><strong>Comment:</strong> ${review.comment}</li>
  <li><strong>Reviewer:</strong> ${userName || 'Anonymous'}</li>
  <li><strong>Review ID:</strong> ${review.id}</li>
  <li><strong>Submitted:</strong> ${new Date(review.createdAt).toLocaleString()}</li>
</ul>
<p>Please review and approve/reject this review in the admin panel.</p>
        `
      };

      const result = await emailService.sendPlainEmail(
        { email: adminEmail, name: 'Admin' },
        emailData.subject,
        emailData.body,
        emailData.htmlBody
      );
      
      if (result.success) {
        logInfo('Review moderation email sent to admin', { 
          reviewId: review.id, 
          productName 
        });
      } else {
        logError(`Failed to send review moderation email: ${result.error}`, undefined, { 
          reviewId: review.id 
        });
      }
    } catch (error) {
      logError('Error sending review moderation email', error as Error, { 
        reviewId: review.id 
      });
    }
  }

  /**
   * Send email when a review is approved
   */
  static async sendReviewApprovedEmail(
    review: ProductReview,
    productName: string,
    productUrl: string,
    userEmail: string,
    userName?: string
  ): Promise<void> {
    try {
      const emailData = {
        recipientEmail: userEmail,
        recipientName: userName,
        subject: 'Your Review Has Been Approved!',
        body: `
Hi ${userName || 'there'},

Great news! Your review for "${productName}" has been approved and is now live on our website.

Your Review:
Rating: ${review.rating}/5 stars
Title: ${review.title}
Comment: ${review.comment}

View your review: ${productUrl}#reviews

Thank you for sharing your experience with other customers!

Best regards,
The iwishBag Team
        `,
        htmlBody: `
<h3>Your Review Has Been Approved!</h3>
<p>Hi ${userName || 'there'},</p>
<p>Great news! Your review for "<strong>${productName}</strong>" has been approved and is now live on our website.</p>

<div style="border-left: 4px solid #10b981; padding-left: 15px; margin: 20px 0;">
  <h4>Your Review:</h4>
  <p><strong>Rating:</strong> ${'⭐'.repeat(review.rating)} (${review.rating}/5 stars)</p>
  <p><strong>Title:</strong> ${review.title}</p>
  <p><strong>Comment:</strong> ${review.comment}</p>
</div>

<p><a href="${productUrl}#reviews" style="color: #3b82f6;">View your review on the product page</a></p>

<p>Thank you for sharing your experience with other customers!</p>

<p>Best regards,<br>The iwishBag Team</p>
        `
      };

      const result = await emailService.sendPlainEmail(
        { email: userEmail, name: userName },
        emailData.subject,
        emailData.body,
        emailData.htmlBody
      );
      
      if (result.success) {
        logInfo('Review approved email sent', { 
          reviewId: review.id, 
          userEmail 
        });
      } else {
        logError(`Failed to send review approved email: ${result.error}`, undefined, { 
          reviewId: review.id, 
          userEmail 
        });
      }
    } catch (error) {
      logError('Error sending review approved email', error as Error, { 
        reviewId: review.id, 
        userEmail 
      });
    }
  }
}

// Utility functions for easy integration
export const sendReviewThankYouEmail = (
  review: ProductReview, 
  productName: string, 
  productUrl: string,
  userEmail: string, 
  userName?: string
) => ReviewEmailService.sendReviewSubmittedEmail(review, productName, productUrl, userEmail, userName);

export const notifyReviewForModeration = (
  review: ProductReview,
  productName: string,
  userName?: string
) => ReviewEmailService.sendReviewModerationEmail(review, productName, userName);

export const notifyReviewApproved = (
  review: ProductReview,
  productName: string,
  productUrl: string,
  userEmail: string,
  userName?: string
) => ReviewEmailService.sendReviewApprovedEmail(review, productName, productUrl, userEmail, userName);

// Integration hooks for review events
export const onReviewSubmitted = (
  review: ProductReview,
  productName: string,
  productUrl: string,
  userEmail: string,
  userName?: string,
  requiresModeration: boolean = false
) => {
  // Send thank you email to user
  ReviewEmailService.sendReviewSubmittedEmail(
    review, 
    productName, 
    productUrl, 
    userEmail, 
    userName
  ).catch((error) => {
    logError('Failed to send review submitted email', error, { reviewId: review.id });
  });

  // If review requires moderation, notify admin
  if (requiresModeration) {
    ReviewEmailService.sendReviewModerationEmail(
      review, 
      productName, 
      userName
    ).catch((error) => {
      logError('Failed to send review moderation email', error, { reviewId: review.id });
    });
  }
};

export const onReviewApproved = (
  review: ProductReview,
  productName: string,
  productUrl: string,
  userEmail: string,
  userName?: string
) => {
  // Send approval notification to user
  ReviewEmailService.sendReviewApprovedEmail(
    review, 
    productName, 
    productUrl, 
    userEmail, 
    userName
  ).catch((error) => {
    logError('Failed to send review approved email', error, { reviewId: review.id });
  });
};