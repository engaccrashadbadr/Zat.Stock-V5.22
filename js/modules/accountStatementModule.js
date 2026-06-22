/**
 * accountStatementModule.js - كشف الحساب الديناميكي
 */
import { STORAGE_KEYS, getData } from './stateManager.js';
import { renderAllPartiesDropdown } from './partiesModule.js';

function renderAccountStatement() {
    return `<div class="card">
        <div class="card-header bg-dark text-white"><h4 class="mb-0">📊 كشف حساب العميل / المورد</h4></div>
        <div class="card-body">
            <div class="row mb-4">
                <div class="col-md-6"><label class="form-label fw-bold">اختر الطرف:</label>${renderAllPartiesDropdown('statementParty')}</div>
            </div>
            <div id="statementResult" class="d-none">
                <div class="table-responsive"><table class="table table-bordered table-hover">
                    <thead class="table-dark"><tr><th>التاريخ</th><th>رقم المرجع</th><th>البيان</th><th class="text-danger">مدين</th><th class="text-success">دائن</th><th>الرصيد المتراكم</th></tr></thead>
                    <tbody id="statementBody"></tbody>
                </table></div>
            </div>
        </div>
    </div>`;
}

function buildStatement(partyName) {
    const sales = getData(STORAGE_KEYS.SALES_ARCHIVE).filter(s => s.customer === partyName);
    const purchases = getData(STORAGE_KEYS.PURCHASE_ARCHIVE).filter(p => p.supplier === partyName);
    const collections = getData(STORAGE_KEYS.COLLECTIONS).filter(c => c.customer === partyName);
    const payments = getData(STORAGE_KEYS.PAYMENTS).filter(p => p.supplier === partyName);
    const customers = getData(STORAGE_KEYS.CUSTOMERS); const suppliers = getData(STORAGE_KEYS.SUPPLIERS);
    const party = customers.find(c => c.name === partyName) || suppliers.find(s => s.name === partyName);
    const openingBalance = party ? party.openingBalance : 0;

    let transactions = [];
    sales.forEach(s => transactions.push({ date: s.date, ref: s.invoiceNo, desc: `فاتورة مبيعات - ${s.itemName}`, debit: parseFloat(s.total), credit: 0 }));
    purchases.forEach(p => transactions.push({ date: p.date, ref: p.invoiceNo, desc: `فاتورة مشتريات - ${p.itemName}`, debit: 0, credit: parseFloat(p.total) }));
    collections.forEach(c => transactions.push({ date: c.date, ref: c.id, desc: `سند تحصيل - ${c.method}`, debit: 0, credit: parseFloat(c.amount) }));
    payments.forEach(p => transactions.push({ date: p.date, ref: p.id, desc: `سند سداد - ${p.method}`, debit: parseFloat(p.amount), credit: 0 }));
    transactions.sort((a, b) => new Date(a.date) - new Date(b.date));

    let balance = openingBalance; const rows = [{ date: '', ref: '', desc: 'الرصيد الافتتاحي', debit: 0, credit: 0, balance: openingBalance }];
    transactions.forEach(t => { balance += t.debit - t.credit; rows.push({ ...t, balance }); });
    return rows;
}

function displayStatement(partyName) {
    const rows = buildStatement(partyName);
    document.getElementById('statementBody').innerHTML = rows.map(r => `<tr>
        <td>${r.date}</td><td class="fw-bold">${r.ref}</td><td>${r.desc}</td>
        <td class="text-danger fw-bold">${r.debit > 0 ? r.debit.toLocaleString() : ''}</td>
        <td class="text-success fw-bold">${r.credit > 0 ? r.credit.toLocaleString() : ''}</td>
        <td class="fw-bold ${r.balance > 0 ? 'text-danger' : 'text-success'}">${r.balance.toLocaleString()}</td>
    </tr>`).join('');
    document.getElementById('statementResult').classList.remove('d-none');
}

export { renderAccountStatement, buildStatement, displayStatement };
