import { Item } from "../model/item.model.js";
import { config } from "../config/env.js";
import { ApiError, asyncHandler } from "../utils/apiError.js";
import { escapeRegex, parseDelta, parseQuantity, requireString } from "../utils/validate.js";

const formatItem = (item) => ({
  id: item._id.toString(),
  name: item.name,
  category: item.category,
  quantity: item.quantity,
  createdAt: item.createdAt,
  updatedAt: item.updatedAt,
});

export const listItems = asyncHandler(async (req, res) => {
  const filter = { createdBy: req.user._id };
  const search = String(req.query?.search || "").trim();

  if (search) {
    const expression = { $regex: escapeRegex(search), $options: "i" };
    filter.$or = [{ name: expression }, { category: expression }];
  }

  const documents = await Item.find(filter).sort({ createdAt: -1 });
  const items = documents.map((document) => formatItem(document.toObject()));
  const lowStock = items.filter((item) => item.quantity < config.lowStockThreshold);

  res.json({
    success: true,
    items,
    lowStock,
    stats: {
      totalItems: items.length,
      totalUnits: items.reduce((sum, item) => sum + item.quantity, 0),
      lowStockCount: lowStock.length,
      lowStockThreshold: config.lowStockThreshold,
    },
  });
});

export const createItem = asyncHandler(async (req, res) => {
  const name = requireString(req.body?.name, "Item name", { max: 120 });
  const category = requireString(req.body?.category, "Category", { max: 80 });
  const rawQuantity = req.body?.quantity;
  const quantity =
    rawQuantity === "" || rawQuantity === undefined || rawQuantity === null
      ? 0
      : parseQuantity(rawQuantity);

  const item = await Item.create({
    name,
    category,
    quantity,
    createdBy: req.user._id,
  });

  res.status(201).json({
    success: true,
    message: "Item added",
    item: formatItem(item.toObject()),
  });
});

export const updateItem = asyncHandler(async (req, res) => {
  const item = await Item.findOne({ _id: req.params.id, createdBy: req.user._id });

  if (!item) {
    throw new ApiError(404, "Inventory item not found");
  }

  if (req.body?.name !== undefined) {
    item.name = requireString(req.body.name, "Item name", { max: 120 });
  }
  if (req.body?.category !== undefined) {
    item.category = requireString(req.body.category, "Category", { max: 80 });
  }

  if (req.body?.delta !== undefined) {
    const nextQuantity = item.quantity + parseDelta(req.body.delta);

    if (nextQuantity < 0) {
      throw new ApiError(400, "Stock quantity cannot be negative");
    }

    item.quantity = nextQuantity;
  } else if (req.body?.quantity !== undefined) {
    item.quantity = parseQuantity(req.body.quantity);
  }

  await item.save();

  res.json({
    success: true,
    message: "Item updated",
    item: formatItem(item.toObject()),
  });
});

export const deleteItem = asyncHandler(async (req, res) => {
  const item = await Item.findOneAndDelete({ _id: req.params.id, createdBy: req.user._id });

  if (!item) {
    throw new ApiError(404, "Inventory item not found");
  }

  res.json({ success: true, message: "Item deleted" });
});
