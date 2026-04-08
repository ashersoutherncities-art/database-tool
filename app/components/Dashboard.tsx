'use client';
import { Subcontractor } from '../types';

interface DashboardStats {
  totalSubs: number; totalVendors: number; totalLenders: number; totalRecords: number;
  expiringLicenses: Subcontractor[]; expiringInsurance: Subcontractor[];
  expiredInsurance: Subcontractor[]; incompletePackages: Subcontractor[];
  inactiveCount: number; activeSubs: number; activeVendors: number; activeLenders: number;
}

export default function Dashboard({ stats, onNavigate }: { stats: DashboardStats; onNavigate: (tab: any) => void }) {
  return (
    <div className="space-y-6 pt-4">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="stat-card cursor-pointer hover:border-amber-500/30 transition-colors" onClick={() => onNavigate('subcontractors')}>
          <div className="text-3xl font-bold text-amber-500">{stats.totalSubs}</div>
          <div className="text-sm text-neutral-400 mt-1">Subcontractors</div>
          <div className="text-xs text-neutral-600 mt-0.5">{stats.activeSubs} active</div>
        </div>
        <div className="stat-card cursor-pointer hover:border-blue-500/30 transition-colors" onClick={() => onNavigate('vendors')}>
          <div className="text-3xl font-bold text-blue-400">{stats.totalVendors}</div>
          <div className="text-sm text-neutral-400 mt-1">Vendors</div>
          <div className="text-xs text-neutral-600 mt-0.5">{stats.activeVendors} active</div>
        </div>
        <div className="stat-card cursor-pointer hover:border-green-500/30 transition-colors" onClick={() => onNavigate('lenders')}>
          <div className="text-3xl font-bold text-green-400">{stats.totalLenders}</div>
          <div className="text-sm text-neutral-400 mt-1">Lenders</div>
          <div className="text-xs text-neutral-600 mt-0.5">{stats.activeLenders} active</div>
        </div>
        <div className="stat-card">
          <div className="text-3xl font-bold text-neutral-300">{stats.totalRecords}</div>
          <div className="text-sm text-neutral-400 mt-1">Total Records</div>
          <div className="text-xs text-neutral-600 mt-0.5">{stats.inactiveCount} inactive</div>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="card">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <span className="text-yellow-400">⚠️</span> Expiring Licenses <span className="text-xs text-neutral-500">(30 days)</span>
          </h3>
          {stats.expiringLicenses.length === 0 ? (
            <p className="text-neutral-500 text-sm">No licenses expiring soon ✓</p>
          ) : stats.expiringLicenses.map(s => (
            <div key={s.id} className="alert-card alert-warning">
              <div className="font-medium text-yellow-400">{s.name}</div>
              <div className="text-sm text-neutral-400">{s.licenseType} - #{s.licenseNumber} • Expires: {new Date(s.licenseExpiration).toLocaleDateString()}</div>
            </div>
          ))}
        </div>

        <div className="card">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <span className="text-red-400">🛡️</span> Insurance Alerts
          </h3>
          {stats.expiredInsurance.length === 0 && stats.expiringInsurance.length === 0 ? (
            <p className="text-neutral-500 text-sm">All insurance current ✓</p>
          ) : (
            <>
              {stats.expiredInsurance.map(s => (
                <div key={s.id} className="alert-card alert-danger">
                  <div className="font-medium text-red-400">❌ {s.name}</div>
                  <div className="text-sm text-neutral-400">Insurance EXPIRED</div>
                </div>
              ))}
              {stats.expiringInsurance.map(s => (
                <div key={s.id} className="alert-card alert-warning">
                  <div className="font-medium text-yellow-400">⚠️ {s.name}</div>
                  <div className="text-sm text-neutral-400">Expires: {new Date(s.insuranceExpiration).toLocaleDateString()}</div>
                </div>
              ))}
            </>
          )}
        </div>

        <div className="card">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <span className="text-orange-400">📋</span> Incomplete Vendor Packages
          </h3>
          {stats.incompletePackages.length === 0 ? (
            <p className="text-neutral-500 text-sm">All packages complete ✓</p>
          ) : stats.incompletePackages.map(s => (
            <div key={s.id} className="alert-card alert-warning">
              <div className="font-medium text-orange-400">{s.name}</div>
              <div className="text-sm text-neutral-400">{s.licenseType} - Package incomplete</div>
            </div>
          ))}
        </div>

        <div className="card">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">⚡ Quick Actions</h3>
          <div className="space-y-2">
            <button onClick={() => onNavigate('subcontractors')} className="w-full text-left px-4 py-3 rounded-lg bg-neutral-800 hover:bg-neutral-700 transition-colors text-sm">🔨 View All Subcontractors →</button>
            <button onClick={() => onNavigate('vendors')} className="w-full text-left px-4 py-3 rounded-lg bg-neutral-800 hover:bg-neutral-700 transition-colors text-sm">📦 View All Vendors →</button>
            <button onClick={() => onNavigate('lenders')} className="w-full text-left px-4 py-3 rounded-lg bg-neutral-800 hover:bg-neutral-700 transition-colors text-sm">💰 View All Lenders →</button>
          </div>
        </div>
      </div>
    </div>
  );
}
