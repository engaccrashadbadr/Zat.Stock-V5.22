/**
 * stateManager.js - إدارة الحالة المركزية + Excel + JSON
 */

const STORAGE_KEYS = {
    ITEMS: 'inv_items', CUSTOMERS: 'inv_customers', SUPPLIERS: 'inv_suppliers',
    SALES_ARCHIVE: 'inv_sales_archive', PURCHASE_ARCHIVE: 'inv_purchase_archive',
    PROFORMA: 'inv_proforma', PAYMENTS: 'inv_payments', COLLECTIONS: 'inv_collections',
    SEEDED: 'inv_seeded', NEXT_IDS: 'inv_next_ids'
};

const DEFAULT_ITEMS = [
    { id: 'PRD-001', name: 'موبايل سامسونج A54', gs1: '6291234567890', unit: 'قطعة', buyPrice: 8500, sellPrice: 10500, openingBalance: 50, received: 7, issued: 3, currentBalance: 54 },
    { id: 'PRD-002', name: 'لابتوب ديل Inspiron', gs1: '6291234567891', unit: 'قطعة', buyPrice: 18500, sellPrice: 22000, openingBalance: 20, received: 0, issued: 3, currentBalance: 17 },
    { id: 'PRD-003', name: 'سماعات بلوتوث JBL', gs1: '6291234567892', unit: 'قطعة', buyPrice: 450, sellPrice: 650, openingBalance: 100, received: 30, issued: 20, currentBalance: 110 },
    { id: 'PRD-004', name: 'شاحن سريع 65W', gs1: '6291234567893', unit: 'قطعة', buyPrice: 180, sellPrice: 280, openingBalance: 200, received: 36, issued: 8, currentBalance: 228 },
    { id: 'PRD-005', name: 'كيبل USB-C 2م', gs1: '6291234567894', unit: 'قطعة', buyPrice: 35, sellPrice: 60, openingBalance: 300, received: 36, issued: 4, currentBalance: 332 },
    { id: 'PRD-006', name: 'ماوس لاسلكي لوجيتك', gs1: '6291234567895', unit: 'قطعة', buyPrice: 120, sellPrice: 190, openingBalance: 150, received: 21, issued: 0, currentBalance: 171 },
    { id: 'PRD-007', name: 'كيبورد ميكانيكي', gs1: '6291234567896', unit: 'قطعة', buyPrice: 350, sellPrice: 550, openingBalance: 80, received: 22, issued: 9, currentBalance: 93 },
    { id: 'PRD-008', name: 'شاشة 24 بوصة', gs1: '6291234567897', unit: 'قطعة', buyPrice: 3200, sellPrice: 4200, openingBalance: 30, received: 33, issued: 16, currentBalance: 47 },
    { id: 'PRD-009', name: 'هارد ديسك خارجي 1TB', gs1: '6291234567898', unit: 'قطعة', buyPrice: 2100, sellPrice: 2800, openingBalance: 40, received: 21, issued: 0, currentBalance: 61 },
    { id: 'PRD-010', name: 'راوتر واي فاي', gs1: '6291234567899', unit: 'قطعة', buyPrice: 650, sellPrice: 950, openingBalance: 60, received: 60, issued: 1, currentBalance: 119 },
    { id: 'PRD-011', name: 'باور بانك 20000mAh', gs1: '6291234567900', unit: 'قطعة', buyPrice: 280, sellPrice: 420, openingBalance: 120, received: 27, issued: 6, currentBalance: 141 },
    { id: 'PRD-012', name: 'كاميرا مراقبة', gs1: '6291234567901', unit: 'قطعة', buyPrice: 1200, sellPrice: 1800, openingBalance: 25, received: 18, issued: 4, currentBalance: 39 },
    { id: 'PRD-013', name: 'طابعة حبر', gs1: '6291234567902', unit: 'قطعة', buyPrice: 1500, sellPrice: 2100, openingBalance: 15, received: 0, issued: 5, currentBalance: 10 },
    { id: 'PRD-014', name: 'مكبر صوت ذكي', gs1: '6291234567903', unit: 'قطعة', buyPrice: 900, sellPrice: 1300, openingBalance: 40, received: 0, issued: 0, currentBalance: 40 },
    { id: 'PRD-015', name: 'ساعة ذكية', gs1: '6291234567904', unit: 'قطعة', buyPrice: 1100, sellPrice: 1600, openingBalance: 50, received: 26, issued: 7, currentBalance: 69 },
    { id: 'PRD-016', name: 'فلاشة 64GB', gs1: '6291234567905', unit: 'قطعة', buyPrice: 85, sellPrice: 140, openingBalance: 250, received: 18, issued: 0, currentBalance: 268 },
    { id: 'PRD-017', name: 'كيسة لابتوب 15.6', gs1: '6291234567906', unit: 'قطعة', buyPrice: 150, sellPrice: 250, openingBalance: 100, received: 0, issued: 5, currentBalance: 95 },
    { id: 'PRD-018', name: 'ستاند لابتوب', gs1: '6291234567907', unit: 'قطعة', buyPrice: 200, sellPrice: 320, openingBalance: 80, received: 33, issued: 4, currentBalance: 109 },
    { id: 'PRD-019', name: 'مروحة تبريد USB', gs1: '6291234567908', unit: 'قطعة', buyPrice: 75, sellPrice: 120, openingBalance: 150, received: 30, issued: 8, currentBalance: 172 },
    { id: 'PRD-020', name: 'محول HDMI', gs1: '6291234567909', unit: 'قطعة', buyPrice: 120, sellPrice: 200, openingBalance: 100, received: 0, issued: 7, currentBalance: 93 }
];

