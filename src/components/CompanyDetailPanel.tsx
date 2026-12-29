import { useEffect, useRef } from 'react';
import { X, History, AlertCircle, Building2, ArrowUpRight } from 'lucide-react';
import type { CompanyDataset, IndexedCompany } from '../data/types';
import { formatDateDisplay, formatInrCompact, formatInrExact, getStateCodeLabel } from '../utils/format';
import { StatusBadge } from './StatusBadge';
import { CopyCinButton } from './CopyCinButton';

interface CompanyDetailPanelProps {
  company: IndexedCompany | null;
  dataset: CompanyDataset;
  onClose: () => void;
  onSelectCompany: (cin: string) => void;
}

export function CompanyDetailPanel({
  company,
  dataset,
  onClose,
  onSelectCompany,
}: CompanyDetailPanelProps) {
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!company) return;
    const prevFocused = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeBtnRef.current?.focus();

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => {
      window.removeEventListener('keydown', handleKey);
      document.body.style.overflow = prevOverflow;
      prevFocused?.focus?.();
    };
  }, [company, onClose]);

  if (!company) return null;

  // Find sibling entities sharing the same normalized core name
  const siblings = dataset.companies.filter(
    (c) => c.coreName === company.coreName && c.cinUpper !== company.cinUpper
  );

  // Cross-company rename collisions
  const oldNameCurrentMatches = company.normOldNameMatchesCurrentCins
    .map((cin) => dataset.byCin.get(cin))
    .filter((c): c is IndexedCompany => Boolean(c));

  const usedAsOldByCompanies = company.currentNameUsedAsOldByCins
    .map((cin) => dataset.byCin.get(cin))
    .filter((c): c is IndexedCompany => Boolean(c));

  const b = company.cinBreakdown;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="detail-panel-title"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-ink/25 backdrop-blur-[1px] transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Slide-over Drawer */}
      <div className="relative z-10 flex h-full w-full max-w-lg flex-col border-l border-line bg-surface shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-line px-5 py-4 sm:px-6">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={company.status} />
              <span className="text-xs font-medium text-ink-subtle">
                {b.isValidFormat ? b.companyType : 'Registered Entity'}
              </span>
            </div>
            <h2
              id="detail-panel-title"
              className="mt-2.5 text-lg font-semibold leading-snug tracking-tight text-ink"
            >
              {company.name}
            </h2>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <span className="rounded border border-line bg-surface-subtle px-2 py-1 font-mono text-xs font-medium text-ink">
                {company.company_number}
              </span>
              <CopyCinButton cin={company.company_number} showLabel />
            </div>
          </div>

          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close company details"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-line text-ink-muted transition-colors hover:bg-surface-subtle hover:text-ink"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-6 overflow-y-auto px-5 py-5 sm:px-6">
          {/* Core Snapshot */}
          <section aria-labelledby="snapshot-heading">
            <h3
              id="snapshot-heading"
              className="text-[11px] font-semibold uppercase tracking-[0.06em] text-ink-subtle"
            >
              Entity Snapshot
            </h3>
            <dl className="mt-2.5 grid grid-cols-2 gap-3 rounded-lg border border-line bg-surface-hover p-4">
              <div>
                <dt className="text-xs text-ink-muted">Registered State</dt>
                <dd className="mt-0.5 text-sm font-semibold text-ink">{company.state}</dd>
              </div>
              <div>
                <dt className="text-xs text-ink-muted">Incorporation Date</dt>
                <dd className="mt-0.5 text-sm font-semibold text-ink tabular-nums">
                  {formatDateDisplay(company.incorporated)}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-ink-muted">Paid-up Capital (INR)</dt>
                <dd className="mt-0.5 text-sm font-semibold text-ink tabular-nums">
                  {formatInrCompact(company.paid_up_capital_inr)}
                </dd>
                <dd className="text-[11px] text-ink-subtle tabular-nums">
                  {formatInrExact(company.paid_up_capital_inr)}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-ink-muted">Company Status</dt>
                <dd className="mt-0.5 text-sm font-semibold text-ink">{company.status}</dd>
              </div>
            </dl>
          </section>

          {/* Rename History */}
          {company.hasOldName && (
            <section aria-labelledby="rename-heading">
              <h3
                id="rename-heading"
                className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.06em] text-ink-subtle"
              >
                <History className="h-3.5 w-3.5 text-amber-700" aria-hidden="true" />
                Name Change History
              </h3>
              <div className="mt-2.5 rounded-lg border border-amber-200 bg-amber-50/70 p-4 text-sm">
                <p className="text-xs font-medium text-amber-900">Previously registered as</p>
                <p className="mt-0.5 font-semibold text-ink">{company.old_name}</p>
                <p className="mt-2 text-xs text-amber-950/80">
                  Current legal name: <span className="font-medium text-ink">{company.name}</span>
                </p>

                {oldNameCurrentMatches.length > 0 && (
                  <div className="mt-3 border-t border-amber-200/80 pt-3">
                    <div className="flex items-start gap-1.5 text-xs text-amber-950">
                      <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-700" aria-hidden="true" />
                      <span>
                        <strong>Disambiguation note:</strong> {oldNameCurrentMatches.length}{' '}
                        other {oldNameCurrentMatches.length === 1 ? 'entity' : 'entities'} currently{' '}
                        {oldNameCurrentMatches.length === 1 ? 'uses' : 'use'} a similar or identical
                        current name:
                      </span>
                    </div>
                    <ul className="mt-2 space-y-1.5">
                      {oldNameCurrentMatches.slice(0, 4).map((m) => (
                        <li key={m.cinUpper}>
                          <button
                            type="button"
                            onClick={() => onSelectCompany(m.cinUpper)}
                            className="flex w-full items-center justify-between rounded border border-amber-200/70 bg-surface px-2.5 py-1.5 text-left text-xs transition-colors hover:border-accent-border hover:bg-accent-soft/40"
                          >
                            <span className="min-w-0 truncate">
                              <span className="font-medium text-ink">{m.name}</span>
                              <span className="ml-1.5 font-mono text-[11px] text-ink-muted">
                                {m.company_number}
                              </span>
                            </span>
                            <ArrowUpRight className="ml-2 h-3.5 w-3.5 shrink-0 text-accent" aria-hidden="true" />
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </section>
          )}

          {/* Reverse collision notice: another renamed entity used to bear this company's current name */}
          {usedAsOldByCompanies.length > 0 && (
            <section aria-labelledby="reverse-collision-heading">
              <h3
                id="reverse-collision-heading"
                className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.06em] text-ink-subtle"
              >
                <AlertCircle className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                Former-Name Overlap
              </h3>
              <div className="mt-2.5 rounded-lg border border-accent-border bg-accent-soft/50 p-3.5 text-xs text-ink-secondary">
                <p>
                  <strong className="font-semibold text-ink">{usedAsOldByCompanies.length}</strong>{' '}
                  {usedAsOldByCompanies.length === 1 ? 'other company' : 'other companies'} previously
                  operated under a name similar to <strong className="font-medium text-ink">{company.name}</strong>:
                </p>
                <ul className="mt-2 space-y-1.5">
                  {usedAsOldByCompanies.slice(0, 4).map((m) => (
                    <li key={m.cinUpper}>
                      <button
                        type="button"
                        onClick={() => onSelectCompany(m.cinUpper)}
                        className="flex w-full items-center justify-between gap-2 rounded border border-line bg-surface px-2.5 py-2 text-left transition-colors hover:border-accent-border hover:bg-surface-hover"
                      >
                        <div className="min-w-0">
                          <div className="truncate text-xs font-semibold text-ink">{m.name}</div>
                          <div className="mt-0.5 truncate text-[11px] text-ink-muted">
                            <span className="font-mono">{m.company_number}</span> · {m.state} · Formerly:{' '}
                            {m.old_name}
                          </div>
                        </div>
                        <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-accent" aria-hidden="true" />
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          )}

          {/* CIN Structural Breakdown */}
          {b.isValidFormat && (
            <section aria-labelledby="cin-breakdown-heading">
              <h3
                id="cin-breakdown-heading"
                className="text-[11px] font-semibold uppercase tracking-[0.06em] text-ink-subtle"
              >
                CIN Structure Breakdown
              </h3>
              <div className="mt-2.5 overflow-hidden rounded-lg border border-line">
                <table className="w-full text-xs">
                  <tbody className="divide-y divide-line">
                    <tr>
                      <td className="bg-surface-hover px-3 py-2 font-mono font-medium text-ink">
                        {b.listingCode}
                      </td>
                      <td className="px-3 py-2 text-ink-muted">Listing status</td>
                      <td className="px-3 py-2 text-right font-medium text-ink">{b.listingStatus}</td>
                    </tr>
                    <tr>
                      <td className="bg-surface-hover px-3 py-2 font-mono font-medium text-ink">
                        {b.industryCode}
                      </td>
                      <td className="px-3 py-2 text-ink-muted">NIC industry code</td>
                      <td className="px-3 py-2 text-right font-medium text-ink tabular-nums">
                        {b.industryCode}
                      </td>
                    </tr>
                    <tr>
                      <td className="bg-surface-hover px-3 py-2 font-mono font-medium text-ink">
                        {b.stateCode}
                      </td>
                      <td className="px-3 py-2 text-ink-muted">RoC state code</td>
                      <td className="px-3 py-2 text-right font-medium text-ink">
                        {getStateCodeLabel(b.stateCode)}
                      </td>
                    </tr>
                    <tr>
                      <td className="bg-surface-hover px-3 py-2 font-mono font-medium text-ink">
                        {b.incorporationYear}
                      </td>
                      <td className="px-3 py-2 text-ink-muted">Incorporation year</td>
                      <td className="px-3 py-2 text-right font-medium text-ink tabular-nums">
                        {b.incorporationYear}
                      </td>
                    </tr>
                    <tr>
                      <td className="bg-surface-hover px-3 py-2 font-mono font-medium text-ink">
                        {b.companyTypeCode}
                      </td>
                      <td className="px-3 py-2 text-ink-muted">Entity class</td>
                      <td className="px-3 py-2 text-right font-medium text-ink">{b.companyType}</td>
                    </tr>
                    <tr>
                      <td className="bg-surface-hover px-3 py-2 font-mono font-medium text-ink">
                        {b.sequenceNumber}
                      </td>
                      <td className="px-3 py-2 text-ink-muted">Registration serial</td>
                      <td className="px-3 py-2 text-right font-medium text-ink tabular-nums">
                        {b.sequenceNumber}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* Other entities sharing same core name */}
          {siblings.length > 0 && (
            <section aria-labelledby="siblings-heading">
              <h3
                id="siblings-heading"
                className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.06em] text-ink-subtle"
              >
                <Building2 className="h-3.5 w-3.5 text-ink-subtle" aria-hidden="true" />
                Other Companies with Similar Core Name ({siblings.length})
              </h3>
              <ul className="mt-2.5 space-y-2">
                {siblings.map((sib) => (
                  <li key={sib.cinUpper}>
                    <button
                      type="button"
                      onClick={() => onSelectCompany(sib.cinUpper)}
                      className="flex w-full items-start justify-between gap-3 rounded-lg border border-line bg-surface p-3 text-left transition-colors hover:border-accent-border hover:bg-surface-hover"
                    >
                      <div className="min-w-0">
                        <div className="truncate text-[13px] font-semibold text-ink">{sib.name}</div>
                        <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-ink-muted">
                          <span className="font-mono">{sib.company_number}</span>
                          <span>·</span>
                          <span>{sib.state}</span>
                          <span>·</span>
                          <span className="tabular-nums">{sib.incorporatedYear}</span>
                          <span>·</span>
                          <span className="tabular-nums">
                            {formatInrCompact(sib.paid_up_capital_inr)}
                          </span>
                        </div>
                      </div>
                      <StatusBadge status={sib.status} compact />
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        {/* Footer */}
        <div className="border-t border-line bg-surface-hover px-5 py-3 text-[11px] text-ink-muted sm:px-6">
          Note: Data shown comes from a fictional 600-company sample dataset for FileSure search evaluation.
        </div>
      </div>
    </div>
  );
}
