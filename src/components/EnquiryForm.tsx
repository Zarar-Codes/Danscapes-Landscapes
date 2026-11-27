import { useEffect, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  Mail,
  Phone,
  RotateCcw,
} from 'lucide-react';
import { BUSINESS_INFO, ENQUIRY_SERVICE_OPTIONS } from '../data/danscapesData';

interface EnquiryFormProps {
  preselectedService: string;
}

interface FormValues {
  fullName: string;
  email: string;
  phone: string;
  service: string;
  description: string;
}

type FormErrors = Partial<Record<keyof FormValues, string>>;

function validate(values: FormValues): FormErrors {
  const errors: FormErrors = {};

  if (!values.fullName.trim() || values.fullName.trim().length < 2) {
    errors.fullName = 'Please enter your full name.';
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!values.email.trim() || !emailPattern.test(values.email.trim())) {
    errors.email = 'Please enter a valid email address.';
  }

  const cleanedPhone = values.phone.replace(/[\s()-]/g, '');
  if (!cleanedPhone || !/^\+?\d{8,14}$/.test(cleanedPhone)) {
    errors.phone = 'Please enter a valid Australian phone or mobile number.';
  }

  if (!values.service) {
    errors.service = 'Please select the service you are enquiring about.';
  }

  if (!values.description.trim() || values.description.trim().length < 12) {
    errors.description = 'Please include a brief description of your property or project (at least 12 characters).';
  }

  return errors;
}

