'use client';
import { useState, useEffect } from 'react';
import { DatabaseRecord, RecordType, LICENSE_TYPES, VENDOR_TYPES, LOAN_TYPES, REGIONS } from '../types';
import { addRecord, updateRecord, checkDuplicate } from '../store';

interface Props {
  record: DatabaseRecord | null;
  defaultType?: RecordType;
  onClose: () => void;
  onSave: () => void;
}

export default function RecordModal({ record, defaultType, onClose, onSave }: Props) {
  const [type, setType] = useState<RecordType>(record?.type || defaultType || 'subcontractor');
  const [form, setForm] = useState<any>(record || {});
  const [error, setError] = useState('');

  useEffect(() => {
    if (record) { setForm(record); setType(record.type); }
    else { setForm({ type, active: true }); }
  }, [record, type]);

  const set = (key: string, value: any) => setForm((f: any) => ({ ...f, [key]: value }));

  const handleSave = () => {
    if (!form.name?.trim()) { setError('Name is required'); return; }
    if (checkDuplicate(form.name, type, record?.id)) {
      if (!confirm(`A ${type} named "${form.name}" already exists. Add anyway?`)) return;
    }
    if (record) { updateRecord(record.id, { ...form, type }); }
    else { addRecord({ ...form, type, active: form.active !== false }); }
    onSave();
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => set('qualifierCard', reader.result as string);
    reader.readAsDataURL(file);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold">{record ? 'Edit' : 'Add'} Record</h2>
          <button onClick={onClose} className="text-neutral-500 hover:text-white text-xl">✕</button>
        </div>

        {error && <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-3 mb-4 text-red-400 text-sm">{error}</div>}

        {!record && (
          <div className="mb-4">
            <label className="block text-sm text-neutral-400 mb-1">Record Type</label>
            <div className="flex gap-2">
              {(['subcontractor', 'vendor', 'lender'] as RecordType[]).map(t => (
                <button key={t} onClick={() => { setType(t); setForm({ type: t, active: true }); }}
                  className={`tab ${type === t ? 'tab-active' : 'tab-inactive'}`}>
                  {t === 'subcontractor' ? '🔨' : t === 'vendor' ? '📦' : '💰'} {t.charAt(0).toUpperCase() + t.slice(1)}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="space-y-4">
          <div>
            <label className="block text-sm text-neutral-400 mb-1">Name *</label>
            <input className="input" value={form.name || ''} onChange={e => set('name', e.target.value)} placeholder="Enter name..." />
          </div>

          {type === 'subcontractor' && (
            <>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="block text-sm text-neutral-400 mb-1">License #</label><input className="input" value={form.licenseNumber || ''} onChange={e => set('licenseNumber', e.target.value)} /></div>
                <div><label className="block text-sm text-neutral-400 mb-1">License Type</label><select className="select-field" value={form.licenseType || ''} onChange={e => set('licenseType', e.target.value)}><option value="">Select...</option>{LICENSE_TYPES.map(t => <option key={t} value={t}>{t}</option>)}</select></div>
                <div><label className="block text-sm text-neutral-400 mb-1">License Expiration</label><input type="date" className="input" value={form.licenseExpiration || ''} onChange={e => set('licenseExpiration', e.target.value)} /></div>
                <div><label className="block text-sm text-neutral-400 mb-1">Insurance Status</label><select className="select-field" value={form.insuranceStatus || ''} onChange={e => set('insuranceStatus', e.target.value)}><option value="">Select...</option><option value="current">Current</option><option value="expired">Expired</option></select></div>
                <div><label className="block text-sm text-neutral-400 mb-1">Insurance Expiration</label><input type="date" className="input" value={form.insuranceExpiration || ''} onChange={e => set('insuranceExpiration', e.target.value)} /></div>
                <div><label className="block text-sm text-neutral-400 mb-1">Region</label><select className="select-field" value={form.region || ''} onChange={e => set('region', e.target.value)}><option value="">Select...</option>{REGIONS.map(r => <option key={r} value={r}>{r}</option>)}</select></div>
                <div><label className="block text-sm text-neutral-400 mb-1">Qualifier Name</label><input className="input" value={form.qualifierName || ''} onChange={e => set('qualifierName', e.target.value)} /></div>
                <div><label className="block text-sm text-neutral-400 mb-1">Qualifier #</label><input className="input" value={form.qualifierNumber || ''} onChange={e => set('qualifierNumber', e.target.value)} /></div>
                <div><label className="block text-sm text-neutral-400 mb-1">Service Type</label><select className="select-field" value={form.serviceType || ''} onChange={e => set('serviceType', e.target.value)}><option value="">Select...</option><option value="residential">Residential</option><option value="commercial">Commercial</option><option value="both">Both</option></select></div>
                <div><label className="block text-sm text-neutral-400 mb-1">Vendor Package</label><select className="select-field" value={form.vendorPackageStatus || ''} onChange={e => set('vendorPackageStatus', e.target.value)}><option value="">Select...</option><option value="complete">Complete</option><option value="incomplete">Incomplete</option></select></div>
              </div>
              <div>
                <label className="block text-sm text-neutral-400 mb-1">Qualifier Card (Image)</label>
                <input type="file" accept="image/*" onChange={handleImageUpload} className="input" />
                {form.qualifierCard && <img src={form.qualifierCard} alt="Qualifier Card" className="mt-2 max-h-32 rounded-lg" />}
              </div>
            </>
          )}

          {type === 'vendor' && (
            <div className="grid grid-cols-2 gap-3">
              <div><label className="block text-sm text-neutral-400 mb-1">Vendor Type</label><select className="select-field" value={form.vendorType || ''} onChange={e => set('vendorType', e.target.value)}><option value="">Select...</option>{VENDOR_TYPES.map(t => <option key={t} value={t}>{t}</option>)}</select></div>
              <div><label className="block text-sm text-neutral-400 mb-1">Contact Name</label><input className="input" value={form.contactName || ''} onChange={e => set('contactName', e.target.value)} /></div>
              <div><label className="block text-sm text-neutral-400 mb-1">Payment Terms</label><input className="input" value={form.paymentTerms || ''} onChange={e => set('paymentTerms', e.target.value)} placeholder="e.g., Net 30" /></div>
              <div><label className="block text-sm text-neutral-400 mb-1">Lead Times</label><input className="input" value={form.leadTimes || ''} onChange={e => set('leadTimes', e.target.value)} /></div>
              <div className="col-span-2"><label className="block text-sm text-neutral-400 mb-1">Pricing/Rates</label><input className="input" value={form.pricingRates || ''} onChange={e => set('pricingRates', e.target.value)} /></div>
            </div>
          )}

          {type === 'lender' && (
            <div className="grid grid-cols-2 gap-3">
              <div><label className="block text-sm text-neutral-400 mb-1">Loan Type</label><select className="select-field" value={form.loanType || ''} onChange={e => set('loanType', e.target.value)}><option value="">Select...</option>{LOAN_TYPES.map(t => <option key={t} value={t}>{t}</option>)}</select></div>
              <div><label className="block text-sm text-neutral-400 mb-1">Interest Rate Range</label><input className="input" value={form.interestRateRange || ''} onChange={e => set('interestRateRange', e.target.value)} placeholder="e.g., 9% - 12%" /></div>
              <div><label className="block text-sm text-neutral-400 mb-1">LTV/LTC Limits</label><input className="input" value={form.ltvLtcLimits || ''} onChange={e => set('ltvLtcLimits', e.target.value)} /></div>
              <div><label className="block text-sm text-neutral-400 mb-1">Points/Fees</label><input className="input" value={form.pointsFees || ''} onChange={e => set('pointsFees', e.target.value)} /></div>
              <div><label className="block text-sm text-neutral-400 mb-1">Prepayment Penalties</label><input className="input" value={form.prepaymentPenalties || ''} onChange={e => set('prepaymentPenalties', e.target.value)} /></div>
              <div><label className="block text-sm text-neutral-400 mb-1">Underwriting Timeline</label><input className="input" value={form.underwritingTimeline || ''} onChange={e => set('underwritingTimeline', e.target.value)} /></div>
              <div className="col-span-2"><label className="block text-sm text-neutral-400 mb-1">Account Manager</label><input className="input" value={form.accountManager || ''} onChange={e => set('accountManager', e.target.value)} /></div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div><label className="block text-sm text-neutral-400 mb-1">Phone</label><input className="input" value={form.phone || ''} onChange={e => set('phone', e.target.value)} placeholder="704-555-0000" /></div>
            <div><label className="block text-sm text-neutral-400 mb-1">Email</label><input type="email" className="input" value={form.email || ''} onChange={e => set('email', e.target.value)} /></div>
          </div>

          <div><label className="block text-sm text-neutral-400 mb-1">Notes</label><textarea className="input min-h-[80px]" value={form.notes || ''} onChange={e => set('notes', e.target.value)} /></div>

          <div className="flex items-center gap-2">
            <input type="checkbox" id="active" checked={form.active !== false} onChange={e => set('active', e.target.checked)} className="accent-amber-500" />
            <label htmlFor="active" className="text-sm text-neutral-300">Active</label>
          </div>
        </div>

        <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-neutral-800">
          <button onClick={onClose} className="btn btn-secondary">Cancel</button>
          <button onClick={handleSave} className="btn btn-primary">{record ? 'Update' : 'Add'} Record</button>
        </div>
      </div>
    </div>
  );
}
