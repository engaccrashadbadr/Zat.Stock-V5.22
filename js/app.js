/**
 * app.js - المتحكم الرئيسي المتكامل
 */
import { seedData, exportData, importData, exportItemsToExcel, exportCustomersToExcel, exportSuppliersToExcel, importItemsFromExcel, importCustomersFromExcel, importSuppliersFromExcel } from './modules/stateManager.js';
import { getAllItems, addItem, updateItem, deleteItem, recalculateAllBalances, renderItemsTable } from './modules/itemsModule.js';
import { getAllCustomers, getAllSuppliers, addCustomer, addSupplier, updateCustomer, updateSupplier, deleteCustomer, deleteSupplier, recalculateAllPartyBalances, renderCustomersTable, renderSuppliersTable } from './modules/partiesModule.js';
import { renderSalesInvoiceForm, bindSalesInvoiceEvents } from './modules/salesInvoiceModule.js';
import { renderPurchaseInvoiceForm, bindPurchaseInvoiceEvents } from './modules/purchaseInvoiceModule.js';
import { renderProformaForm, renderProformaList, convertProforma, viewProforma, bindProformaEvents } from './modules/proformaModule.js';
import { renderAccountStatement, displayStatement } from './modules/accountStatementModule.js';
import { renderFinancialCenter } from './modules/financialCenterModule.js';
import { renderInvoiceReport, filterReport, clearReportFilters } from './modules/invoiceReportModule.js';
import { renderPaymentVoucher, savePayment } from './modules/paymentVoucherModule.js';
import { renderCollectionVoucher, saveCollection } from './modules/collectionVoucherModule.js';

seedData();

// ====== Toast Notifications ======
window.showToast = function(message, type = 'info') {
    const container = document.getElementById('toastContainer');
    const toast = document.createElement('div');
    toast.className = `toast align-items-center text-white bg-${type === 'success' ? 'success' : type === 'warning' ? 'warning text-dark' : type === 'danger' ? 'danger' : 'primary'}`;
    toast.setAttribute('role', 'alert');
    toast.innerHTML = `<div class="d-flex"><div class="toast-body">${message}</div><button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button></div>`;
    container.appendChild(toast);
    const bsToast = new bootstrap.Toast(toast, { delay: 3000 });
    bsToast.show();
    toast.addEventListener('hidden.bs.toast', () => toast.remove());
};

// ====== Navigation ======
function navigateTo(page) {
    const content = document.getElementById('app-content');
    const title = document.getElementById('page-title');

    switch(page) {
        case 'dashboard': title.textContent = 'لوحة التحكم'; renderDashboard(); break;
        case 'items': title.textContent = 'الأصناف'; content.innerHTML = renderItemsTable(); break;
        case 'customers': title.textContent = 'العملاء'; content.innerHTML = renderCustomersTable(); break;
        case 'suppliers': title.textContent = 'الموردين'; content.innerHTML = renderSuppliersTable(); break;
        case 'sales': title.textContent = 'فاتورة مبيعات'; content.innerHTML = renderSalesInvoiceForm(); bindSalesInvoiceEvents(); break;
        case 'purchase': title.textContent = 'فاتورة مشتريات'; content.innerHTML = renderPurchaseInvoiceForm(); bindPurchaseInvoiceEvents(); break;
        case 'proforma': title.textContent = 'بروفورما جديد'; content.innerHTML = renderProformaForm(); bindProformaEvents(); break;
        case 'proforma-view': title.textContent = 'عرض البروفورما'; content.innerHTML = renderProformaList(); break;
        case 'statement': title.textContent = 'كشف حساب'; content.innerHTML = renderAccountStatement(); bindStatementEvents(); break;
        case 'financial': title.textContent = 'المركز المالي'; content.innerHTML = renderFinancialCenter(); break;
        case 'report': title.textContent = 'تقرير الفواتير'; content.innerHTML = renderInvoiceReport(); setTimeout(() => filterReport(), 100); break;
        case 'payments': title.textContent = 'سندات السداد'; content.innerHTML = renderPaymentVoucher(); break;
        case 'collections': title.textContent = 'سندات التحصيل'; content.innerHTML = renderCollectionVoucher(); break;
        case 'archive-sales': title.textContent = 'أرشيف المبيعات'; renderSalesArchive(); break;
        case 'archive-purchase': title.textContent = 'أرشيف المشتريات'; renderPurchaseArchive(); break;
        default: renderDashboard();
    }

    const sidebar = document.getElementById('sidebar');
    if (sidebar.classList.contains('show')) sidebar.classList.remove('show');
    document.getElementById('mobileOverlay').classList.remove('show');
}

