/**
 * salesInvoiceModule.js - فاتورة المبيعات المتفاعلة
 */
import { STORAGE_KEYS, getData, setData, generateSalesInvoiceNo } from './stateManager.js';
import { getAllItems, recalculateAllBalances } from './itemsModule.js';
import { recalculatePartyBalance } from './partiesModule.js';

const ROW_COUNT = 21;

function renderSalesInvoiceForm() {
    const today = new Date().toISOString().split('T')[0];
    const invoiceNo = generateSalesInvoiceNo();
    const items = getAllItems();
    const itemOptions = items.map(i => `<option value="${i.id}" data-name="${i.name}" data-gs1="${i.gs1}" data-unit="${i.unit}" data-price="${i.sellPrice}">${i.name}</option>`).join('');
    const customers = getData(STORAGE_KEYS.CUSTOMERS);
    const customerOptions = customers.map(c => `<option value="${c.name}">${c.name}</option>`).join('');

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
        <div class="card-header bg-primary text-white"><h4 class="mb-0">📝 فاتورة مبيعات</h4></div>
        <div class="card-body">
            <div class="row mb-4">
                <div class="col-md-3"><label class="form-label fw-bold">رقم الفاتورة</label><input type="text" class="form-control" id="salesInvoiceNo" value="${invoiceNo}" readonly></div>
                <div class="col-md-3"><label class="form-label fw-bold">التاريخ</label><input type="date" class="form-control" id="salesInvoiceDate" value="${today}"></div>
                <div class="col-md-3"><label class="form-label fw-bold">العميل *</label><select class="form-select" id="salesCustomer"><option value="">اختر...</option>${customerOptions}</select></div>
                <div class="col-md-3"><label class="form-label fw-bold">النوع</label><input type="text" class="form-control" value="مبيعات" readonly></div>
            </div>
            <div class="table-responsive"><table class="table table-bordered table-hover"><thead class="table-dark"><tr>
                <th>م</th><th>الصنف</th><th>كود</th><th>GS1</th><th>وحدة</th><th>كمية</th><th>سعر البيع</th><th>ضريبة</th><th>إجمالي</th><th>ملاحظات</th>
            </tr></thead><tbody id="salesInvoiceRows">${rows}</tbody></table></div>
            <div class="row mt-3"><div class="col-md-4 offset-md-8">
                <div class="card bg-light"><div class="card-body">
                    <div class="d-flex justify-content-between mb-2"><span class="fw-bold">إجمالي الكمية:</span><span id="salesTotalQty" class="fw-bold">0</span></div>
                    <div class="d-flex justify-content-between mb-2"><span class="fw-bold">إجمالي المبلغ:</span><span id="salesTotalAmount" class="fw-bold">0</span></div>
                    <div class="d-flex justify-content-between mb-2"><span class="fw-bold">الضريبة (14%):</span><span id="salesTaxAmount" class="fw-bold text-danger">0</span></div>
                    <div class="d-flex justify-content-between border-top pt-2"><span class="fw-bold fs-5">الإجمالي النهائي:</span><span id="salesGrandTotal" class="fw-bold fs-5 text-primary">0</span></div>
                </div></div>
            </div></div>
            <div class="row mt-4"><div class="col-md-12 text-center">
                <button class="btn btn-success btn-lg me-2" onclick="window.saveSalesInvoice()"><i class="bi bi-save"></i> حفظ في الأرشيف</button>
                <button class="btn btn-warning btn-lg" onclick="window.clearSalesInvoice()"><i class="bi bi-trash"></i> مسح</button>
            </div></div>
        </div>
    </div>`;
}

function calculateSalesSummary() {
    const rows = document.querySelectorAll('#salesInvoiceRows tr');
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
    document.getElementById('salesTotalQty').textContent = totalQty.toLocaleString();
    document.getElementById('salesTotalAmount').textContent = totalAmount.toLocaleString();
    document.getElementById('salesTaxAmount').textContent = taxAmount.toLocaleString();
    document.getElementById('salesGrandTotal').textContent = grandTotal.toLocaleString();
    return { totalQty, totalAmount, taxAmount, grandTotal };
}

function saveSalesInvoice() {
    const invoiceNo = document.getElementById('salesInvoiceNo').value;
    const date = document.getElementById('salesInvoiceDate').value;
    const customer = document.getElementById('salesCustomer').value;
    if (!customer) { window.showToast('يرجى اختيار العميل', 'warning'); return; }
    const summary = calculateSalesSummary();
    if (summary.totalQty === 0) { window.showToast('يرجى إدخال أصناف', 'warning'); return; }

    const archive = getData(STORAGE_KEYS.SALES_ARCHIVE);
    document.querySelectorAll('#salesInvoiceRows tr').forEach(row => {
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
        archive.push({ date, invoiceNo, type: 'مبيعات', itemCode, itemName, qty, price, tax, total, customer, notes });
    });
    setData(STORAGE_KEYS.SALES_ARCHIVE, archive);
    recalculateAllBalances(); recalculatePartyBalance(customer);
    window.showToast(`تم حفظ الفاتورة ${invoiceNo} بنجاح!`, 'success');
    window.clearSalesInvoice();
}

function clearSalesInvoice() {
    document.querySelectorAll('#salesInvoiceRows tr').forEach(row => {
        row.querySelector('.item-select').value = ''; row.querySelector('.item-code').textContent = '';
        row.querySelector('.item-gs1').textContent = ''; row.querySelector('.item-unit').textContent = '';
        row.querySelector('.qty-input').value = '0'; row.querySelector('.item-price').textContent = '';
        row.querySelector('.tax-select').value = 'لا'; row.querySelector('.item-total').textContent = '0';
        row.querySelector('input[type="text"]').value = '';
    });
    document.getElementById('salesInvoiceNo').value = generateSalesInvoiceNo();
    document.getElementById('salesCustomer').value = '';
    calculateSalesSummary();
}

function bindSalesInvoiceEvents() {
    document.querySelectorAll('.item-select').forEach(select => {
        select.addEventListener('change', function() {
            const row = this.dataset.row; const option = this.selectedOptions[0];
            if (!option.value) return;
            const rowEl = document.querySelector(`tr[data-row="${row}"]`);
            rowEl.querySelector('.item-code').textContent = option.value;
            rowEl.querySelector('.item-gs1').textContent = option.dataset.gs1;
            rowEl.querySelector('.item-unit').textContent = option.dataset.unit;
            rowEl.querySelector('.item-price').textContent = option.dataset.price;
            calculateSalesSummary();
        });
    });
    document.querySelectorAll('.qty-input, .tax-select').forEach(input => {
        input.addEventListener('input', calculateSalesSummary);
        input.addEventListener('change', calculateSalesSummary);
    });
}

export { renderSalesInvoiceForm, calculateSalesSummary, saveSalesInvoice, clearSalesInvoice, bindSalesInvoiceEvents };
