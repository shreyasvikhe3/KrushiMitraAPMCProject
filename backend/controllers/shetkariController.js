const Crop = require('../models/Crop');
const Bid = require('../models/Bid');
const Transaction = require('../models/Transaction');
const QRCode = require('qrcode');

// @desc    Add new crop
// @route   POST /api/shetkari/crops
// @access  Private (Shetkari only)
const addCrop = async (req, res) => {
  try {
    const { cropName, cropNameMarathi, quantity, unit, basePrice, vehicleName, description } = req.body;

    const crop = await Crop.create({
      farmerId: req.user.id,
      farmerName: req.user.fullName,
      cropName,
      cropNameMarathi,
      quantity,
      unit,
      basePrice,
      vehicleName,
      description
    });

    res.status(201).json(crop);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error adding crop' });
  }
};

// @desc    Get farmer's crops
// @route   GET /api/shetkari/crops
// @access  Private (Shetkari only)
const getMyCrops = async (req, res) => {
  try {
    const crops = await Crop.find({ farmerId: req.user.id }).sort({ createdAt: -1 });
    res.json(crops);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error fetching crops' });
  }
};

// @desc    Get bids on farmer's crops
// @route   GET /api/shetkari/bids/:cropId
// @access  Private (Shetkari only)
const getBidsOnCrop = async (req, res) => {
  try {
    const { cropId } = req.params;
    
    // Verify crop belongs to farmer
    const crop = await Crop.findOne({ id: cropId, farmerId: req.user.id });
    if (!crop) {
      return res.status(404).json({ message: 'Crop not found' });
    }

    const bids = await Bid.find({ cropId }).sort({ bidAmount: -1, createdAt: -1 });
    res.json(bids);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error fetching bids' });
  }
};

// @desc    Accept/Reject bid
// @route   PUT /api/shetkari/bids/:bidId
// @access  Private (Shetkari only)
const updateBidStatus = async (req, res) => {
  try {
    const { bidId } = req.params;
    const { status } = req.body; // 'accepted' or 'rejected'

    const bid = await Bid.findOne({ id: bidId });
    if (!bid) {
      return res.status(404).json({ message: 'Bid not found' });
    }

    // Verify crop belongs to farmer
    const crop = await Crop.findOne({ id: bid.cropId, farmerId: req.user.id });
    if (!crop) {
      return res.status(403).json({ message: 'Unauthorized' });
    }

    if (status === 'accepted') {
      // Update bid status
      bid.status = 'accepted';
      await bid.save();

      // Update crop status
      crop.status = 'sold';
      crop.soldTo = bid.traderId;
      crop.soldPrice = bid.bidAmount;
      crop.soldDate = new Date();
      await crop.save();

      const receiptCode = `KM-REC-TXN_${Date.now()}_${Math.random().toString(36).slice(2, 8).toUpperCase()}`;

      // Create transaction
      const transaction = await Transaction.create({
        cropId: crop.id,
        farmerId: req.user.id,
        farmerName: req.user.fullName,
        traderId: bid.traderId,
        traderName: bid.traderName,
        cropName: crop.cropName,
        quantity: crop.quantity,
        unit: crop.unit,
        vehicleName: crop.vehicleName,
        price: bid.bidAmount,
        totalAmount: bid.bidAmount * crop.quantity,
        receiptCode
      });

      // Reject other bids
      await Bid.updateMany(
        { cropId: crop.id, id: { $ne: bidId } },
        { status: 'rejected' }
      );

      const qrCodeImage = await QRCode.toDataURL(transaction.receiptCode, {
        width: 260,
        margin: 1
      });

      return res.json({
        message: `Bid ${status} successfully`,
        bid,
        transaction: {
          ...transaction.toObject(),
          qrCodeImage
        }
      });
    } else {
      bid.status = 'rejected';
      await bid.save();
    }

    res.json({ message: `Bid ${status} successfully`, bid });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error updating bid status' });
  }
};

// @desc    Get shetkari dashboard stats
// @route   GET /api/shetkari/stats
// @access  Private (Shetkari only)
const getDashboardStats = async (req, res) => {
  try {
    const myCrops = await Crop.countDocuments({ farmerId: req.user.id });
    const sold = await Crop.countDocuments({ farmerId: req.user.id, status: 'sold' });

    const myCropIds = await Crop.find({ farmerId: req.user.id }).select('id');
    const cropIds = myCropIds.map((crop) => crop.id);

    const bids = cropIds.length
      ? await Bid.countDocuments({ cropId: { $in: cropIds }, status: 'pending' })
      : 0;

    const transactionSum = await Transaction.aggregate([
      { $match: { farmerId: req.user.id } },
      { $group: { _id: null, total: { $sum: '$totalAmount' } } }
    ]);

    res.json({
      myCrops,
      bids,
      sold,
      totalAmount: transactionSum[0]?.total || 0
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error fetching dashboard stats' });
  }
};

// @desc    Get farmer's transaction history
// @route   GET /api/shetkari/transactions
// @access  Private (Shetkari only)
const getMyTransactions = async (req, res) => {
  try {
    const transactions = await Transaction.find({ farmerId: req.user.id }).sort({ createdAt: -1 });
    res.json(transactions);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error fetching transactions' });
  }
};

module.exports = {
  addCrop,
  getMyCrops,
  getBidsOnCrop,
  updateBidStatus,
  getMyTransactions,
  getDashboardStats
};
