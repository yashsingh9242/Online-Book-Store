const Address = require('../models/Address');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

const getAddresses = asyncHandler(async (req, res) => {
  const addresses = await Address.find({ user: req.user._id }).sort({
    isDefault: -1,
    createdAt: -1,
  });
  res.json({ success: true, addresses });
});

const createAddress = asyncHandler(async (req, res) => {
  const { fullName, phone, line1, line2, city, state, postalCode, country, label, isDefault } =
    req.body;

  if (!fullName || !phone || !line1 || !city || !state || !postalCode) {
    throw new ApiError(400, 'Please fill in all required address fields.');
  }

  const existingCount = await Address.countDocuments({ user: req.user._id });
  const makeDefault = isDefault === true || existingCount === 0;

  if (makeDefault) {
    await Address.updateMany({ user: req.user._id }, { isDefault: false });
  }

  const address = await Address.create({
    user: req.user._id,
    fullName,
    phone,
    line1,
    line2: line2 || '',
    city,
    state,
    postalCode,
    country: country || 'India',
    label: label || 'Home',
    isDefault: makeDefault,
  });

  res.status(201).json({ success: true, address });
});

const updateAddress = asyncHandler(async (req, res) => {
  const address = await Address.findOne({ _id: req.params.id, user: req.user._id });
  if (!address) throw new ApiError(404, 'Address not found');

  if (req.body.isDefault) {
    await Address.updateMany({ user: req.user._id }, { isDefault: false });
  }

  ['fullName', 'phone', 'line1', 'line2', 'city', 'state', 'postalCode', 'country', 'label', 'isDefault'].forEach(
    (field) => {
      if (req.body[field] !== undefined) address[field] = req.body[field];
    }
  );

  await address.save();
  res.json({ success: true, address });
});

const deleteAddress = asyncHandler(async (req, res) => {
  const address = await Address.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!address) throw new ApiError(404, 'Address not found');
  res.json({ success: true, message: 'Address deleted' });
});

module.exports = { getAddresses, createAddress, updateAddress, deleteAddress };
