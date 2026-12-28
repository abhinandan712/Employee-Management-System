import { useEffect, useState, useCallback } from 'react';
import { Wallet, Sparkles, CheckCircle2, Loader2, DollarSign, Receipt } from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { StatCard } from '../components/StatCard';
import { Badge } from '../components/Badge';
import { formatCurrency, MONTH_NAMES } from '../utils/format';

export const PayrollPage = () => {
  const { hasRole } = useAuth();
  const canManage = hasRole('admin', 'hr');
  const toast = useToast();

  const now = new Date();
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear] = useState(now.getFullYear());
  const [records, setRecords] = useState([]);
  const [summary, setSummary] = useState({ totalNet: 0, totalGross: 0, totalTax: 0, count: 0 });
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/payroll', { params: { month, year, limit: 50 } });
      setRecords(data.data || []);
      setSummary(data.summary || { totalNet: 0, totalGross: 0, totalTax: 0, count: 0 });
    } catch (err) {
      toast.error(err.friendlyMessage || 'Failed to load payroll.');
    } finally {
      setLoading(false);
    }
  }, [month, year, toast]);

  useEffect(() => { load(); }, [load]);

  const handleGenerate = async () => {
    setGenerating(true);
    try {
      const { data } = await api.post('/payroll/generate-monthly', { month, year });
      toast.success(data.message);
      load();
    } catch (err) {
      toast.error(err.friendlyMessage || 'Payroll generation failed.');
    } finally {
      setGenerating(false);
    }
  };

  const markPaid = async (id) => {
    try {
      await api.patch(`/payroll/${id}`, { status: 'paid' });
      toast.success('Marked as paid.');
      load();
    } catch (err) {
      toast.error(err.friendlyMessage || 'Failed to update status.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-white">Payroll Management</h1>
          <p className="text-sm text-slate-400 mt-1">
            Monthly salary breakdown, taxes, and disbursement status.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select value={month} onChange={(e) => setMonth(Number(e.target.value))} className="input-field w-auto">
            {MONTH_NAMES.map((m, idx) => (
              <option key={m} value={idx + 1}>{m}</option>
            ))}
          </select>
          <select value={year} onChange={(e) => setYear(Number(e.target.value))} className="input-field w-auto">
            {[2024, 2025, 2026, 2027].map((y) => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
          {canManage && (
            <button onClick={handleGenerate} disabled={generating} className="btn-primary">
              {generating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              Run Payroll
            </button>
          )}
        </div>
      </div>

      <div className="grid sm:grid-cols-3 gap-4">
        <StatCard title="Gross Payroll" value={formatCurrency(summary.totalGross)} subtitle={`${summary.count} payslip(s)`} icon={DollarSign} accent="indigo" />
        <StatCard title="Net Disbursed" value={formatCurrency(summary.totalNet)} subtitle={`${MONTH_NAMES[month - 1]} ${year}`} icon={Wallet} accent="emerald" />
        <StatCard title="Total Tax Withheld" value={formatCurrency(summary.totalTax)} subtitle="Estimated 10% bracket" icon={Receipt} accent="amber" />
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-white/[0.04] text-xs uppercase text-slate-400 border-b border-white/10">
              <tr>
                <th className="px-5 py-3 font-semibold">Employee</th>
                <th className="px-5 py-3 font-semibold">Basic</th>
                <th className="px-5 py-3 font-semibold">Allowances</th>
                <th className="px-5 py-3 font-semibold">Deductions + Tax</th>
                <th className="px-5 py-3 font-semibold">Net Pay</th>
                <th className="px-5 py-3 font-semibold">Status</th>
                {canManage && <th className="px-5 py-3 font-semibold text-right">Action</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center">
                    <Loader2 className="w-6 h-6 animate-spin text-cyan-400 mx-auto" />
                  </td>
                </tr>
              ) : records.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400">
                    No payroll records for {MONTH_NAMES[month - 1]} {year}.
                    {canManage && ' Click "Run Payroll" to generate payslips for active employees.'}
                  </td>
                </tr>
              ) : (
                records.map((p) => (
                  <tr key={p._id} className="hover:bg-cyan-400/15/60">
                    <td className="px-5 py-3">
                      <p className="font-medium text-white">
                        {p.employee ? `${p.employee.firstName} ${p.employee.lastName}` : '—'}
                      </p>
                      <p className="text-xs text-slate-400">{p.employee?.designation}</p>
                    </td>
                    <td className="px-5 py-3 text-slate-200">{formatCurrency(p.basicSalary)}</td>
                    <td className="px-5 py-3 text-slate-200">{formatCurrency(p.allowances + (p.bonus || 0))}</td>
                    <td className="px-5 py-3 text-rose-400">-{formatCurrency((p.deductions || 0) + (p.tax || 0))}</td>
                    <td className="px-5 py-3 font-bold text-white">{formatCurrency(p.netSalary)}</td>
                    <td className="px-5 py-3"><Badge value={p.status} /></td>
                    {canManage && (
                      <td className="px-5 py-3 text-right">
                        {p.status !== 'paid' ? (
                          <button
                            onClick={() => markPaid(p._id)}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-300 bg-emerald-400/15 hover:bg-emerald-400/25 border border-emerald-400/30 px-2.5 py-1 rounded-lg transition"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" /> Mark Paid
                          </button>
                        ) : (
                          <span className="text-xs text-slate-500">Disbursed</span>
                        )}
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
