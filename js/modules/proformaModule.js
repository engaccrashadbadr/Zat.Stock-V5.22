/**
 * proformaModule.js - البروفورما المتفاعلة
 */
import { STORAGE_KEYS, getData, setData, generateProformaNo, generateSalesInvoiceNo, generatePurchaseInvoiceNo } from './stateManager.js';
import { getAllItems } from './itemsModule.js';
import { recalculateAllBalances, recalculatePartyBalance } from './partiesModule.js';

const ROW_COUNT = 21;

function renderProformaForm() {
    const today = new Date().toISOString().split('T')[0];
    const proformaNo = generateProformaNo();
    const items = getAllItems();
    const itemOptions = items.map(i => `<option value="${i.id}" data-name="${i.name}" data-gs1="${i.gs1}" data-unit="${i.unit}" data-price="${i.sellPrice}">${i.name}</option>`).join('');
    const parties = [...getData(STORAGE_KEYS.CUSTOMERS), ...getData(STORAGE_KEYS.SUPPLIERS)];
    const partyOptions = parties.map(p => `<option value="${p.name}">${p.name} (${p.type})</option>`).join('');

    let rows = '';
    for (let i = 1; i <= ROW_COUNT; i++) {
        rows += `<tr data-row="${i}"><td class="text-center">${i}</td>
            <td><select class="form-select form-select-sm item-select" data-row="${i}"><option value="">اختر...</option>${itemOptions}</select></td>
            <td class="item-code" data-row="${i}"></td><td class="item-gs1" data-row="${i}"></td><td class="item-unit" data-row="${i}"></td>
            <td><input type="number" class="form-control form-control-sm qty-input" data-row="${i}" value="0" min="0"></td>
            <td class="item-price" data-row="${i}"></td>
            <td><select class="form-select form-select-sm tax-select" data-row="${i}"><option value="لا">لا</option><option value="نعم">نعم</option></select></td>
            <td class="item-total fw-bold" data-row="${i}">0</td>
            <td><input type="text" class="form-control form-control-sm" data-row="${i}" placeholder="ملاحظات"></td>
            <td><span class="badge bg-warning">معلق</span></td></tr>`;
    }

    return `<div class="card">
        <div class="card-header bg-secondary text-white"><h4 class="mb-0">📋 بروفورما جديد</h4></div>
        <div class="card-body">
            <div class="row mb-4">
                <div class="col-md-2"><label class="form-label fw-bold">النوع</label><select class="form-select" id="proformaType"><option value="مبيعات">مبيعات</option><option value="مشتريات">مشتريات</option></select></div>
                <div class="col-md-2"><label class="form-label fw-bold">رقم المستند</label><input type="text" class="form-control" id="proformaNo" value="${proformaNo}" readonly></div>
                <div class="col-md-3"><label class="form-label fw-bold">التاريخ</label><input type="date" class="form-control" id="proformaDate" value="${today}"></div>
                <div class="col-md-3"><label class="form-label fw-bold">الطرف *</label><select class="form-select" id="proformaParty"><option value="">اختر...</option>${partyOptions}</select></div>
                <div class="col-md-2"><label class="form-label fw-bold">العملية</label><input type="text" class="form-control" value="بروفورما" readonly></div>
            </div>
            <div class="table-responsive"><table class="table table-bordered table-hover"><thead class="table-dark"><tr>
                <th>م</th><th>الصنف</th><th>كود</th><th>GS1</th><th>وحدة</th><th>كمية</th><th>السعر</th><th>ضريبة</th><th>إجمالي</th><th>ملاحظات</th><th>الحالة</th>
            </tr></thead><tbody id="proformaRows">${rows}</tbody></table></div>
            <div class="row mt-3"><div class="col-md-4 offset-md-8">
                <div class="card bg-light"><div class="card-body">
                    <div class="d-flex justify-content-between mb-2"><span class="fw-bold">إجمالي الكمية:</span><span id="proformaTotalQty" class="fw-bold">0</span></div>
                    <div class="d-flex justify-content-between mb-2"><span class="fw-bold">إجمالي المبلغ:</span><span id="proformaTotalAmount" class="fw-bold">0</span></div>
                    <div class="d-flex justify-content-between mb-2"><span class="fw-bold">الضريبة (14%):</span><span id="proformaTaxAmount" class="fw-bold text-danger">0</span></div>
                    <div class="d-flex justify-content-between border-top pt-2"><span class="fw-bold fs-5">الإجمالي النهائي:</span><span id="proformaGrandTotal" class="fw-bold fs-5 text-primary">0</span></div>
                </div></div>
            </div></div>
            <div class="row mt-4"><div class="col-md-12 text-center">
                <button class="btn btn-success btn-lg me-2" onclick="window.saveProforma()"><i class="bi bi-save"></i> حفظ البروفورما</button>
                <button class="btn btn-warning btn-lg" onclick="window.clearProforma()"><i class="bi bi-trash"></i> مسح</button>
            </div></div>
        </div>
    </div>`;
}

