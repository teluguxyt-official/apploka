import { Link } from 'react-router-dom';
import { AlertTriangle } from 'lucide-react';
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
    <section id="faq" className="section scroll-mt-20">
      <div className="grid gap-10 lg:grid-cols-[1fr_1.6fr] lg:gap-16">
        <Reveal>
          <p className="eyebrow">FAQ</p>
          <h2 className="section-title">Questions, answered.</h2>
          {contact && <p className="mt-4 text-muted-foreground">Can't find what you need? <a href={contact} target="_blank" rel="noreferrer" className="text-primary hover:underline">Get in touch</a>.</p>}
        </Reveal>
        <Accordion type="single" collapsible className="rounded-3xl border bg-card px-5 shadow-sm md:px-6">
          {faqs.map(([q, a], i) => (
            <AccordionItem key={q} value={`q${i}`} className={i === faqs.length - 1 ? 'border-b-0' : ''}>
              <AccordionTrigger className="py-5 text-left text-[15px] font-medium hover:no-underline">{q}</AccordionTrigger>
              <AccordionContent className="pb-5 text-sm leading-relaxed text-muted-foreground">{a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}

export function DisclaimerCallout() {
  return (
    <section className="mx-auto max-w-6xl px-5 pb-20 md:px-8">
      <Reveal>
        <div className="flex flex-col gap-4 rounded-3xl border border-amber-500/30 bg-amber-500/5 p-6 sm:flex-row sm:items-center md:p-8">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-amber-500/15"><AlertTriangle className="h-5 w-5 text-amber-600 dark:text-amber-400" /></div>
          <div className="flex-1">
            <p className="font-semibold">Informational content only</p>
            <p className="mt-1 text-sm text-muted-foreground">Prediction and investment-related tools are not financial advice and don't guarantee any result. Some content is for users aged 18+. Third-party downloads are used at your own risk.</p>
          </div>
          <Link to="/disclaimer" className="inline-flex h-10 shrink-0 items-center justify-center rounded-full border bg-card px-5 text-sm font-medium hover:bg-muted">Read disclaimer</Link>
        </div>
      </Reveal>
    </section>
  );
}
