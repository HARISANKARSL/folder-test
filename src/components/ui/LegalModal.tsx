import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './dialog';
import { ScrollArea } from './scroll-area';
import { Button } from './button';
import { X } from 'lucide-react';

interface LegalModalProps {
  isOpen: boolean;
  onClose: () => void;
  type: 'terms' | 'privacy';
}

const LegalModal: React.FC<LegalModalProps> = ({ isOpen, onClose, type }) => {
  const termsContent = `Terms of Service
Effective Date: 01-07-2025
Welcome to FamilyaConnect. These Terms of Service ("Terms") govern your use of the FamilyaConnect platform, including its mobile and web applications, and all services, features and tools provided therein (collectively, the "Service"). By accessing or using the Service, you agree to be bound by these Terms.
If you do not agree to these Terms, please do not use the Service.

1. Eligibility
To use the Service, you must:
Be at least 18 years old (or the age of majority in your jurisdiction).

Have the legal capacity to enter into a binding agreement.

Agree to comply with all local, national, and international laws and regulations.

2. Scope of Services
FamilyaConnect is a digital platform that enables users to:
Explore their ancestry and family trees.

Digitally preserve family rituals, media, documents, and oral history.

Celebrate culture through ritual bookings, community stories, and intergenerational contributions.

Interact with authorized Pandits, Churches, and Service Providers for religious, genealogical, and cultural services.

Access to some features may be role-based (e.g. Yajman, Pandit, Church Officer, Admin, or Service Provider).

3. User Responsibilities
By using FamilyaConnect, you agree:
Not to impersonate others, submit false information, or upload forged or unlawful records.

To treat cultural and religious data with sensitivity, respect, and truthfulness.

To safeguard your login credentials and not share access with unauthorized individuals.

To refrain from posting or uploading any content that is defamatory, offensive, unlawful, or infringes on third-party rights.

4. Content Ownership & Licensing
You retain ownership of any content (e.g., stories, media, documents, rituals) you upload to the platform. However, by uploading, you grant FamilyaConnect a worldwide, non-exclusive, royalty-free license to use, host, reproduce, and display such content strictly for platform-related purposes, including:
Linking to family trees.

Creating shared vaults and legacy timelines.

Enabling cultural research and spiritual continuity (if you opt-in).

Sensitive or personal content can be shared privately or publicly based on user-selected visibility settings.

5. Privacy and Data Security
Your privacy is important to us. Please review our Privacy Policy to understand how we collect, use, and protect your data. We comply with applicable data protection laws including GDPR, DPDP India Act, and related spiritual record management norms.
Users may request data deletion or export at any time from their profile settings.

6. Payments and Bookings
Some services on FamilyaConnect (e.g. ritual bookings, premium heritage tools) may require payment. All payments are processed through third-party gateways such as Razorpay, UPI, or Stripe.
By making a booking or payment, you agree to the terms of the specific service provider and acknowledge that FamilyaConnect facilitates but does not perform these rituals or services directly.

7. Account Suspension or Termination
FamilyaConnect reserves the right to suspend or terminate your access if:
You violate these Terms or applicable laws.

You misuse cultural data or attempt to defame communities.

You upload AI-generated or synthetic content disguised as authentic records, unless declared and approved for research.

In case of termination, your content may be archived or deleted in accordance with our data retention policy.

8. Community Guidelines
We are a cultural and spiritual platform rooted in respect, truth, and remembrance. We expect every user to:
Acknowledge religious diversity.

Avoid hate speech or communal provocation.

Maintain the dignity of ancestral records and sacred services.

Violations may result in content moderation or permanent removal from the platform.

9. Modifications to the Service
We may update the Service, features, or these Terms from time to time. Material changes will be notified via email or platform banner, and continued use constitutes acceptance of the updated Terms.

10. Disclaimer and Limitation of Liability
The platform is provided "as is" without warranties of any kind.

FamilyaConnect is not responsible for any inaccuracies in historical or user-contributed content.

We do not guarantee the performance of third-party service providers (e.g. Pandits, Churches, Travel partners).

In no event will FamilyaConnect or its parent company (SBL Knowledge Services Ltd.) be liable for indirect, incidental, or consequential damages.

11. Governing Law & Dispute Resolution
These Terms are governed by the laws of India. Any disputes shall be resolved via arbitration seated in Bangalore, India under the Arbitration and Conciliation Act, 1996.

12. Contact
For any questions or legal concerns, write to:
 Legal Officer
 SBL Knowledge Services Ltd.
 4th Floor, Lewis Tech park, 18, Nandi Durga Rd, Nandi Durga Road Extension, Benson Town, Bengaluru, Karnataka 560046
 Email: legal@familyaconnect.com`;

  const privacyContent = `Privacy Policy
Effective Date: 01-07-2025
FamilyaConnect ("we", "our", or "us") is committed to safeguarding your privacy and honoring the sacredness of your personal, cultural, and spiritual data. This Privacy Policy explains how we collect, use, store, and protect your information when you use the FamilyaConnect platform (including our web and mobile applications).
By accessing or using the Service, you agree to this Privacy Policy.

1. Information We Collect
We collect the following categories of data to provide, personalize, and improve your experience on FamilyaConnect:
A. Personal Information
Name, email, phone number, date of birth

Caste, Gotra, denomination, and spiritual lineage (only when explicitly provided)

Family member details and relationship data

B. Uploaded Media
Photos, videos, documents, audio clips, ritual certificates

Story contributions, testimonies, and vault content

C. Ritual & Service Information
Rituals booked, dates, Pandit/Church selected, services added

Payment confirmation and history

D. Technical Data
Device information, browser type, IP address, location (if permitted)

Usage logs, session times, crash reports

2. How We Use Your Information
We use your data only for purposes that align with your spiritual journey, cultural preservation, and product functionality.
Purpose          Use Case Examples
Service Delivery    Build family tree, show rituals, issue certificates
Cultural Preservation    Store oral stories, link rituals to heritage vault
Personalization    Recommend rituals, show relevant stories or priests
Platform Security    Detect fraud, abuse, unauthorized access
Research (With Consent Only)    Train AI to identify lineage connections, suggest rituals
Communication    Notify you about events, updates, booking confirmations

3. Legal Basis (Why We Are Allowed to Use Your Data)
Depending on your jurisdiction, we rely on one or more of the following grounds:
Consent: You provide data willingly (e.g. adding family stories or photos)

Contractual necessity: For fulfilling bookings and digital services

Legitimate interest: To improve platform experience and prevent fraud

Legal obligation: As required by local laws or law enforcement

4. Who We Share Your Data With
We do not sell your personal data. We only share your information under the following circumstances:
Shared With          Reason
Pandits / Churches    To fulfil your ritual bookings or verify records
Internal Admins    For platform maintenance and quality control
Service Providers    Travel, streaming, food or stay (if booked)
Legal Authorities    If mandated under law or order
AI Engines (Optional)    With your consent, for family tree suggestions

5. How You Can Control Your Data
FamilyaConnect gives you full control over your spiritual and personal legacy.
You can:
Edit or delete family members or stories from your tree

Set privacy levels for vault items (Private, Family Circle, Public)

Withdraw consent or delete your account anytime from Settings

Request data export in machine-readable format

6. Data Retention
We retain your data as long as your account is active and for a limited time after deletion for:
Verification

Reconnection with legacy records

Legal obligations

All data scheduled for deletion is purged within 90 days of request.

7. Children's Privacy
FamilyaConnect is not intended for use by individuals under 13 without parental consent. If we learn that we've collected personal data from a child without appropriate consent, we will delete it promptly.

8. Security Practices
We implement strict physical, technical, and administrative safeguards:
End-to-end encrypted uploads

Secure role-based access control

2FA for sensitive logins (Admin, Pandit)

Daily backups and disaster recovery protocols

However, no system is 100% secure. Please protect your login credentials and report suspicious activity immediately.

9. International Data Transfers
If you access FamilyaConnect from outside India, your data may be processed in India where our servers are located. We apply appropriate safeguards as per GDPR, DPDP India, and local compliance norms.

10. Changes to This Policy
We may revise this Privacy Policy from time to time. Material updates will be notified via email or banner alerts. Continued use of the platform after changes implies acceptance.

11. Contact Us
For any questions, access requests, or complaints:
Privacy Officer
 SBL Knowledge Services Ltd.
4th Floor, Lewis Tech park, 18, Nandi Durga Rd, Nandi Durga Road Extension, Benson Town, Bengaluru, Karnataka 560046
 Email: privacy@familyaconnect.com`;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] p-0">
        <DialogHeader className="px-6 py-4 border-b">
          <div className="flex items-center justify-between">
            <DialogTitle className="text-xl font-semibold">
              {type === 'terms' ? 'Terms of Service' : 'Privacy Policy'}
            </DialogTitle>
            
          </div>
        </DialogHeader>
        <ScrollArea className="h-[70vh] px-6 py-4">
          <div className="prose prose-sm max-w-none">
            <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed">
              {type === 'terms' ? termsContent : privacyContent}
            </pre>
          </div>
        </ScrollArea>
        <div className="px-6 py-4 border-t bg-muted/30">
          <Button onClick={onClose} className="w-full">
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default LegalModal;