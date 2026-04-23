import React, { useEffect, useState } from 'react';
import { Download, ScanLine, Search } from 'lucide-react';
import Layout from '../components/Layout';
import api from '../utils/api';
import { useLanguage } from '../context/LanguageContext';

const Transactions = () => {
  const { t } = useLanguage();
  const [transactions, setTransactions] = useState([]);
  const [filteredTransactions, setFilteredTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [receiptCode, setReceiptCode] = useState('');
  const [receiptResult, setReceiptResult] = useState(null);
  const [scanLoading, setScanLoading] = useState(false);
  const [scanError, setScanError] = useState('');

  useEffect(() => {
    fetchTransactions();
  }, []);

  useEffect(() => {
    filterTransactions();
  }, [transactions, searchTerm]);

  const fetchTransactions = async () => {
    try {
      const response = await api.get('/admin/transactions');
      setTransactions(response.data);
    } catch (error) {
      console.error('Error fetching transactions:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterTransactions = () => {
    let filtered = transactions;

    if (searchTerm) {
      filtered = filtered.filter(
        (txn) =>
          txn.cropName.toLowerCase().includes(searchTerm.toLowerCase()) ||
          txn.farmerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
          txn.traderName.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    setFilteredTransactions(filtered);
  };

  const downloadBlob = (data, filename) => {
    const url = window.URL.createObjectURL(new Blob([data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  const handleExportCSV = async () => {
    try {
      const response = await api.get('/admin/export/transactions/csv', { responseType: 'blob' });
      downloadBlob(response.data, 'transactions.csv');
    } catch (error) {
      console.error('Error exporting CSV:', error);
      alert('Failed to export CSV');
    }
  };

  const handleExportPDF = async () => {
    try {
      const response = await api.get('/admin/export/transactions/pdf', { responseType: 'blob' });
      downloadBlob(response.data, 'transactions.pdf');
    } catch (error) {
      console.error('Error exporting PDF:', error);
      alert('Failed to export PDF');
    }
  };

  const totalValue = filteredTransactions.reduce((sum, txn) => sum + txn.totalAmount, 0);

  const handleVerifyReceipt = async (e) => {
    e.preventDefault();
    const code = receiptCode.trim();
    if (!code) return;

    setScanLoading(true);
    setScanError('');
    setReceiptResult(null);

    try {
      const response = await api.post('/admin/receipt/scan', { receiptCode: code });
      setReceiptResult(response.data?.receipt || null);
    } catch (error) {
      setScanError(error.response?.data?.message || 'Unable to verify receipt code');
    } finally {
      setScanLoading(false);
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="py-12 text-center text-slate-600 dark:text-slate-300">Loading transactions...</div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="admin-reveal" data-testid="transactions-page">
        <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white sm:text-3xl">{t('transactions')}</h1>
          <div className="flex flex-col gap-2 sm:flex-row">
            <button
              onClick={handleExportCSV}
              className="admin-btn flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-4 py-2.5 text-white transition-colors hover:bg-emerald-700 sm:w-auto"
              data-testid="export-csv-button"
            >
              <Download size={18} />
              {t('exportCsv')}
            </button>
            <button
              onClick={handleExportPDF}
              className="admin-btn flex w-full items-center justify-center gap-2 rounded-2xl bg-rose-500 px-4 py-2.5 text-white transition-colors hover:bg-rose-600 sm:w-auto"
              data-testid="export-pdf-button"
            >
              <Download size={18} />
              {t('exportPdf')}
            </button>
          </div>
        </div>

        <div className="admin-lift mb-6 rounded-[28px] bg-gradient-to-r from-emerald-500 to-emerald-700 p-5 text-white shadow-[0_22px_55px_rgba(22,163,74,0.28)] sm:p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm opacity-90">{t('totalTransactionValue')}</p>
              <p className="mt-1 break-words text-3xl font-bold sm:text-4xl">
                Rs. {totalValue.toLocaleString()}
              </p>
            </div>
            <div className="text-right">
              <p className="text-sm opacity-90">{t('totalTransactions')}</p>
              <p className="mt-1 text-4xl font-bold">{filteredTransactions.length}</p>
            </div>
          </div>
        </div>

        <div className="admin-surface admin-reveal mb-6 p-4 sm:p-6">
          <div className="relative">
            <Search className="absolute left-3 top-3 text-slate-400 dark:text-slate-500" size={18} />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={t('search')}
              className="admin-input py-2 pl-10 pr-4"
              data-testid="search-input"
            />
          </div>
        </div>

        <div className="admin-surface admin-reveal mb-6 p-4 sm:p-6">
          <div className="mb-3 flex items-center gap-2 text-slate-900 dark:text-white">
            <ScanLine size={18} />
            <h2 className="text-lg font-semibold">QR/Receipt Verification</h2>
          </div>
          <form onSubmit={handleVerifyReceipt} className="flex flex-col gap-3 sm:flex-row">
            <input
              type="text"
              value={receiptCode}
              onChange={(e) => setReceiptCode(e.target.value)}
              placeholder="Enter receipt code or transaction ID"
              className="admin-input"
            />
            <button
              type="submit"
              className="admin-btn rounded-2xl bg-emerald-600 px-5 py-2.5 font-semibold text-white hover:bg-emerald-700"
              disabled={scanLoading}
            >
              {scanLoading ? 'Verifying...' : 'Verify'}
            </button>
          </form>

          {scanError && <p className="mt-3 text-sm text-rose-600 dark:text-rose-300">{scanError}</p>}

          {receiptResult && (
            <div className="mt-4 grid grid-cols-1 gap-2 rounded-2xl border border-emerald-200 bg-emerald-50/60 p-4 text-sm dark:border-emerald-900/60 dark:bg-emerald-950/30 sm:grid-cols-2">
              <p><span className="font-semibold">Receipt Code:</span> {receiptResult.receiptCode}</p>
              <p><span className="font-semibold">Transaction ID:</span> {receiptResult.transactionId}</p>
              <p><span className="font-semibold">Crop:</span> {receiptResult.cropName}</p>
              <p><span className="font-semibold">Farmer:</span> {receiptResult.farmerName}</p>
              <p><span className="font-semibold">Trader:</span> {receiptResult.traderName}</p>
              <p><span className="font-semibold">Vehicle:</span> {receiptResult.vehicleName || 'N/A'}</p>
              <p><span className="font-semibold">Quantity:</span> {receiptResult.quantity} {receiptResult.unit}</p>
              <p><span className="font-semibold">Amount:</span> Rs. {Number(receiptResult.totalAmount || 0).toLocaleString()}</p>
            </div>
          )}
        </div>

        <div className="admin-surface admin-reveal overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[980px] table-auto divide-y divide-slate-200 dark:divide-slate-800">
              <thead className="bg-slate-100/80 dark:bg-slate-950/80">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-300">Receipt</th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-300">{t('transactionId')}</th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-300">{t('crop')}</th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-300">{t('farmer')}</th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-300">{t('trader')}</th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-300">{t('quantity')}</th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-300">{t('amount')}</th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-300">{t('date')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white/50 dark:divide-slate-800 dark:bg-slate-900/30">
                {filteredTransactions.length > 0 ? (
                  filteredTransactions.map((txn) => (
                    <tr key={txn.id} data-testid={`transaction-row-${txn.id}`}>
                      <td className="whitespace-nowrap px-6 py-4 font-mono text-xs text-slate-600 dark:text-slate-300">
                        {txn.receiptCode || `KM-REC-${txn.id}`}
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 font-mono text-sm text-slate-500 dark:text-slate-400">
                        {txn.id.substring(0, 12)}...
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 text-sm font-medium text-slate-900 dark:text-white">{txn.cropName}</td>
                      <td className="whitespace-nowrap px-6 py-4 text-sm text-slate-900 dark:text-slate-200">{txn.farmerName}</td>
                      <td className="whitespace-nowrap px-6 py-4 text-sm text-slate-900 dark:text-slate-200">{txn.traderName}</td>
                      <td className="whitespace-nowrap px-6 py-4 text-sm text-slate-900 dark:text-slate-200">
                        {txn.quantity} {txn.unit}
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 text-sm font-bold text-green-600 dark:text-emerald-300">
                        Rs. {txn.totalAmount.toLocaleString()}
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 text-sm text-slate-500 dark:text-slate-400">
                        {new Date(txn.transactionDate).toLocaleDateString()}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="8" className="px-6 py-4 text-center text-slate-500 dark:text-slate-400">
                      {t('noTransactionsFound')}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="mt-4 text-sm text-slate-600 dark:text-slate-400">
          {t('showing')} {filteredTransactions.length} {t('of')} {transactions.length} {t('transactions').toLowerCase()}
        </div>
      </div>
    </Layout>
  );
};

export default Transactions;
