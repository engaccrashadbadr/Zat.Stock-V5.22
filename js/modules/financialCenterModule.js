/**
 * financialCenterModule.js - المركز المالي الديناميكي
 */
import { STORAGE_KEYS, getData } from './stateManager.js';

function getTotalSales() { return getData(STORAGE_KEYS.SALES_ARCHIVE).reduce((s, x) => s + parseFloat(x.total), 0); }
function getSalesInvoiceCount() { return new Set(getData(STORAGE_KEYS.SALES_ARCHIVE).map(s => s.invoiceNo)).size; }
function getAverageSalesInvoice() { const t = getTotalSales(), c = getSalesInvoiceCount(); return c > 0 ? t / c : 0; }
function getTotalPurchases() { return getData(STORAGE_KEYS.PURCHASE_ARCHIVE).reduce((s, x) => s + parseFloat(x.total), 0); }
function getPurchaseInvoiceCount() { return new Set(getData(STORAGE_KEYS.PURCHASE_ARCHIVE).map(p => p.invoiceNo)).size; }
function getAveragePurchaseInvoice() { const t = getTotalPurchases(), c = getPurchaseInvoiceCount(); return c > 0 ? t / c : 0; }
function getInventoryCostValue() { return getData(STORAGE_KEYS.ITEMS).reduce((s, i) => s + (i.currentBalance * i.buyPrice), 0); }
function getInventorySellValue() { return getData(STORAGE_KEYS.ITEMS).reduce((s, i) => s + (i.currentBalance * i.sellPrice), 0); }
function getExpectedProfitMargin() { return getInventorySellValue() - getInventoryCostValue(); }
function getProformaStats() { const p = getData(STORAGE_KEYS.PROFORMA); const tv = p.reduce((s, x) => s + (x.summary?.grandTotal || 0), 0); return { count: p.length, totalValue: tv }; }

function renderFinancialCenter() {
    const totalSales = getTotalSales(), salesCount = getSalesInvoiceCount(), avgSales = getAverageSalesInvoice();
    const totalPurchases = getTotalPurchases(), purchaseCount = getPurchaseInvoiceCount(), avgPurchase = getAveragePurchaseInvoice();
    const inventoryCost = getInventoryCostValue(), inventorySell = getInventorySellValue(), profitMargin = getExpectedProfitMargin();
    const proformaStats = getProformaStats();
    return `<div class="row g-4">
        <div class="col-md-4"><div class="card h-100 border-success dashboard-stat">
            <div class="card-header bg-success text-white"><h5 class="mb-0">📈 ملخص المبيعات</h5></div>
            <div class="card-body">
                <div class="mb-3"><label class="text-muted">إجمالي المبيعات:</label><h3 class="text-success">${totalSales.toLocaleString()}</h3></div>
                <div class="mb-3"><label class="text-muted">عدد الفواتير:</label><h4>${salesCount}</h4></div>
                <div><label class="text-muted">متوسط الفاتورة:</label><h4>${avgSales.toLocaleString()}</h4></div>
            </div>
        </div></div>
        <div class="col-md-4"><div class="card h-100 border-info dashboard-stat">
            <div class="card-header bg-info text-white"><h5 class="mb-0">📉 ملخص المشتريات</h5></div>
            <div class="card-body">
                <div class="mb-3"><label class="text-muted">إجمالي المشتريات:</label><h3 class="text-info">${totalPurchases.toLocaleString()}</h3></div>
                <div class="mb-3"><label class="text-muted">عدد الفواتير:</label><h4>${purchaseCount}</h4></div>
                <div><label class="text-muted">متوسط الفاتورة:</label><h4>${avgPurchase.toLocaleString()}</h4></div>
            </div>
        </div></div>
        <div class="col-md-4"><div class="card h-100 border-warning dashboard-stat">
            <div class="card-header bg-warning text-dark"><h5 class="mb-0">📦 ملخص المخزون</h5></div>
            <div class="card-body">
                <div class="mb-3"><label class="text-muted">قيمة التكلفة:</label><h3 class="text-warning">${inventoryCost.toLocaleString()}</h3></div>
                <div class="mb-3"><label class="text-muted">قيمة البيع:</label><h3>${inventorySell.toLocaleString()}</h3></div>
                <div><label class="text-muted">هامش الربح:</label><h3 class="text-success">${profitMargin.toLocaleString()}</h3></div>
            </div>
        </div></div>
        <div class="col-md-12"><div class="card border-secondary dashboard-stat">
            <div class="card-header bg-secondary text-white"><h5 class="mb-0">📋 ملخص البروفورما</h5></div>
            <div class="card-body">
                <div class="row"><div class="col-md-6"><label class="text-muted">عدد البروفورما:</label><h3>${proformaStats.count}</h3></div>
                <div class="col-md-6"><label class="text-muted">إجمالي القيم:</label><h3 class="text-primary">${proformaStats.totalValue.toLocaleString()}</h3></div></div>
            </div>
        </div></div>
    </div>`;
}

export { renderFinancialCenter };
