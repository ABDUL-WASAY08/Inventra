import { Router } from "express";
import {
  createItem,
  deleteItem,
  listItems,
  updateItem,
} from "../controller/item.controller.js";
import { protect } from "../middleware/auth.js";

const router = Router();

router.use(protect);
router.get("/", listItems);
router.post("/", createItem);
router.patch("/:id", updateItem);
router.patch("/:id/stock", updateItem);
router.delete("/:id", deleteItem);

export default router;