const DEFAULT_CUSTOMERS = [
    { id: 'CUS-001', name: 'محمد أحمد عبدالله', type: 'عميل', phone: '01011111111', address: 'القاهرة - المعادي', openingBalance: 0, debit: 68400, credit: 50000, currentBalance: 18400 },
    { id: 'CUS-002', name: 'أحمد سعيد محمود', type: 'عميل', phone: '01022222222', address: 'الجيزة - فيصل', openingBalance: 0, debit: 52440, credit: 0, currentBalance: 52440 },
    { id: 'CUS-003', name: 'خالد محمود إبراهيم', type: 'عميل', phone: '01033333333', address: 'القاهرة - التجمع الخامس', openingBalance: 0, debit: 47880, credit: 20000, currentBalance: 27880 },
    { id: 'CUS-004', name: 'سامي علي حسن', type: 'عميل', phone: '01044444444', address: 'الإسكندرية - سموحة', openingBalance: 0, debit: 17100, credit: 0, currentBalance: 17100 },
    { id: 'CUS-005', name: 'تامر وائل السيد', type: 'عميل', phone: '01055555555', address: 'المنصورة - الجامعة', openingBalance: 0, debit: 25080, credit: 10000, currentBalance: 15080 },
    { id: 'CUS-006', name: 'محمد كريم فؤاد', type: 'عميل', phone: '01066666666', address: 'طنطا - شارع الجيش', openingBalance: 0, debit: 20520, credit: 0, currentBalance: 20520 },
    { id: 'CUS-007', name: 'أحمد ياسر محمد', type: 'عميل', phone: '01077777777', address: 'القاهرة - مصر الجديدة', openingBalance: 0, debit: 62700, credit: 0, currentBalance: 62700 },
    { id: 'CUS-008', name: 'عمر خالد سمير', type: 'عميل', phone: '01088888888', address: 'الإسكندرية - محطة الرمل', openingBalance: 0, debit: 34200, credit: 0, currentBalance: 34200 },
    { id: 'CUS-009', name: 'يوسف أحمد عبدالرحمن', type: 'عميل', phone: '01099999999', address: 'المنصورة - المشاية', openingBalance: 0, debit: 28500, credit: 0, currentBalance: 28500 },
    { id: 'CUS-010', name: 'مصطفى علي حسين', type: 'عميل', phone: '01100000000', address: 'القاهرة - مدينة نصر', openingBalance: 0, debit: 36480, credit: 0, currentBalance: 36480 }
];

const DEFAULT_SUPPLIERS = [
    { id: 'SUP-001', name: 'شركة التقنية المتحدة', type: 'مورد', phone: '01001234567', address: 'القاهرة - مصر الجديدة', openingBalance: 0, debit: 0, credit: 133380, currentBalance: 133380 },
    { id: 'SUP-002', name: 'مؤسسة الأمل للتجارة', type: 'مورد', phone: '01002345678', address: 'القاهرة - مدينة نصر', openingBalance: 0, debit: 0, credit: 99180, currentBalance: 99180 },
    { id: 'SUP-003', name: 'شركة النور للإلكترونيات', type: 'مورد', phone: '01003456789', address: 'الجيزة - الدقي', openingBalance: 0, debit: 0, credit: 106020, currentBalance: 106020 },
    { id: 'SUP-004', name: 'مؤسسة السلام التجارية', type: 'مورد', phone: '01004567890', address: 'الإسكندرية - العصافرة', openingBalance: 0, debit: 0, credit: 31920, currentBalance: 31920 },
    { id: 'SUP-005', name: 'شركة المستقبل للاستيراد', type: 'مورد', phone: '01005678901', address: 'بورسعيد - المنطقة الحرة', openingBalance: 0, debit: 0, credit: 43320, currentBalance: 43320 }
];

