import { ArrowUpRight } from 'lucide-react';
import { SERVICES } from '../data/danscapesData';
import { OptimizedImage } from './OptimizedImage';
import { Reveal } from './Reveal';

interface ServicesSectionProps {
  onSelectService: (serviceTitle: string) => void;
}

export function ServicesSection({ onSelectService }: ServicesSectionProps) {
  const [featured, maintenance, horticulture, bushRegen, propertyUpkeep] = SERVICES;

  return (
    <section
      id="services"
      aria-labelledby="services-heading"
      className="bg-white py-20 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        {/* Section Header + Quick Pathway Jump Links */}
        <Reveal>
          <div className="grid gap-8 border-b border-[#DFE4DB] pb-10 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <p className="text-sm font-medium text-[#5D6B4F]">Our Services</p>
              <h2
                id="services-heading"
                className="mt-2 font-display text-3xl font-semibold leading-tight tracking-tight text-[#2F3527] sm:text-4xl lg:text-[2.85rem]"
              >
                Complete Landscaping, Horticulture &amp; Outdoor Property Care.
              </h2>
            </div>
            <div className="lg:col-span-5">
              <p className="text-[15px] leading-relaxed text-[#5A5A5A]">
                Clear pathways for homeowners and property owners across the Central
                Coast—from structural retaining walls and garden transformations to
                regular upkeep and bush regeneration.
              </p>
              <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs font-medium text-[#353D2D]">
                {SERVICES.map((srv) => (
                  <a
                    key={srv.id}
                    href={`#service-${srv.id}`}
                    className="whitespace-nowrap underline decoration-[#A0AE92] underline-offset-4 transition-colors hover:text-[#6B7A5B] hover:decoration-[#353D2D]"
                  >
                    {srv.number}. {srv.shortTitle}
                  </a>
                ))}
              </div>
            </div>
          </div>
        </Reveal>

        {/* 1. MARQUEE FEATURED SERVICE — Asymmetric Editorial Split */}
        <Reveal className="mt-14">
          <article
            id={`service-${featured.id}`}
            className="grid items-stretch gap-8 border-b border-[#DFE4DB] pb-14 lg:grid-cols-12 lg:gap-12"
          >
            <div className="lg:col-span-7">
              <div className="aspect-[4/3] overflow-hidden rounded-sm bg-[#DFE4DB] lg:h-full lg:aspect-auto">
                <OptimizedImage
                  photo={featured.photo}
                  sizes="(max-width: 1024px) 100vw, 58vw"
                  className="h-full w-full"
                  imgClassName="h-full w-full object-cover transition-transform duration-500 ease-out hover:scale-[1.025]"
                />
              </div>
            </div>

            <div className="flex flex-col justify-between py-2 lg:col-span-5">
              <div>
                <p className="font-sans text-xs font-medium text-[#6B7A5B] tabular-nums">
                  {featured.number} · Core Structural Capability
                </p>
                <h3 className="mt-3 font-display text-3xl font-semibold leading-tight text-[#2F3527] sm:text-[2.15rem]">
                  {featured.title}
                </h3>
                <p className="mt-4 text-[15px] leading-relaxed text-[#5A5A5A]">
                  {featured.summary}
                </p>

                <ul className="mt-6 space-y-2.5 border-t border-[#DFE4DB] pt-6 text-sm text-[#404040]">
                  {featured.highlights.map((item) => (
                    <li key={item} className="flex items-start gap-3">
                      <span
                        aria-hidden="true"
                        className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#6B7A5B]"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-8 pt-2">
                <button
                  type="button"
                  onClick={() => onSelectService(featured.title)}
                  className="inline-flex min-h-[46px] cursor-pointer items-center gap-2 rounded-sm bg-[#353D2D] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#23281E]"
                >
                  <span>{featured.ctaLabel}</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </article>
        </Reveal>

        {/* 2 & 3. IMAGE-LED SUPPORTING SERVICES — Asymmetric 7/5 Editorial Pair */}
        <div className="mt-14 grid gap-12 border-b border-[#DFE4DB] pb-14 lg:grid-cols-12">
          {[maintenance, horticulture].map((service, index) => (
            <Reveal
              key={service.id}
              delayMs={index * 80}
              className={index === 0 ? 'lg:col-span-6' : 'lg:col-span-6'}
            >
              <article id={`service-${service.id}`} className="flex h-full flex-col">
                <div className="aspect-[4/3] overflow-hidden rounded-sm bg-[#DFE4DB]">
                  <OptimizedImage
                    photo={service.photo}
                    sizes="(max-width: 1024px) 100vw, 48vw"
                    className="h-full w-full"
                    imgClassName="h-full w-full object-cover transition-transform duration-500 ease-out hover:scale-[1.03]"
                  />
                </div>

                <div className="mt-6 flex flex-1 flex-col justify-between">
                  <div>
                    <p className="text-xs font-medium text-[#6B7A5B] tabular-nums">
                      {service.number} · Living Garden Care
                    </p>
                    <h3 className="mt-2 font-display text-2xl font-semibold text-[#2F3527] sm:text-3xl">
                      {service.title}
                    </h3>
                    <p className="mt-3 text-[15px] leading-relaxed text-[#5A5A5A]">
                      {service.summary}
                    </p>

                    <ul className="mt-5 grid gap-2 border-t border-[#DFE4DB] pt-5 text-sm text-[#404040] sm:grid-cols-2">
                      {service.highlights.map((item) => (
                        <li key={item} className="flex items-start gap-2.5">
                          <span
                            aria-hidden="true"
                            className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#8C9D7A]"
                          />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-6">
                    <button
                      type="button"
                      onClick={() => onSelectService(service.title)}
                      className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 text-sm font-semibold text-[#2F3527] underline decoration-[#A0AE92] decoration-2 underline-offset-6 transition-colors hover:text-[#5D6B4F] hover:decoration-[#353D2D]"
                    >
                      <span>{service.ctaLabel}</span>
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </article>
            </Reveal>
          ))}
        </div>

        {/* 4 & 5. SPECIALIST & PROPERTY UPKEEP PATHWAYS — Compact Horizontal Strips */}
        <div className="mt-14 grid gap-10 lg:grid-cols-2 lg:gap-12">
          {[bushRegen, propertyUpkeep].map((service, index) => (
            <Reveal key={service.id} delayMs={index * 90}>
              <article
                id={`service-${service.id}`}
                className="grid items-stretch gap-6 rounded-sm border border-[#DFE4DB] bg-[#F6F7F4] p-5 sm:grid-cols-12 sm:p-6"
              >
                <div className="sm:col-span-5">
                  <div className="aspect-[4/3] overflow-hidden rounded-sm bg-[#DFE4DB] sm:h-full sm:aspect-auto">
                    <OptimizedImage
                      photo={service.photo}
                      sizes="(max-width: 640px) 100vw, 24vw"
                      className="h-full w-full"
                      imgClassName="h-full w-full object-cover transition-transform duration-500 ease-out hover:scale-[1.03]"
                    />
                  </div>
                </div>

                <div className="flex flex-col justify-between sm:col-span-7">
                  <div>
                    <p className="text-xs font-medium text-[#6B7A5B] tabular-nums">
                      {service.number} · Specialist Care
                    </p>
                    <h3 className="mt-1.5 font-display text-2xl font-semibold leading-snug text-[#2F3527]">
                      {service.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-[#5A5A5A]">
                      {service.summary}
                    </p>
                    <ul className="mt-4 space-y-1.5 text-sm text-[#404040]">
                      {service.highlights.map((item) => (
                        <li key={item} className="flex items-start gap-2.5">
                          <span
                            aria-hidden="true"
                            className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#87597D]"
                          />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-5">
                    <button
                      type="button"
                      onClick={() => onSelectService(service.title)}
                      className="inline-flex min-h-[42px] cursor-pointer items-center gap-1.5 text-sm font-semibold text-[#2F3527] underline decoration-[#A0AE92] decoration-2 underline-offset-6 transition-colors hover:text-[#5D6B4F] hover:decoration-[#353D2D]"
                    >
                      <span>{service.ctaLabel}</span>
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
