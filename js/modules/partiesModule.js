/**
 * partiesModule.js - إدارة العملاء والموردين المتكاملة (CRUD + Excel + بحث)
 */

import { STORAGE_KEYS, getData, setData, exportCustomersToExcel, exportSuppliersToExcel, importCustomersFromExcel, importSuppliersFromExcel } from './stateManager.js';

function getAllCustomers() { return getData(STORAGE_KEYS.CUSTOMERS); }
function getAllSuppliers() { return getData(STORAGE_KEYS.SUPPLIERS); }
function getAllParties() { return [...getAllCustomers(), ...getAllSuppliers()]; }
function getPartyByName(name) { return getAllParties().find(p => p.name === name); }

function addCustomer(data) {
    const customers = getAllCustomers();
    customers.push({
        id: data.id || `CUS-${String(Date.now()).slice(-3)}`, name: data.name, type: 'عميل',
        phone: data.phone || '', address: data.address || '', openingBalance: parseFloat(data.openingBalance) || 0,
        debit: 0, credit: 0, currentBalance: parseFloat(data.openingBalance) || 0
    });
    setData(STORAGE_KEYS.CUSTOMERS, customers); recalculateAllPartyBalances();
}

function addSupplier(data) {
    const suppliers = getAllSuppliers();
    suppliers.push({
        id: data.id || `SUP-${String(Date.now()).slice(-3)}`, name: data.name, type: 'مورد',
        phone: data.phone || '', address: data.address || '', openingBalance: parseFloat(data.openingBalance) || 0,
        debit: 0, credit: 0, currentBalance: parseFloat(data.openingBalance) || 0
    });
    setData(STORAGE_KEYS.SUPPLIERS, suppliers); recalculateAllPartyBalances();
}

function updateCustomer(id, updates) {
    const customers = getAllCustomers(); const idx = customers.findIndex(c => c.id === id);
    if (idx !== -1) { customers[idx] = { ...customers[idx], ...updates }; setData(STORAGE_KEYS.CUSTOMERS, customers); recalculateAllPartyBalances(); }
}

function updateSupplier(id, updates) {
    const suppliers = getAllSuppliers(); const idx = suppliers.findIndex(s => s.id === id);
    if (idx !== -1) { suppliers[idx] = { ...suppliers[idx], ...updates }; setData(STORAGE_KEYS.SUPPLIERS, suppliers); recalculateAllPartyBalances(); }
}

function deleteCustomer(id) {
    setData(STORAGE_KEYS.CUSTOMERS, getAllCustomers().filter(c => c.id !== id));
    recalculateAllPartyBalances();
}

function deleteSupplier(id) {
    setData(STORAGE_KEYS.SUPPLIERS, getAllSuppliers().filter(s => s.id !== id));
    recalculateAllPartyBalances();
}

function recalculatePartyBalance(partyName) {
    const customers = getAllCustomers(); const suppliers = getAllSuppliers();
    const isCustomer = customers.some(c => c.name === partyName);
    const isSupplier = suppliers.some(s => s.name === partyName);
    if (!isCustomer && !isSupplier) return;

    const sales = getData(STORAGE_KEYS.SALES_ARCHIVE); const purchases = getData(STORAGE_KEYS.PURCHASE_ARCHIVE);
    const collections = getData(STORAGE_KEYS.COLLECTIONS); const payments = getData(STORAGE_KEYS.PAYMENTS);

    const totalSales = sales.filter(s => s.customer === partyName).reduce((s, x) => s + parseFloat(x.total), 0);
    const totalPurchases = purchases.filter(p => p.supplier === partyName).reduce((s, x) => s + parseFloat(x.total), 0);
    const totalCollections = collections.filter(c => c.customer === partyName).reduce((s, x) => s + parseFloat(x.amount), 0);
    const totalPayments = payments.filter(p => p.supplier === partyName).reduce((s, x) => s + parseFloat(x.amount), 0);

    if (isCustomer) {
        const idx = customers.findIndex(c => c.name === partyName);
        if (idx !== -1) { customers[idx].debit = totalSales; customers[idx].credit = totalCollections;
            customers[idx].currentBalance = customers[idx].openingBalance + totalSales - totalCollections;
            setData(STORAGE_KEYS.CUSTOMERS, customers); }
    }
    if (isSupplier) {
        const idx = suppliers.findIndex(s => s.name === partyName);
        if (idx !== -1) { suppliers[idx].debit = totalPayments; suppliers[idx].credit = totalPurchases;
            suppliers[idx].currentBalance = suppliers[idx].openingBalance + totalPurchases - totalPayments;
            setData(STORAGE_KEYS.SUPPLIERS, suppliers); }
    }
}

function recalculateAllPartyBalances() { getAllParties().forEach(p => recalculatePartyBalance(p.name)); }

