const StockMovement = require("../models/StockMovement");
const Product = require("../models/Product");

const createOpeningMovement = async (product, userId) => {
    if (product.openingStock === 0) {
        return null;
    }

    return await StockMovement.create({
        product: product._id,
        movementType: "opening",
        quantityIn: product.openingStock,
        quantityOut: 0,
        balanceAfter: product.openingStock,
        performedBy: userId,
    });
};

const getProductLedger = async (productId) => {
    const product = await Product.findById(productId);

    if (!product) {
        return null;
    }

    const movements = await StockMovement.find({
        product: productId,
    })
        .populate("performedBy", "name email")
        .populate("referenceOrder", "orderNumber")
        .sort({ createdAt: 1, _id: 1 });

    return {
        product,
        movements,
    };
};

module.exports = {
    createOpeningMovement,
    getProductLedger,
};