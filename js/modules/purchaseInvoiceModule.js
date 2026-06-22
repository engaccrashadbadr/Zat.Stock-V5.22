/**
 * purchaseInvoiceModule.js - فاتورة المشتريات المتفاعلة
 */
import { STORAGE_KEYS, getData, setData, generatePurchaseInvoiceNo } from './stateManager.js';
import { getAllItems, recalculateAllBalances } from './itemsModule.js';
import { recalculatePartyBalance } from './partiesModule.js';

const ROW_COUNT = 21;

function renderPurchaseInvoiceForm() {
    const today = new Date().toISOString().split('T')[0];
    const invoiceNo = generatePurchaseInvoiceNo();
    const items = getAllItems();
    const itemOptions = items.map(i => `<option value="${i.id}" data-name="${i.name}" data-gs1="${i.gs1}" data-unit="${i.unit}" data-price="${i.buyPrice}">${i.name}</option>`).join('');
    const suppliers = getData(STORAGE_KEYS.SUPPLIERS);
    const supplierOptions = suppliers.map(s => `<option value="${s.name}">${s.name}</option>`).join('');

    let rows = '';
    for (let i = 1; i <= ROW_COUNT; i++) {
        rows += `<tr data-row="${i}"><td class="text-center">${i}</td>
            <td><select class="form-select form-select-sm item-select" data-row="${i}"><option value="">اختر...</option>${itemOptions}</select></td>
            <td class="item-code" data-row="${i}"></td><td class="item-gs1" data-row="${i}"></td><td class="item-unit" data-row="${i}"></td>
            <td><input type="number" class="form-control form-control-sm qty-input" data-row="${i}" value="0" min="0"></td>
            <td class="item-price" data-row="${i}"></td>
            <td><select class="form-select form-select-sm tax-select" data-row="${i}"><option value="لا">لا</option><option value="نعم">نعم</option></select></td>
            <td class="item-total fw-bold" data-row="${i}">0</td>
            <td><input type="text" class="form-control form-control-sm" data-row="${i}" placeholder="ملاحظات"></td></tr>`;
    }

    return `<div class="card">
        <div class="card-header bg-info text-white"><h4 class="mb-0">📥 فاتورة مشتريات</h4></div>
        <div class="card-body">
            <div class="row mb-4">
                <div class="col-md-3"><label class="form-label fw-bold">رقم الفاتورة</label><input type="text" class="form-control" id="purchaseInvoiceNo" value="${invoiceNo}" readonly></div>
                <div class="col-md-3"><label class="form-label fw-bold">التاريخ</label><input type="date" class="form-control" id="purchaseInvoiceDate" value="${today}"></div>
                <div class="col-md-3"><label class="form-label fw-bold">المورد *</label><select class="form-select" id="purchaseSupplier"><option value="">اختر...</option>${supplierOptions}</select></div>
                <div class="col-md-3"><label class="form-label fw-bold">النوع</label><input type="text" class="form-control" value="مشتريات" readonly></div>
            </div>
            <div class="table-responsive"><table class="table table-bordered table-hover"><thead class="table-dark"><tr>
                <th>م</th><th>الصنف</th><th>كود</th><th>GS1</th><th>وحدة</th><th>كمية</th><th>سعر الشراء</th><th>ضريبة</th><th>إجمالي</th><th>ملاحظات</th>
            </tr></thead><tbody id="purchaseInvoiceRows">${rows}</tbody></table></div>
            <div class="row mt-3"><div class="col-md-4 offset-md-8">
                <div class="card bg-light"><div class="card-body">
                    <div class="d-flex justify-content-between mb-2"><span class="fw-bold">إجمالي الكمية:</span><span id="purchaseTotalQty" class="fw-bold">0</span></div>
                    <div class="d-flex justify-content-between mb-2"><span class="fw-bold">إجمالي المبلغ:</span><span id="purchaseTotalAmount" class="fw-bold">0</span></div>
                    <div class="d-flex justify-content-between mb-2"><span class="fw-bold">الضريبة (14%):</span><span id="purchaseTaxAmount" class="fw-bold text-danger">0</span></div>
                    <div class="d-flex justify-content-between border-top pt-2"><span class="fw-bold fs-5">الإجمالي النهائي:</span><span id="purchaseGrandTotal" class="fw-bold fs-5 text-primary">0</span></div>
                </div></div>
            </div></div>
            <div class="row mt-4"><div class="col-md-12 text-center">
                <button class="btn btn-success btn-lg me-2" onclick="window.savePurchaseInvoice()"><i class="bi bi-save"></i> حفظ في الأرشيف</button>
                <button class="btn btn-warning btn-lg" onclick="window.clearPurchaseInvoice()"><i class="bi bi-trash"></i> مسح</button>
            </div></div>
        </div>
    </div>`;
}

