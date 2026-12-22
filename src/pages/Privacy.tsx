import LegalPage, { LegalSection } from '../components/LegalPage';
import { useSite } from '../data/listings';

export default function Privacy() {
  const { settings } = useSite();
  const name = settings.siteName;
  const contact = settings.contactEmail ? `by email at ${settings.contactEmail}` : 'through the contact or social links in the website footer';
  const sections: LegalSection[] = [
    { title: 'Who we are', body: [`${name} is a technology and software information website. It lists apps, games, products and articles, and links to third-party sources. This policy explains, in plain language, what the website does and does not store.`] },
    { title: 'No accounts and no analytics', body: [
      'You can browse the whole website without creating an account. We do not ask visitors for a name, email address or phone number.',
      'We do not run analytics or advertising trackers of our own, we do not log your IP address, and we do not record which pages you visit, what you search for, or which buttons you click.',
      'Search runs entirely in your browser: the words you type are never sent to us.',
    ] },
    { title: 'What is stored in your browser', body: [
      'Your browser\'s local storage keeps only what the website needs to work the way you left it: your theme choice (light or dark), whether you have already seen the safety notice, and which items you have rated so you are not asked twice.',
      'You can clear this at any time in your browser settings. Clearing it simply resets those preferences.',
    ] },
    { title: 'Star ratings', body: [
      'If you choose to rate an item, the star value and a random anonymous identifier generated in your browser are saved with the item so each browser can rate it once. The identifier is not linked to your name, email, IP address or any other account.',
    ] },
    { title: 'Content delivery', body: [
      'Listings, articles, ratings and the site configuration are read from Google Firebase, which processes data on our behalf under its own security and privacy terms. Images on a listing may be loaded directly from the source that published them.',
      'Administrators who sign in to the private administration area use Google Sign-In. Their name, email address and profile photo are stored only to manage access to that area.',
    ] },
    { title: 'Third-party websites', body: [
      'Many links lead to websites, app stores and services we do not own or control. When you leave this website, the privacy policy of that third party applies. Please review their policies before downloading software or sharing information.',
    ] },
    { title: 'Security', body: [
      'The website is served over HTTPS with strict browser security policies, and the administration area is restricted to approved Google accounts with server-side access rules. No online service can be guaranteed to be completely secure, so please keep your own accounts protected.',
    ] },
    { title: 'Children', body: [
      'This website is not directed at children under 13, and we do not knowingly collect personal information from them. Some content, such as investment-related information, is intended only for adults.',
    ] },
    { title: 'Your choices and contact', body: [
      `Because we do not collect personal data, there is no profile to request or delete. You can still clear your browser storage at any time. For questions about privacy, contact us ${contact}.`,
    ] },
    { title: 'Changes to this policy', body: [
      'We may update this policy from time to time. The latest version will always be available on this page, with the date it was last updated.',
    ] },
  ];
  return (
    <LegalPage
      title="Privacy Policy"
      updated="December 22, 2026"
      other={[{ to: '/terms', label: 'Terms & Conditions' }, { to: '/disclaimer', label: 'Disclaimer' }]}
      intro={`Your privacy matters to us. ${name} does not track visitors: no analytics, no advertising profiles, no IP logging. This policy explains in plain language the little that is stored.`}
      sections={sections}
    />
  );
}
