import { useTranslation } from 'react-i18next';
import { PageHero } from '@/src/components/sections/PageHero';
import { useDocumentMeta } from '@/src/hooks/useDocumentMeta';
import type { Language } from '@/src/types/foundation';

type LegalDocType = 'privacy' | 'terms' | 'data-protection';

const LEGAL_COPY: Record<
  LegalDocType,
  {
    en: Array<{ heading: string; body: string }>;
    rw: Array<{ heading: string; body: string }>;
  }
> = {
  privacy: {
    en: [
      {
        heading: '1. Information We Collect',
        body: 'Youth Ever Taskforce Foundation collects only information voluntarily submitted through membership applications, member portal profiles, opportunity applications, and contact inquiries.',
      },
      {
        heading: '2. Purpose of Processing',
        body: 'Personal details are used strictly to evaluate membership requests, coordinate mentorship and approved programs at Inzozi Library, Nyakaliro, and communicate official foundation updates.',
      },
      {
        heading: '3. Private-by-Default Member Profiles',
        body: 'All member profiles remain hidden from public pages unless the individual member explicitly enables public visibility toggles inside the Member Portal.',
      },
    ],
    rw: [
      {
        heading: '1. Amakuru Dikusanya',
        body: 'Youth Ever Taskforce Foundation ikusanya gusa amakuru atanzwe ku bushake binyuze mu busabe bw’ubunyamuryango, umwirondoro w’umunyamuryango, gusaba amahirwe cyangwa ubutumwa bwoherejwe.',
      },
      {
        heading: '2. Impamvu yo Gukoresha Amakuru',
        body: 'Amakuru bwite akoreshwa gusa mu gusuzuma ubusabe, guhuza ubujyanama na gahunda zemejwe muri Inzozi Library i Nyakaliro no gutanga amakuru y’ikigo.',
      },
      {
        heading: '3. Kurinda Ibanga ku Mwirondoro',
        body: 'Imyirondoro y’abanyamuryango ihishwa ku mugaragaro ku buryo bw’umwimerere keretse igihe nyirayo ahisemo kuyigaragaza mu Biro by’Abanyamuryango.',
      },
    ],
  },
  terms: {
    en: [
      {
        heading: '1. Institutional Platform Use',
        body: 'This digital platform is operated by Youth Ever Taskforce Foundation for educational, community empowerment, and institutional collaboration purposes.',
      },
      {
        heading: '2. Truthfulness & Credential Integrity',
        body: 'Applicants and members must submit accurate educational and project records. Misrepresentation of credentials or achievements is grounds for membership suspension.',
      },
      {
        heading: '3. Governance & Content Approval',
        body: 'Programs and official impact records published on this website reflect formal authorization by foundation leadership.',
      },
    ],
    rw: [
      {
        heading: '1. Imikoreshereze y’Urubuga rw’Ikigo',
        body: 'Uru rubuga ruyoborwa na Youth Ever Taskforce Foundation ku bw’impamvu z’uburezi, guteza imbere urubyiruko n’ubufatanye bw’inzego.',
      },
      {
        heading: '2. Ukuri ku Mwirondoro n’Impamyabushobozi',
        body: 'Abasaba n’abanyamuryango bagomba gutanga amakuru y’ukuri ku mashuri n’imishinga. Gutanga amakuru y’ibinyoma bishobora guhagarika ubunyamuryango.',
      },
      {
        heading: '3. Imiyoborere no Kwemeza Ibikorwa',
        body: 'Gahunda n’umusaruro bitangazwa ku rubuga biba byabanje kwemezwa n’ubuyobozi bw’ikigo.',
      },
    ],
  },
  'data-protection': {
    en: [
      {
        heading: '1. Privacy-by-Design Standards',
        body: 'Aligned with Rwanda Law No. 058/2021 relating to the protection of personal data and privacy, Youth Ever Taskforce Foundation applies data minimization, role-based access control, and explicit consent.',
      },
      {
        heading: '2. Member Rights',
        body: 'Members may inspect, update, restrict public visibility, or request removal of their personal records at any time through the Member Portal or by writing to contact@youthevertaskforce.org.',
      },
      {
        heading: '3. Auditability & Security',
        body: 'Administrative actions affecting membership approvals and credential verifications are logged in an institutional audit trail.',
      },
    ],
    rw: [
      {
        heading: '1. Amahame yo Kurinda Amakuru',
        body: 'Mu kubahiriza Itegeko N° 058/2021 ryerekeye kurinda amakuru bwite n’ubuzima bwite mu Rwanda, ikigo gikoresha amakuru make akenewe, uburenganzira bushingiye ku nshingano n’ubushake bw’umuntu.',
      },
      {
        heading: '2. Uburenganzira bw’Umunyamuryango',
        body: 'Abanyamuryango bashobora kureba, kuvugurura, guhisha ku mugaragaro cyangwa gusaba gusiba amakuru yabo igihe icyo ari cyo cyose binyuze ku rubuga cyangwa kuri contact@youthevertaskforce.org.',
      },
      {
        heading: '3. Igenzura n’Umutekano',
        body: 'Ibikorwa by’ubuyobozi birebana no kwemeza abanyamuryango n’impamyabushobozi bibikwa mu nyandiko y’ubugenzuzi bw’ikigo.',
      },
    ],
  },
};

export function LegalPage({ type }: { type: LegalDocType }) {
  const { t, i18n } = useTranslation(['common', 'navigation']);
  const lang = (i18n.language === 'rw' ? 'rw' : 'en') as Language;

  const titleKey =
    type === 'privacy'
      ? 'common:legal.privacyTitle'
      : type === 'terms'
        ? 'common:legal.termsTitle'
        : 'common:legal.dataProtectionTitle';
  const title = t(titleKey);

  useDocumentMeta({ title, description: title });

  const sections = LEGAL_COPY[type][lang];

  return (
    <div>
      <PageHero
        kicker={t('common:brandName')}
        title={title}
        subtitle={t('common:legal.lastUpdated')}
        breadcrumbs={[{ label: title }]}
      />

      <section className="py-12 lg:py-16 bg-[#F7F8F4]">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-lg border border-[#D8E2DC] bg-white p-7 sm:p-10 space-y-8">
            {sections.map((sec) => (
              <div key={sec.heading} className="space-y-2">
                <h2 className="font-display text-lg font-bold text-[#174B3A]">{sec.heading}</h2>
                <p className="text-sm sm:text-base text-[#4D5B56] leading-relaxed">{sec.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
