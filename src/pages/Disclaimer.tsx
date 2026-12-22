import LegalPage, { LegalSection } from '../components/LegalPage';
import { openDisclaimer } from '../components/DisclaimerModal';
import { useSite } from '../data/listings';

export default function Disclaimer() {
  const { settings } = useSite();
  const name = settings.siteName;
  const sections: LegalSection[] = [
    { title: 'Informational and educational purposes only', body: [`All content on ${name}, including app and software reviews, product information, articles, videos and any investment-related information, is provided for general informational and educational purposes only.`] },
    { title: 'Not financial or investment advice', body: [
      'Nothing on this website is financial, investment, trading, tax or legal advice, and nothing here is a recommendation to buy, sell or hold any asset, security, cryptocurrency or financial product.',
      'Investing involves risk, including the possible loss of your capital. Past performance does not indicate future results. We do not promise profits, returns or risk-free outcomes.',
    ] },
    { title: 'Do your own research', body: ['Always do your own independent research and consider speaking with a qualified, licensed financial professional before making any financial or investment decision. Any decision you make is your own responsibility.'] },
    { title: 'No liability for losses', body: [`${name} and its creators are not responsible for any loss, damage or consequence arising from decisions made or actions taken based on information on this website, to the fullest extent permitted by law.`] },
    { title: 'Accuracy of information', body: ['We try to keep information accurate and up to date, but software versions, prices, features, ratings and availability can change without notice. We make no guarantee about the completeness, accuracy or reliability of any content.'] },
    { title: 'Third-party software, downloads and links', body: [
      'We do not host app, game or software files. Download, open and website buttons lead to third-party sources we do not own or control.',
      'Please check the source, reviews and requested permissions, and scan files before installing. You install and use third-party software at your own risk. Their terms and privacy policies apply.',
    ] },
    { title: 'Ratings and opinions', body: ['Star ratings reflect visitor opinions or editorial estimates. They are not endorsements or guarantees of quality, safety or performance.'] },
    { title: 'Affiliations and trademarks', body: ['Some links may be affiliate or partner links. Product names, logos and trademarks belong to their respective owners and are used only for identification. Their use does not imply endorsement.'] },
    { title: 'Age and local laws', body: ['Some content, including investment-related information, is intended only for adults (18+ or the legal age in your region). You are responsible for making sure your use of any content, software or service follows the laws of your country.'] },
    { title: 'Changes', body: ['We may update this disclaimer at any time. By continuing to use the website, you accept the current version.'] },
  ];
  return (
    <>
      <LegalPage title="Disclaimer" updated="September 30, 2026" other={{ to: '/privacy', label: 'Privacy Policy' }} sections={sections}
        intro={`${name} is an IT and software-focused website. Please read this disclaimer carefully before using the information, links or downloads on this site.`} />
      <div className="mx-auto -mt-8 max-w-3xl px-5 pb-14 md:px-8">
        <button onClick={openDisclaimer} className="h-11 rounded-full border bg-card px-6 text-sm font-medium hover:bg-muted">View the welcome notice again</button>
      </div>
    </>
  );
}