function renderCustomersTable() {
    recalculateAllPartyBalances(); const customers = getAllCustomers();
    return `
        <div class="card">
            <div class="card-header d-flex justify-content-between align-items-center flex-wrap gap-2">
                <h4 class="mb-0">👥 العملاء (${customers.length})</h4>
                <div class="d-flex gap-2 flex-wrap">
                    <input type="text" class="form-control" id="customersSearch" placeholder="🔍 بحث..." style="width:200px" oninput="window.filterCustomers()">
                    <button class="btn btn-success" onclick="window.showAddCustomerModal()"><i class="bi bi-plus-lg"></i> إضافة</button>
                    <button class="btn btn-outline-primary" onclick="window.exportCustomersExcel()"><i class="bi bi-file-earmark-excel"></i> قالب</button>
                    <label class="btn btn-outline-success mb-0"><i class="bi bi-upload"></i> Excel<input type="file" accept=".xlsx,.xls" style="display:none" onchange="window.importCustomersExcel(this)"></label>
                </div>
            </div>
            <div class="card-body p-0">
                <div class="table-responsive">
                    <table class="table table-striped table-hover mb-0" id="customersTable">
                        <thead class="table-primary"><tr>
                            <th>الاسم</th><th>الكود</th><th>الهاتف</th><th>العنوان</th>
                            <th class="bg-warning">افتتاحي</th><th class="bg-success text-white">مدين</th><th class="bg-success text-white">دائن</th><th class="bg-success text-white">حالي</th><th>إجراءات</th>
                        </tr></thead>
                        <tbody>${customers.map(c => `
                            <tr data-id="${c.id}">
                                <td><input type="text" class="form-control form-control-sm editable" value="${c.name}" onchange="window.updateCustomerField('${c.id}','name',this.value)"></td>
                                <td class="fw-bold">${c.id}</td>
                                <td><input type="text" class="form-control form-control-sm editable" value="${c.phone}" onchange="window.updateCustomerField('${c.id}','phone',this.value)"></td>
                                <td><input type="text" class="form-control form-control-sm editable" value="${c.address}" onchange="window.updateCustomerField('${c.id}','address',this.value)"></td>
                                <td><input type="number" class="form-control form-control-sm editable" value="${c.openingBalance}" onchange="window.updateCustomerField('${c.id}','openingBalance',this.value)"></td>
                                <td class="text-danger fw-bold">${c.debit.toLocaleString()}</td>
                                <td class="text-success fw-bold">${c.credit.toLocaleString()}</td>
                                <td class="fw-bold ${c.currentBalance>0?'text-danger':'text-success'}">${c.currentBalance.toLocaleString()}</td>
                                <td><button class="btn btn-sm btn-danger" onclick="window.deleteCustomer('${c.id}')"><i class="bi bi-trash"></i></button></td>
                            </tr>
                        `).join('')}</tbody>
                    </table>
                </div>
            </div>
        </div>
        <div class="modal fade" id="addCustomerModal" tabindex="-1">
            <div class="modal-dialog"><div class="modal-content">
                <div class="modal-header bg-primary text-white"><h5 class="modal-title">➕ إضافة عميل</h5><button class="btn-close btn-close-white" data-bs-dismiss="modal"></button></div>
                <div class="modal-body">
                    <div class="mb-3"><label>الاسم *</label><input type="text" class="form-control" id="newCustomerName" required></div>
                    <div class="mb-3"><label>رقم الهاتف</label><input type="text" class="form-control" id="newCustomerPhone"></div>
                    <div class="mb-3"><label>العنوان</label><input type="text" class="form-control" id="newCustomerAddress"></div>
                    <div class="mb-3"><label>الرصيد الافتتاحي</label><input type="number" class="form-control" id="newCustomerOpening" value="0"></div>
                </div>
                <div class="modal-footer"><button class="btn btn-secondary" data-bs-dismiss="modal">إلغاء</button><button class="btn btn-primary" onclick="window.submitAddCustomer()">💾 حفظ</button></div>
            </div></div>
        </div>
    `;
}