const DEFAULT_SALES_ARCHIVE = [
    { date: '2026-01-15', invoiceNo: 'INV-S-001', type: 'مبيعات', itemCode: 'PRD-005', itemName: 'كيبل USB-C 2م', qty: 1, price: 60, tax: 'نعم', total: 60, customer: 'محمد أحمد عبدالله', notes: '' },
    { date: '2026-01-15', invoiceNo: 'INV-S-001', type: 'مبيعات', itemCode: 'PRD-019', itemName: 'مروحة تبريد USB', qty: 4, price: 120, tax: 'نعم', total: 480, customer: 'محمد أحمد عبدالله', notes: '' },
    { date: '2026-01-15', invoiceNo: 'INV-S-001', type: 'مبيعات', itemCode: 'PRD-001', itemName: 'موبايل سامسونج A54', qty: 2, price: 10500, tax: 'نعم', total: 21000, customer: 'محمد أحمد عبدالله', notes: '' },
    { date: '2026-01-20', invoiceNo: 'INV-S-002', type: 'مبيعات', itemCode: 'PRD-003', itemName: 'سماعات بلوتوث JBL', qty: 2, price: 650, tax: 'نعم', total: 1300, customer: 'أحمد سعيد محمود', notes: '' },
    { date: '2026-01-20', invoiceNo: 'INV-S-002', type: 'مبيعات', itemCode: 'PRD-017', itemName: 'كيسة لابتوب 15.6', qty: 5, price: 250, tax: 'نعم', total: 1250, customer: 'أحمد سعيد محمود', notes: '' },
    { date: '2026-01-20', invoiceNo: 'INV-S-002', type: 'مبيعات', itemCode: 'PRD-002', itemName: 'لابتوب ديل Inspiron', qty: 1, price: 22000, tax: 'نعم', total: 22000, customer: 'أحمد سعيد محمود', notes: '' },
    { date: '2026-02-05', invoiceNo: 'INV-S-003', type: 'مبيعات', itemCode: 'PRD-007', itemName: 'كيبورد ميكانيكي', qty: 5, price: 550, tax: 'لا', total: 2750, customer: 'خالد محمود إبراهيم', notes: '' },
    { date: '2026-02-05', invoiceNo: 'INV-S-003', type: 'مبيعات', itemCode: 'PRD-008', itemName: 'شاشة 24 بوصة', qty: 4, price: 4200, tax: 'لا', total: 16800, customer: 'خالد محمود إبراهيم', notes: '' },
    { date: '2026-02-05', invoiceNo: 'INV-S-003', type: 'مبيعات', itemCode: 'PRD-001', itemName: 'موبايل سامسونج A54', qty: 2, price: 10500, tax: 'لا', total: 21000, customer: 'خالد محمود إبراهيم', notes: '' },
    { date: '2026-02-05', invoiceNo: 'INV-S-003', type: 'مبيعات', itemCode: 'PRD-011', itemName: 'باور بانك 20000mAh', qty: 3, price: 420, tax: 'نعم', total: 1260, customer: 'خالد محمود إبراهيم', notes: '' },
    { date: '2026-02-18', invoiceNo: 'INV-S-004', type: 'مبيعات', itemCode: 'PRD-011', itemName: 'باور بانك 20000mAh', qty: 1, price: 420, tax: 'نعم', total: 420, customer: 'سامي علي حسن', notes: '' },
    { date: '2026-02-18', invoiceNo: 'INV-S-004', type: 'مبيعات', itemCode: 'PRD-013', itemName: 'طابعة حبر', qty: 1, price: 2100, tax: 'لا', total: 2100, customer: 'سامي علي حسن', notes: '' },
    { date: '2026-03-10', invoiceNo: 'INV-S-005', type: 'مبيعات', itemCode: 'PRD-020', itemName: 'محول HDMI', qty: 3, price: 200, tax: 'نعم', total: 600, customer: 'تامر وائل السيد', notes: '' },
    { date: '2026-03-10', invoiceNo: 'INV-S-005', type: 'مبيعات', itemCode: 'PRD-015', itemName: 'ساعة ذكية', qty: 5, price: 1600, tax: 'نعم', total: 8000, customer: 'تامر وائل السيد', notes: '' },
    { date: '2026-03-10', invoiceNo: 'INV-S-005', type: 'مبيعات', itemCode: 'PRD-013', itemName: 'طابعة حبر', qty: 1, price: 2100, tax: 'لا', total: 2100, customer: 'تامر وائل السيد', notes: '' },
    { date: '2026-03-10', invoiceNo: 'INV-S-005', type: 'مبيعات', itemCode: 'PRD-008', itemName: 'شاشة 24 بوصة', qty: 2, price: 4200, tax: 'لا', total: 8400, customer: 'تامر وائل السيد', notes: '' },
    { date: '2026-03-25', invoiceNo: 'INV-S-006', type: 'مبيعات', itemCode: 'PRD-020', itemName: 'محول HDMI', qty: 3, price: 200, tax: 'نعم', total: 600, customer: 'محمد كريم فؤاد', notes: '' },
    { date: '2026-03-25', invoiceNo: 'INV-S-006', type: 'مبيعات', itemCode: 'PRD-003', itemName: 'سماعات بلوتوث JBL', qty: 1, price: 650, tax: 'نعم', total: 650, customer: 'محمد كريم فؤاد', notes: '' },
    { date: '2026-03-25', invoiceNo: 'INV-S-006', type: 'مبيعات', itemCode: 'PRD-010', itemName: 'راوتر واي فاي', qty: 1, price: 950, tax: 'نعم', total: 950, customer: 'محمد كريم فؤاد', notes: '' },
    { date: '2026-03-25', invoiceNo: 'INV-S-006', type: 'مبيعات', itemCode: 'PRD-004', itemName: 'شاحن سريع 65W', qty: 4, price: 280, tax: 'لا', total: 1120, customer: 'محمد كريم فؤاد', notes: '' },
    { date: '2026-04-12', invoiceNo: 'INV-S-007', type: 'مبيعات', itemCode: 'PRD-012', itemName: 'كاميرا مراقبة', qty: 2, price: 1800, tax: 'لا', total: 3600, customer: 'أحمد ياسر محمد', notes: '' },
    { date: '2026-04-12', invoiceNo: 'INV-S-007', type: 'مبيعات', itemCode: 'PRD-012', itemName: 'كاميرا مراقبة', qty: 2, price: 1800, tax: 'لا', total: 3600, customer: 'أحمد ياسر محمد', notes: '' },
    { date: '2026-04-12', invoiceNo: 'INV-S-007', type: 'مبيعات', itemCode: 'PRD-003', itemName: 'سماعات بلوتوث JBL', qty: 5, price: 650, tax: 'نعم', total: 3250, customer: 'أحمد ياسر محمد', notes: '' },
    { date: '2026-04-12', invoiceNo: 'INV-S-007', type: 'مبيعات', itemCode: 'PRD-001', itemName: 'موبايل سامسونج A54', qty: 2, price: 10500, tax: 'لا', total: 21000, customer: 'أحمد ياسر محمد', notes: '' },
    { date: '2026-04-12', invoiceNo: 'INV-S-007', type: 'مبيعات', itemCode: 'PRD-015', itemName: 'ساعة ذكية', qty: 1, price: 1600, tax: 'لا', total: 1600, customer: 'أحمد ياسر محمد', notes: '' },
    { date: '2026-05-05', invoiceNo: 'INV-S-008', type: 'مبيعات', itemCode: 'PRD-008', itemName: 'شاشة 24 بوصة', qty: 2, price: 4200, tax: 'لا', total: 8400, customer: 'عمر خالد سمير', notes: '' },
    { date: '2026-05-05', invoiceNo: 'INV-S-008', type: 'مبيعات', itemCode: 'PRD-013', itemName: 'طابعة حبر', qty: 3, price: 2100, tax: 'نعم', total: 6300, customer: 'عمر خالد سمير', notes: '' },
    { date: '2026-05-05', invoiceNo: 'INV-S-008', type: 'مبيعات', itemCode: 'PRD-011', itemName: 'باور بانك 20000mAh', qty: 1, price: 420, tax: 'نعم', total: 420, customer: 'عمر خالد سمير', notes: '' },
    { date: '2026-05-05', invoiceNo: 'INV-S-008', type: 'مبيعات', itemCode: 'PRD-002', itemName: 'لابتوب ديل Inspiron', qty: 3, price: 22000, tax: 'لا', total: 66000, customer: 'عمر خالد سمير', notes: '' },
    { date: '2026-05-20', invoiceNo: 'INV-S-009', type: 'مبيعات', itemCode: 'PRD-003', itemName: 'سماعات بلوتوث JBL', qty: 2, price: 650, tax: 'لا', total: 1300, customer: 'يوسف أحمد عبدالرحمن', notes: '' },
    { date: '2026-05-20', invoiceNo: 'INV-S-009', type: 'مبيعات', itemCode: 'PRD-007', itemName: 'كيبورد ميكانيكي', qty: 4, price: 550, tax: 'لا', total: 2200, customer: 'يوسف أحمد عبدالرحمن', notes: '' },
    { date: '2026-05-20', invoiceNo: 'INV-S-009', type: 'مبيعات', itemCode: 'PRD-015', itemName: 'ساعة ذكية', qty: 2, price: 1600, tax: 'لا', total: 3200, customer: 'يوسف أحمد عبدالرحمن', notes: '' },
    { date: '2026-06-05', invoiceNo: 'INV-S-010', type: 'مبيعات', itemCode: 'PRD-008', itemName: 'شاشة 24 بوصة', qty: 5, price: 4200, tax: 'لا', total: 21000, customer: 'مصطفى علي حسين', notes: '' },
    { date: '2026-06-05', invoiceNo: 'INV-S-010', type: 'مبيعات', itemCode: 'PRD-019', itemName: 'مروحة تبريد USB', qty: 4, price: 120, tax: 'لا', total: 480, customer: 'مصطفى علي حسين', notes: '' },
    { date: '2026-06-05', invoiceNo: 'INV-S-010', type: 'مبيعات', itemCode: 'PRD-013', itemName: 'طابعة حبر', qty: 2, price: 2100, tax: 'لا', total: 4200, customer: 'مصطفى علي حسين', notes: '' },
    { date: '2026-06-05', invoiceNo: 'INV-S-010', type: 'مبيعات', itemCode: 'PRD-001', itemName: 'موبايل سامسونج A54', qty: 1, price: 10500, tax: 'لا', total: 10500, customer: 'مصطفى علي حسين', notes: '' },
    { date: '2026-06-15', invoiceNo: 'INV-S-011', type: 'مبيعات', itemCode: 'PRD-008', itemName: 'شاشة 24 بوصة', qty: 2, price: 4200, tax: 'لا', total: 8400, customer: 'محمد أحمد عبدالله', notes: '' },
    { date: '2026-06-15', invoiceNo: 'INV-S-011', type: 'مبيعات', itemCode: 'PRD-003', itemName: 'سماعات بلوتوث JBL', qty: 1, price: 650, tax: 'نعم', total: 650, customer: 'محمد أحمد عبدالله', notes: '' },
    { date: '2026-06-15', invoiceNo: 'INV-S-011', type: 'مبيعات', itemCode: 'PRD-005', itemName: 'كيبل USB-C 2م', qty: 2, price: 60, tax: 'لا', total: 120, customer: 'محمد أحمد عبدالله', notes: '' },
    { date: '2026-06-21', invoiceNo: 'INV-S-012', type: 'مبيعات', itemCode: 'PRD-003', itemName: 'سماعات بلوتوث JBL', qty: 4, price: 650, tax: 'لا', total: 2600, customer: 'أحمد سعيد محمود', notes: '' },
    { date: '2026-06-21', invoiceNo: 'INV-S-012', type: 'مبيعات', itemCode: 'PRD-020', itemName: 'محول HDMI', qty: 4, price: 200, tax: 'لا', total: 800, customer: 'أحمد سعيد محمود', notes: '' },
    { date: '2026-06-21', invoiceNo: 'INV-S-012', type: 'مبيعات', itemCode: 'PRD-018', itemName: 'ستاند لابتوب', qty: 1, price: 320, tax: 'نعم', total: 320, customer: 'أحمد سعيد محمود', notes: '' },
    { date: '2026-06-21', invoiceNo: 'INV-S-012', type: 'مبيعات', itemCode: 'PRD-018', itemName: 'ستاند لابتوب', qty: 3, price: 320, tax: 'لا', total: 960, customer: 'أحمد سعيد محمود', notes: '' }
];