function calculatePurchaseSummary() {
    const rows = document.querySelectorAll('#purchaseInvoiceRows tr');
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
    document.getElementById('purchaseTotalQty').textContent = totalQty.toLocaleString();
    document.getElementById('purchaseTotalAmount').textContent = totalAmount.toLocaleString();
    document.getElementById('purchaseTaxAmount').textContent = taxAmount.toLocaleString();
    document.getElementById('purchaseGrandTotal').textContent = grandTotal.toLocaleString();
    return { totalQty, totalAmount, taxAmount, grandTotal };
}

function savePurchaseInvoice() {
    const invoiceNo = document.getElementById('purchaseInvoiceNo').value;
    const date = document.getElementById('purchaseInvoiceDate').value;
    const supplier = document.getElementById('purchaseSupplier').value;
    if (!supplier) { window.showToast('يرجى اختيار المورد', 'warning'); return; }
    const summary = calculatePurchaseSummary();
    if (summary.totalQty === 0) { window.showToast('يرجى إدخال أصناف', 'warning'); return; }

    const archive = getData(STORAGE_KEYS.PURCHASE_ARCHIVE);
    document.querySelectorAll('#purchaseInvoiceRows tr').forEach(row => {
        const itemCode = row.querySelector('.item-code')?.textContent;
        if (!itemCode) return;
        const qty = parseFloat(row.querySelector('.qty-input')?.value) || 0;
        if (qty === 0) return;
        const price = parseFloat(row.querySelector('.item-price')?.textContent) || 0;
        const tax = row.querySelector('.tax-select')?.value;
        const total = qty * price;
        const itemName = row.querySelector('.item-select')?.selectedOptions[0]?.dataset.name || '';
        const gs1 = row.querySelector('.item-gs1')?.textContent || '';
        const unit = row.querySelector('.item-unit')?.textContent || '';
        const notes = row.querySelector('input[type="text"]')?.value || '';
        archive.push({ date, invoiceNo, type: 'مشتريات', itemCode, itemName, qty, price, tax, total, supplier, notes });
    });
    setData(STORAGE_KEYS.PURCHASE_ARCHIVE, archive);
    recalculateAllBalances(); recalculatePartyBalance(supplier);
    window.showToast(`تم حفظ الفاتورة ${invoiceNo} بنجاح!`, 'success');
    window.clearPurchaseInvoice();
}

function clearPurchaseInvoice() {
    document.querySelectorAll('#purchaseInvoiceRows tr').forEach(row => {
        row.querySelector('.item-select').value = ''; row.querySelector('.item-code').textContent = '';
        row.querySelector('.item-gs1').textContent = ''; row.querySelector('.item-unit').textContent = '';
        row.querySelector('.qty-input').value = '0'; row.querySelector('.item-price').textContent = '';
        row.querySelector('.tax-select').value = 'لا'; row.querySelector('.item-total').textContent = '0';
        row.querySelector('input[type="text"]').value = '';
    });
    document.getElementById('purchaseInvoiceNo').value = generatePurchaseInvoiceNo();
    document.getElementById('purchaseSupplier').value = '';
    calculatePurchaseSummary();
}

function bindPurchaseInvoiceEvents() {
    document.querySelectorAll('.item-select').forEach(select => {
        select.addEventListener('change', function() {
            const row = this.dataset.row; const option = this.selectedOptions[0];
            if (!option.value) return;
            const rowEl = document.querySelector(`tr[data-row="${row}"]`);
            rowEl.querySelector('.item-code').textContent = option.value;
            rowEl.querySelector('.item-gs1').textContent = option.dataset.gs1;
            rowEl.querySelector('.item-unit').textContent = option.dataset.unit;
            rowEl.querySelector('.item-price').textContent = option.dataset.price;
            calculatePurchaseSummary();
        });
    });
    document.querySelectorAll('.qty-input, .tax-select').forEach(input => {
        input.addEventListener('input', calculatePurchaseSummary);
        input.addEventListener('change', calculatePurchaseSummary);
    });
}

export { renderPurchaseInvoiceForm, calculatePurchaseSummary, savePurchaseInvoice, clearPurchaseInvoice, bindPurchaseInvoiceEvents };