function renderDashboard() {
    const items = getAllItems().length; const customers = getAllCustomers().length; const suppliers = getAllSuppliers().length;
    document.getElementById('app-content').innerHTML = `
        <div class="row g-4">
            <div class="col-md-4"><div class="card dashboard-card bg-primary text-white" onclick="window.navigateTo('items')"><div class="card-body text-center"><i class="bi bi-box-seam display-4"></i><h4 class="mt-3">📦 الأصناف</h4><p class="mb-0">${items} صنف</p></div></div></div>
            <div class="col-md-4"><div class="card dashboard-card bg-success text-white" onclick="window.navigateTo('sales')"><div class="card-body text-center"><i class="bi bi-cart display-4"></i><h4 class="mt-3">📝 فاتورة مبيعات</h4><p class="mb-0">إنشاء فواتير البيع</p></div></div></div>
            <div class="col-md-4"><div class="card dashboard-card bg-info text-white" onclick="window.navigateTo('purchase')"><div class="card-body text-center"><i class="bi bi-bag display-4"></i><h4 class="mt-3">📥 فاتورة مشتريات</h4><p class="mb-0">إنشاء فواتير الشراء</p></div></div></div>
            <div class="col-md-4"><div class="card dashboard-card bg-secondary text-white" onclick="window.navigateTo('proforma')"><div class="card-body text-center"><i class="bi bi-file-earmark-text display-4"></i><h4 class="mt-3">📋 بروفورما</h4><p class="mb-0">فواتير مؤقتة</p></div></div></div>
            <div class="col-md-4"><div class="card dashboard-card bg-dark text-white" onclick="window.navigateTo('statement')"><div class="card-body text-center"><i class="bi bi-file-bar-graph display-4"></i><h4 class="mt-3">📊 كشف حساب</h4><p class="mb-0">متابعة الحسابات</p></div></div></div>
            <div class="col-md-4"><div class="card dashboard-card bg-warning text-dark" onclick="window.navigateTo('report')"><div class="card-body text-center"><i class="bi bi-journal-text display-4"></i><h4 class="mt-3">📑 تقرير الفواتير</h4><p class="mb-0">تقارير وفلاتر</p></div></div></div>
            <div class="col-md-4"><div class="card dashboard-card bg-danger text-white" onclick="window.navigateTo('payments')"><div class="card-body text-center"><i class="bi bi-cash-stack display-4"></i><h4 class="mt-3">💰 سندات السداد</h4><p class="mb-0">مدفوعات للموردين</p></div></div></div>
            <div class="col-md-4"><div class="card dashboard-card bg-success text-white" onclick="window.navigateTo('collections')"><div class="card-body text-center"><i class="bi bi-cash-coin display-4"></i><h4 class="mt-3">💰 سندات التحصيل</h4><p class="mb-0">مستحقات من العملاء</p></div></div></div>
            <div class="col-md-4"><div class="card dashboard-card bg-primary text-white" onclick="window.navigateTo('financial')"><div class="card-body text-center"><i class="bi bi-graph-up display-4"></i><h4 class="mt-3">📈 المركز المالي</h4><p class="mb-0">ملخص المخزون والحسابات</p></div></div></div>
        </div>`;
}

// ====== Archive Views ======
function renderSalesArchive() {
    const sales = getAllItems(); // placeholder - actually needs archive data
    import('./modules/stateManager.js').then(sm => {
        const archive = sm.getData(sm.STORAGE_KEYS.SALES_ARCHIVE);
        const rows = archive.map((s, i) => `<tr><td>${i+1}</td><td>${s.date}</td><td class="fw-bold">${s.invoiceNo}</td><td>${s.itemName}</td><td>${s.qty}</td><td>${s.price}</td><td>${s.total.toLocaleString()}</td><td>${s.customer}</td></tr>`).join('');
        document.getElementById('app-content').innerHTML = `<div class="card"><div class="card-header bg-primary text-white"><h4 class="mb-0">📁 أرشيف المبيعات (${archive.length})</h4></div><div class="card-body p-0"><div class="table-responsive"><table class="table table-striped table-hover mb-0"><thead class="table-dark"><tr><th>م</th><th>التاريخ</th><th>رقم الفاتورة</th><th>الصنف</th><th>الكمية</th><th>السعر</th><th>الإجمالي</th><th>العميل</th></tr></thead><tbody>${rows}</tbody></table></div></div></div>`;
    });
}