const DEFAULT_PURCHASE_ARCHIVE = [
    { date: '2026-01-10', invoiceNo: 'INV-P-001', type: 'مشتريات', itemCode: 'PRD-010', itemName: 'راوتر واي فاي', qty: 18, price: 650, tax: 'نعم', total: 11700, supplier: 'شركة التقنية المتحدة', notes: '' },
    { date: '2026-01-10', invoiceNo: 'INV-P-001', type: 'مشتريات', itemCode: 'PRD-015', itemName: 'ساعة ذكية', qty: 5, price: 1100, tax: 'لا', total: 5500, supplier: 'شركة التقنية المتحدة', notes: '' },
    { date: '2026-01-25', invoiceNo: 'INV-P-002', type: 'مشتريات', itemCode: 'PRD-006', itemName: 'ماوس لاسلكي لوجيتك', qty: 21, price: 120, tax: 'نعم', total: 2520, supplier: 'مؤسسة الأمل للتجارة', notes: '' },
    { date: '2026-01-25', invoiceNo: 'INV-P-002', type: 'مشتريات', itemCode: 'PRD-010', itemName: 'راوتر واي فاي', qty: 25, price: 650, tax: 'نعم', total: 16250, supplier: 'مؤسسة الأمل للتجارة', notes: '' },
    { date: '2026-01-25', invoiceNo: 'INV-P-002', type: 'مشتريات', itemCode: 'PRD-005', itemName: 'كيبل USB-C 2م', qty: 16, price: 35, tax: 'نعم', total: 560, supplier: 'مؤسسة الأمل للتجارة', notes: '' },
    { date: '2026-01-25', invoiceNo: 'INV-P-002', type: 'مشتريات', itemCode: 'PRD-018', itemName: 'ستاند لابتوب', qty: 21, price: 200, tax: 'نعم', total: 4200, supplier: 'مؤسسة الأمل للتجارة', notes: '' },
    { date: '2026-02-15', invoiceNo: 'INV-P-003', type: 'مشتريات', itemCode: 'PRD-011', itemName: 'باور بانك 20000mAh', qty: 20, price: 280, tax: 'نعم', total: 5600, supplier: 'شركة النور للإلكترونيات', notes: '' },
    { date: '2026-02-15', invoiceNo: 'INV-P-003', type: 'مشتريات', itemCode: 'PRD-004', itemName: 'شاحن سريع 65W', qty: 16, price: 180, tax: 'لا', total: 2880, supplier: 'شركة النور للإلكترونيات', notes: '' },
    { date: '2026-02-15', invoiceNo: 'INV-P-003', type: 'مشتريات', itemCode: 'PRD-008', itemName: 'شاشة 24 بوصة', qty: 6, price: 3200, tax: 'نعم', total: 19200, supplier: 'شركة النور للإلكترونيات', notes: '' },
    { date: '2026-02-15', invoiceNo: 'INV-P-003', type: 'مشتريات', itemCode: 'PRD-019', itemName: 'مروحة تبريد USB', qty: 7, price: 75, tax: 'نعم', total: 525, supplier: 'شركة النور للإلكترونيات', notes: '' },
    { date: '2026-03-01', invoiceNo: 'INV-P-004', type: 'مشتريات', itemCode: 'PRD-016', itemName: 'فلاشة 64GB', qty: 7, price: 85, tax: 'نعم', total: 595, supplier: 'مؤسسة السلام التجارية', notes: '' },
    { date: '2026-03-01', invoiceNo: 'INV-P-004', type: 'مشتريات', itemCode: 'PRD-005', itemName: 'كيبل USB-C 2م', qty: 20, price: 35, tax: 'نعم', total: 700, supplier: 'مؤسسة السلام التجارية', notes: '' },
    { date: '2026-03-01', invoiceNo: 'INV-P-004', type: 'مشتريات', itemCode: 'PRD-009', itemName: 'هارد ديسك خارجي 1TB', qty: 21, price: 2100, tax: 'لا', total: 44100, supplier: 'مؤسسة السلام التجارية', notes: '' },
    { date: '2026-03-01', invoiceNo: 'INV-P-004', type: 'مشتريات', itemCode: 'PRD-007', itemName: 'كيبورد ميكانيكي', qty: 22, price: 350, tax: 'نعم', total: 7700, supplier: 'مؤسسة السلام التجارية', notes: '' },
    { date: '2026-03-20', invoiceNo: 'INV-P-005', type: 'مشتريات', itemCode: 'PRD-010', itemName: 'راوتر واي فاي', qty: 17, price: 650, tax: 'لا', total: 11050, supplier: 'شركة المستقبل للاستيراد', notes: '' },
    { date: '2026-03-20', invoiceNo: 'INV-P-005', type: 'مشتريات', itemCode: 'PRD-015', itemName: 'ساعة ذكية', qty: 21, price: 1100, tax: 'لا', total: 23100, supplier: 'شركة المستقبل للاستيراد', notes: '' },
    { date: '2026-03-20', invoiceNo: 'INV-P-005', type: 'مشتريات', itemCode: 'PRD-004', itemName: 'شاحن سريع 65W', qty: 12, price: 180, tax: 'نعم', total: 2160, supplier: 'شركة المستقبل للاستيراد', notes: '' },
    { date: '2026-03-20', invoiceNo: 'INV-P-005', type: 'مشتريات', itemCode: 'PRD-003', itemName: 'سماعات بلوتوث JBL', qty: 15, price: 450, tax: 'نعم', total: 6750, supplier: 'شركة المستقبل للاستيراد', notes: '' },
    { date: '2026-04-18', invoiceNo: 'INV-P-006', type: 'مشتريات', itemCode: 'PRD-018', itemName: 'ستاند لابتوب', qty: 12, price: 200, tax: 'نعم', total: 2400, supplier: 'شركة التقنية المتحدة', notes: '' },
    { date: '2026-04-18', invoiceNo: 'INV-P-006', type: 'مشتريات', itemCode: 'PRD-001', itemName: 'موبايل سامسونج A54', qty: 7, price: 8500, tax: 'نعم', total: 59500, supplier: 'شركة التقنية المتحدة', notes: '' },
    { date: '2026-04-18', invoiceNo: 'INV-P-006', type: 'مشتريات', itemCode: 'PRD-008', itemName: 'شاشة 24 بوصة', qty: 7, price: 3200, tax: 'نعم', total: 22400, supplier: 'شركة التقنية المتحدة', notes: '' },
    { date: '2026-04-18', invoiceNo: 'INV-P-006', type: 'مشتريات', itemCode: 'PRD-011', itemName: 'باور بانك 20000mAh', qty: 7, price: 280, tax: 'نعم', total: 1960, supplier: 'شركة التقنية المتحدة', notes: '' },
    { date: '2026-05-10', invoiceNo: 'INV-P-007', type: 'مشتريات', itemCode: 'PRD-016', itemName: 'فلاشة 64GB', qty: 11, price: 85, tax: 'نعم', total: 935, supplier: 'مؤسسة الأمل للتجارة', notes: '' },
    { date: '2026-05-10', invoiceNo: 'INV-P-007', type: 'مشتريات', itemCode: 'PRD-019', itemName: 'مروحة تبريد USB', qty: 23, price: 75, tax: 'لا', total: 1725, supplier: 'مؤسسة الأمل للتجارة', notes: '' },
    { date: '2026-05-10', invoiceNo: 'INV-P-007', type: 'مشتريات', itemCode: 'PRD-008', itemName: 'شاشة 24 بوصة', qty: 20, price: 3200, tax: 'لا', total: 64000, supplier: 'مؤسسة الأمل للتجارة', notes: '' },
    { date: '2026-06-15', invoiceNo: 'INV-P-008', type: 'مشتريات', itemCode: 'PRD-004', itemName: 'شاحن سريع 65W', qty: 8, price: 180, tax: 'لا', total: 1440, supplier: 'شركة النور للإلكترونيات', notes: '' },
    { date: '2026-06-15', invoiceNo: 'INV-P-008', type: 'مشتريات', itemCode: 'PRD-012', itemName: 'كاميرا مراقبة', qty: 18, price: 1200, tax: 'لا', total: 21600, supplier: 'شركة النور للإلكترونيات', notes: '' }
];

