import type { CompanyDataset } from '../data/types';

interface AboutSectionProps {
  dataset: CompanyDataset;
}

export function AboutSection({ dataset }: AboutSectionProps) {
  const specs = [
    {
      label: 'Identifier resolution',
      detail:
        'Deterministic exact, prefix, and substring lookup over 21-character CINs, with structural decoding for listing status, NIC code, RoC state, year, and entity class.',
    },
    {
      label: 'Historical name tracking',
      detail: `Indexes ${dataset.withOldNameCount} companies with recorded name changes, normalizes Pvt Ltd vs Private Limited suffixes, and flags ${dataset.oldNameCollisionCount} cross-company overlaps directly in the results ledger.`,
    },
    {
      label: 'Fault-tolerant matching',
      detail:
        'Dual Fuse.js indices (current and previous names separated to prevent score dilution), missing-space folding, typo-tolerant suffix stripping, and conservative phonetic fallback.',
    },
    {
      label: 'Entity disambiguation',
      detail: `${dataset.duplicateNameRowCount} of ${dataset.totalCount} records share an exact name. Every row pairs the legal name with CIN, status, state, incorporation date, and paid-up capital.`,
    },
  ];

  return (
    <section id="about" aria-labelledby="about-heading" className="border-t border-line bg-surface">
      <div className="mx-auto max-w-[1360px] px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-4">
            <p className="font-mono text-[10.5px] font-medium uppercase tracking-[0.06em] text-ink-subtle">
              Methodology
            </p>
            <h2
              id="about-heading"
              className="mt-1.5 text-[20px] font-semibold tracking-[-0.02em] text-ink"
            >
              Designed for legal and financial verification
            </h2>
            <p className="mt-2.5 text-[13px] leading-relaxed text-ink-muted">
              Every result clearly separates current legal names from historical names and
              approximate matches so Chartered Accountants, lawyers, and researchers never cite the
              wrong entity.
            </p>
            <p className="mt-4 border-l-2 border-line-strong pl-3 text-[12px] leading-relaxed text-ink-subtle">
              Sample disclosure: this interface queries a fictional CSV of{' '}
              <span className="font-mono text-ink-muted tabular-nums">{dataset.totalCount}</span>{' '}
              Indian companies across{' '}
              <span className="font-mono text-ink-muted tabular-nums">{dataset.states.length}</span>{' '}
              states and{' '}
              <span className="font-mono text-ink-muted tabular-nums">{dataset.statuses.length}</span>{' '}
              statuses. Not connected to live MCA21 filings.
            </p>
          </div>

          <dl className="divide-y divide-line border-y border-line lg:col-span-8">
            {specs.map((spec) => (
              <div
                key={spec.label}
                className="grid grid-cols-1 gap-1 py-3.5 sm:grid-cols-12 sm:gap-4"
              >
                <dt className="text-[13px] font-semibold text-ink sm:col-span-4">{spec.label}</dt>
                <dd className="text-[13px] leading-relaxed text-ink-muted sm:col-span-8">
                  {spec.detail}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