function renderSuppliersTable() {
    recalculateAllPartyBalances(); const suppliers = getAllSuppliers();
    return `
        <div class="card">
            <div class="card-header d-flex justify-content-between align-items-center flex-wrap gap-2">
                <h4 class="mb-0">🏭 الموردين (${suppliers.length})</h4>
                <div class="d-flex gap-2 flex-wrap">
                    <input type="text" class="form-control" id="suppliersSearch" placeholder="🔍 بحث..." style="width:200px" oninput="window.filterSuppliers()">
                    <button class="btn btn-success" onclick="window.showAddSupplierModal()"><i class="bi bi-plus-lg"></i> إضافة</button>
                    <button class="btn btn-outline-primary" onclick="window.exportSuppliersExcel()"><i class="bi bi-file-earmark-excel"></i> قالب</button>
                    <label class="btn btn-outline-success mb-0"><i class="bi bi-upload"></i> Excel<input type="file" accept=".xlsx,.xls" style="display:none" onchange="window.importSuppliersExcel(this)"></label>
                </div>
            </div>
            <div class="card-body p-0">
                <div class="table-responsive">
                    <table class="table table-striped table-hover mb-0" id="suppliersTable">
                        <thead class="table-warning"><tr>
                            <th>الاسم</th><th>الكود</th><th>الهاتف</th><th>العنوان</th>
                            <th class="bg-warning">افتتاحي</th><th class="bg-success text-white">مدين</th><th class="bg-success text-white">دائن</th><th class="bg-success text-white">حالي</th><th>إجراءات</th>
                        </tr></thead>
                        <tbody>${suppliers.map(s => `
                            <tr data-id="${s.id}">
                                <td><input type="text" class="form-control form-control-sm editable" value="${s.name}" onchange="window.updateSupplierField('${s.id}','name',this.value)"></td>
                                <td class="fw-bold">${s.id}</td>
                                <td><input type="text" class="form-control form-control-sm editable" value="${s.phone}" onchange="window.updateSupplierField('${s.id}','phone',this.value)"></td>
                                <td><input type="text" class="form-control form-control-sm editable" value="${s.address}" onchange="window.updateSupplierField('${s.id}','address',this.value)"></td>
                                <td><input type="number" class="form-control form-control-sm editable" value="${s.openingBalance}" onchange="window.updateSupplierField('${s.id}','openingBalance',this.value)"></td>
                                <td class="text-danger fw-bold">${s.debit.toLocaleString()}</td>
                                <td class="text-success fw-bold">${s.credit.toLocaleString()}</td>
                                <td class="fw-bold ${s.currentBalance>0?'text-success':'text-danger'}">${s.currentBalance.toLocaleString()}</td>
                                <td><button class="btn btn-sm btn-danger" onclick="window.deleteSupplier('${s.id}')"><i class="bi bi-trash"></i></button></td>
                            </tr>
                        `).join('')}</tbody>
                    </table>
                </div>
            </div>
        </div>
        <div class="modal fade" id="addSupplierModal" tabindex="-1">
            <div class="modal-dialog"><div class="modal-content">
                <div class="modal-header bg-warning text-dark"><h5 class="modal-title">➕ إضافة مورد</h5><button class="btn-close" data-bs-dismiss="modal"></button></div>
                <div class="modal-body">
                    <div class="mb-3"><label>الاسم *</label><input type="text" class="form-control" id="newSupplierName" required></div>
                    <div class="mb-3"><label>رقم الهاتف</label><input type="text" class="form-control" id="newSupplierPhone"></div>
                    <div class="mb-3"><label>العنوان</label><input type="text" class="form-control" id="newSupplierAddress"></div>
                    <div class="mb-3"><label>الرصيد الافتتاحي</label><input type="number" class="form-control" id="newSupplierOpening" value="0"></div>
                </div>
                <div class="modal-footer"><button class="btn btn-secondary" data-bs-dismiss="modal">إلغاء</button><button class="btn btn-primary" onclick="window.submitAddSupplier()">💾 حفظ</button></div>
            </div></div>
        </div>
    `;
}

function renderCustomersDropdown(id='customerSelect', selected='') {
    return `<select class="form-select" id="${id}"><option value="">اختر العميل...</option>${getAllCustomers().map(c => `<option value="${c.name}" ${c.name===selected?'selected':''}>${c.name}</option>`).join('')}</select>`;
}
function renderSuppliersDropdown(id='supplierSelect', selected='') {
    return `<select class="form-select" id="${id}"><option value="">اختر المورد...</option>${getAllSuppliers().map(s => `<option value="${s.name}" ${s.name===selected?'selected':''}>${s.name}</option>`).join('')}</select>`;
}
function renderAllPartiesDropdown(id='partySelect', selected='') {
    return `<select class="form-select" id="${id}"><option value="">اختر...</option>${getAllParties().map(p => `<option value="${p.name}" ${p.name===selected?'selected':''}>${p.name} (${p.type})</option>`).join('')}</select>`;
}

export {
    getAllCustomers, getAllSuppliers, getAllParties, getPartyByName,
    addCustomer, addSupplier, updateCustomer, updateSupplier, deleteCustomer, deleteSupplier,
    recalculatePartyBalance, recalculateAllPartyBalances,
    renderCustomersTable, renderSuppliersTable, renderCustomersDropdown, renderSuppliersDropdown, renderAllPartiesDropdown
};