const DEFAULT_COLLECTIONS = [
    { id: 'RCV-001', date: '2026-01-20', customer: 'محمد أحمد عبدالله', amount: 15000, method: 'نقدي', notes: '' },
    { id: 'RCV-002', date: '2026-02-15', customer: 'خالد محمود إبراهيم', amount: 20000, method: 'شيك', notes: '' },
    { id: 'RCV-003', date: '2026-03-25', customer: 'تامر وائل السيد', amount: 10000, method: 'نقدي', notes: '' },
    { id: 'RCV-004', date: '2026-05-05', customer: 'محمد أحمد عبدالله', amount: 25000, method: 'تحويل بنكي', notes: '' }
];

const DEFAULT_PAYMENTS = [];
const DEFAULT_PROFORMA = [];
const DEFAULT_NEXT_IDS = { sales: 13, purchase: 9, proforma: 1, payment: 2, collection: 5, item: 21 };

function seedData() {
    if (localStorage.getItem(STORAGE_KEYS.SEEDED)) return;
    localStorage.setItem(STORAGE_KEYS.ITEMS, JSON.stringify(DEFAULT_ITEMS));
    localStorage.setItem(STORAGE_KEYS.CUSTOMERS, JSON.stringify(DEFAULT_CUSTOMERS));
    localStorage.setItem(STORAGE_KEYS.SUPPLIERS, JSON.stringify(DEFAULT_SUPPLIERS));
    localStorage.setItem(STORAGE_KEYS.SALES_ARCHIVE, JSON.stringify(DEFAULT_SALES_ARCHIVE));
    localStorage.setItem(STORAGE_KEYS.PURCHASE_ARCHIVE, JSON.stringify(DEFAULT_PURCHASE_ARCHIVE));
    localStorage.setItem(STORAGE_KEYS.PROFORMA, JSON.stringify(DEFAULT_PROFORMA));
    localStorage.setItem(STORAGE_KEYS.PAYMENTS, JSON.stringify(DEFAULT_PAYMENTS));
    localStorage.setItem(STORAGE_KEYS.COLLECTIONS, JSON.stringify(DEFAULT_COLLECTIONS));
    localStorage.setItem(STORAGE_KEYS.NEXT_IDS, JSON.stringify(DEFAULT_NEXT_IDS));
    localStorage.setItem(STORAGE_KEYS.SEEDED, 'true');
}