export function EnquiryForm({ preselectedService }: EnquiryFormProps) {
  const [values, setValues] = useState<FormValues>({
    fullName: '',
    email: '',
    phone: '',
    service: ENQUIRY_SERVICE_OPTIONS[0],
    description: '',
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [submittedValues, setSubmittedValues] = useState<FormValues | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!preselectedService) return;
    const match = ENQUIRY_SERVICE_OPTIONS.find((opt) =>
      opt.toLowerCase().includes(preselectedService.toLowerCase().split(' ')[0])
    );
    if (match) {
      setValues((prev) => ({ ...prev, service: match }));
      setSubmittedValues(null);
    }
  }, [preselectedService]);

  const handleFieldChange = (field: keyof FormValues, val: string) => {
    setValues((prev) => ({ ...prev, [field]: val }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const validationErrors = validate(values);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    setErrors({});
    setSubmittedValues({ ...values });
  };

  const buildEmailSummary = (data: FormValues) => {
    return [
      `Name: ${data.fullName.trim()}`,
      `Phone: ${data.phone.trim()}`,
      `Email: ${data.email.trim()}`,
      `Service Required: ${data.service}`,
      '',
      'Project Description:',
      data.description.trim(),
    ].join('\n');
  };

  const buildMailtoHref = (data: FormValues) => {
    const subject = encodeURIComponent(
      `Quote Enquiry — ${data.service} (${data.fullName.trim()})`
    );
    const body = encodeURIComponent(buildEmailSummary(data));
    return `mailto:${BUSINESS_INFO.email}?subject=${subject}&body=${body}`;
  };

  const handleCopySummary = async () => {
    if (!submittedValues) return;
    try {
      await navigator.clipboard.writeText(buildEmailSummary(submittedValues));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2600);
    } catch {
      setCopied(false);
    }
  };

  if (submittedValues) {
    const mailtoHref = buildMailtoHref(submittedValues);
    return (
      <div
        role="status"
        aria-live="polite"
        className="rounded-sm border border-[#A0AE92] bg-white p-6 text-[#2F3527] sm:p-8"
      >
        <div className="flex items-start gap-3">
          <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-[#5D6B4F]" aria-hidden="true" />
          <div>
            <h3 className="font-display text-2xl font-semibold text-[#2F3527]">
              Your Quote Enquiry Is Ready to Send
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#5A5A5A]">
              Because this website does not automatically store or forward form data to an
              external server, your details have been validated and formatted below so you
              can send them straight to Dan by email or call directly.
            </p>
          </div>
        </div>

        <div className="mt-6 rounded-sm border border-[#DFE4DB] bg-[#F6F7F4] p-4 text-sm text-[#404040]">
          <dl className="grid gap-2.5 sm:grid-cols-2">
            <div>
              <dt className="text-xs font-medium text-[#6B7A5B]">Full Name</dt>
              <dd className="mt-0.5 font-medium">{submittedValues.fullName}</dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-[#6B7A5B]">Service Required</dt>
              <dd className="mt-0.5 font-medium">{submittedValues.service}</dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-[#6B7A5B]">Phone</dt>
              <dd className="mt-0.5 font-medium tabular-nums">{submittedValues.phone}</dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-[#6B7A5B]">Email</dt>
              <dd className="mt-0.5 font-medium break-all">{submittedValues.email}</dd>
            </div>
          </dl>
          <div className="mt-3 border-t border-[#DFE4DB] pt-3">
            <p className="text-xs font-medium text-[#6B7A5B]">Project Description</p>
            <p className="mt-1 whitespace-pre-line text-sm text-[#404040]">
              {submittedValues.description}
            </p>
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <a
            href={mailtoHref}
            className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-sm bg-[#353D2D] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#23281E]"
          >
            <Mail className="h-4 w-4" aria-hidden="true" />
            <span>Open &amp; Send Email to Dan</span>
          </a>

          <button
            type="button"
            onClick={handleCopySummary}
            className="inline-flex min-h-[46px] cursor-pointer items-center justify-center gap-2 rounded-sm border border-[#6B7A5B] bg-white px-4 py-2.5 text-sm font-semibold text-[#2F3527] transition-colors hover:bg-[#F6F7F4]"
          >
            {copied ? (
              <>
                <Check className="h-4 w-4 text-[#5D6B4F]" aria-hidden="true" />
                <span>Copied to Clipboard</span>
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" aria-hidden="true" />
                <span>Copy Details</span>
              </>
            )}
          </button>

          <a
            href={BUSINESS_INFO.phoneHref}
            className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-sm border border-[#DFE4DB] bg-[#F6F7F4] px-4 py-2.5 text-sm font-semibold text-[#2F3527] transition-colors hover:bg-[#DFE4DB]"
          >
            <Phone className="h-4 w-4" aria-hidden="true" />
            <span>Call {BUSINESS_INFO.phoneDisplay}</span>
          </a>
        </div>

        <button
          type="button"
          onClick={() => setSubmittedValues(null)}
          className="mt-5 inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-[#5A5A5A] underline underline-offset-4 hover:text-[#2F3527]"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Edit enquiry details</span>
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="rounded-sm border border-[#DFE4DB] bg-white p-6 sm:p-8"
    >
      <div className="border-b border-[#DFE4DB] pb-5">
        <h3 className="font-display text-2xl font-semibold text-[#2F3527] sm:text-3xl">
          Request a Quote
        </h3>
        <p className="mt-1.5 text-sm text-[#5A5A5A]">
          Share a few details about your garden or outdoor project to prepare a direct
          enquiry for Dan.
        </p>
      </div>

      <div className="mt-6 space-y-5">
        <div>
          <label
            htmlFor="enquiry-name"
            className="block text-sm font-medium text-[#2F3527]"
          >
            Full name
          </label>
          <input
            id="enquiry-name"
            name="fullName"
            type="text"
            autoComplete="name"
            required
            value={values.fullName}
            onChange={(e) => handleFieldChange('fullName', e.target.value)}
            aria-invalid={Boolean(errors.fullName)}
            aria-describedby={errors.fullName ? 'enquiry-name-error' : undefined}
            placeholder="Your full name"
            className={`mt-1.5 block w-full rounded-sm border bg-white px-3.5 py-2.5 text-sm text-[#2F3527] placeholder:text-[#707070]/70 transition-colors focus:border-[#353D2D] focus:outline-none ${
              errors.fullName ? 'border-[#87597D]' : 'border-[#CFCFCF]'
            }`}
          />
          {errors.fullName && (
            <p
              id="enquiry-name-error"
              role="alert"
              className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-[#87597D]"
            >
              <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{errors.fullName}</span>
            </p>
          )}
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label
              htmlFor="enquiry-email"
              className="block text-sm font-medium text-[#2F3527]"
            >
              Email address
            </label>
            <input
              id="enquiry-email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={values.email}
              onChange={(e) => handleFieldChange('email', e.target.value)}
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? 'enquiry-email-error' : undefined}
              placeholder="you@example.com"
              className={`mt-1.5 block w-full rounded-sm border bg-white px-3.5 py-2.5 text-sm text-[#2F3527] placeholder:text-[#707070]/70 transition-colors focus:border-[#353D2D] focus:outline-none ${
                errors.email ? 'border-[#87597D]' : 'border-[#CFCFCF]'
              }`}
            />
            {errors.email && (
              <p
                id="enquiry-email-error"
                role="alert"
                className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-[#87597D]"
              >
                <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{errors.email}</span>
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="enquiry-phone"
              className="block text-sm font-medium text-[#2F3527]"
            >
              Phone number
            </label>
            <input
              id="enquiry-phone"
              name="phone"
              type="tel"
              autoComplete="tel"
              required
              value={values.phone}
              onChange={(e) => handleFieldChange('phone', e.target.value)}
              aria-invalid={Boolean(errors.phone)}
              aria-describedby={errors.phone ? 'enquiry-phone-error' : undefined}
              placeholder="04XX XXX XXX"
              className={`mt-1.5 block w-full rounded-sm border bg-white px-3.5 py-2.5 text-sm text-[#2F3527] placeholder:text-[#707070]/70 transition-colors focus:border-[#353D2D] focus:outline-none ${
                errors.phone ? 'border-[#87597D]' : 'border-[#CFCFCF]'
              }`}
            />
            {errors.phone && (
              <p
                id="enquiry-phone-error"
                role="alert"
                className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-[#87597D]"
              >
                <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{errors.phone}</span>
              </p>
            )}
          </div>
        </div>

        <div>
          <label
            htmlFor="enquiry-service"
            className="block text-sm font-medium text-[#2F3527]"
          >
            Service required
          </label>
          <select
            id="enquiry-service"
            name="service"
            value={values.service}
            onChange={(e) => handleFieldChange('service', e.target.value)}
            aria-invalid={Boolean(errors.service)}
            className="mt-1.5 block w-full rounded-sm border border-[#CFCFCF] bg-white px-3.5 py-2.5 text-sm text-[#2F3527] transition-colors focus:border-[#353D2D] focus:outline-none"
          >
            {ENQUIRY_SERVICE_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="enquiry-description"
            className="block text-sm font-medium text-[#2F3527]"
          >
            Brief project description
          </label>
          <textarea
            id="enquiry-description"
            name="description"
            rows={4}
            required
            value={values.description}
            onChange={(e) => handleFieldChange('description', e.target.value)}
            aria-invalid={Boolean(errors.description)}
            aria-describedby={errors.description ? 'enquiry-description-error' : undefined}
            placeholder="Tell Dan about your property, what work you have in mind, and any key goals..."
            className={`mt-1.5 block w-full resize-y rounded-sm border bg-white px-3.5 py-2.5 text-sm text-[#2F3527] placeholder:text-[#707070]/70 transition-colors focus:border-[#353D2D] focus:outline-none ${
              errors.description ? 'border-[#87597D]' : 'border-[#CFCFCF]'
            }`}
          />
          {errors.description && (
            <p
              id="enquiry-description-error"
              role="alert"
              className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-[#87597D]"
            >
              <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{errors.description}</span>
            </p>
          )}
        </div>

        <div className="pt-1">
          <button
            type="submit"
            className="inline-flex min-h-[48px] w-full cursor-pointer items-center justify-center rounded-sm bg-[#353D2D] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#23281E]"
          >
            Prepare Quote Enquiry
          </button>
          <p className="mt-2.5 text-xs text-[#707070]">
            Validates your details and prepares a ready-to-send email directly to{' '}
            <span className="font-medium text-[#404040]">{BUSINESS_INFO.email}</span>.
          </p>
        </div>
      </div>
    </form>
  );
}
