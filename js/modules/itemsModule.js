/**
 * itemsModule.js - إدارة الأصناف المتكاملة (CRUD + Excel + بحث)
 */

import { STORAGE_KEYS, getData, setData, generateItemCode, exportItemsToExcel, importItemsFromExcel } from './stateManager.js';

function getAllItems() { return getData(STORAGE_KEYS.ITEMS); }
function getItemByCode(code) { return getAllItems().find(item => item.id === code); }

function addItem(itemData) {
    const items = getAllItems();
    const newItem = {
        id: itemData.id || generateItemCode(), name: itemData.name, gs1: itemData.gs1 || '',
        unit: itemData.unit || 'قطعة', buyPrice: parseFloat(itemData.buyPrice) || 0,
        sellPrice: parseFloat(itemData.sellPrice) || 0, openingBalance: parseFloat(itemData.openingBalance) || 0,
        received: 0, issued: 0, currentBalance: parseFloat(itemData.openingBalance) || 0
    };
    items.push(newItem); setData(STORAGE_KEYS.ITEMS, items);
    recalculateAllBalances(); return newItem;
}

function updateItem(code, updates) {
    const items = getAllItems(); const idx = items.findIndex(i => i.id === code);
    if (idx === -1) return null;
    items[idx] = { ...items[idx], ...updates };
    setData(STORAGE_KEYS.ITEMS, items); recalculateAllBalances(); return items[idx];
}

function deleteItem(code) {
    const items = getAllItems().filter(i => i.id !== code);
    setData(STORAGE_KEYS.ITEMS, items); recalculateAllBalances();
}

function getTotalReceived(itemCode) {
    return getData(STORAGE_KEYS.PURCHASE_ARCHIVE).filter(p => p.itemCode === itemCode).reduce((s, p) => s + parseFloat(p.qty), 0);
}
function getTotalIssued(itemCode) {
    return getData(STORAGE_KEYS.SALES_ARCHIVE).filter(s => s.itemCode === itemCode).reduce((s, x) => s + parseFloat(x.qty), 0);
}

function recalculateAllBalances() {
    const items = getAllItems();
    const updated = items.map(item => {
        const received = getTotalReceived(item.id);
        const issued = getTotalIssued(item.id);
        return { ...item, received, issued, currentBalance: item.openingBalance + received - issued };
    });
    setData(STORAGE_KEYS.ITEMS, updated);
}

function renderItemsTable() {
    recalculateAllBalances();
    const items = getAllItems();
    return `
        <div class="card">
            <div class="card-header d-flex justify-content-between align-items-center flex-wrap gap-2">
                <h4 class="mb-0">📦 الأصناف (${items.length})</h4>
                <div class="d-flex gap-2 flex-wrap">
                    <input type="text" class="form-control" id="itemsSearch" placeholder="🔍 بحث..." style="width:200px" oninput="window.filterItems()">
                    <button class="btn btn-success" onclick="window.showAddItemModal()">
                        <i class="bi bi-plus-lg"></i> إضافة
                    </button>
                    <button class="btn btn-outline-primary" onclick="window.exportItemsExcel()">
                        <i class="bi bi-file-earmark-excel"></i> تحميل قالب
                    </button>
                    <label class="btn btn-outline-success mb-0">
                        <i class="bi bi-upload"></i> رفع Excel
                        <input type="file" accept=".xlsx,.xls" style="display:none" onchange="window.importItemsExcel(this)">
                    </label>
                </div>
            </div>
            <div class="card-body p-0">
                <div class="table-responsive">
                    <table class="table table-striped table-hover mb-0" id="itemsTable">
                        <thead class="table-dark">
                            <tr>
                                <th>اسم الصنف</th><th>كود</th><th>GS1</th><th>وحدة</th>
                                <th class="bg-warning text-dark">شراء</th><th class="bg-warning text-dark">بيع</th>
                                <th class="bg-warning text-dark">افتتاحي</th>
                                <th class="bg-success text-white">وارد</th><th class="bg-success text-white">منصرف</th>
                                <th class="bg-success text-white">حالي</th><th>إجراءات</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${items.map(item => `
                                <tr data-code="${item.id}">
                                    <td><input type="text" class="form-control form-control-sm editable" value="${item.name}" data-field="name" onchange="window.updateItemField('${item.id}','name',this.value)"></td>
                                    <td class="fw-bold">${item.id}</td>
                                    <td><input type="text" class="form-control form-control-sm editable" value="${item.gs1}" data-field="gs1" onchange="window.updateItemField('${item.id}','gs1',this.value)"></td>
                                    <td><input type="text" class="form-control form-control-sm editable" value="${item.unit}" data-field="unit" onchange="window.updateItemField('${item.id}','unit',this.value)"></td>
                                    <td><input type="number" class="form-control form-control-sm editable bg-warning-light" value="${item.buyPrice}" data-field="buyPrice" onchange="window.updateItemField('${item.id}','buyPrice',this.value)"></td>
                                    <td><input type="number" class="form-control form-control-sm editable bg-warning-light" value="${item.sellPrice}" data-field="sellPrice" onchange="window.updateItemField('${item.id}','sellPrice',this.value)"></td>
                                    <td><input type="number" class="form-control form-control-sm editable bg-warning-light" value="${item.openingBalance}" data-field="openingBalance" onchange="window.updateItemField('${item.id}','openingBalance',this.value)"></td>
                                    <td class="bg-success-light text-white text-center">${item.received}</td>
                                    <td class="bg-success-light text-white text-center">${item.issued}</td>
                                    <td class="bg-success-light fw-bold text-white text-center fs-5">${item.currentBalance}</td>
                                    <td>
                                        <button class="btn btn-sm btn-danger" onclick="window.deleteItem('${item.id}')" title="حذف">
                                            <i class="bi bi-trash"></i>
                                        </button>
                                    </td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>

        <!-- Modal Add Item -->
        <div class="modal fade" id="addItemModal" tabindex="-1">
            <div class="modal-dialog modal-lg">
                <div class="modal-content">
                    <div class="modal-header bg-primary text-white">
                        <h5 class="modal-title">➕ إضافة صنف جديد</h5>
                        <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal"></button>
                    </div>
                    <div class="modal-body">
                        <div class="row g-3">
                            <div class="col-md-6"><label class="form-label">اسم الصنف *</label><input type="text" class="form-control" id="newItemName" required></div>
                            <div class="col-md-6"><label class="form-label">GS1</label><input type="text" class="form-control" id="newItemGS1"></div>
                            <div class="col-md-4"><label class="form-label">الوحدة</label><input type="text" class="form-control" id="newItemUnit" value="قطعة"></div>
                            <div class="col-md-4"><label class="form-label">سعر الشراء *</label><input type="number" class="form-control" id="newItemBuyPrice" required></div>
                            <div class="col-md-4"><label class="form-label">سعر البيع *</label><input type="number" class="form-control" id="newItemSellPrice" required></div>
                            <div class="col-md-4"><label class="form-label">الرصيد الافتتاحي</label><input type="number" class="form-control" id="newItemOpening" value="0"></div>
                        </div>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">إلغاء</button>
                        <button type="button" class="btn btn-primary" onclick="window.submitAddItem()">💾 حفظ</button>
                    </div>
                </div>
            </div>
        </div>
    `;
}

export { getAllItems, getItemByCode, addItem, updateItem, deleteItem, getTotalReceived, getTotalIssued, recalculateAllBalances, renderItemsTable };