function renderPurchaseArchive() {
    import('./modules/stateManager.js').then(sm => {
        const archive = sm.getData(sm.STORAGE_KEYS.PURCHASE_ARCHIVE);
        const rows = archive.map((p, i) => `<tr><td>${i+1}</td><td>${p.date}</td><td class="fw-bold">${p.invoiceNo}</td><td>${p.itemName}</td><td>${p.qty}</td><td>${p.price}</td><td>${p.total.toLocaleString()}</td><td>${p.supplier}</td></tr>`).join('');
        document.getElementById('app-content').innerHTML = `<div class="card"><div class="card-header bg-info text-white"><h4 class="mb-0">📁 أرشيف المشتريات (${archive.length})</h4></div><div class="card-body p-0"><div class="table-responsive"><table class="table table-striped table-hover mb-0"><thead class="table-dark"><tr><th>م</th><th>التاريخ</th><th>رقم الفاتورة</th><th>الصنف</th><th>الكمية</th><th>السعر</th><th>الإجمالي</th><th>المورد</th></tr></thead><tbody>${rows}</tbody></table></div></div></div>`;
    });
}

// ====== Items Functions ======
window.showAddItemModal = function() { new bootstrap.Modal(document.getElementById('addItemModal')).show(); };

window.submitAddItem = function() {
    const name = document.getElementById('newItemName').value;
    const gs1 = document.getElementById('newItemGS1').value;
    const unit = document.getElementById('newItemUnit').value;
    const buyPrice = document.getElementById('newItemBuyPrice').value;
    const sellPrice = document.getElementById('newItemSellPrice').value;
    const opening = document.getElementById('newItemOpening').value;
    if (!name || !buyPrice || !sellPrice) { window.showToast('يرجى ملء الحقول المطلوبة', 'warning'); return; }
    addItem({ name, gs1, unit, buyPrice, sellPrice, openingBalance: opening });
    bootstrap.Modal.getInstance(document.getElementById('addItemModal')).hide();
    document.getElementById('addItemForm')?.reset();
    window.showToast('تم إضافة الصنف بنجاح!', 'success');
    window.navigateTo('items');
};

window.updateItemField = function(code, field, value) {
    const updates = {}; updates[field] = field === 'name' || field === 'gs1' || field === 'unit' ? value : parseFloat(value) || 0;
    updateItem(code, updates);
    window.showToast('تم تحديث الصنف!', 'success');
    if (field === 'openingBalance' || field === 'buyPrice' || field === 'sellPrice') window.navigateTo('items');
};

window.deleteItem = function(code) {
    if (!confirm('هل أنت متأكد من حذف هذا الصنف؟')) return;
    deleteItem(code); window.showToast('تم حذف الصنف!', 'success'); window.navigateTo('items');
};

window.filterItems = function() {
    const filter = document.getElementById('itemsSearch').value.toLowerCase();
    document.querySelectorAll('#itemsTable tbody tr').forEach(row => {
        const text = row.textContent.toLowerCase();
        row.style.display = text.includes(filter) ? '' : 'none';
    });
};

window.exportItemsExcel = function() { exportItemsToExcel(); };
window.importItemsExcel = function(input) {
    const file = input.files[0]; if (!file) return;
    importItemsFromExcel(file).then(count => { window.showToast(`تم استيراد ${count} صنف بنجاح!`, 'success'); window.navigateTo('items'); })
    .catch(err => window.showToast('خطأ: ' + err.message, 'danger'));
};

// ====== Customers Functions ======
window.showAddCustomerModal = function() { new bootstrap.Modal(document.getElementById('addCustomerModal')).show(); };
window.submitAddCustomer = function() {
    const name = document.getElementById('newCustomerName').value;
    const phone = document.getElementById('newCustomerPhone').value;
    const address = document.getElementById('newCustomerAddress').value;
    const opening = document.getElementById('newCustomerOpening').value;
    if (!name) { window.showToast('يرجى إدخال الاسم', 'warning'); return; }
    addCustomer({ name, phone, address, openingBalance: opening });
    bootstrap.Modal.getInstance(document.getElementById('addCustomerModal')).hide();
    window.showToast('تم إضافة العميل بنجاح!', 'success'); window.navigateTo('customers');
};
window.updateCustomerField = function(id, field, value) {
    const updates = {}; updates[field] = field === 'name' || field === 'phone' || field === 'address' ? value : parseFloat(value) || 0;
    updateCustomer(id, updates); window.showToast('تم التحديث!', 'success');
    if (field === 'openingBalance') window.navigateTo('customers');
};
window.deleteCustomer = function(id) {
    if (!confirm('هل أنت متأكد؟')) return; deleteCustomer(id); window.showToast('تم الحذف!', 'success'); window.navigateTo('customers');
};
window.filterCustomers = function() {
    const filter = document.getElementById('customersSearch').value.toLowerCase();
    document.querySelectorAll('#customersTable tbody tr').forEach(row => { row.style.display = row.textContent.toLowerCase().includes(filter) ? '' : 'none'; });
};
window.exportCustomersExcel = function() { exportCustomersToExcel(); };
window.importCustomersExcel = function(input) {
    const file = input.files[0]; if (!file) return;
    importCustomersFromExcel(file).then(count => { window.showToast(`تم استيراد ${count} عميل!`, 'success'); window.navigateTo('customers'); })
    .catch(err => window.showToast('خطأ: ' + err.message, 'danger'));
};

