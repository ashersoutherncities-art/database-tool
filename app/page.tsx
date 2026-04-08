'use client';
import { useState, useEffect, useCallback } from 'react';
import { DatabaseRecord, RecordType } from './types';
import { searchRecords, deleteRecord, exportToCSV, importFromCSV, loadSampleData, getDashboardStats } from './store';
import Dashboard from './components/Dashboard';
import DataTable from './components/DataTable';
import RecordModal from './components/RecordModal';
import ImportExportModal from './components/ImportExportModal';

type Tab = 'dashboard' | 'subcontractors' | 'vendors' | 'lenders';

const TYPE_MAP: { [key: string]: RecordType } = { subcontractors: 'subcontractor', vendors: 'vendor', lenders: 'lender' };

export default function Home() {
  const [activeTab, setActiveTab] = useState<Tab>('dashboard');
  const [records, setRecords] = useState<DatabaseRecord[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'' | 'active' | 'inactive'>('');
  const [showModal, setShowModal] = useState(false);
  const [editRecord, setEditRecord] = useState<DatabaseRecord | null>(null);
  const [showImportExport, setShowImportExport] = useState(false);
  const [mounted, setMounted] = useState(false);

  const refresh = useCallback(() => {
    const type = TYPE_MAP[activeTab];
    setRecords(searchRecords(searchQuery, type, statusFilter || undefined));
  }, [activeTab, searchQuery, statusFilter]);

  useEffect(() => { loadSampleData(); setMounted(true); }, []);
  useEffect(() => { if (mounted) refresh(); }, [mounted, refresh]);

  const handleDelete = (id: string) => { if (confirm('Delete this record?')) { deleteRecord(id); refresh(); } };
  const handleEdit = (record: DatabaseRecord) => { setEditRecord(record); setShowModal(true); };
  const handleAdd = () => { setEditRecord(null); setShowModal(true); };

  const handleExport = () => {
    const csv = exportToCSV(TYPE_MAP[activeTab]);
    if (!csv) { alert('No data to export'); return; }
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url;
    a.download = `sce_${activeTab}_${new Date().toISOString().split('T')[0]}.csv`;
    a.click(); URL.revokeObjectURL(url);
  };

  const handleImport = (csv: string) => {
    const result = importFromCSV(csv);
    alert(`Import complete: ${result.added} added, ${result.duplicates} duplicates skipped, ${result.errors} errors`);
    refresh();
  };

  if (!mounted) return <div className="flex items-center justify-center min-h-screen"><div className="text-neutral-500">Loading...</div></div>;

  const stats = getDashboardStats();

  const tabs: { key: Tab; label: string; count?: number }[] = [
    { key: 'dashboard', label: '📊 Dashboard' },
    { key: 'subcontractors', label: '🔨 Subcontractors', count: stats.totalSubs },
    { key: 'vendors', label: '📦 Vendors', count: stats.totalVendors },
    { key: 'lenders', label: '💰 Lenders', count: stats.totalLenders },
  ];

  return (
    <div className="min-h-screen">
      <header className="border-b border-neutral-800 bg-neutral-950/80 backdrop-blur-sm sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-2xl font-bold text-white">SCE Database</h1>
              <p className="text-sm text-neutral-500">Southern Cities Enterprises</p>
            </div>
            <div className="flex gap-2">
              <button onClick={() => setShowImportExport(true)} className="btn btn-secondary btn-sm">📥 Import CSV</button>
              <button onClick={handleExport} className="btn btn-secondary btn-sm">📤 Export CSV</button>
              {activeTab !== 'dashboard' && <button onClick={handleAdd} className="btn btn-primary btn-sm">+ Add New</button>}
            </div>
          </div>
          <div className="flex gap-1 overflow-x-auto">
            {tabs.map(t => (
              <button key={t.key} onClick={() => setActiveTab(t.key)} className={`tab whitespace-nowrap ${activeTab === t.key ? 'tab-active' : 'tab-inactive'}`}>
                {t.label}{t.count !== undefined && <span className="ml-1.5 opacity-70">({t.count})</span>}
              </button>
            ))}
          </div>
        </div>
      </header>

      {activeTab !== 'dashboard' && (
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex gap-3">
            <div className="flex-1 relative">
              <input type="text" placeholder="Search by name, license #, contact, notes..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} className="input pl-10" />
              <span className="absolute left-3 top-2.5 text-neutral-500">🔍</span>
            </div>
            <select value={statusFilter} onChange={e => setStatusFilter(e.target.value as any)} className="select-field w-40">
              <option value="">All Status</option><option value="active">Active</option><option value="inactive">Inactive</option>
            </select>
          </div>
        </div>
      )}

      <main className="max-w-7xl mx-auto px-4 pb-8">
        {activeTab === 'dashboard' ? (
          <Dashboard stats={stats} onNavigate={setActiveTab} />
        ) : (
          <DataTable records={records} type={TYPE_MAP[activeTab]} onEdit={handleEdit} onDelete={handleDelete} />
        )}
      </main>

      {showModal && <RecordModal record={editRecord} defaultType={TYPE_MAP[activeTab]} onClose={() => { setShowModal(false); setEditRecord(null); }} onSave={() => { setShowModal(false); setEditRecord(null); refresh(); }} />}
      {showImportExport && <ImportExportModal onClose={() => setShowImportExport(false)} onImport={handleImport} />}
    </div>
  );
}
