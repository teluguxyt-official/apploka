import { Link } from 'react-router-dom';
import { ArrowUpRight } from '@/components/icons';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import Reveal from './Reveal';
import { useSite } from '../data/listings';

const faqs = [
  ['What is App Loka?', 'It\'s the companion website to the App Loka YouTube channel: a curated library of apps, games, products and blog posts, with the right links in one place.'],
  ['How are apps, games and products added?', 'Our team adds and reviews every listing before it goes live. New items appear on the site automatically once they are published.'],
  ['How do downloads work?', 'When an item has a direct download link, you\'ll see a Download button. It opens the official or original source in a new tab. We don\'t host the files ourselves.'],
  ['How do preview and play links work?', 'Some games and web apps can be tried in the browser. If a play or preview link exists, you\'ll see an Open, Play or Preview button. No button means no link is available yet.'],
  ['Does the platform guarantee results?', 'No. Nothing on this site guarantees profits, returns, wins or accurate predictions. Prediction tools show information and estimates only.'],
  ['What should I know about prediction or investment content?', 'It is for information and entertainment only. It is not financial advice. Markets and outcomes are uncertain, so understand the risks and make your own decisions. Some content is meant for users aged 18+.'],
  ['Do I need an account?', 'No. You can browse, search and download without signing up.'],
  ['How can I contact the platform?', 'Use the contact and social links in the footer.'],
];

export function FAQ() {
  const { settings } = useSite();
  const contact = settings.telegram || settings.youtube || (settings.contactEmail && `mailto:${settings.contactEmail}`);
  return (
    <section id="faq" className="section scroll-mt-20 border-t border-foreground/[0.06]">
      <div className="grid gap-10 lg:grid-cols-[1fr_1.6fr] lg:gap-20">
        <Reveal>
          <p className="eyebrow">FAQ</p>
          <h2 className="section-title">Questions, answered.</h2>
          {contact && <p className="mt-5 text-muted-foreground">Can't find what you need? <a href={contact} target="_blank" rel="noreferrer" className="text-primary hover:underline">Get in touch</a>.</p>}
        </Reveal>
        <Accordion type="single" collapsible className="border-t border-foreground/[0.08]">
          {faqs.map(([q, a], i) => (
            <AccordionItem key={q} value={`q${i}`} className="border-b border-foreground/[0.08]">
              <AccordionTrigger className="py-5 text-left text-[15px] font-medium hover:text-primary hover:no-underline">{q}</AccordionTrigger>
              <AccordionContent className="pb-5 text-sm leading-relaxed text-muted-foreground">{a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}

export function DisclaimerCallout() {
  const links = [
    { to: '/terms', label: 'Terms & Conditions', desc: 'The rules for using this site, and why every link opens a third-party source.' },
    { to: '/disclaimer', label: 'Disclaimer', desc: 'We do not host or operate the apps and games listed. Information only — you decide.' },
    { to: '/privacy', label: 'Privacy Policy', desc: 'No analytics, no advertising profiles, no IP logging.' },
  ];
  return (
    <section className="mx-auto max-w-6xl px-5 pb-20 md:px-8">
      <Reveal>
        <div className="card overflow-hidden rounded-3xl">
          <div className="grid gap-8 p-7 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] md:gap-14 md:p-10">
            <div>
              <p className="eyebrow">Information centre</p>
              <h2 className="mt-3 text-2xl font-semibold tracking-tight md:text-[32px] md:leading-[1.1]">Know what you are opening.</h2>
              <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted-foreground">
                App Loka is an information catalogue. We do not host files or operate the apps and games listed — every download, install or play happens on the third-party site that provides it. Prediction and investment-related content is for information only, never financial advice.
              </p>
            </div>
            <div className="flex flex-col">
              {links.map((l) => (
                <Link key={l.to} to={l.to} className="group flex items-start gap-4 border-t border-foreground/[0.08] py-4 transition-colors first:border-t-0 first:pt-0 hover:text-primary">
                  <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-foreground/10 text-foreground/50 transition-colors group-hover:border-primary group-hover:text-primary">
                    <ArrowUpRight weight="bold" className="h-3.5 w-3.5" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[15px] font-medium tracking-tight text-foreground transition-colors group-hover:text-primary">{l.label}</span>
                    <span className="mt-0.5 block text-[13px] leading-relaxed text-muted-foreground">{l.desc}</span>
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