// ====== Suppliers Functions ======
window.showAddSupplierModal = function() { new bootstrap.Modal(document.getElementById('addSupplierModal')).show(); };
window.submitAddSupplier = function() {
    const name = document.getElementById('newSupplierName').value;
    const phone = document.getElementById('newSupplierPhone').value;
    const address = document.getElementById('newSupplierAddress').value;
    const opening = document.getElementById('newSupplierOpening').value;
    if (!name) { window.showToast('يرجى إدخال الاسم', 'warning'); return; }
    addSupplier({ name, phone, address, openingBalance: opening });
    bootstrap.Modal.getInstance(document.getElementById('addSupplierModal')).hide();
    window.showToast('تم إضافة المورد بنجاح!', 'success'); window.navigateTo('suppliers');
};
window.updateSupplierField = function(id, field, value) {
    const updates = {}; updates[field] = field === 'name' || field === 'phone' || field === 'address' ? value : parseFloat(value) || 0;
    updateSupplier(id, updates); window.showToast('تم التحديث!', 'success');
    if (field === 'openingBalance') window.navigateTo('suppliers');
};
window.deleteSupplier = function(id) {
    if (!confirm('هل أنت متأكد؟')) return; deleteSupplier(id); window.showToast('تم الحذف!', 'success'); window.navigateTo('suppliers');
};
window.filterSuppliers = function() {
    const filter = document.getElementById('suppliersSearch').value.toLowerCase();
    document.querySelectorAll('#suppliersTable tbody tr').forEach(row => { row.style.display = row.textContent.toLowerCase().includes(filter) ? '' : 'none'; });
};
window.exportSuppliersExcel = function() { exportSuppliersToExcel(); };
window.importSuppliersExcel = function(input) {
    const file = input.files[0]; if (!file) return;
    importSuppliersFromExcel(file).then(count => { window.showToast(`تم استيراد ${count} مورد!`, 'success'); window.navigateTo('suppliers'); })
    .catch(err => window.showToast('خطأ: ' + err.message, 'danger'));
};

// ====== Invoice Functions ======
window.saveSalesInvoice = function() { import('./modules/salesInvoiceModule.js').then(m => m.saveSalesInvoice()); };
window.clearSalesInvoice = function() { import('./modules/salesInvoiceModule.js').then(m => m.clearSalesInvoice()); };
window.savePurchaseInvoice = function() { import('./modules/purchaseInvoiceModule.js').then(m => m.savePurchaseInvoice()); };
window.clearPurchaseInvoice = function() { import('./modules/purchaseInvoiceModule.js').then(m => m.clearPurchaseInvoice()); };

// ====== Proforma Functions ======
window.saveProforma = function() { import('./modules/proformaModule.js').then(m => m.saveProforma()); };
window.clearProforma = function() { import('./modules/proformaModule.js').then(m => m.clearProforma()); };
window.convertProforma = function(id) { import('./modules/proformaModule.js').then(m => m.convertProforma(id)); };
window.viewProforma = function(id) { import('./modules/proformaModule.js').then(m => m.viewProforma(id)); };

// ====== Payment/Collection Functions ======
window.savePayment = function() { import('./modules/paymentVoucherModule.js').then(m => m.savePayment()); };
window.saveCollection = function() { import('./modules/collectionVoucherModule.js').then(m => m.saveCollection()); };

// ====== Report Functions ======
window.filterReport = function() { import('./modules/invoiceReportModule.js').then(m => m.filterReport()); };
window.clearReportFilters = function() { import('./modules/invoiceReportModule.js').then(m => m.clearReportFilters()); };

// ====== Statement Functions ======
function bindStatementEvents() {
    document.getElementById('statementParty')?.addEventListener('change', function() {
        if (this.value) { displayStatement(this.value); } else { document.getElementById('statementResult').classList.add('d-none'); }
    });
}

// ====== System Functions ======
window.exportSystemData = function() { exportData(); };
window.importSystemData = function(input) {
    const file = input.files[0]; if (!file) return;
    importData(file).then(() => { window.showToast('تم استيراد البيانات بنجاح!', 'success'); window.navigateTo('dashboard'); })
    .catch(err => window.showToast('خطأ: ' + err.message, 'danger'));
};

// ====== Navigation Export ======
window.navigateTo = navigateTo;

// Initialize
document.addEventListener('DOMContentLoaded', () => { renderDashboard(); });