function getData(key) { const d = localStorage.getItem(key); return d ? JSON.parse(d) : []; }
function setData(key, data) { localStorage.setItem(key, JSON.stringify(data)); }

function getNextId(type) {
    const ids = getData(STORAGE_KEYS.NEXT_IDS);
    const next = ids[type] || 1; ids[type] = next + 1;
    setData(STORAGE_KEYS.NEXT_IDS, ids); return next;
}

function generateSalesInvoiceNo() { return `INV-S-${String(getNextId('sales')).padStart(3, '0')}`; }
function generatePurchaseInvoiceNo() { return `INV-P-${String(getNextId('purchase')).padStart(3, '0')}`; }
function generateProformaNo() { return `PRF-${String(getNextId('proforma')).padStart(3, '0')}`; }
function generatePaymentNo() { return `PAY-${String(getNextId('payment')).padStart(3, '0')}`; }
function generateCollectionNo() { return `RCV-${String(getNextId('collection')).padStart(3, '0')}`; }
function generateItemCode() { return `PRD-${String(getNextId('item')).padStart(3, '0')}`; }

// ====== JSON Export/Import ======
function exportData() {
    const data = {
        items: getData(STORAGE_KEYS.ITEMS), customers: getData(STORAGE_KEYS.CUSTOMERS),
        suppliers: getData(STORAGE_KEYS.SUPPLIERS), salesArchive: getData(STORAGE_KEYS.SALES_ARCHIVE),
        purchaseArchive: getData(STORAGE_KEYS.PURCHASE_ARCHIVE), proforma: getData(STORAGE_KEYS.PROFORMA),
        payments: getData(STORAGE_KEYS.PAYMENTS), collections: getData(STORAGE_KEYS.COLLECTIONS),
        nextIds: getData(STORAGE_KEYS.NEXT_IDS)
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url;
    a.download = `inventory_backup_${new Date().toISOString().split('T')[0]}.json`;
    a.click(); URL.revokeObjectURL(url);
    window.showToast('تم تصدير البيانات بنجاح!', 'success');
}

function importData(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const data = JSON.parse(e.target.result);
                if (data.items) setData(STORAGE_KEYS.ITEMS, data.items);
                if (data.customers) setData(STORAGE_KEYS.CUSTOMERS, data.customers);
                if (data.suppliers) setData(STORAGE_KEYS.SUPPLIERS, data.suppliers);
                if (data.salesArchive) setData(STORAGE_KEYS.SALES_ARCHIVE, data.salesArchive);
                if (data.purchaseArchive) setData(STORAGE_KEYS.PURCHASE_ARCHIVE, data.purchaseArchive);
                if (data.proforma) setData(STORAGE_KEYS.PROFORMA, data.proforma);
                if (data.payments) setData(STORAGE_KEYS.PAYMENTS, data.payments);
                if (data.collections) setData(STORAGE_KEYS.COLLECTIONS, data.collections);
                if (data.nextIds) setData(STORAGE_KEYS.NEXT_IDS, data.nextIds);
                resolve(true);
            } catch (err) { reject(err); }
        };
        reader.readAsText(file);
    });
}

