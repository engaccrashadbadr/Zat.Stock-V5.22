/**
 * collectionVoucherModule.js - سندات التحصيل المتفاعلة
 */
import { STORAGE_KEYS, getData, setData, generateCollectionNo } from './stateManager.js';
import { recalculatePartyBalance } from './partiesModule.js';

function renderCollectionVoucher() {
    const today = new Date().toISOString().split('T')[0];
    const collectionNo = generateCollectionNo();
    const customers = getData(STORAGE_KEYS.CUSTOMERS);
    const collections = getData(STORAGE_KEYS.COLLECTIONS);
    const customerOptions = customers.map(c => `<option value="${c.name}">${c.name}</option>`).join('');
    return `<div class="card">
        <div class="card-header bg-success text-white"><h4 class="mb-0">💰 سندات التحصيل - مستحقات من العملاء</h4></div>
        <div class="card-body">
            <div class="row mb-4">
                <div class="col-md-3"><label class="form-label fw-bold">رقم السند</label><input type="text" class="form-control" id="collectionNo" value="${collectionNo}" readonly></div>
                <div class="col-md-3"><label class="form-label fw-bold">التاريخ</label><input type="date" class="form-control" id="collectionDate" value="${today}"></div>
                <div class="col-md-3"><label class="form-label fw-bold">العميل *</label><select class="form-select" id="collectionCustomer"><option value="">اختر...</option>${customerOptions}</select></div>
                <div class="col-md-3"><label class="form-label fw-bold">طريقة التحصيل</label><select class="form-select" id="collectionMethod"><option value="نقدي">نقدي</option><option value="شيك">شيك</option><option value="تحويل بنكي">تحويل بنكي</option></select></div>
            </div>
            <div class="row mb-4">
                <div class="col-md-3"><label class="form-label fw-bold">المبلغ *</label><input type="number" class="form-control" id="collectionAmount" value="0" min="0"></div>
                <div class="col-md-6"><label class="form-label fw-bold">ملاحظات</label><input type="text" class="form-control" id="collectionNotes" placeholder="ملاحظات..."></div>
                <div class="col-md-3 d-flex align-items-end"><button class="btn btn-success w-100" onclick="window.saveCollection()"><i class="bi bi-save"></i> حفظ السند</button></div>
            </div>
            <hr><h5 class="mb-3">📁 أرشيف سندات التحصيل (${collections.length})</h5>
            <div class="table-responsive"><table class="table table-striped table-hover">
                <thead class="table-success"><tr><th>م</th><th>رقم</th><th>التاريخ</th><th>العميل</th><th>المبلغ</th><th>طريقة</th><th>ملاحظات</th></tr></thead>
                <tbody>${collections.length === 0 ? '<tr><td colspan="7" class="text-center">لا توجد سندات</td></tr>' : collections.map((c, i) => `<tr>
                    <td>${i + 1}</td><td class="fw-bold">${c.id}</td><td>${c.date}</td><td>${c.customer}</td>
                    <td class="fw-bold text-success">${parseFloat(c.amount).toLocaleString()}</td><td><span class="badge bg-info">${c.method}</span></td><td>${c.notes || ''}</td>
                </tr>`).join('')}</tbody>
            </table></div>
        </div>
    </div>`;
}

function saveCollection() {
    const id = document.getElementById('collectionNo').value;
    const date = document.getElementById('collectionDate').value;
    const customer = document.getElementById('collectionCustomer').value;
    const amount = parseFloat(document.getElementById('collectionAmount').value) || 0;
    const method = document.getElementById('collectionMethod').value;
    const notes = document.getElementById('collectionNotes').value;
    if (!customer) { window.showToast('يرجى اختيار العميل', 'warning'); return; }
    if (amount <= 0) { window.showToast('يرجى إدخال مبلغ صحيح', 'warning'); return; }
    const collections = getData(STORAGE_KEYS.COLLECTIONS);
    collections.push({ id, date, customer, amount, method, notes });
    setData(STORAGE_KEYS.COLLECTIONS, collections);
    recalculatePartyBalance(customer);
    window.showToast(`تم حفظ سند التحصيل ${id} بنجاح!`, 'success');
    window.navigateTo('collections');
}

export { renderCollectionVoucher, saveCollection };
