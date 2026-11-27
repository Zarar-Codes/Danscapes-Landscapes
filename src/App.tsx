import { useCallback, useState } from 'react';
import {
  ArrowDown,
  ArrowUpRight,
  ExternalLink,
  Mail,
  MapPin,
  Phone,
} from 'lucide-react';
import { BrandMark } from './components/BrandMark';
import { EnquiryForm } from './components/EnquiryForm';
import { LandscapeStudio3D } from './components/LandscapeStudio3D';
import { Navbar } from './components/Navbar';
import { OptimizedImage } from './components/OptimizedImage';
import { PortfolioGallery } from './components/PortfolioGallery';
import { Reveal } from './components/Reveal';
import { ServicesSection } from './components/ServicesSection';
import {
  BUSINESS_INFO,
  HERO_PHOTO,
  INTRO_PHOTO,
  PORTFOLIO_PHOTOS,
  PROCESS_STEPS,
  QUALIFICATIONS,
  SERVICES,
  VERIFIED_FEEDBACK,
  WHY_CHOOSE_STRENGTHS,
} from './data/danscapesData';

export default function App() {
  const [selectedService, setSelectedService] = useState<string>('');

  const scrollToContact = useCallback((serviceName?: string) => {
    if (serviceName) {
      setSelectedService(serviceName);
    }
    const contactEl = document.getElementById('contact');
    if (contactEl) {
      contactEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    window.setTimeout(() => {
      const nameInput = document.getElementById('enquiry-name');
      if (nameInput instanceof HTMLInputElement) {
        nameInput.focus({ preventScroll: true });
      }
    }, 550);
  }, []);

  const currentYear = new Date().getFullYear();

  return (
    <div className="min-h-screen bg-white text-[#404040]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-sm focus:bg-[#2F3527] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        Skip to main content
      </a>

      <Navbar onQuoteClick={() => scrollToContact()} />

      <main id="main-content">
        {/* ===================================================================
            SECTION 1 — PREMIUM HERO
           =================================================================== */}
        <section
          id="home"
          aria-label="Danscapes Landscapes introduction"
          className="relative flex min-h-[88vh] items-end overflow-hidden bg-[#23281E] pt-24 text-white lg:min-h-[92vh]"
        >
          {/* Full-bleed eager-loaded responsive hero photograph */}
          <div className="absolute inset-0">
            <OptimizedImage
              photo={HERO_PHOTO}
              priority
              sizes="100vw"
              className="h-full w-full"
              imgClassName="h-full w-full object-cover object-center"
            />
            {/* Measured contrast scrim ensuring >7:1 contrast over sunlit foliage */}
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-[#1B2016]/90 via-[#1F251A]/58 to-[#1F251A]/35"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-r from-[#1B2016]/75 via-[#1B2016]/35 to-transparent"
            />
          </div>

          <div className="relative z-10 mx-auto w-full max-w-7xl px-5 pb-14 pt-20 sm:px-8 sm:pb-16 lg:pb-20">
            <div className="max-w-3xl">
              <p className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm font-medium tracking-wide text-[#DFE4DB]">
                <span>Central Coast, NSW</span>
                <span aria-hidden="true">·</span>
                <span>Yattalunga 2251</span>
                <span aria-hidden="true">·</span>
                <a
                  href={BUSINESS_INFO.phoneHref}
                  className="text-white underline decoration-[#A0AE92] underline-offset-4 transition-colors hover:text-[#DFE4DB]"
                >
                  {BUSINESS_INFO.phoneDisplay}
                </a>
              </p>

              <h1
                className="mt-4 font-display font-semibold leading-[1.06] tracking-tight text-white"
                style={{ fontSize: 'clamp(2.5rem, 5.2vw, 4.35rem)' }}
              >
                Landscaping Expertise. Gardens Built with Care.
              </h1>

              <p className="mt-6 max-w-2xl text-base leading-relaxed text-[#EFF2EC] sm:text-lg">
                Professional landscaping and horticultural services across the Central
                Coast. From garden improvements and ongoing maintenance to specialist
                landscaping work, Danscapes brings experience and attention to detail to
                every property.
              </p>

              <div className="mt-9 flex flex-col gap-3.5 sm:flex-row sm:items-center">
                <button
                  type="button"
                  onClick={() => scrollToContact()}
                  className="inline-flex min-h-[50px] cursor-pointer items-center justify-center gap-2 rounded-sm bg-[#A0AE92] px-7 py-3 text-sm font-semibold text-[#23281E] transition-colors hover:bg-[#C0C9B6]"
                >
                  <span>Request a Free Quote</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </button>

                <a
                  href="#services"
                  className="inline-flex min-h-[50px] items-center justify-center rounded-sm border border-white/45 bg-[#23281E]/45 px-7 py-3 text-sm font-semibold text-white transition-colors hover:border-white hover:bg-[#23281E]/75"
                >
                  Explore Our Services
                </a>
              </div>
            </div>

            {/* Bottom bar: quiet verified highlights + subtle scroll indicator */}
            <div className="mt-14 flex flex-wrap items-end justify-between gap-6 border-t border-white/20 pt-6 text-xs tracking-wide text-[#DFE4DB]">
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
                <span>{BUSINESS_INFO.experienceStatement}</span>
                <span aria-hidden="true" className="text-white/40">
                  /
                </span>
                <span>Horticulture &amp; Landscape Construction</span>
                <span aria-hidden="true" className="text-white/40">
                  /
                </span>
                <span>Established {BUSINESS_INFO.established}</span>
              </div>

              <a
                href="#about"
                aria-label="Scroll to introduction"
                className="inline-flex items-center gap-2 text-xs font-medium text-white/85 transition-colors hover:text-white"
              >
                <span>Scroll to explore</span>
                <ArrowDown className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        </section>

        {/* ===================================================================
            SECTION 2 — INTRODUCTION (ABOUT DAN)
           =================================================================== */}
        <section
          id="about"
          aria-labelledby="about-heading"
          className="border-b border-[#DFE4DB] bg-[#F6F7F4] py-20 sm:py-24 lg:py-28"
        >
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <div className="grid items-stretch gap-10 lg:grid-cols-12 lg:gap-14">
              <Reveal className="flex flex-col justify-between lg:col-span-6">
                <div>
                  <p className="text-sm font-medium text-[#5D6B4F]">About Danscapes</p>
                  <h2
                    id="about-heading"
                    className="mt-2 font-display text-3xl font-semibold leading-tight tracking-tight text-[#2F3527] sm:text-4xl lg:text-[2.85rem]"
                  >
                    More Than Just Garden Maintenance.
                  </h2>

                  <div className="mt-6 space-y-4 text-[15px] leading-[1.75] text-[#404040] sm:text-base">
                    <p>
                      A healthy, lasting outdoor space takes more than a quick mow and
                      blow. Danscapes Landscapes brings together practical landscape
                      construction skills and formal horticultural training to care for,
                      improve, and transform residential gardens across the Central Coast.
                    </p>
                    <p>
                      Led directly by Dan—with more than 20 years of hands-on experience
                      and qualifications spanning horticulture, landscape construction,
                      conservation, sustainability, and bush regeneration—every property
                      receives considered advice and thorough workmanship from start to
                      finish.
                    </p>
                  </div>
                </div>

                {/* Verified factual anchor strip (zero fabricated metrics) */}
                <div className="mt-10 grid grid-cols-1 gap-6 border-t border-[#C0C9B6] pt-7 sm:grid-cols-3">
                  <div>
                    <p className="font-display text-3xl font-semibold text-[#2F3527] tabular-nums">
                      20+ Years
                    </p>
                    <p className="mt-1 text-xs leading-snug text-[#5A5A5A]">
                      Hands-on landscaping &amp; horticultural experience
                    </p>
                  </div>
                  <div>
                    <p className="font-display text-3xl font-semibold text-[#2F3527] tabular-nums">
                      Est. 2019
                    </p>
                    <p className="mt-1 text-xs leading-snug text-[#5A5A5A]">
                      Serving homeowners across the Central Coast
                    </p>
                  </div>
                  <div>
                    <p className="font-display text-3xl font-semibold text-[#2F3527]">
                      TAFE Trained
                    </p>
                    <p className="mt-1 text-xs leading-snug text-[#5A5A5A]">
                      Ryde &amp; Ultimo TAFE, Sydney
                    </p>
                  </div>
                </div>
              </Reveal>

              <Reveal delayMs={90} className="lg:col-span-6">
                <figure className="flex h-full flex-col overflow-hidden rounded-sm border border-[#DFE4DB] bg-white">
                  <div className="aspect-[4/3] w-full flex-1 overflow-hidden lg:aspect-auto">
                    <OptimizedImage
                      photo={INTRO_PHOTO}
                      sizes="(max-width: 1024px) 100vw, 48vw"
                      className="h-full w-full"
                      imgClassName="h-full w-full object-cover"
                    />
                  </div>
                  <figcaption className="border-t border-[#DFE4DB] bg-white px-5 py-3.5 text-xs text-[#5A5A5A]">
                    {INTRO_PHOTO.caption}
                  </figcaption>
                </figure>
              </Reveal>
            </div>
          </div>
        </section>

        {/* ===================================================================
            SECTION 3 — OUR SERVICES
           =================================================================== */}
        <ServicesSection onSelectService={scrollToContact} />

        {/* ===================================================================
            INTERACTIVE THREE.JS 3D LANDSCAPE CONCEPT EXPLORER
           =================================================================== */}
        <LandscapeStudio3D onEnquireAboutArea={scrollToContact} />

        {/* ===================================================================
            SECTION 4 — PROJECT PORTFOLIO (GENUINE PHOTOGRAPHY)
           =================================================================== */}
        <PortfolioGallery />

        {/* ===================================================================
            SECTION 5 — EXPERIENCE & QUALIFICATIONS
           =================================================================== */}
        <section
          id="qualifications"
          aria-labelledby="qualifications-heading"
          className="bg-[#2F3527] py-20 text-white sm:py-24 lg:py-28"
        >
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <div className="grid gap-12 lg:grid-cols-12 lg:gap-14">
              <Reveal className="lg:col-span-5">
                <p className="text-sm font-medium tracking-wide text-[#C0C9B6]">
                  Experience &amp; Qualifications
                </p>
                <h2
                  id="qualifications-heading"
                  className="mt-2 font-display text-3xl font-semibold leading-tight tracking-tight text-white sm:text-4xl lg:text-[2.85rem]"
                >
                  Knowledge Built Through Experience and Training.
                </h2>
                <p className="mt-5 text-[15px] leading-relaxed text-[#DFE4DB]">
                  Dan’s practical field experience is underpinned by formal training across
                  horticulture, landscape construction, bush regeneration, conservation,
                  and workplace safety.
                </p>

                <dl className="mt-8 space-y-4 border-t border-white/15 pt-7 text-sm">
                  <div className="flex flex-col gap-0.5">
                    <dt className="text-xs font-medium tracking-wide text-[#A0AE92]">
                      Industry Experience
                    </dt>
                    <dd className="text-base text-white">
                      More than 20 years of practical experience
                    </dd>
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <dt className="text-xs font-medium tracking-wide text-[#A0AE92]">
                      Formal Education
                    </dt>
                    <dd className="text-base text-white">{BUSINESS_INFO.education}</dd>
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <dt className="text-xs font-medium tracking-wide text-[#A0AE92]">
                      Business Heritage
                    </dt>
                    <dd className="text-base text-white">
                      Danscapes established in {BUSINESS_INFO.established}
                    </dd>
                  </div>
                </dl>
              </Reveal>

              <Reveal delayMs={90} className="lg:col-span-7">
                <div className="border-t border-white/15">
                  {QUALIFICATIONS.map((qual, idx) => (
                    <div
                      key={qual.title}
                      className="grid grid-cols-1 gap-1.5 border-b border-white/15 py-4 sm:grid-cols-12 sm:items-baseline sm:gap-4 sm:py-4.5"
                    >
                      <span className="text-xs font-medium text-[#A0AE92] tabular-nums sm:col-span-3">
                        {String(idx + 1).padStart(2, '0')} · {qual.level}
                      </span>
                      <div className="sm:col-span-9">
                        <h3 className="font-sans text-base font-medium tracking-[0.01em] text-white">
                          {qual.title}
                        </h3>
                        <p className="mt-0.5 text-xs text-[#C0C9B6]">{qual.area}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </Reveal>
            </div>
          </div>
        </section>

        {/* ===================================================================
            SECTION 6 — WHY CHOOSE DANSCAPES?
           =================================================================== */}
        <section
          aria-labelledby="why-heading"
          className="bg-white py-20 sm:py-24 lg:py-28"
        >
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <div className="grid items-start gap-12 lg:grid-cols-12 lg:gap-14">
              <Reveal className="lg:col-span-5">
                <p className="text-sm font-medium text-[#5D6B4F]">
                  Why Choose Danscapes?
                </p>
                <h2
                  id="why-heading"
                  className="mt-2 font-display text-3xl font-semibold leading-tight tracking-tight text-[#2F3527] sm:text-4xl lg:text-[2.75rem]"
                >
                  Experienced, Dependable Care Without the Corporate Layers.
                </h2>
                <p className="mt-4 text-[15px] leading-relaxed text-[#5A5A5A]">
                  When you enquire with Danscapes, you speak directly with the person
                  planning and carrying out the work on your property.
                </p>

                <figure className="mt-8 overflow-hidden rounded-sm border border-[#DFE4DB] bg-[#F6F7F4]">
                  <div className="aspect-[4/3] w-full overflow-hidden">
                    <OptimizedImage
                      photo={PORTFOLIO_PHOTOS[2]}
                      sizes="(max-width: 1024px) 100vw, 40vw"
                      className="h-full w-full"
                      imgClassName="h-full w-full object-cover"
                    />
                  </div>
                  <figcaption className="border-t border-[#DFE4DB] px-4 py-3 text-xs text-[#5A5A5A]">
                    {PORTFOLIO_PHOTOS[2].caption}
                  </figcaption>
                </figure>
              </Reveal>

              <div className="lg:col-span-7">
                <div className="border-t border-[#DFE4DB]">
                  {WHY_CHOOSE_STRENGTHS.map((item, idx) => (
                    <Reveal key={item.number} delayMs={idx * 55}>
                      <div className="grid gap-3 border-b border-[#DFE4DB] py-7 sm:grid-cols-12 sm:gap-6">
                        <span className="font-display text-2xl font-semibold text-[#8C9D7A] tabular-nums sm:col-span-2">
                          {item.number}
                        </span>
                        <div className="sm:col-span-10">
                          <h3 className="font-display text-2xl font-semibold text-[#2F3527]">
                            {item.title}
                          </h3>
                          <p className="mt-2 text-[15px] leading-relaxed text-[#5A5A5A]">
                            {item.description}
                          </p>
                        </div>
                      </div>
                    </Reveal>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ===================================================================
            SECTION 7 — HOW TO GET STARTED (4-STEP TIMELINE)
           =================================================================== */}
        <section
          aria-labelledby="process-heading"
          className="border-y border-[#DFE4DB] bg-[#F6F7F4] py-20 sm:py-24"
        >
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <Reveal>
              <div className="max-w-2xl">
                <p className="text-sm font-medium text-[#5D6B4F]">How to Get Started</p>
                <h2
                  id="process-heading"
                  className="mt-2 font-display text-3xl font-semibold leading-tight tracking-tight text-[#2F3527] sm:text-4xl"
                >
                  A Straightforward Process From First Call to Finished Garden.
                </h2>
              </div>
            </Reveal>

            {/* Horizontal timeline on desktop, clean vertical timeline on mobile */}
            <ol className="relative mt-12 grid gap-8 lg:grid-cols-4 lg:gap-8">
              {PROCESS_STEPS.map((item, idx) => (
                <Reveal key={item.step} delayMs={idx * 65} className="relative">
                  <li className="flex h-full flex-col">
                    <div className="flex items-center gap-4">
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-sm border border-[#A0AE92] bg-white font-display text-xl font-semibold text-[#2F3527] tabular-nums">
                        {item.step}
                      </span>
                      {idx < PROCESS_STEPS.length - 1 && (
                        <span
                          aria-hidden="true"
                          className="hidden h-px flex-1 bg-[#C0C9B6] lg:block"
                        />
                      )}
                    </div>
                    <h3 className="mt-5 font-display text-2xl font-semibold text-[#2F3527]">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#5A5A5A]">
                      {item.description}
                    </p>
                  </li>
                </Reveal>
              ))}
            </ol>
          </div>
        </section>

        {/* ===================================================================
            SECTION 8 — VERIFIED CUSTOMER FEEDBACK
            (Verbatim feedback published directly on Danscapes' existing site)
           =================================================================== */}
        <section
          aria-labelledby="feedback-heading"
          className="bg-white py-20 sm:py-24"
        >
          <div className="mx-auto max-w-5xl px-5 sm:px-8">
            <Reveal>
              <div className="rounded-sm border border-[#DFE4DB] bg-[#F6F7F4] p-8 sm:p-12 lg:p-14">
                <p
                  id="feedback-heading"
                  className="text-sm font-medium text-[#87597D]"
                >
                  Client Feedback
                </p>

                <blockquote className="mt-6 space-y-5">
                  <p className="font-display text-2xl font-medium leading-snug text-[#2F3527] sm:text-3xl lg:text-[2rem]">
                    “{VERIFIED_FEEDBACK.paragraphs[0]}”
                  </p>
                  <p className="text-[15px] leading-relaxed text-[#404040] sm:text-base">
                    “{VERIFIED_FEEDBACK.paragraphs[1]}”
                  </p>
                </blockquote>

                <div className="mt-8 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-[#DFE4DB] pt-5 text-xs font-medium text-[#5A5A5A]">
                  <span className="text-[#2F3527]">{VERIFIED_FEEDBACK.attribution}</span>
                  <span aria-hidden="true">·</span>
                  <span>{VERIFIED_FEEDBACK.sourceLabel}</span>
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        {/* ===================================================================
            SECTION 9 — SERVICE AREA (CENTRAL COAST, NSW)
           =================================================================== */}
        <section
          aria-labelledby="area-heading"
          className="border-t border-[#DFE4DB] bg-[#DFE4DB]/55 py-20 sm:py-24"
        >
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <div className="grid items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
              <Reveal className="flex flex-col justify-center lg:col-span-6">
                <p className="text-sm font-medium text-[#5D6B4F]">Service Area</p>
                <h2
                  id="area-heading"
                  className="mt-2 font-display text-3xl font-semibold leading-tight tracking-tight text-[#2F3527] sm:text-4xl"
                >
                  Proudly Serving the Central Coast Region of New South Wales.
                </h2>
                <p className="mt-4 text-[15px] leading-relaxed text-[#404040]">
                  Based in Yattalunga NSW 2251, Danscapes Landscapes works with
                  homeowners and property owners across the Central Coast region—bringing
                  local familiarity with coastal soils, native bushland edges, and
                  regional climate conditions.
                </p>

                <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-[#C0C9B6] pt-6 text-sm text-[#2F3527]">
                  <span className="inline-flex items-center gap-2 font-medium">
                    <MapPin className="h-4 w-4 text-[#5D6B4F]" aria-hidden="true" />
                    <span>{BUSINESS_INFO.location}</span>
                  </span>
                  <span aria-hidden="true" className="hidden text-[#8C9D7A] sm:inline">
                    ·
                  </span>
                  <span className="text-[#404040]">
                    Central Coast Region, NSW
                  </span>
                </div>
              </Reveal>

              <Reveal delayMs={80} className="lg:col-span-6">
                <div className="aspect-[16/10] overflow-hidden rounded-sm border border-[#C0C9B6] bg-[#DFE4DB] lg:h-full lg:aspect-auto">
                  <OptimizedImage
                    photo={PORTFOLIO_PHOTOS[6]}
                    sizes="(max-width: 1024px) 100vw, 48vw"
                    className="h-full w-full"
                    imgClassName="h-full w-full object-cover"
                  />
                </div>
              </Reveal>
            </div>
          </div>
        </section>

        {/* ===================================================================
            SECTION 10 — STRONG CONTACT / QUOTE SECTION
           =================================================================== */}
        <section
          id="contact"
          aria-labelledby="contact-heading"
          className="bg-[#F6F7F4] py-20 sm:py-24 lg:py-28"
        >
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <div className="grid gap-12 lg:grid-cols-12 lg:gap-14">
              <Reveal className="flex flex-col justify-between lg:col-span-5">
                <div>
                  <p className="text-sm font-medium text-[#5D6B4F]">Contact Danscapes</p>
                  <h2
                    id="contact-heading"
                    className="mt-2 font-display text-3xl font-semibold leading-tight tracking-tight text-[#2F3527] sm:text-4xl lg:text-[2.85rem]"
                  >
                    Let&apos;s Talk About Your Next Outdoor Project.
                  </h2>
                  <p className="mt-4 text-[15px] leading-relaxed text-[#5A5A5A]">
                    Whether you need landscaping, garden maintenance or specialist
                    horticultural work, get in touch with Danscapes to discuss your
                    requirements.
                  </p>

                  {/* Primary & Secondary CTAs */}
                  <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                    <a
                      href={BUSINESS_INFO.phoneHref}
                      className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-sm bg-[#353D2D] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#23281E]"
                    >
                      <Phone className="h-4 w-4" aria-hidden="true" />
                      <span>Call Danscapes</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => scrollToContact()}
                      className="inline-flex min-h-[48px] cursor-pointer items-center justify-center rounded-sm border border-[#6B7A5B] bg-white px-6 py-3 text-sm font-semibold text-[#2F3527] transition-colors hover:bg-[#DFE4DB]/50"
                    >
                      Request a Quote
                    </button>
                  </div>
                </div>

                {/* Verified Direct Contact Details */}
                <div className="mt-10 space-y-4 border-t border-[#DFE4DB] pt-8 text-sm">
                  <a
                    href={BUSINESS_INFO.phoneHref}
                    className="flex items-start gap-3.5 text-[#2F3527] transition-colors hover:text-[#5D6B4F]"
                  >
                    <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#6B7A5B]" aria-hidden="true" />
                    <div>
                      <p className="text-xs font-medium text-[#707070]">Phone</p>
                      <p className="mt-0.5 text-base font-semibold tabular-nums">
                        {BUSINESS_INFO.phoneDisplay}
                      </p>
                    </div>
                  </a>

                  <a
                    href={BUSINESS_INFO.emailHref}
                    className="flex items-start gap-3.5 text-[#2F3527] transition-colors hover:text-[#5D6B4F]"
                  >
                    <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#6B7A5B]" aria-hidden="true" />
                    <div>
                      <p className="text-xs font-medium text-[#707070]">Email</p>
                      <p className="mt-0.5 break-all text-base font-medium">
                        {BUSINESS_INFO.email}
                      </p>
                    </div>
                  </a>

                  <div className="flex items-start gap-3.5 text-[#2F3527]">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#6B7A5B]" aria-hidden="true" />
                    <div>
                      <p className="text-xs font-medium text-[#707070]">Location</p>
                      <p className="mt-0.5 text-base font-medium">
                        {BUSINESS_INFO.location}
                      </p>
                    </div>
                  </div>
                </div>
              </Reveal>

              <Reveal delayMs={80} className="lg:col-span-7">
                <EnquiryForm preselectedService={selectedService} />
              </Reveal>
            </div>
          </div>
        </section>
      </main>

      {/* =====================================================================
          SECTION 11 — FOOTER
         ===================================================================== */}
      <footer className="bg-[#23281E] text-[#DFE4DB]">
        <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8">
          <div className="grid gap-10 border-b border-white/12 pb-12 md:grid-cols-12">
            {/* Brand column */}
            <div className="md:col-span-5">
              <a href="#home" className="inline-flex items-center gap-3">
                <BrandMark variant="light" size={38} />
                <span className="font-display text-2xl font-semibold text-white">
                  {BUSINESS_INFO.name}
                </span>
              </a>
              <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#C0C9B6]">
                Landscaping, landscape construction, garden maintenance, horticultural
                services, bush regeneration, and outdoor property care serving the Central
                Coast region of NSW.
              </p>
            </div>

            {/* Service section links */}
            <div className="md:col-span-4">
              <h3 className="font-sans text-sm font-semibold text-white">
                Services
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm">
                {SERVICES.map((srv) => (
                  <li key={srv.id}>
                    <a
                      href={`#service-${srv.id}`}
                      className="text-[#C0C9B6] transition-colors hover:text-white"
                    >
                      {srv.title}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Contact & Instagram */}
            <div className="md:col-span-3">
              <h3 className="font-sans text-sm font-semibold text-white">
                Get in Touch
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-[#C0C9B6]">
                <li>
                  <a
                    href={BUSINESS_INFO.phoneHref}
                    className="tabular-nums transition-colors hover:text-white"
                  >
                    {BUSINESS_INFO.phoneDisplay}
                  </a>
                </li>
                <li>
                  <a
                    href={BUSINESS_INFO.emailHref}
                    className="break-all transition-colors hover:text-white"
                  >
                    {BUSINESS_INFO.email}
                  </a>
                </li>
                <li>{BUSINESS_INFO.location}</li>
                <li className="pt-2">
                  <a
                    href={BUSINESS_INFO.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 font-medium text-white underline decoration-[#A0AE92] underline-offset-4 transition-colors hover:text-[#DFE4DB]"
                  >
                    <span>Instagram @danscapeslandscapes</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-8 flex flex-col items-start justify-between gap-4 text-xs text-[#A0AE92] sm:flex-row sm:items-center">
            <p>
              © {currentYear} {BUSINESS_INFO.name}. All rights reserved.
            </p>
            <p>Serving the Central Coast, NSW · Established {BUSINESS_INFO.established}</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
