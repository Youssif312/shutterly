// Agreed business rules (Day 0). Shared by everyone. Do not edit after kickoff;
// if a rule must change, change it together and tell the whole team.

const BOOKING_STATUSES = ['requested', 'confirmed', 'done', 'cancelled'];
const CANCELLABLE_STATUSES = ['requested', 'confirmed'];
const CATEGORIES = ['weddings', 'products', 'portraits'];

// total = price + (extraHours * price / packageHours)
function calcTotal(price, packageHours, extraHours) {
  const total = Number(price) + (Number(extraHours) * Number(price)) / Number(packageHours);
  return Math.round(total * 100) / 100;
}

// 11 digits, starts with 01
const isValidPhone = (phone) => /^01\d{9}$/.test(String(phone));

// Session date must be at least 2 days ahead. Input 'YYYY-MM-DD'.
function isDateAtLeast2DaysAhead(dateStr) {
  const d = new Date(dateStr + 'T00:00:00');
  if (isNaN(d)) return false;
  const min = new Date();
  min.setHours(0, 0, 0, 0);
  min.setDate(min.getDate() + 2);
  return d >= min;
}

const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email));

module.exports = {
  BOOKING_STATUSES,
  CANCELLABLE_STATUSES,
  CATEGORIES,
  calcTotal,
  isValidPhone,
  isDateAtLeast2DaysAhead,
  isValidEmail
};
