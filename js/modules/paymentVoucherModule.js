/**
 * paymentVoucherModule.js - سندات السداد المتفاعلة
 */
import { STORAGE_KEYS, getData, setData, generatePaymentNo } from './stateManager.js';
import { recalculatePartyBalance } from './partiesModule.js';

function renderPaymentVoucher() {
    const today = new Date().toISOString().split('T')[0];
    const paymentNo = generatePaymentNo();
    const suppliers = getData(STORAGE_KEYS.SUPPLIERS);
    const payments = getData(STORAGE_KEYS.PAYMENTS);
    const supplierOptions = suppliers.map(s => `<option value="${s.name}">${s.name}</option>`).join('');
    return `<div class="card">
        <div class="card-header bg-danger text-white"><h4 class="mb-0">💰 سندات السداد - مدفوعات للموردين</h4></div>
        <div class="card-body">
            <div class="row mb-4">
                <div class="col-md-3"><label class="form-label fw-bold">رقم السند</label><input type="text" class="form-control" id="paymentNo" value="${paymentNo}" readonly></div>
                <div class="col-md-3"><label class="form-label fw-bold">التاريخ</label><input type="date" class="form-control" id="paymentDate" value="${today}"></div>
                <div class="col-md-3"><label class="form-label fw-bold">المورد *</label><select class="form-select" id="paymentSupplier"><option value="">اختر...</option>${supplierOptions}</select></div>
                <div class="col-md-3"><label class="form-label fw-bold">طريقة الدفع</label><select class="form-select" id="paymentMethod"><option value="نقدي">نقدي</option><option value="شيك">شيك</option><option value="تحويل بنكي">تحويل بنكي</option></select></div>
            </div>
            <div class="row mb-4">
                <div class="col-md-3"><label class="form-label fw-bold">المبلغ *</label><input type="number" class="form-control" id="paymentAmount" value="0" min="0"></div>
                <div class="col-md-6"><label class="form-label fw-bold">ملاحظات</label><input type="text" class="form-control" id="paymentNotes" placeholder="ملاحظات..."></div>
                <div class="col-md-3 d-flex align-items-end"><button class="btn btn-success w-100" onclick="window.savePayment()"><i class="bi bi-save"></i> حفظ السند</button></div>
            </div>
            <hr><h5 class="mb-3">📁 أرشيف سندات السداد (${payments.length})</h5>
            <div class="table-responsive"><table class="table table-striped table-hover">
                <thead class="table-danger"><tr><th>م</th><th>رقم</th><th>التاريخ</th><th>المورد</th><th>المبلغ</th><th>طريقة</th><th>ملاحظات</th></tr></thead>
                <tbody>${payments.length === 0 ? '<tr><td colspan="7" class="text-center">لا توجد سندات</td></tr>' : payments.map((p, i) => `<tr>
                    <td>${i + 1}</td><td class="fw-bold">${p.id}</td><td>${p.date}</td><td>${p.supplier}</td>
                    <td class="fw-bold text-danger">${parseFloat(p.amount).toLocaleString()}</td><td><span class="badge bg-info">${p.method}</span></td><td>${p.notes || ''}</td>
                </tr>`).join('')}</tbody>
            </table></div>
        </div>
    </div>`;
}

function savePayment() {
    const id = document.getElementById('paymentNo').value;
    const date = document.getElementById('paymentDate').value;
    const supplier = document.getElementById('paymentSupplier').value;
    const amount = parseFloat(document.getElementById('paymentAmount').value) || 0;
    const method = document.getElementById('paymentMethod').value;
    const notes = document.getElementById('paymentNotes').value;
    if (!supplier) { window.showToast('يرجى اختيار المورد', 'warning'); return; }
    if (amount <= 0) { window.showToast('يرجى إدخال مبلغ صحيح', 'warning'); return; }
    const payments = getData(STORAGE_KEYS.PAYMENTS);
    payments.push({ id, date, supplier, amount, method, notes });
    setData(STORAGE_KEYS.PAYMENTS, payments);
    recalculatePartyBalance(supplier);
    window.showToast(`تم حفظ سند السداد ${id} بنجاح!`, 'success');
    window.navigateTo('payments');
}

export { renderPaymentVoucher, savePayment };
