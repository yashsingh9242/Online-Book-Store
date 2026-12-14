const PDFDocument = require('pdfkit');

const streamOrderInvoicePdf = (order, res) => {
  const doc = new PDFDocument({ margin: 50, size: 'A4' });

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader(
    'Content-Disposition',
    `attachment; filename="BookNest-Invoice-${order.invoiceNumber}.pdf"`
  );

  doc.pipe(res);

  // Header
  doc
    .fillColor('#14213D')
    .fontSize(22)
    .text('BookNest', 50, 48)
    .fontSize(10)
    .fillColor('#5C6470')
    .text('Editorial Bookstore & Lending Library', 50, 74)
    .text('42 Heritage Arcade, Church Street, Bengaluru 560001', 50, 88);

  doc
    .fillColor('#14213D')
    .fontSize(16)
    .text('TAX INVOICE', 380, 48, { align: 'right' })
    .fontSize(10)
    .fillColor('#22262E')
    .text(`Invoice #: ${order.invoiceNumber}`, 350, 72, { align: 'right' })
    .text(`Order #: ${order.orderNumber}`, 350, 86, { align: 'right' })
    .text(
      `Date: ${new Date(order.createdAt).toLocaleDateString('en-IN', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      })}`,
      350,
      100,
      { align: 'right' }
    );

  doc.moveTo(50, 125).lineTo(545, 125).strokeColor('#EAE2D6').stroke();

  // Shipping & Payment Info
  const addr = order.shippingAddress;
  doc
    .fillColor('#14213D')
    .fontSize(11)
    .text('Billed & Shipped To:', 50, 142)
    .fontSize(10)
    .fillColor('#22262E')
    .text(addr.fullName, 50, 160)
    .text(addr.line1, 50, 174)
    .text(`${addr.city}, ${addr.state} ${addr.postalCode}`, 50, 188)
    .text(`${addr.country} · Phone: ${addr.phone}`, 50, 202);

  doc
    .fillColor('#14213D')
    .fontSize(11)
    .text('Payment Details:', 350, 142)
    .fontSize(10)
    .fillColor('#22262E')
    .text(`Method: ${order.paymentMethod.toUpperCase()}`, 350, 160)
    .text(`Payment Status: ${order.paymentStatus.toUpperCase()}`, 350, 174)
    .text(`Order Status: ${order.orderStatus.toUpperCase()}`, 350, 188);

  // Items Table Header
  let y = 240;
  doc.rect(50, y, 495, 24).fill('#14213D');
  doc
    .fillColor('#FAF8F5')
    .fontSize(9.5)
    .text('Book Title', 58, y + 7)
    .text('ISBN', 260, y + 7)
    .text('Qty', 360, y + 7, { width: 35, align: 'right' })
    .text('Unit Price', 405, y + 7, { width: 65, align: 'right' })
    .text('Total', 475, y + 7, { width: 62, align: 'right' });

  y += 30;
  doc.fillColor('#22262E').fontSize(9.5);

  order.items.forEach((item, idx) => {
    if (y > 700) {
      doc.addPage();
      y = 50;
    }
    if (idx % 2 === 1) {
      doc.rect(50, y - 4, 495, 22).fill('#FAF8F5');
      doc.fillColor('#22262E');
    }
    doc
      .text(item.title.slice(0, 38), 58, y, { width: 195 })
      .text(item.isbn, 260, y, { width: 95 })
      .text(String(item.quantity), 360, y, { width: 35, align: 'right' })
      .text(`Rs. ${item.effectiveUnitPrice.toFixed(2)}`, 405, y, { width: 65, align: 'right' })
      .text(`Rs. ${item.lineTotal.toFixed(2)}`, 475, y, { width: 62, align: 'right' });
    y += 24;
  });

  y += 10;
  doc.moveTo(50, y).lineTo(545, y).strokeColor('#EAE2D6').stroke();
  y += 14;

  const summaryX = 370;
  doc
    .fontSize(10)
    .fillColor('#5C6470')
    .text('Subtotal:', summaryX, y)
    .fillColor('#22262E')
    .text(`Rs. ${order.subtotal.toFixed(2)}`, 475, y, { width: 62, align: 'right' });
  y += 18;

  if (order.discountAmount > 0) {
    doc
      .fillColor('#5C6470')
      .text(`Discount (${order.couponCode || 'PROMO'}):`, summaryX, y)
      .fillColor('#3F6A58')
      .text(`-Rs. ${order.discountAmount.toFixed(2)}`, 475, y, { width: 62, align: 'right' });
    y += 18;
  }

  doc
    .fillColor('#5C6470')
    .text('Shipping:', summaryX, y)
    .fillColor('#22262E')
    .text(order.shippingFee === 0 ? 'FREE' : `Rs. ${order.shippingFee.toFixed(2)}`, 475, y, {
      width: 62,
      align: 'right',
    });
  y += 22;

  doc.moveTo(summaryX, y - 4).lineTo(545, y - 4).strokeColor('#14213D').stroke();
  doc
    .fontSize(12)
    .fillColor('#14213D')
    .text('Grand Total:', summaryX, y + 4)
    .text(`Rs. ${order.totalAmount.toFixed(2)}`, 460, y + 4, { width: 77, align: 'right' });

  doc
    .fontSize(9)
    .fillColor('#5C6470')
    .text('Thank you for supporting independent reading at BookNest.', 50, 760, {
      align: 'center',
      width: 495,
    });

  doc.end();
};

module.exports = { streamOrderInvoicePdf };
