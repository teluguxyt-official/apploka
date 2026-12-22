import LegalPage, { LegalSection } from '../components/LegalPage';
import { useSite } from '../data/listings';

export default function Terms() {
  const { settings } = useSite();
  const name = settings.siteName;
  const contact = settings.contactEmail ? ` at ${settings.contactEmail}` : ' through our social channels';

  const sections: LegalSection[] = [
    { title: 'Acceptance of these terms', body: [
      `By opening, browsing or using ${name} (the "website"), you agree to these Terms & Conditions together with our Privacy Policy and Disclaimer. If you do not agree with any part of them, please stop using the website.`,
    ] },
    { title: 'What this website is', body: [
      `${name} is a catalogue and companion site for our video channel. We list apps, games, products and guides that we talk about or review, so you can find the official source of something you saw in a video.`,
      'We do not host, upload, publish, sell or operate any app, game, software, file or service that is listed here. Every listing is an entry of information that points to a third-party source.',
    ] },
    { title: 'Information only — your decision', body: [
      'Everything on the website is published for general information and educational purposes only. A listing is not a recommendation to install, buy, play, subscribe to or invest in anything.',
      'Games and apps are listed so you can learn what they are and decide for yourself. We do not make any app or game available, do not run any game, and do not control what you find at the other end of a link.',
      'Before you install, open, play or buy anything, check the source, the developer, the permissions requested, the price and the terms of that third party. You decide, and you take the action at your own discretion.',
    ] },
    { title: 'Third-party links and downloads', body: [
      'Download, open, play and website buttons only open a link that a third party provides. Those websites, app stores and services are not ours and are not under our control.',
      'Once you leave the website, the terms and privacy policy of that third party apply. We are not responsible for its content, availability, downloads, updates, security, purchases or disputes.',
    ] },
    { title: 'Prediction and investment-related content', body: [
      'Any prediction, trading or investment-related information on the website is provided for information and entertainment only. It is not financial, investment, trading, tax or legal advice, and it is not a solicitation to buy, sell or hold any asset.',
      'Such content is intended for adults (18 years or older). No result, return or profit is guaranteed. Losses and gains from any decision you make are your own responsibility.',
    ] },
    { title: 'Ratings, comments and submissions', body: [
      'Star ratings reflect visitor votes or editorial estimates. They are opinions, not a guarantee of quality, safety or performance, and we may adjust or remove a rating that appears manipulated or abusive.',
      'If you submit a rating or any other content, you confirm it is your own and that it is not unlawful or misleading. You give us permission to display that content on the website.',
    ] },
    { title: 'Acceptable use', body: [
      'Use the website as a normal visitor. You agree not to scrape it at scale, automate bulk requests, attempt to access the private administration area, probe or overload the site, inject code, or use it in any way that could harm it or other visitors.',
      'We may block, rate-limit or restrict any request or visitor that violates these terms, without notice.',
    ] },
    { title: 'Intellectual property', body: [
      'Names, logos, icons, screenshots and trademarks of third-party products belong to their respective owners and appear only to identify and describe them. Their appearance does not mean endorsement or affiliation.',
      `The website's own layout, copy and original graphics belong to ${name} and may not be copied for commercial use without permission.`,
    ] },
    { title: 'Availability and changes', body: [
      'We may add, edit, hide or remove any listing, article or feature at any time and without notice. The website is provided on an "as is" and "as available" basis; we do not guarantee uninterrupted or error-free access.',
    ] },
    { title: 'Disclaimer and limitation of liability', body: [
      `To the fullest extent permitted by law, ${name} and its team are not liable for any direct, indirect or consequential loss or damage arising from your use of the website, from any information on it, or from any third party you reach through it — including loss of data, device damage or financial loss.`,
      'You use the website, and everything it links to, at your own risk.',
    ] },
    { title: 'Indemnity', body: [
      'You agree to hold the website and its team harmless from any claim or loss that results from your breach of these terms or your misuse of the website or a third-party link.',
    ] },
    { title: 'Governing law', body: [
      'These terms are governed by the laws that apply where the website operator is based. If any part of these terms is found unenforceable, the remaining parts stay in force.',
    ] },
    { title: 'Changes to these terms', body: [
      'We may update these terms as the website grows. The version shown on this page (with its "last updated" date) is the one that applies. Continuing to use the website after a change means you accept it.',
    ] },
    { title: 'Contact', body: [
      `Questions about these terms, a listing, or a request to remove content can be sent to us${contact}.`,
    ] },
  ];

  return (
    <LegalPage
      title="Terms & Conditions"
      intro={`These terms set out the rules for using ${name}. In short: we share information, you make the decision, and every install, download or purchase happens on a third-party site under their terms.`}
      updated="December 22, 2026"
      sections={sections}
      other={[{ to: '/privacy', label: 'Privacy Policy' }, { to: '/disclaimer', label: 'Disclaimer' }]}
    />
  );
}
