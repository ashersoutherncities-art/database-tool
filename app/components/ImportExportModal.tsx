'use client';
import { useState, useRef } from 'react';

interface Props { onClose: () => void; onImport: (csv: string) => void; }

export default function ImportExportModal({ onClose, onImport }: Props) {
  const [csvText, setCsvText] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setCsvText(reader.result as string);
    reader.readAsText(file);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold">Import CSV</h2>
          <button onClick={onClose} className="text-neutral-500 hover:text-white text-xl">✕</button>
        </div>
        <div className="space-y-4">
          <div><label className="block text-sm text-neutral-400 mb-2">Upload CSV File</label><input ref={fileRef} type="file" accept=".csv" onChange={handleFileUpload} className="input" /></div>
          <div className="text-center text-neutral-500 text-sm">— or paste CSV data —</div>
          <textarea className="input min-h-[200px] font-mono text-xs" value={csvText} onChange={e => setCsvText(e.target.value)}
            placeholder={`type,name,phone,email,active,notes...\nsubcontractor,John's Electric,704-555-0000,john@email.com,true,Great electrician\nvendor,ABC Supply,704-555-1111,sales@abc.com,true,Material supplier`} />
          <div className="bg-neutral-800 rounded-lg p-3 text-xs text-neutral-400">
            <p className="font-medium text-neutral-300 mb-1">CSV Format Requirements:</p>
            <ul className="list-disc list-inside space-y-0.5">
              <li>First row must be headers</li>
              <li>Must include <code className="text-amber-400">type</code> column (subcontractor, vendor, or lender)</li>
              <li>Must include <code className="text-amber-400">name</code> column</li>
              <li>Duplicates (same name + type) will be skipped</li>
            </ul>
          </div>
        </div>
        <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-neutral-800">
          <button onClick={onClose} className="btn btn-secondary">Cancel</button>
          <button onClick={() => { if (csvText.trim()) { onImport(csvText); onClose(); } }} className="btn btn-primary" disabled={!csvText.trim()}>Import Data</button>
        </div>
      </div>
    </div>
  );
}
