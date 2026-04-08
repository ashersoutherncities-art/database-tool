'use client';
import { DatabaseRecord, Subcontractor, RecordType } from './types';

const STORAGE_KEY = 'sce_database';

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

function now(): string {
  return new Date().toISOString();
}

export function getAllRecords(): DatabaseRecord[] {
  if (typeof window === 'undefined') return [];
  const data = localStorage.getItem(STORAGE_KEY);
  return data ? JSON.parse(data) : [];
}

export function saveAllRecords(records: DatabaseRecord[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
}

export function addRecord(record: any): DatabaseRecord {
  const records = getAllRecords();
  const newRecord = { ...record, id: generateId(), createdAt: now(), updatedAt: now() } as DatabaseRecord;
  records.push(newRecord);
  saveAllRecords(records);
  return newRecord;
}

export function updateRecord(id: string, updates: any): DatabaseRecord | null {
  const records = getAllRecords();
  const index = records.findIndex(r => r.id === id);
  if (index === -1) return null;
  records[index] = { ...records[index], ...updates, updatedAt: now() } as DatabaseRecord;
  saveAllRecords(records);
  return records[index];
}

export function deleteRecord(id: string): boolean {
  const records = getAllRecords();
  const filtered = records.filter(r => r.id !== id);
  if (filtered.length === records.length) return false;
  saveAllRecords(filtered);
  return true;
}

export function searchRecords(query: string, typeFilter?: RecordType, statusFilter?: string): DatabaseRecord[] {
  let records = getAllRecords();
  if (typeFilter) records = records.filter(r => r.type === typeFilter);
  if (statusFilter) records = records.filter(r => r.active === (statusFilter === 'active'));
  if (!query.trim()) return records;
  const q = query.toLowerCase();
  return records.filter(r => Object.values(r).some(v => typeof v === 'string' && v.toLowerCase().includes(q)));
}

export function checkDuplicate(name: string, type: RecordType, excludeId?: string): boolean {
  return getAllRecords().some(r => r.type === type && r.name.toLowerCase() === name.toLowerCase() && r.id !== excludeId);
}

export function getDashboardStats() {
  const records = getAllRecords();
  const subs = records.filter(r => r.type === 'subcontractor') as Subcontractor[];
  const vendors = records.filter(r => r.type === 'vendor');
  const lenders = records.filter(r => r.type === 'lender');
  const thirtyDays = new Date(); thirtyDays.setDate(thirtyDays.getDate() + 30);
  const today = new Date();

  return {
    totalSubs: subs.length,
    totalVendors: vendors.length,
    totalLenders: lenders.length,
    totalRecords: records.length,
    expiringLicenses: subs.filter(s => { if (!s.licenseExpiration) return false; const e = new Date(s.licenseExpiration); return e <= thirtyDays && e >= today; }),
    expiringInsurance: subs.filter(s => { if (!s.insuranceExpiration) return false; const e = new Date(s.insuranceExpiration); return e <= thirtyDays && e >= today; }),
    expiredInsurance: subs.filter(s => s.insuranceStatus === 'expired'),
    incompletePackages: subs.filter(s => s.vendorPackageStatus === 'incomplete'),
    inactiveCount: records.filter(r => !r.active).length,
    activeSubs: subs.filter(s => s.active).length,
    activeVendors: vendors.filter(v => v.active).length,
    activeLenders: lenders.filter(l => l.active).length,
  };
}

export function exportToCSV(type?: RecordType): string {
  let records = getAllRecords();
  if (type) records = records.filter(r => r.type === type);
  if (records.length === 0) return '';
  const allKeys = new Set<string>();
  records.forEach(r => Object.keys(r).forEach(k => { if (k !== 'qualifierCard') allKeys.add(k); }));
  const headers = Array.from(allKeys);
  const rows = records.map(r => headers.map(h => {
    const val = (r as any)[h]; if (val === undefined || val === null) return '';
    const str = String(val);
    return (str.includes(',') || str.includes('"') || str.includes('\n')) ? `"${str.replace(/"/g, '""')}"` : str;
  }).join(','));
  return [headers.join(','), ...rows].join('\n');
}

export function importFromCSV(csv: string): { added: number; duplicates: number; errors: number } {
  const lines = csv.split('\n').filter(l => l.trim());
  if (lines.length < 2) return { added: 0, duplicates: 0, errors: 0 };
  const headers = parseCSVLine(lines[0]);
  let added = 0, duplicates = 0, errors = 0;
  for (let i = 1; i < lines.length; i++) {
    try {
      const values = parseCSVLine(lines[i]);
      const obj: any = {};
      headers.forEach((h, idx) => { obj[h] = values[idx] || ''; });
      if (!obj.type || !obj.name) { errors++; continue; }
      if (obj.active !== undefined) obj.active = obj.active === 'true';
      if (checkDuplicate(obj.name, obj.type)) { duplicates++; continue; }
      delete obj.id; delete obj.createdAt; delete obj.updatedAt;
      addRecord(obj); added++;
    } catch { errors++; }
  }
  return { added, duplicates, errors };
}

function parseCSVLine(line: string): string[] {
  const result: string[] = []; let current = ''; let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    if (inQuotes) {
      if (line[i] === '"' && line[i + 1] === '"') { current += '"'; i++; }
      else if (line[i] === '"') { inQuotes = false; }
      else { current += line[i]; }
    } else {
      if (line[i] === '"') { inQuotes = true; }
      else if (line[i] === ',') { result.push(current); current = ''; }
      else { current += line[i]; }
    }
  }
  result.push(current); return result;
}