function calculateProformaSummary() {
    const rows = document.querySelectorAll('#proformaRows tr');
    let totalQty = 0, totalAmount = 0, taxAmount = 0;
    rows.forEach(row => {
        const qty = parseFloat(row.querySelector('.qty-input')?.value) || 0;
        const price = parseFloat(row.querySelector('.item-price')?.textContent) || 0;
        const tax = row.querySelector('.tax-select')?.value === 'نعم';
        const lineTotal = qty * price;
        totalQty += qty; totalAmount += lineTotal;
        if (tax) taxAmount += lineTotal * 0.14;
        row.querySelector('.item-total').textContent = lineTotal.toLocaleString();
    });
    const grandTotal = totalAmount + taxAmount;
    document.getElementById('proformaTotalQty').textContent = totalQty.toLocaleString();
    document.getElementById('proformaTotalAmount').textContent = totalAmount.toLocaleString();
    document.getElementById('proformaTaxAmount').textContent = taxAmount.toLocaleString();
    document.getElementById('proformaGrandTotal').textContent = grandTotal.toLocaleString();
    return { totalQty, totalAmount, taxAmount, grandTotal };
}

function saveProforma() {
    const proformaNo = document.getElementById('proformaNo').value;
    const date = document.getElementById('proformaDate').value;
    const party = document.getElementById('proformaParty').value;
    const type = document.getElementById('proformaType').value;
    if (!party) { window.showToast('يرجى اختيار الطرف', 'warning'); return; }
    const summary = calculateProformaSummary();
    if (summary.totalQty === 0) { window.showToast('يرجى إدخال أصناف', 'warning'); return; }

    const proformaList = getData(STORAGE_KEYS.PROFORMA);
    const items = [];
    document.querySelectorAll('#proformaRows tr').forEach(row => {
        const itemCode = row.querySelector('.item-code')?.textContent;
        if (!itemCode) return;
        const qty = parseFloat(row.querySelector('.qty-input')?.value) || 0;
        if (qty === 0) return;
        items.push({
            itemCode, itemName: row.querySelector('.item-select')?.selectedOptions[0]?.dataset.name || '',
            gs1: row.querySelector('.item-gs1')?.textContent || '', unit: row.querySelector('.item-unit')?.textContent || '',
            qty, price: parseFloat(row.querySelector('.item-price')?.textContent) || 0,
            tax: row.querySelector('.tax-select')?.value,
            total: qty * (parseFloat(row.querySelector('.item-price')?.textContent) || 0),
            notes: row.querySelector('input[type="text"]')?.value || ''
        });
    });
    proformaList.push({ id: proformaNo, date, party, type, items, status: 'معلق', summary });
    setData(STORAGE_KEYS.PROFORMA, proformaList);
    window.showToast(`تم حفظ البروفورما ${proformaNo} بنجاح!`, 'success');
    window.clearProforma();
}

