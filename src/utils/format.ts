import type { CinBreakdown } from '../data/types';

const MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

const inrFormatter = new Intl.NumberFormat('en-IN', {
  maximumFractionDigits: 0,
});

export function safeText(value: unknown, fallback = 'Not available'): string {
  if (typeof value !== 'string') return fallback;
  const trimmed = value.trim();
  if (!trimmed || trimmed.toLowerCase() === 'null' || trimmed.toLowerCase() === 'undefined') {
    return fallback;
  }
  return trimmed;
}

export function formatInrExact(amount: number | null | undefined): string {
  if (typeof amount !== 'number' || !Number.isFinite(amount) || amount < 0) return 'Not available';
  return `₹${inrFormatter.format(Math.round(amount))}`;
}

export function formatInrCompact(amount: number | null | undefined): string {
  if (typeof amount !== 'number' || !Number.isFinite(amount) || amount < 0) return 'Not available';
  if (amount >= 1_00_00_000) {
    const cr = amount / 1_00_00_000;
    const formatted = cr >= 100 ? cr.toFixed(0) : Number(cr.toFixed(2)).toString();
    return `₹${formatted} Cr`;
  }
  if (amount >= 1_00_000) {
    const lakhs = amount / 1_00_000;
    const formatted = lakhs >= 100 ? lakhs.toFixed(0) : Number(lakhs.toFixed(2)).toString();
    return `₹${formatted} L`;
  }
  return formatInrExact(amount);
}

function isValidCalendarDate(iso: string): boolean {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!match) return false;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) return false;
  const dt = new Date(Date.UTC(year, month - 1, day));
  return (
    dt.getUTCFullYear() === year &&
    dt.getUTCMonth() === month - 1 &&
    dt.getUTCDate() === day
  );
}

export function formatDateDisplay(iso: string | null | undefined): string {
  const cleaned = safeText(iso, '');
  if (!cleaned || !isValidCalendarDate(cleaned)) return 'Not available';
  const [year, monthStr, dayStr] = cleaned.split('-');
  const monthIdx = Number(monthStr) - 1;
  const day = Number(dayStr);
  return `${day} ${MONTHS[monthIdx]} ${year}`;
}

export { isValidCalendarDate };

const LISTING_MAP: Record<string, string> = {
  U: 'Unlisted',
  L: 'Listed',
};

const COMPANY_TYPE_MAP: Record<string, string> = {
  PTC: 'Private Limited Company',
  PLC: 'Public Limited Company',
  OPC: 'One Person Company',
  FTC: 'Foreign Company Subsidiary',
  GOI: 'Government of India Company',
  SGC: 'State Government Company',
  ULT: 'Unlimited Company',
  NPL: 'Not-for-Profit (Section 8)',
};

const CIN_REGEX = /^([LU])(\d{5})([A-Z]{2})(\d{4})([A-Z]{3})(\d{6})$/;

export function decodeCin(rawCin: string | null | undefined): CinBreakdown {
  const cin = safeText(rawCin, '').toUpperCase();
  const match = CIN_REGEX.exec(cin);
  if (!match) {
    return {
      raw: cin || 'Not available',
      listingStatus: 'Unknown',
      listingCode: '—',
      industryCode: '—',
      stateCode: '—',
      incorporationYear: '—',
      companyType: 'Unknown',
      companyTypeCode: '—',
      sequenceNumber: '—',
      isValidFormat: false,
    };
  }

  const [, listingCode, industryCode, stateCode, incorporationYear, companyTypeCode, sequenceNumber] =
    match;

  return {
    raw: cin,
    listingStatus: LISTING_MAP[listingCode] ?? listingCode,
    listingCode,
    industryCode,
    stateCode,
    incorporationYear,
    companyType: COMPANY_TYPE_MAP[companyTypeCode] ?? companyTypeCode,
    companyTypeCode,
    sequenceNumber,
    isValidFormat: true,
  };
}

export function getStateCodeLabel(code: string): string {
  const map: Record<string, string> = {
    DL: 'Delhi',
    GJ: 'Gujarat',
    KA: 'Karnataka',
    KL: 'Kerala',
    MH: 'Maharashtra',
    RJ: 'Rajasthan',
    TN: 'Tamil Nadu',
    TG: 'Telangana',
    UP: 'Uttar Pradesh',
    WB: 'West Bengal',
  };
  return map[code] ?? code;
}
