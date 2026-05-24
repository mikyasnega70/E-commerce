import React from 'react'
import { Shield } from 'lucide-react'

const sections = [
  {
    title: '1. Information We Collect',
    content: `We collect information you provide directly to us when you create an account, set up a store, make a purchase, or contact us for support. This includes:

• Account information: name, email address, and password
• Store information: store name, description, product listings, and images
• Transaction data: purchase history, payment method details (we never store full card numbers), and shipping addresses
• Communications: messages you send to us or other users through our platform
• Usage data: pages visited, features used, and time spent on the platform`
  },
  {
    title: '2. How We Use Your Information',
    content: `We use the information we collect to:

• Provide, maintain, and improve our services
• Process transactions and send related information including purchase confirmations and invoices
• Send promotional communications (you can opt out at any time)
• Respond to your comments, questions, and customer service requests
• Monitor and analyze trends, usage, and activities in connection with our services
• Detect, investigate, and prevent fraudulent transactions and other illegal activities`
  },
  {
    title: '3. Sharing of Information',
    content: `We do not sell, trade, or rent your personal information to third parties. We may share your information in the following circumstances:

• With vendors and service providers who perform services on our behalf (payment processors, hosting providers, analytics services)
• With other users as necessary to facilitate transactions (e.g., sharing your shipping address with a seller)
• In response to a legal request if we believe disclosure is required by law
• In connection with a merger, acquisition, or sale of all or a portion of our assets`
  },
  {
    title: '4. Data Security',
    content: `We take reasonable measures to help protect your personal information from loss, theft, misuse, unauthorized access, disclosure, alteration, and destruction. All data is encrypted in transit using SSL/TLS. Payment information is processed through PCI-DSS compliant payment processors and we never store full credit card numbers on our servers.`
  },
  {
    title: '5. Cookies',
    content: `We use cookies and similar tracking technologies to track activity on our platform and hold certain information. Cookies are files with a small amount of data which may include an anonymous unique identifier.

You can instruct your browser to refuse all cookies or to indicate when a cookie is being sent. However, if you do not accept cookies, you may not be able to use some portions of our service.`
  },
  {
    title: '6. Your Rights & Choices',
    content: `You have the following rights regarding your personal data:

• Access: You can request a copy of the personal data we hold about you
• Correction: You can ask us to correct inaccurate or incomplete data
• Deletion: You can request that we delete your personal data, subject to certain exceptions
• Portability: You can request a machine-readable copy of your data
• Opt-out: You can unsubscribe from marketing emails at any time using the link in the email

To exercise any of these rights, contact us at privacy@shophub.com`
  },
  {
    title: '7. Children\'s Privacy',
    content: `Our service is not directed to children under the age of 13. We do not knowingly collect personal information from children under 13. If we become aware that a child under 13 has provided us with personal information, we will take steps to delete such information.`
  },
  {
    title: '8. Changes to This Policy',
    content: `We may update this Privacy Policy from time to time. We will notify you of any changes by posting the new policy on this page and updating the "Last Updated" date. You are advised to review this Privacy Policy periodically for any changes.`
  },
  {
    title: '9. Contact Us',
    content: `If you have any questions about this Privacy Policy, please contact us at:

ShopHub Inc.
123 Commerce Ave, New York, NY 10001
Email: privacy@shophub.com
Phone: +1 (800) 123-4567`
  },
]

export default function PrivacyPolicy() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="text-center mb-10">
        <div className="flex justify-center mb-3">
          <div className="bg-primary/10 p-3 rounded-full">
            <Shield size={32} className="text-primary" />
          </div>
        </div>
        <h1 className="text-3xl font-bold mb-2">Privacy Policy</h1>
        <p className="text-gray-500 text-sm">Last updated: April 5, 2026</p>
        <p className="text-gray-500 mt-3 max-w-xl mx-auto">
          At ShopHub, your privacy matters. This policy explains what data we collect, how we use it, and the choices you have.
        </p>
      </div>

      <div className="space-y-6">
        {sections.map((section, i) => (
          <div key={i} className="card p-6">
            <h2 className="font-semibold text-base mb-3 text-gray-800">{section.title}</h2>
            <p className="text-sm text-gray-500 whitespace-pre-line leading-relaxed">{section.content}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