// ====== Excel Export/Import ======
function exportItemsToExcel() {
    const items = getData(STORAGE_KEYS.ITEMS);
    const ws = XLSX.utils.json_to_sheet(items.map(i => ({
        'كود الصنف': i.id, 'اسم الصنف': i.name, 'GS1': i.gs1, 'الوحدة': i.unit,
        'سعر الشراء': i.buyPrice, 'سعر البيع': i.sellPrice, 'الرصيد الافتتاحي': i.openingBalance
    })));
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'الأصناف');
    XLSX.writeFile(wb, 'قالب_الأصناف.xlsx');
    window.showToast('تم تحميل قالب Excel للأصناف!', 'success');
}

function exportCustomersToExcel() {
    const customers = getData(STORAGE_KEYS.CUSTOMERS);
    const ws = XLSX.utils.json_to_sheet(customers.map(c => ({
        'الكود': c.id, 'الاسم': c.name, 'النوع': c.type, 'رقم الهاتف': c.phone, 'العنوان': c.address, 'الرصيد الافتتاحي': c.openingBalance
    })));
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'العملاء');
    XLSX.writeFile(wb, 'قالب_العملاء.xlsx');
    window.showToast('تم تحميل قالب Excel للعملاء!', 'success');
}

function exportSuppliersToExcel() {
    const suppliers = getData(STORAGE_KEYS.SUPPLIERS);
    const ws = XLSX.utils.json_to_sheet(suppliers.map(s => ({
        'الكود': s.id, 'الاسم': s.name, 'النوع': s.type, 'رقم الهاتف': s.phone, 'العنوان': s.address, 'الرصيد الافتتاحي': s.openingBalance
    })));
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'الموردين');
    XLSX.writeFile(wb, 'قالب_الموردين.xlsx');
    window.showToast('تم تحميل قالب Excel للموردين!', 'success');
}

