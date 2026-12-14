const cleanIsbn = (raw = '') => String(raw).replace(/[-\s]/g, '').toUpperCase();

const isValidIsbn10 = (isbn) => {
  if (!/^\d{9}[\dX]$/.test(isbn)) return false;
  let sum = 0;
  for (let i = 0; i < 10; i++) {
    const val = isbn[i] === 'X' ? 10 : Number(isbn[i]);
    sum += val * (10 - i);
  }
  return sum % 11 === 0;
};

const isValidIsbn13 = (isbn) => {
  if (!/^\d{13}$/.test(isbn)) return false;
  let sum = 0;
  for (let i = 0; i < 12; i++) {
    sum += Number(isbn[i]) * (i % 2 === 0 ? 1 : 3);
  }
  const check = (10 - (sum % 10)) % 10;
  return check === Number(isbn[12]);
};

const isValidIsbn = (raw) => {
  const cleaned = cleanIsbn(raw);
  return isValidIsbn10(cleaned) || isValidIsbn13(cleaned);
};

module.exports = { cleanIsbn, isValidIsbn, isValidIsbn10, isValidIsbn13 };
