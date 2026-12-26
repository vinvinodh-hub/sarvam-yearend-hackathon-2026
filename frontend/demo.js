const id = prefix => `${prefix}-${crypto.randomUUID()}`;
const time = () => new Date().toISOString();
const amount = (quantity, price) => Math.round(quantity * price / 1000);

export function createDemoApi() {
  const products = [
    { sku: 'LED-9W-A', name: '9W LED bulb', category: 'Lighting', unit: 'piece', price: 12000, stock: 6000, threshold: 10000, target: 40000, supplier: 'Bright Electricals', aliases: '9w led bulb|led bulb 9w|led bulb|9 watts bulb', cost: 9000 },
    { sku: 'WIRE-1.5-A', name: '1.5 sq.mm copper wire', category: 'Wires', unit: 'metre', price: 1800, stock: 95000, threshold: 20000, target: 150000, supplier: 'Metro Cable Traders', aliases: '1.5 wire|1.5 sq.mm wire', cost: 1350 },
    { sku: 'SW-6A', name: '6A modular switch', category: 'Switches', unit: 'piece', price: 5500, stock: 6000, threshold: 10000, target: 40000, supplier: 'Sri Sakthi Supplies', aliases: 'switch|6a switch', cost: 4125 },
    { sku: 'WIRE-2.5-A', name: '2.5 sq.mm copper wire', category: 'Wires', unit: 'metre', price: 2900, stock: 75000, threshold: 20000, target: 120000, supplier: 'Metro Cable Traders', aliases: '2.5 wire|2.5 sq.mm wire', cost: 2175 },
    { sku: 'LED-12W', name: '12W LED bulb', category: 'Lighting', unit: 'piece', price: 16000, stock: 25000, threshold: 8000, target: 40000, supplier: 'Bright Electricals', aliases: '12w bulb', cost: 12000 },
    { sku: 'LED-18W', name: '18W LED tube light', category: 'Lighting', unit: 'piece', price: 32000, stock: 18000, threshold: 5000, target: 25000, supplier: 'Bright Electricals', aliases: 'tube light', cost: 24000 },
    { sku: 'SOCK-6A', name: '6A socket', category: 'Switches', unit: 'piece', price: 8500, stock: 17000, threshold: 10000, target: 40000, supplier: 'Sri Sakthi Supplies', aliases: 'socket', cost: 6375 },
    { sku: 'FAN-48', name: '48 inch ceiling fan', category: 'Fans', unit: 'piece', price: 185000, stock: 7000, threshold: 3000, target: 12000, supplier: 'Bright Electricals', aliases: 'ceiling fan', cost: 138750 },
  ];
  const createdAt = time();
  const demoSale = {
    id: 'sale-demo-001', receipt: 'SP-DEMO-001', payment: 'upi', total: 33000, created: createdAt,
    lines: [
      { sku: 'LED-9W-A', name: '9W LED bulb', unit: 'piece', quantity: 2000, price: 12000, total: 24000 },
      { sku: 'WIRE-1.5-A', name: '1.5 sq.mm copper wire', unit: 'metre', quantity: 5000, price: 1800, total: 9000 },
    ],
  };
  const sales = [demoSale];
  const orders = [{
    id: 'po-demo-001', number: 'PO-DEMO-001', supplier: 'Bright Electricals', status: 'ordered', actor: 'owner', created: createdAt,
    lines: [{ sku: 'LED-9W-A', name: '9W LED bulb', unit: 'piece', ordered: 20000, received: 0, cost: 9000 }],
  }];
  const invoices = [];
  const drafts = new Map();
  const movements = new Map(products.map(p => [p.sku, [{ id: id('move'), delta: p.stock, type: 'opening', reference: 'demo-seed', actor: 'system', reason: 'Synthetic opening stock', created: createdAt }]]));
  for (const line of demoSale.lines) movements.get(line.sku).push({ id: id('move'), delta: -line.quantity, type: 'sale', reference: demoSale.id, actor: 'demo', reason: 'Synthetic demo sale', created: createdAt });

  const findProduct = sku => products.find(p => p.sku === sku);
  const daily = () => {
    const total = sales.reduce((sum, sale) => sum + sale.total, 0);
    return { date: createdAt.slice(0, 10), total, count: sales.length, low: products.filter(p => p.stock < p.threshold).length, open: orders.filter(o => ['approved', 'ordered', 'partially_received'].includes(o.status)).length, payment: { cash: sales.filter(s => s.payment === 'cash').reduce((n, s) => n + s.total, 0), upi: sales.filter(s => s.payment === 'upi').reduce((n, s) => n + s.total, 0) } };
  };
  const makeLines = (items, mode = 'sale') => {
    if (!Array.isArray(items) || !items.length || items.length > 50) throw Error('Select between 1 and 50 items.');
    return items.map(item => {
    const p = findProduct(item.sku);
    if (!p) throw Error('That product is not in the synthetic catalogue.');
    const quantity = Math.round(Number(item.quantity) * 1000);
    if (!Number.isFinite(quantity) || quantity <= 0) throw Error('Enter a positive quantity.');
    if (p.unit === 'piece' && quantity % 1000) throw Error('Piece quantities must be whole numbers.');
    const price = mode === 'sale' ? p.price : p.cost;
    return { sku: p.sku, name: p.name, unit: p.unit, quantity, price, total: amount(quantity, price) };
    });
  };
  const response = async (path, method = 'GET', body, extra = {}) => {
    const url = new URL(path, 'https://demo.local');
    const route = url.pathname;
    if (route === '/health') return { status: 'ok', aiConfigured: false, mode: 'simulated' };
    if (route === '/auth/login' && method === 'POST') {
      const username = body?.username === 'staff' ? 'staff' : 'owner';
      return { username, role: username };
    }
    if (route === '/auth/me') return { username: 'owner', role: 'owner' };
    if (route === '/auth/logout' && method === 'POST') return { ok: true };
    if (route === '/products' && method === 'GET') {
      const query = (url.searchParams.get('query') || '').toLowerCase();
      return products.filter(p => !query || `${p.sku} ${p.name} ${p.category} ${p.aliases}`.toLowerCase().includes(query));
    }
    if (route === '/products' && method === 'POST') {
      const sku = String(body?.sku || '').trim().toUpperCase();
      if (!sku || findProduct(sku)) throw Error('Enter a unique product SKU.');
      const p = { ...body, sku, price: Math.round(Number(body.price) * 100), cost: Math.round(Number(body.cost) * 100), stock: Math.round(Number(body.stock) * 1000), threshold: Math.round(Number(body.threshold) * 1000), target: Math.round(Number(body.target) * 1000) };
      products.push(p);
      movements.set(sku, [{ id: id('move'), delta: p.stock, type: 'opening', reference: 'demo-catalogue', actor: 'demo', reason: 'Synthetic opening stock', created: time() }]);
      return p;
    }
    if (route === '/purchase-orders' && method === 'GET') return orders;
    if (route === '/purchase-orders/suggestions' && method === 'GET') return products.filter(p => p.stock < p.threshold).map(p => ({ ...p, outstanding: 0, suggested: Math.max(0, p.target - p.stock) }));
    if (route === '/reports/daily' && method === 'GET') return daily();
    if (route === '/sales' && method === 'GET') return sales;
    if (route === '/invoices' && method === 'GET') return invoices.map(({ id: invoiceId, filename, status, created }) => ({ id: invoiceId, filename, status, created }));
    if (route === '/sales/drafts' && method === 'POST') {
      const lines = makeLines(body?.items);
      for (const line of lines) if (findProduct(line.sku).stock < line.quantity) throw Error('Not enough synthetic stock for ' + line.name + '.');
      const draft = { id: id('draft'), version: 1, lines, payment: body?.payment || 'cash', total: lines.reduce((sum, line) => sum + line.total, 0) };
      drafts.set(draft.id, { type: 'sale', value: draft });
      return draft;
    }
    let match = route.match(/^\/sales\/([^/]+)\/confirm$/);
    if (match && method === 'POST') {
      const draft = drafts.get(match[1])?.value;
      if (!draft) throw Error('Demo sale draft expired. Review the cart again.');
      for (const line of draft.lines) {
        findProduct(line.sku).stock -= line.quantity;
        movements.get(line.sku).push({ id: id('move'), delta: -line.quantity, type: 'sale', reference: draft.id, actor: 'demo', reason: 'Simulated sale', created: time() });
      }
      const sale = { ...draft, id: id('sale'), receipt: 'SP-DEMO-' + String(sales.length + 1).padStart(3, '0'), created: time() };
      sales.unshift(sale);
      drafts.delete(match[1]);
      return sale;
    }
    match = route.match(/^\/sales\/([^/]+)\/receipt$/);
    if (match && method === 'GET') {
      const sale = sales.find(s => s.id === match[1]);
      if (!sale) throw Error('Receipt not found in this browser demo.');
      return sale;
    }
    match = route.match(/^\/inventory\/([^/]+)\/movements$/);
    if (match && method === 'GET') return movements.get(decodeURIComponent(match[1])) || [];
    if (route === '/inventory/adjustments/drafts' && method === 'POST') {
      const p = findProduct(body?.sku);
      if (!p) throw Error('Product not found.');
      const draft = { id: id('draft'), version: 1, sku: p.sku, previous: p.stock, quantity: Math.round(Number(body.quantity) * 1000), reason: String(body.reason || 'Demo adjustment') };
      drafts.set(draft.id, { type: 'adjustment', value: draft });
      return draft;
    }
    match = route.match(/^\/inventory\/adjustments\/([^/]+)\/confirm$/);
    if (match && method === 'POST') {
      const draft = drafts.get(match[1])?.value;
      if (!draft) throw Error('Demo adjustment draft expired.');
      const p = findProduct(draft.sku);
      const delta = draft.quantity - p.stock;
      p.stock = draft.quantity;
      movements.get(p.sku).push({ id: id('move'), delta, type: 'adjustment', reference: draft.id, actor: 'demo', reason: draft.reason, created: time() });
      drafts.delete(match[1]);
      return { id: id('adjustment'), sku: p.sku, stock: p.stock };
    }
    if (route === '/purchase-orders/drafts' && method === 'POST') {
      const lines = makeLines(body?.items, 'po');
      const order = { id: id('po'), number: 'PO-DEMO-' + String(orders.length + 1).padStart(3, '0'), supplier: body?.supplier, status: 'draft', actor: 'demo', created: time(), lines: lines.map(line => ({ ...line, ordered: line.quantity, received: 0, quantity: undefined, total: undefined, price: undefined, cost: line.price })) };
      for (const line of order.lines) delete line.quantity, delete line.total, delete line.price;
      orders.unshift(order);
      return order;
    }
    match = route.match(/^\/purchase-orders\/([^/]+)\/(approve|mark-ordered)$/);
    if (match && method === 'POST') {
      const order = orders.find(o => o.id === match[1]);
      if (!order) throw Error('Order not found.');
      order.status = match[2] === 'approve' ? 'approved' : 'ordered';
      return order;
    }
    if (route === '/goods-receipts/drafts' && method === 'POST') {
      const order = orders.find(o => o.id === body?.po);
      if (!order || !['ordered', 'partially_received'].includes(order.status)) throw Error('Select an outstanding ordered purchase order.');
      const lines = makeLines(body?.items, 'po').map(line => {
        const ordered = order.lines.find(item => item.sku === line.sku);
        if (!ordered || ordered.ordered - ordered.received < line.quantity) throw Error('Accepted quantity exceeds the outstanding demo order.');
        return { ...line, price: ordered.cost, total: amount(line.quantity, ordered.cost) };
      });
      const draft = { id: id('draft'), version: 1, po: order.id, lines, invoice: body?.invoice || null, identity: body?.invoiceNumber || null };
      drafts.set(draft.id, { type: 'receipt', value: draft });
      return draft;
    }
    match = route.match(/^\/goods-receipts\/([^/]+)\/confirm$/);
    if (match && method === 'POST') {
      const draft = drafts.get(match[1])?.value;
      if (!draft) throw Error('Demo receiving draft expired.');
      const order = orders.find(o => o.id === draft.po);
      for (const line of draft.lines) {
        const orderLine = order.lines.find(item => item.sku === line.sku);
        orderLine.received += line.quantity;
        findProduct(line.sku).stock += line.quantity;
        movements.get(line.sku).push({ id: id('move'), delta: line.quantity, type: 'receipt', reference: order.id, actor: 'demo', reason: 'Simulated goods receipt', created: time() });
      }
      order.status = order.lines.every(line => line.received >= line.ordered) ? 'received' : 'partially_received';
      drafts.delete(match[1]);
      return { ...draft, id: id('receipt'), status: order.status };
    }
    if (route === '/assistant/interpret' && method === 'POST') {
      const text = String(body?.text || '').toLowerCase();
      if (/low|reorder|குறை/.test(text)) return { intent: 'list_low_stock', message: 'Simulated reorder suggestions use the synthetic catalogue.' };
      if (/today|sales|விற்பனை/.test(text)) return { intent: 'daily_summary', data: daily() };
      const segments = text.split(/[,;\n]/).map(part => part.trim()).filter(Boolean);
      const matched = segments.map(segment => {
        for (const p of products) {
          const term = [p.sku, p.name, ...p.aliases.split('|')].map(value => value.toLowerCase().trim()).find(value => value && segment.includes(value));
          if (term) {
            const position = segment.indexOf(term);
            const leadingNumber = segment.match(/^\s*(\d+(?:\.\d+)?)/)?.[1];
            return { p, quantity: position > 0 && leadingNumber ? Number(leadingNumber) : 1 };
          }
        }
        return null;
      }).filter(Boolean);
      if (/stock|inventory|சரக்கு/.test(text)) {
        const listed = matched.length ? matched.map(item => item.p) : products.filter(p => p.stock < p.threshold);
        return { intent: 'query_stock', data: listed };
      }
      if (matched.length) {
        const items = new Map();
        for (const item of matched) items.set(item.p.sku, Number(items.get(item.p.sku) || 0) + item.quantity);
        return { intent: 'prepare_sale', items: [...items].map(([sku, quantity]) => ({ sku, quantity })), payment: /upi/.test(text) ? 'upi' : 'cash', message: 'Simulated cart prepared. Review the items, quantities, and payment.' };
      }
      return { intent: 'unsupported', message: 'Demo helper: type a product name and quantity, or ask about stock or today’s sales.' };
    }
    match = route.match(/^\/invoices\/([^/]+)$/);
    if (match && method === 'GET') {
      const invoice = invoices.find(i => i.id === match[1]);
      if (!invoice) throw Error('Invoice not found in this browser demo.');
      return invoice;
    }
    if (route === '/invoices' && method === 'POST') {
      let filename = extra['X-Filename'] || 'demo-invoice';
      try { filename = decodeURIComponent(filename); } catch {}
      const invoice = { id: id('invoice'), filename, status: 'manual_review', message: 'Simulation only: this file was not uploaded, sent to a provider, or stored.', created: time(), extraction: null, annotations: null };
      invoices.unshift(invoice);
      return invoice;
    }
    throw Error('This action is not available in the browser simulation.');
  };
  return response;
}
