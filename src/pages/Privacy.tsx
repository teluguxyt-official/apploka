import LegalPage, { LegalSection } from '../components/LegalPage';
import { useSite } from '../data/listings';

export default function Privacy() {
  const { settings } = useSite();
  const name = settings.siteName;
  const contact = settings.contactEmail ? `by email at ${settings.contactEmail}` : 'through the contact or social links in the website footer';
  const sections: LegalSection[] = [
    { title: 'Who we are', body: [`${name} is a technology and software information website. It lists apps, games, products and articles, and links to third-party sources. This policy explains what information is collected when you use the website and how it is used.`] },
    { title: 'Information we collect', body: [
      'You can browse the website without creating an account. We do not ask visitors for their name, email address or phone number.',
      'To run the website we collect limited technical usage data: the pages you view, clicks on download, open and website buttons, the date and time of the visit, and a random anonymous identifier stored in your browser.',
      'If you submit a star rating, we store the rating, the item it relates to, the time, and the same anonymous browser identifier so that each browser can rate an item only once.',
    ] },
    { title: 'How we use information', body: ['We use this information to show view, download and rating counts, understand which content is useful, improve the website, and prevent duplicate or abusive ratings. We do not sell personal information, and we do not use it to build advertising profiles.'] },
    { title: 'Cookies and local storage', body: ['The website uses your browser\'s local storage to remember your theme preference (light or dark), whether you have seen the welcome notice, your anonymous identifier, and which items you have rated. You can clear these at any time in your browser settings. Clearing them resets these preferences.'] },
    { title: 'Service providers', body: ['Content, ratings and usage data are stored with Google Firebase, which processes data on our behalf under its own security and privacy terms. Administrators who sign in to the private admin area use Google Sign-In. Their name, email address and profile photo are stored only to manage access.'] },
    { title: 'Third-party websites', body: ['Many links lead to websites, app stores and services we do not own or control. When you leave this website, the privacy policy of that third party applies. Please review their policies before downloading software or sharing information.'] },
    { title: 'Data retention and security', body: ['We keep usage and rating data only as long as needed for the purposes above. Administrators may delete ratings or usage records. We use reasonable technical measures, including access rules that restrict who can read or change data. No online service can be guaranteed to be 100% secure.'] },
    { title: 'Children', body: ['This website is not directed at children under 13, and we do not knowingly collect personal information from them. Some content, such as investment-related information, is intended only for adults.'] },
    { title: 'Your choices', body: [`You can stop the collection of anonymous usage data by clearing your browser storage or by not using the website. For questions or requests about your data, contact us ${contact}.`] },
    { title: 'Changes to this policy', body: ['We may update this policy from time to time. The latest version will always be available on this page, with the date it was last updated.'] },
  ];
  return <LegalPage title="Privacy Policy" updated="September 30, 2026" other={{ to: '/disclaimer', label: 'Disclaimer' }}
    intro={`Your privacy matters to us. This policy describes, in plain language, what data ${name} collects, why, and the choices you have.`} sections={sections} />;
}
