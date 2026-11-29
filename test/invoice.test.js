const assert = require('node:assert/strict');
const test = require('node:test');
const invoice = require('../lib/invoice');
const pricing = require('../lib/pricing');

const cases = [
  {
    name: 'mixed 5% and 12% slabs without a coupon (#1001-style)',
    order: { items: [{ price: 140, qty: 2, hsn: '0405' }, { price: 165, qty: 2, hsn: '0713' }] },
    checkout: [610, 0, 50.1, 660.1],
    rates: [12, 5]
  },
  {
    name: 'SAVE10 reduces the taxable subtotal at checkout (#1002-style)',
    order: { coupon: 'SAVE10', items: [{ price: 640, qty: 1, hsn: '1006' }, { price: 190, qty: 2, hsn: '1512' }] },
    checkout: [1020, 102, 45.9, 963.9],
    rates: [5, 5]
  },
  {
    name: 'SAVE10 is capped at checkout (#1004-style)',
    order: { coupon: 'SAVE10', items: [{ price: 1120, qty: 2, hsn: '1508' }] },
    checkout: [2240, 150, 104.5, 2194.5],
    rates: [5]
  },
  {
    name: '18% items without a coupon already match (#1008-style)',
    order: { items: [{ price: 140, qty: 1, hsn: '0902' }, { price: 180, qty: 2, hsn: '2106' }] },
    checkout: [500, 0, 90, 590],
    prefix: 'CURRENT BEHAVIOUR: ',
    rates: [18, 18]
  }
];

function totals({ subtotal, discount, tax, total }) {
  return [subtotal, discount, tax, total];
}

for (const scenario of cases) {
  test(`${scenario.prefix || ''}${scenario.name}`, () => {
    const { order } = scenario;
    const checkout = pricing.computeTotals(order.items, order.coupon);
    const figures = invoice.computeInvoiceFigures(order);

    assert.deepEqual(totals(checkout), scenario.checkout);
    assert.deepEqual(totals(figures), scenario.checkout);
    assert.deepEqual(figures.rows.map(row => row.gstPercent), scenario.rates);
  });
}

test('invoice applies a capped coupon before calculating each GST slab', () => {
  const order = {
    coupon: 'SAVE10',
    items: [
      { name: 'Ghee', sku: 'GHEE', hsn: '0405', price: 1000, qty: 1 },
      { name: 'Rice', sku: 'RICE', hsn: '1006', price: 1000, qty: 1 }
    ]
  };
  const checkout = pricing.computeTotals(order.items, order.coupon);
  const figures = invoice.computeInvoiceFigures(order);

  assert.deepEqual(totals(figures), [2000, 150, 157.25, 2007.25]);
  assert.deepEqual(totals(figures), totals(checkout));
  assert.deepEqual(figures.rows.map(({ gstPercent, lineTax }) => [gstPercent, lineTax]), [
    [12, 111],
    [5, 46.25]
  ]);
  assert.deepEqual([figures.cgst, figures.sgst], [78.63, 78.62]);
});
