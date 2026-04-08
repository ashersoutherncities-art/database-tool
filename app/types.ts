export interface Subcontractor {
  id: string;
  type: 'subcontractor';
  name: string;
  licenseNumber: string;
  licenseType: string;
  licenseExpiration: string;
  insuranceStatus: 'current' | 'expired' | '';
  insuranceExpiration: string;
  qualifierName: string;
  qualifierNumber: string;
  qualifierCard: string;
  phone: string;
  email: string;
  region: string;
  serviceType: 'residential' | 'commercial' | 'both' | '';
  vendorPackageStatus: 'complete' | 'incomplete' | '';
  notes: string;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Vendor {
  id: string;
  type: 'vendor';
  name: string;
  vendorType: string;
  contactName: string;
  phone: string;
  email: string;
  paymentTerms: string;
  pricingRates: string;
  leadTimes: string;
  notes: string;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Lender {
  id: string;
  type: 'lender';
  name: string;
  loanType: string;
  interestRateRange: string;
  ltvLtcLimits: string;
  pointsFees: string;
  prepaymentPenalties: string;
  accountManager: string;
  phone: string;
  email: string;
  underwritingTimeline: string;
  notes: string;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export type DatabaseRecord = Subcontractor | Vendor | Lender;
export type RecordType = 'subcontractor' | 'vendor' | 'lender';

export const LICENSE_TYPES = [
  'General Contractor', 'Electrical', 'Plumbing', 'Mechanical', 'HVAC',
  'Roofing', 'Painting', 'Framing', 'Drywall', 'Concrete', 'Landscaping',
  'Demolition', 'Insulation', 'Fire Protection', 'Other'
];

export const VENDOR_TYPES = [
  'Material Supplier', 'Equipment Rental', 'Labor', 'Specialty',
  'Technology', 'Safety', 'Waste Management', 'Other'
];

export const LOAN_TYPES = [
  'Hard Money', 'Bridge', 'Traditional', 'Construction',
  'DSCR', 'Fix & Flip', 'Commercial', 'SBA', 'Private Money', 'Other'
];

export const REGIONS = [
  'Charlotte Metro', 'Raleigh-Durham', 'Greensboro', 'Wilmington',
  'Asheville', 'Fayetteville', 'Statewide NC', 'SC Upstate',
  'SC Lowcountry', 'Multi-State', 'Other'
];
