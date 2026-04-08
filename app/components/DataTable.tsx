'use client';
import { DatabaseRecord, RecordType, Subcontractor, Vendor, Lender } from '../types';

interface Props {
  records: DatabaseRecord[];
  type: RecordType;
  onEdit: (record: DatabaseRecord) => void;
  onDelete: (id: string) => void;
}

export default function DataTable({ records, type, onEdit, onDelete }: Props) {
  if (records.length === 0) {
    return (
      <div className="card text-center py-12">
        <div className="text-4xl mb-3">📭</div>
        <p className="text-neutral-400">No records found</p>
        <p className="text-neutral-600 text-sm mt-1">Add a new record or adjust your search filters</p>
      </div>
    );
  }

  if (type === 'subcontractor') return <SubTable records={records as Subcontractor[]} onEdit={onEdit} onDelete={onDelete} />;
  if (type === 'vendor') return <VendorTable records={records as Vendor[]} onEdit={onEdit} onDelete={onDelete} />;
  return <LenderTable records={records as Lender[]} onEdit={onEdit} onDelete={onDelete} />;
}

function SubTable({ records, onEdit, onDelete }: { records: Subcontractor[]; onEdit: (r: DatabaseRecord) => void; onDelete: (id: string) => void }) {
  return (
    <div className="card p-0 overflow-hidden">
      <div className="table-container">
        <table>
          <thead><tr><th>Name</th><th>License</th><th>Type</th><th>Expiration</th><th>Insurance</th><th>Region</th><th>Package</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            {records.map(r => (
              <tr key={r.id}>
                <td><div className="font-medium text-white">{r.name}</div><div className="text-xs text-neutral-500">{r.phone}</div></td>
                <td className="text-neutral-300 font-mono text-xs">{r.licenseNumber}</td>
                <td><span className="badge badge-blue">{r.licenseType}</span></td>
                <td className="text-sm">{r.licenseExpiration ? new Date(r.licenseExpiration).toLocaleDateString() : '—'}</td>
                <td><span className={`badge ${r.insuranceStatus === 'current' ? 'badge-green' : r.insuranceStatus === 'expired' ? 'badge-red' : 'badge-gray'}`}>{r.insuranceStatus || 'N/A'}</span></td>
                <td className="text-sm text-neutral-400">{r.region}</td>
                <td><span className={`badge ${r.vendorPackageStatus === 'complete' ? 'badge-green' : r.vendorPackageStatus === 'incomplete' ? 'badge-yellow' : 'badge-gray'}`}>{r.vendorPackageStatus || 'N/A'}</span></td>
                <td><span className={`badge ${r.active ? 'badge-green' : 'badge-red'}`}>{r.active ? 'Active' : 'Inactive'}</span></td>
                <td><div className="flex gap-1"><button onClick={() => onEdit(r)} className="btn btn-secondary btn-sm">✏️</button><button onClick={() => onDelete(r.id)} className="btn btn-danger btn-sm">🗑️</button></div></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function VendorTable({ records, onEdit, onDelete }: { records: Vendor[]; onEdit: (r: DatabaseRecord) => void; onDelete: (id: string) => void }) {
  return (
    <div className="card p-0 overflow-hidden">
      <div className="table-container">
        <table>
          <thead><tr><th>Vendor Name</th><th>Type</th><th>Contact</th><th>Payment Terms</th><th>Lead Time</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            {records.map(r => (
              <tr key={r.id}>
                <td><div className="font-medium text-white">{r.name}</div><div className="text-xs text-neutral-500">{r.email}</div></td>
                <td><span className="badge badge-blue">{r.vendorType}</span></td>
                <td><div className="text-sm">{r.contactName}</div><div className="text-xs text-neutral-500">{r.phone}</div></td>
                <td className="text-sm text-neutral-300">{r.paymentTerms}</td>
                <td className="text-sm text-neutral-400">{r.leadTimes}</td>
                <td><span className={`badge ${r.active ? 'badge-green' : 'badge-red'}`}>{r.active ? 'Active' : 'Inactive'}</span></td>
                <td><div className="flex gap-1"><button onClick={() => onEdit(r)} className="btn btn-secondary btn-sm">✏️</button><button onClick={() => onDelete(r.id)} className="btn btn-danger btn-sm">🗑️</button></div></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function LenderTable({ records, onEdit, onDelete }: { records: Lender[]; onEdit: (r: DatabaseRecord) => void; onDelete: (id: string) => void }) {
  return (
    <div className="card p-0 overflow-hidden">
      <div className="table-container">
        <table>
          <thead><tr><th>Lender Name</th><th>Loan Type</th><th>Rate Range</th><th>LTV/LTC</th><th>Points</th><th>Timeline</th><th>Contact</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            {records.map(r => (
              <tr key={r.id}>
                <td><div className="font-medium text-white">{r.name}</div><div className="text-xs text-neutral-500">{r.email}</div></td>
                <td><span className="badge badge-blue">{r.loanType}</span></td>
                <td className="text-sm text-green-400 font-mono">{r.interestRateRange}</td>
                <td className="text-sm text-neutral-300">{r.ltvLtcLimits}</td>
                <td className="text-sm text-neutral-400">{r.pointsFees}</td>
                <td className="text-sm text-neutral-400">{r.underwritingTimeline}</td>
                <td><div className="text-sm">{r.accountManager}</div><div className="text-xs text-neutral-500">{r.phone}</div></td>
                <td><span className={`badge ${r.active ? 'badge-green' : 'badge-red'}`}>{r.active ? 'Active' : 'Inactive'}</span></td>
                <td><div className="flex gap-1"><button onClick={() => onEdit(r)} className="btn btn-secondary btn-sm">✏️</button><button onClick={() => onDelete(r.id)} className="btn btn-danger btn-sm">🗑️</button></div></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
