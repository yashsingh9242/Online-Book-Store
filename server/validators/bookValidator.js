const { body } = require('express-validator');
const { isValidIsbn } = require('../utils/isbnValidator');

const bookValidation = [
  body('title').trim().notEmpty().withMessage('Book title is required'),
  body('isbn')
    .trim()
    .notEmpty()
    .withMessage('ISBN is required')
    .custom((value) => {
      if (!isValidIsbn(value)) {
        throw new Error('Please provide a valid ISBN-10 or ISBN-13');
      }
      return true;
    }),
  body('author').notEmpty().withMessage('Author is required'),
  body('publisher').notEmpty().withMessage('Publisher is required'),
  body('category').notEmpty().withMessage('Category is required'),
  body('description').trim().notEmpty().withMessage('Book description is required'),
  body('price').isFloat({ min: 0 }).withMessage('Price must be 0 or greater'),
  body('pages').isInt({ min: 1 }).withMessage('Pages must be at least 1'),
  body('publicationDate').isISO8601().withMessage('Valid publication date is required'),
  body('storeStock').optional().isInt({ min: 0 }).withMessage('Store stock must be non-negative'),
  body('libraryTotalCopies')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Library total copies must be non-negative'),
];

module.exports = { bookValidation };