function clearProforma() {
    document.querySelectorAll('#proformaRows tr').forEach(row => {
        row.querySelector('.item-select').value = ''; row.querySelector('.item-code').textContent = '';
        row.querySelector('.item-gs1').textContent = ''; row.querySelector('.item-unit').textContent = '';
        row.querySelector('.qty-input').value = '0'; row.querySelector('.item-price').textContent = '';
        row.querySelector('.tax-select').value = 'لا'; row.querySelector('.item-total').textContent = '0';
        row.querySelector('input[type="text"]').value = '';
    });
    document.getElementById('proformaNo').value = generateProformaNo();
    document.getElementById('proformaParty').value = '';
    calculateProformaSummary();
}

function renderProformaList() {
    const proformaList = getData(STORAGE_KEYS.PROFORMA).filter(p => p.status === 'معلق');
    return `<div class="card">
        <div class="card-header bg-info text-white"><h4 class="mb-0">👁 عرض البروفورما (${proformaList.length})</h4></div>
        <div class="card-body">
            <div class="table-responsive">
                <table class="table table-striped table-hover">
                    <thead class="table-dark"><tr><th>رقم</th><th>التاريخ</th><th>الطرف</th><th>النوع</th><th>أصناف</th><th>إجمالي</th><th>حالة</th><th>إجراءات</th></tr></thead>
                    <tbody>${proformaList.length === 0 ? '<tr><td colspan="8" class="text-center">لا توجد بروفورما معلقة</td></tr>' : 
                        proformaList.map(p => `<tr>
                            <td class="fw-bold">${p.id}</td><td>${p.date}</td><td>${p.party}</td>
                            <td><span class="badge ${p.type==='مبيعات'?'bg-primary':'bg-info'}">${p.type}</span></td>
                            <td>${p.items.length}</td><td>${p.summary.grandTotal.toLocaleString()}</td>
                            <td><span class="badge bg-warning">${p.status}</span></td>
                            <td><button class="btn btn-sm btn-success" onclick="window.convertProforma('${p.id}')">تحويل</button>
                            <button class="btn btn-sm btn-info" onclick="window.viewProforma('${p.id}')">عرض</button></td>
                        </tr>`).join('')}</tbody>
                </table>
            </div>
        </div>
    </div>`;
}

function convertProforma(proformaId) {
    const proformaList = getData(STORAGE_KEYS.PROFORMA);
    const idx = proformaList.findIndex(p => p.id === proformaId);
    if (idx === -1) return;
    const proforma = proformaList[idx];
    if (proforma.status !== 'معلق') { window.showToast('تم تحويله مسبقاً', 'warning'); return; }
    if (!confirm(`تحويل ${proformaId} إلى فاتورة نهائية؟`)) return;

    const isSales = proforma.type === 'مبيعات';
    const invoiceNo = isSales ? generateSalesInvoiceNo() : generatePurchaseInvoiceNo();
    const archiveKey = isSales ? STORAGE_KEYS.SALES_ARCHIVE : STORAGE_KEYS.PURCHASE_ARCHIVE;
    const archive = getData(archiveKey);

    proforma.items.forEach(item => {
        archive.push({ date: proforma.date, invoiceNo, type: proforma.type, itemCode: item.itemCode, itemName: item.itemName,
            qty: item.qty, price: item.price, tax: item.tax, total: item.total,
            [isSales ? 'customer' : 'supplier']: proforma.party, notes: item.notes });
    });
    setData(archiveKey, archive);
    proformaList[idx].status = 'مكتمل'; proformaList[idx].convertedTo = invoiceNo;
    setData(STORAGE_KEYS.PROFORMA, proformaList);
    recalculateAllBalances(); recalculatePartyBalance(proforma.party);
    window.showToast(`تم التحويل إلى فاتورة ${invoiceNo}!`, 'success');
    window.navigateTo('proforma-view');
}