export function loadSampleData(): void {
  if (getAllRecords().length > 0) return;
  const sampleSubs: any[] = [
    { type: 'subcontractor', name: 'J&R Electric LLC', licenseNumber: 'EL-29384', licenseType: 'Electrical', licenseExpiration: '2026-06-15', insuranceStatus: 'current', insuranceExpiration: '2026-08-01', qualifierName: 'James Rodriguez', qualifierNumber: 'QE-1192', qualifierCard: '', phone: '704-555-0123', email: 'james@jrelectric.com', region: 'Charlotte Metro', serviceType: 'both', vendorPackageStatus: 'complete', notes: 'Reliable, does commercial and residential. Fast turnaround.', active: true },
    { type: 'subcontractor', name: 'Carolina Plumbing Solutions', licenseNumber: 'PL-44821', licenseType: 'Plumbing', licenseExpiration: '2026-04-20', insuranceStatus: 'current', insuranceExpiration: '2026-04-10', qualifierName: 'Mike Thompson', qualifierNumber: 'QP-8834', qualifierCard: '', phone: '704-555-0456', email: 'mike@carolinaplumbing.com', region: 'Charlotte Metro', serviceType: 'residential', vendorPackageStatus: 'incomplete', notes: 'License expiring soon. Good for rehab projects.', active: true },
    { type: 'subcontractor', name: 'Apex Framing & Drywall', licenseNumber: 'GC-77123', licenseType: 'Framing', licenseExpiration: '2027-01-15', insuranceStatus: 'expired', insuranceExpiration: '2026-02-28', qualifierName: 'David Chen', qualifierNumber: 'QG-4421', qualifierCard: '', phone: '919-555-0789', email: 'david@apexframing.com', region: 'Raleigh-Durham', serviceType: 'residential', vendorPackageStatus: 'incomplete', notes: 'Insurance expired - DO NOT USE until renewed.', active: false },
    { type: 'subcontractor', name: 'Southern Mechanical Inc', licenseNumber: 'MC-55902', licenseType: 'HVAC', licenseExpiration: '2027-03-01', insuranceStatus: 'current', insuranceExpiration: '2027-01-15', qualifierName: 'Robert Williams', qualifierNumber: 'QM-6677', qualifierCard: '', phone: '704-555-1234', email: 'rob@southernmech.com', region: 'Charlotte Metro', serviceType: 'both', vendorPackageStatus: 'complete', notes: 'Premium pricing but excellent quality.', active: true },
    { type: 'subcontractor', name: 'Piedmont Roofing Co', licenseNumber: 'RF-33201', licenseType: 'Roofing', licenseExpiration: '2026-09-30', insuranceStatus: 'current', insuranceExpiration: '2026-11-15', qualifierName: 'Tony Martinez', qualifierNumber: 'QR-2290', qualifierCard: '', phone: '704-555-5678', email: 'tony@piedmontroofing.com', region: 'Charlotte Metro', serviceType: 'residential', vendorPackageStatus: 'complete', notes: 'Go-to roofer for SFR rehabs.', active: true },
  ];
  const sampleVendors: any[] = [
    { type: 'vendor', name: 'ABC Supply Co', vendorType: 'Material Supplier', contactName: 'Sarah Johnson', phone: '704-555-2001', email: 'sarah@abcsupply.com', paymentTerms: 'Net 30', pricingRates: '15% off retail', leadTimes: '3-5 business days', notes: 'Primary roofing material supplier.', active: true },
    { type: 'vendor', name: 'Sunbelt Rentals', vendorType: 'Equipment Rental', contactName: 'Tom Baker', phone: '704-555-2002', email: 'tom@sunbelt.com', paymentTerms: 'Weekly billing', pricingRates: 'See rate card', leadTimes: 'Same day', notes: 'Heavy equipment and tools.', active: true },
    { type: 'vendor', name: 'BuildersTrend Software', vendorType: 'Technology', contactName: 'Support', phone: '888-555-3003', email: 'support@builderstrend.com', paymentTerms: 'Monthly', pricingRates: '$199/mo', leadTimes: 'Instant', notes: 'Considering for job tracking.', active: false },
    { type: 'vendor', name: 'Queen City Concrete', vendorType: 'Material Supplier', contactName: 'Marcus Green', phone: '704-555-4004', email: 'marcus@qcconcrete.com', paymentTerms: 'COD', pricingRates: '$145/yard delivered', leadTimes: '24-48 hours', notes: 'Min order 5 yards.', active: true },
  ];
  const sampleLenders: any[] = [
    { type: 'lender', name: 'Kiavi', loanType: 'Fix & Flip', interestRateRange: '9.5% - 12%', ltvLtcLimits: '90% LTC, 75% ARV', pointsFees: '1.5 - 3 points', prepaymentPenalties: 'None', accountManager: 'Lisa Park', phone: '800-555-5001', email: 'lisa.park@kiavi.com', underwritingTimeline: '7-10 business days', notes: 'Fast close for fix & flip.', active: true },
    { type: 'lender', name: 'Lima One Capital', loanType: 'Hard Money', interestRateRange: '10% - 13%', ltvLtcLimits: '85% LTC, 70% ARV', pointsFees: '2 - 4 points', prepaymentPenalties: '6 month minimum', accountManager: 'Jake Morrison', phone: '800-555-5002', email: 'jake@limaone.com', underwritingTimeline: '10-14 business days', notes: 'Flexible on property condition.', active: true },
    { type: 'lender', name: 'Velocity Mortgage', loanType: 'DSCR', interestRateRange: '7.5% - 9.5%', ltvLtcLimits: '80% LTV', pointsFees: '1 - 2 points', prepaymentPenalties: '3 year step-down', accountManager: 'Rachel Kim', phone: '800-555-5003', email: 'rachel@velocitymortgage.com', underwritingTimeline: '14-21 business days', notes: 'Best for rental portfolio financing.', active: true },
    { type: 'lender', name: 'Local Credit Union', loanType: 'Traditional', interestRateRange: '6.5% - 7.5%', ltvLtcLimits: '80% LTV', pointsFees: '0.5 points', prepaymentPenalties: 'None', accountManager: 'Patricia Davis', phone: '704-555-5004', email: 'patricia@localcu.com', underwritingTimeline: '30-45 business days', notes: 'Cheapest but slowest.', active: true },
    { type: 'lender', name: 'RCN Capital', loanType: 'Bridge', interestRateRange: '8.5% - 11%', ltvLtcLimits: '85% LTV', pointsFees: '2 - 3 points', prepaymentPenalties: 'None after 6 months', accountManager: 'Chris Taylor', phone: '800-555-5005', email: 'chris@rcncapital.com', underwritingTimeline: '10-15 business days', notes: 'Flexible on exit strategy.', active: false },
  ];
  [...sampleSubs, ...sampleVendors, ...sampleLenders].forEach(r => addRecord(r));
}
