import type { ServicesPage } from '@/lib/services-schema';

// The services page's plain sections (components/services/ServicesView.tsx puts them in order).
// Server-rendered; every word comes from the content file.

export function Offers({ offers }: { offers: ServicesPage['offers'] }) {
  return (
    <section className="services-section" aria-labelledby="offers-title">
      <h2 id="offers-title">{offers.heading}</h2>
      <div className="offer-grid">
        {offers.items.map((offer) => (
          <article key={offer.id} className="offer" aria-labelledby={`offer-${offer.id}`}>
            <h3 id={`offer-${offer.id}`}>{offer.name}</h3>
            <p className="offer-outcome">{offer.outcome}</p>
            <ul>
              {offer.details.map((d) => (
                <li key={d}>{d}</li>
              ))}
            </ul>
            <p className="services-dim">{offer.format}</p>
            {offer.price && <p className="offer-price">{offer.price}</p>}
            <a className="services-button services-button--quiet" href="#inquiry">
              {offer.cta}
            </a>
          </article>
        ))}
      </div>
      {offers.footer && <p className="services-footer">{offers.footer}</p>}
    </section>
  );
}

export function Steps({ steps }: { steps: ServicesPage['steps'] }) {
  return (
    <section className="services-section" aria-labelledby="steps-title">
      <h2 id="steps-title">{steps.heading}</h2>
      <ol className="steps">
        {steps.items.map((step) => (
          <li key={step.title}>
            <strong>{step.title}.</strong> {step.body}
          </li>
        ))}
      </ol>
    </section>
  );
}

export function Faq({ faq }: { faq: ServicesPage['faq'] }) {
  if (faq.items.length === 0) return null;
  return (
    <section className="services-section" aria-labelledby="faq-title">
      <h2 id="faq-title">{faq.heading}</h2>
      <div className="faq">
        {faq.items.map((item) => (
          <details key={item.q}>
            <summary>{item.q}</summary>
            <p>{item.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

export function Licensing({ licensing }: { licensing: NonNullable<ServicesPage['licensing']> }) {
  return (
    <section className="services-section" id="licensing" aria-labelledby="licensing-title">
      <h2 id="licensing-title">{licensing.heading}</h2>
      <p>{licensing.body}</p>
    </section>
  );
}
