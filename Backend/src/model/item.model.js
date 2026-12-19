import mongoose from "mongoose";

const itemSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    category: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80,
    },
    quantity: {
      type: Number,
      required: true,
      min: 0,
      default: 0,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
  },
  { timestamps: true }
);

itemSchema.index({ createdBy: 1, name: 1 });

itemSchema.methods.toJSON = function () {
  const object = this.toObject();
  delete object.__v;
  delete object.createdBy;
  object.id = object._id.toString();
  delete object._id;
  return object;
};

export const Item = mongoose.model("Item", itemSchema);