function importItemsFromExcel(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const data = new Uint8Array(e.target.result);
                const workbook = XLSX.read(data, { type: 'array' });
                const sheet = workbook.Sheets[workbook.SheetNames[0]];
                const rows = XLSX.utils.sheet_to_json(sheet);

                const items = getData(STORAGE_KEYS.ITEMS);
                rows.forEach(row => {
                    const code = row['كود الصنف'] || generateItemCode();
                    const existing = items.find(i => i.id === code);
                    const itemData = {
                        id: code, name: row['اسم الصنف'] || '', gs1: row['GS1'] || '', unit: row['الوحدة'] || 'قطعة',
                        buyPrice: parseFloat(row['سعر الشراء']) || 0, sellPrice: parseFloat(row['سعر البيع']) || 0,
                        openingBalance: parseFloat(row['الرصيد الافتتاحي']) || 0, received: 0, issued: 0, currentBalance: parseFloat(row['الرصيد الافتتاحي']) || 0
                    };
                    if (existing) { Object.assign(existing, itemData); }
                    else { items.push(itemData); }
                });
                setData(STORAGE_KEYS.ITEMS, items);
                resolve(rows.length);
            } catch (err) { reject(err); }
        };
        reader.readAsArrayBuffer(file);
    });
}

function importCustomersFromExcel(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const data = new Uint8Array(e.target.result);
                const workbook = XLSX.read(data, { type: 'array' });
                const sheet = workbook.Sheets[workbook.SheetNames[0]];
                const rows = XLSX.utils.sheet_to_json(sheet);

                const customers = getData(STORAGE_KEYS.CUSTOMERS);
                rows.forEach(row => {
                    const code = row['الكود'] || `CUS-${String(getNextId('item')).padStart(3, '0')}`;
                    const existing = customers.find(c => c.id === code);
                    const custData = {
                        id: code, name: row['الاسم'] || '', type: 'عميل', phone: row['رقم الهاتف'] || '',
                        address: row['العنوان'] || '', openingBalance: parseFloat(row['الرصيد الافتتاحي']) || 0,
                        debit: 0, credit: 0, currentBalance: parseFloat(row['الرصيد الافتتاحي']) || 0
                    };
                    if (existing) Object.assign(existing, custData);
                    else customers.push(custData);
                });
                setData(STORAGE_KEYS.CUSTOMERS, customers);
                resolve(rows.length);
            } catch (err) { reject(err); }
        };
        reader.readAsArrayBuffer(file);
    });
}

function importSuppliersFromExcel(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const data = new Uint8Array(e.target.result);
                const workbook = XLSX.read(data, { type: 'array' });
                const sheet = workbook.Sheets[workbook.SheetNames[0]];
                const rows = XLSX.utils.sheet_to_json(sheet);

                const suppliers = getData(STORAGE_KEYS.SUPPLIERS);
                rows.forEach(row => {
                    const code = row['الكود'] || `SUP-${String(getNextId('item')).padStart(3, '0')}`;
                    const existing = suppliers.find(s => s.id === code);
                    const suppData = {
                        id: code, name: row['الاسم'] || '', type: 'مورد', phone: row['رقم الهاتف'] || '',
                        address: row['العنوان'] || '', openingBalance: parseFloat(row['الرصيد الافتتاحي']) || 0,
                        debit: 0, credit: 0, currentBalance: parseFloat(row['الرصيد الافتتاحي']) || 0
                    };
                    if (existing) Object.assign(existing, suppData);
                    else suppliers.push(suppData);
                });
                setData(STORAGE_KEYS.SUPPLIERS, suppliers);
                resolve(rows.length);
            } catch (err) { reject(err); }
        };
        reader.readAsArrayBuffer(file);
    });
}

export {
    STORAGE_KEYS, seedData, getData, setData, getNextId,
    generateSalesInvoiceNo, generatePurchaseInvoiceNo, generateProformaNo,
    generatePaymentNo, generateCollectionNo, generateItemCode,
    exportData, importData,
    exportItemsToExcel, exportCustomersToExcel, exportSuppliersToExcel,
    importItemsFromExcel, importCustomersFromExcel, importSuppliersFromExcel
};
