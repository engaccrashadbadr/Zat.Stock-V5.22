/**
 * invoiceReportModule.js - تقرير الفواتير الديناميكي
 */
import { STORAGE_KEYS, getData } from './stateManager.js';

function getGroupedInvoices() {
    const sales = getData(STORAGE_KEYS.SALES_ARCHIVE);
    const purchases = getData(STORAGE_KEYS.PURCHASE_ARCHIVE);
    const salesGroups = {};
    sales.forEach(s => {
        if (!salesGroups[s.invoiceNo]) salesGroups[s.invoiceNo] = { date: s.date, invoiceNo: s.invoiceNo, party: s.customer, type: 'مبيعات', items: [], totalQty: 0, totalAmount: 0, taxAmount: 0, status: 'مكتملة' };
        salesGroups[s.invoiceNo].items.push(s); salesGroups[s.invoiceNo].totalQty += parseFloat(s.qty); salesGroups[s.invoiceNo].totalAmount += parseFloat(s.total);
        if (s.tax === 'نعم') salesGroups[s.invoiceNo].taxAmount += parseFloat(s.total) * 0.14;
    });
    const purchaseGroups = {};
    purchases.forEach(p => {
        if (!purchaseGroups[p.invoiceNo]) purchaseGroups[p.invoiceNo] = { date: p.date, invoiceNo: p.invoiceNo, party: p.supplier, type: 'مشتريات', items: [], totalQty: 0, totalAmount: 0, taxAmount: 0, status: 'مكتملة' };
        purchaseGroups[p.invoiceNo].items.push(p); purchaseGroups[p.invoiceNo].totalQty += parseFloat(p.qty); purchaseGroups[p.invoiceNo].totalAmount += parseFloat(p.total);
        if (p.tax === 'نعم') purchaseGroups[p.invoiceNo].taxAmount += parseFloat(p.total) * 0.14;
    });
    return [...Object.values(salesGroups), ...Object.values(purchaseGroups)].sort((a, b) => new Date(a.date) - new Date(b.date));
}

function renderInvoiceReport() {
    return `<div class="card">
        <div class="card-header bg-dark text-white"><h4 class="mb-0">📑 تقرير الفواتير</h4></div>
        <div class="card-body">
            <div class="row mb-4">
                <div class="col-md-4"><label class="form-label fw-bold">العميل/المورد:</label><input type="text" class="form-control" id="reportPartyFilter" placeholder="اكتب اسم..." oninput="window.filterReport()"></div>
                <div class="col-md-4"><label class="form-label fw-bold">رقم الفاتورة:</label><input type="text" class="form-control" id="reportInvoiceFilter" placeholder="رقم الفاتورة..." oninput="window.filterReport()"></div>
                <div class="col-md-4 d-flex align-items-end"><button class="btn btn-outline-secondary" onclick="window.clearReportFilters()"><i class="bi bi-x-circle"></i> مسح</button></div>
            </div>
            <div class="table-responsive"><table class="table table-striped table-hover">
                <thead class="table-dark"><tr><th>التاريخ</th><th>رقم</th><th>الطرف</th><th>أصناف</th><th>كمية</th><th>مبلغ</th><th>ضريبة</th><th>نهائي</th><th>نوع</th><th>حالة</th></tr></thead>
                <tbody id="reportTableBody"></tbody>
                <tfoot class="table-dark"><tr><td colspan="5" class="text-end fw-bold">الإجمالي:</td><td id="reportTotalAmount" class="fw-bold">0</td><td id="reportTotalTax" class="fw-bold">0</td><td id="reportGrandTotal" class="fw-bold">0</td><td colspan="2"></td></tr></tfoot>
            </table></div>
        </div>
    </div>`;
}

function renderReportRows(invoices) {
    if (invoices.length === 0) return '<tr><td colspan="10" class="text-center">لا توجد فواتير</td></tr>';
    updateReportTotals(invoices);
    return invoices.map(inv => {
        const grandTotal = inv.totalAmount + inv.taxAmount;
        return `<tr><td>${inv.date}</td><td class="fw-bold">${inv.invoiceNo}</td><td>${inv.party}</td><td>${inv.items.length}</td><td>${inv.totalQty}</td>
        <td>${inv.totalAmount.toLocaleString()}</td><td class="text-danger">${inv.taxAmount.toLocaleString()}</td><td class="fw-bold text-primary">${grandTotal.toLocaleString()}</td>
        <td><span class="badge ${inv.type==='مبيعات'?'bg-primary':'bg-info'}">${inv.type}</span></td><td><span class="badge bg-success">${inv.status}</span></td></tr>`;
    }).join('');
}

function updateReportTotals(invoices) {
    const totalAmount = invoices.reduce((s, i) => s + i.totalAmount, 0);
    const totalTax = invoices.reduce((s, i) => s + i.taxAmount, 0);
    const grandTotal = totalAmount + totalTax;
    const ta = document.getElementById('reportTotalAmount'); const tt = document.getElementById('reportTotalTax'); const tg = document.getElementById('reportGrandTotal');
    if (ta) ta.textContent = totalAmount.toLocaleString(); if (tt) tt.textContent = totalTax.toLocaleString(); if (tg) tg.textContent = grandTotal.toLocaleString();
}

function filterReport() {
    const partyFilter = document.getElementById('reportPartyFilter').value.toLowerCase();
    const invoiceFilter = document.getElementById('reportInvoiceFilter').value.toLowerCase();
    let invoices = getGroupedInvoices();
    if (partyFilter) invoices = invoices.filter(i => i.party.toLowerCase().includes(partyFilter));
    if (invoiceFilter) invoices = invoices.filter(i => i.invoiceNo.toLowerCase().includes(invoiceFilter));
    const tbody = document.getElementById('reportTableBody');
    if (tbody) { tbody.innerHTML = renderReportRows(invoices); updateReportTotals(invoices); }
}

function clearReportFilters() {
    document.getElementById('reportPartyFilter').value = ''; document.getElementById('reportInvoiceFilter').value = '';
    filterReport();
}

export { renderInvoiceReport, filterReport, clearReportFilters };
