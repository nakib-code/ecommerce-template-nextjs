import mongoose, { Model, Schema, Types } from "mongoose";

export type StockMovementType =
  | "restock"
  | "sale"
  | "return"
  | "cancel_restore"
  | "adjustment"
  | "damage";

export interface IStockMovement {
  _id?: Types.ObjectId;
  product: Types.ObjectId;
  productTitle: string;
  variantSku?: string;
  type: StockMovementType;
  quantityDelta: number;
  previousStock: number;
  newStock: number;
  note?: string;
  orderId?: Types.ObjectId;
  performedBy?: Types.ObjectId;
  createdAt?: Date;
  updatedAt?: Date;
}

const StockMovementSchema = new Schema<IStockMovement>(
  {
    product: {
      type: Schema.Types.ObjectId,
      ref: "Product",
      required: true,
      index: true,
    },
    productTitle: {
      type: String,
      required: true,
      trim: true,
    },
    variantSku: {
      type: String,
      trim: true,
      uppercase: true,
    },
    type: {
      type: String,
      enum: [
        "restock",
        "sale",
        "return",
        "cancel_restore",
        "adjustment",
        "damage",
      ],
      required: true,
      index: true,
    },
    quantityDelta: {
      type: Number,
      required: true,
    },
    previousStock: {
      type: Number,
      required: true,
      min: 0,
    },
    newStock: {
      type: Number,
      required: true,
      min: 0,
    },
    note: {
      type: String,
      trim: true,
      maxlength: 300,
    },
    orderId: {
      type: Schema.Types.ObjectId,
      ref: "Order",
    },
    performedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
    },
  },
  {
    timestamps: true,
  }
);

StockMovementSchema.index({ createdAt: -1 });
StockMovementSchema.index({ product: 1, createdAt: -1 });

const StockMovement: Model<IStockMovement> =
  mongoose.models.StockMovement ||
  mongoose.model<IStockMovement>("StockMovement", StockMovementSchema);

export default StockMovement;