function viewProforma(proformaId) {
    const proformaList = getData(STORAGE_KEYS.PROFORMA);
    const proforma = proformaList.find(p => p.id === proformaId);
    if (!proforma) return;
    const itemsHtml = proforma.items.map((item, i) => `<tr><td>${i+1}</td><td>${item.itemName}</td><td>${item.itemCode}</td><td>${item.gs1}</td><td>${item.unit}</td><td>${item.qty}</td><td>${item.price}</td><td>${item.tax}</td><td>${item.total.toLocaleString()}</td><td>${item.notes}</td></tr>`).join('');

    document.getElementById('app-content').innerHTML = `<div class="card">
        <div class="card-header bg-info text-white d-flex justify-content-between"><h4 class="mb-0">تفاصيل: ${proforma.id}</h4><span class="badge bg-${proforma.status==='معلق'?'warning':'success'} fs-6">${proforma.status}</span></div>
        <div class="card-body">
            <div class="row mb-3"><div class="col-md-3"><strong>التاريخ:</strong> ${proforma.date}</div><div class="col-md-3"><strong>الطرف:</strong> ${proforma.party}</div><div class="col-md-3"><strong>النوع:</strong> ${proforma.type}</div><div class="col-md-3"><strong>الحالة:</strong> ${proforma.status}</div></div>
            <div class="table-responsive"><table class="table table-bordered"><thead class="table-dark"><tr><th>م</th><th>الصنف</th><th>كود</th><th>GS1</th><th>وحدة</th><th>كمية</th><th>سعر</th><th>ضريبة</th><th>إجمالي</th><th>ملاحظات</th></tr></thead><tbody>${itemsHtml}</tbody></table></div>
            <div class="row mt-3"><div class="col-md-4 offset-md-8"><div class="alert alert-light border">
                <div class="d-flex justify-content-between"><span>إجمالي الكمية:</span><strong>${proforma.summary.totalQty}</strong></div>
                <div class="d-flex justify-content-between"><span>إجمالي المبلغ:</span><strong>${proforma.summary.totalAmount.toLocaleString()}</strong></div>
                <div class="d-flex justify-content-between"><span>الضريبة:</span><strong>${proforma.summary.taxAmount.toLocaleString()}</strong></div>
                <div class="d-flex justify-content-between border-top pt-2 mt-2"><span class="fs-5">الإجمالي النهائي:</span><strong class="fs-5 text-primary">${proforma.summary.grandTotal.toLocaleString()}</strong></div>
            </div></div></div>
            ${proforma.status==='معلق'?`<div class="text-center mt-3"><button class="btn btn-success btn-lg" onclick="window.convertProforma('${proforma.id}')">تحويل لفاتورة نهائية</button></div>`:''}
        </div>
    </div>`;
}

function bindProformaEvents() {
    document.querySelectorAll('.item-select').forEach(select => {
        select.addEventListener('change', function() {
            const row = this.dataset.row; const option = this.selectedOptions[0];
            if (!option.value) return;
            const rowEl = document.querySelector(`tr[data-row="${row}"]`);
            rowEl.querySelector('.item-code').textContent = option.value;
            rowEl.querySelector('.item-gs1').textContent = option.dataset.gs1;
            rowEl.querySelector('.item-unit').textContent = option.dataset.unit;
            rowEl.querySelector('.item-price').textContent = option.dataset.price;
            calculateProformaSummary();
        });
    });
    document.querySelectorAll('.qty-input, .tax-select').forEach(input => {
        input.addEventListener('input', calculateProformaSummary);
        input.addEventListener('change', calculateProformaSummary);
    });
}

export { renderProformaForm, calculateProformaSummary, saveProforma, clearProforma, renderProformaList, convertProforma, viewProforma, bindProformaEvents };
