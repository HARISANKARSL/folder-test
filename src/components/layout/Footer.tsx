import { useReligion } from "@/contexts/ReligionContext";
import { Religion } from "@/contexts/ReligionContext";
import { useState } from "react";
import LegalModal from "@/components/ui/LegalModal";
import CookieConsentModal from "@/components/ui/CookieConsentModal";
  import { version } from '../../../package.json';
// Religion-specific footer background colors
const RELIGION_FOOTER_STYLES: Record<Religion, {
  backgroundColor: string;
  textColor: string;
  separatorColor: string;
  linkHoverColor: string;
}> = {
  universal: {
    backgroundColor: 'linear-gradient(135deg, #f3f4f6 0%, #e5e7eb 100%)',
    textColor: '#374151',
    separatorColor: 'rgba(55, 65, 81, 0.2)',
    linkHoverColor: '#6b7280'
  },
  hindu: {
    backgroundColor: 'linear-gradient(135deg, #fff7ed 0%, #ffedd5 100%)',
    textColor: '#468b78',
    separatorColor: 'rgba(154, 52, 18, 0.2)',
    linkHoverColor: '#f97316'
  },
  muslim: {
    backgroundColor: 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)',
    textColor: '#166534',
    separatorColor: 'rgba(22, 101, 52, 0.2)',
    linkHoverColor: '#16a34a'
  },
  sikh: {
    backgroundColor: 'linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%)',
    textColor: '#1e40af',
    separatorColor: 'rgba(30, 64, 175, 0.2)',
    linkHoverColor: '#0284c7'
  },
  christian: {
    backgroundColor: 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)',
    textColor: '#1e293b',
    separatorColor: 'rgba(30, 41, 59, 0.2)',
    linkHoverColor: '#193f8f'
  },
  buddhist: {
    backgroundColor: 'linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%)',
    textColor: '#a16207',
    separatorColor: 'rgba(161, 98, 7, 0.2)',
    linkHoverColor: '#d97706'
  },
  jain: {
    backgroundColor: 'linear-gradient(135deg, #fef2f2 0%, #fecaca 100%)',
    textColor: '#991b1b',
    separatorColor: 'rgba(153, 27, 27, 0.2)',
    linkHoverColor: '#e11d48'
  },
  parsi: {
    backgroundColor: 'linear-gradient(135deg, #fef2f2 0%, #fee2e2 100%)',
    textColor: '#991b1b',
    separatorColor: 'rgba(153, 27, 27, 0.2)',
    linkHoverColor: '#dc2626'
  },
  tribal: {
    backgroundColor: 'linear-gradient(135deg, #fafafa 0%, #f4f4f5 100%)',
    textColor: '#52525b',
    separatorColor: 'rgba(82, 82, 91, 0.2)',
    linkHoverColor: '#71717a'
  },
  bahai: {
    backgroundColor: 'linear-gradient(135deg, #ecfeff 0%, #cffafe 100%)',
    textColor: '#155e75',
    separatorColor: 'rgba(21, 94, 117, 0.2)',
    linkHoverColor: '#0ea5e9'
  }
};

const Footer = () => {
  const { religion } = useReligion();
  const [legalModalOpen, setLegalModalOpen] = useState(false);
  const [legalModalType, setLegalModalType] = useState<'terms' | 'privacy'>('terms');
  const [cookieModalOpen, setCookieModalOpen] = useState(false);

  // Use religion from context, with fallback to localStorage, then universal
  const currentReligion = religion ||
    (localStorage.getItem('familya_religion') as Religion) ||
    'universal';

  const footerStyle = RELIGION_FOOTER_STYLES[currentReligion];

  const handleOpenPrivacy = () => {
    setLegalModalType('privacy');
    setLegalModalOpen(true);
  };

  const handleOpenTerms = () => {
    setLegalModalType('terms');
    setLegalModalOpen(true);
  };

  const handleOpenCookies = () => {
    setCookieModalOpen(true);
  };
  return (
    <footer
      className="w-full backdrop-blur bg-background/65 border-t border-border/20"
      style={{
        color: footerStyle.textColor,
        transition: 'all 0.3s ease'
      }}
    >
      <div className="container mx-auto px-4 py-3">
        <div
          className="flex flex-col sm:flex-row justify-between items-center text-sm"
          style={{
            color: `${footerStyle.textColor}99`,
            fontFamily: 'Inter',
            fontSize: '14px',
            lineHeight: '1.5'
          }}
        >
          {/* Left side: Copyright */}
          <div className="flex items-center mb-2 sm:mb-0">
            <p>&copy; 2025 FamilyaConnect. All rights reserved.</p>
            <>{version}</>
          </div>

          {/* Right side: Privacy links */}
          <div className="flex space-x-grid-md">
            <button
              onClick={handleOpenPrivacy}
              className="transition-colors hover:underline cursor-pointer bg-transparent border-none p-0"
              style={{ color: 'inherit' }}
              onMouseEnter={(e) => (e.target as HTMLElement).style.color = footerStyle.linkHoverColor}
              onMouseLeave={(e) => (e.target as HTMLElement).style.color = 'inherit'}
            >
              Privacy Policy
            </button>
            <button
              onClick={handleOpenTerms}
              className="transition-colors hover:underline cursor-pointer bg-transparent border-none p-0"
              style={{ color: 'inherit' }}
              onMouseEnter={(e) => (e.target as HTMLElement).style.color = footerStyle.linkHoverColor}
              onMouseLeave={(e) => (e.target as HTMLElement).style.color = 'inherit'}
            >
              Terms of Service
            </button>
            <button
              onClick={handleOpenCookies}
              className="transition-colors hover:underline cursor-pointer bg-transparent border-none p-0"
              style={{ color: 'inherit' }}
              onMouseEnter={(e) => (e.target as HTMLElement).style.color = footerStyle.linkHoverColor}
              onMouseLeave={(e) => (e.target as HTMLElement).style.color = 'inherit'}
            >
              Cookies
            </button>
          </div>
        </div>
      </div>

      {/* Modals */}
      <LegalModal
        isOpen={legalModalOpen}
        onClose={() => setLegalModalOpen(false)}
        type={legalModalType}
      />
      <CookieConsentModal
        isOpen={cookieModalOpen}
        onClose={() => setCookieModalOpen(false)}
      />
    </footer>
  );
};

export default Footer;
