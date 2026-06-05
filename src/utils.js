function multiply(a, b) { return a * b; }
function clamp(val, min, max) { return Math.max(min, Math.min(max, val)); }
function formatPrice(cents) { return `$${(cents / 100).toFixed(2)}`; }
function slugify(s) { return s.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, ''); }
function groupBy(arr, key) {
  return arr.reduce((acc, item) => {
    const k = item[key];
    if (!acc[k]) acc[k] = [];
    acc[k].push(item);
    return acc;
  }, {});
}
module.exports = { multiply, clamp, formatPrice, slugify, groupBy };
