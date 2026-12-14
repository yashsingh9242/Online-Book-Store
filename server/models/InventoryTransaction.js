const mongoose = require('mongoose');

const inventoryTransactionSchema = new mongoose.Schema(
  {
    book: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Book',
      required: true,
    },
    inventoryType: {
      type: String,
      enum: ['store', 'library'],
      required: true,
    },
    action: {
      type: String,
      enum: ['restock', 'sale', 'order_cancel', 'issue', 'return', 'adjustment'],
      required: true,
    },
    quantityChange: {
      type: Number,
      required: true,
    },
    previousValue: {
      type: Number,
      required: true,
    },
    newValue: {
      type: Number,
      required: true,
    },
    referenceModel: {
      type: String,
      default: '',
    },
    referenceId: {
      type: mongoose.Schema.Types.ObjectId,
    },
    performedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    note: {
      type: String,
      default: '',
    },
  },
  { timestamps: true }
);

inventoryTransactionSchema.index({ book: 1, inventoryType: 1, createdAt: -1 });

module.exports = mongoose.model('InventoryTransaction', inventoryTransactionSchema);
