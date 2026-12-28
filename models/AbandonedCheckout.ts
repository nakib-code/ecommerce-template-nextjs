import mongoose, { Model, Schema, Types } from "mongoose";

export interface IAbandonedCheckoutItem {
  productId: string;
  title: string;
  price: number;
  quantity: number;
  image?: string;
}

export interface IAbandonedCheckout {
  _id?: Types.ObjectId;
  phone: string;
  name?: string;
  address?: string;
  city?: string;
  items: IAbandonedCheckoutItem[];
  subtotal: number;
  status: "open" | "contacted" | "recovered" | "dismissed";
  note?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

const AbandonedCheckoutSchema = new Schema<IAbandonedCheckout>(
  {
    phone: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    name: {
      type: String,
      trim: true,
      maxlength: 100,
    },
    address: {
      type: String,
      trim: true,
      maxlength: 300,
    },
    city: {
      type: String,
      trim: true,
      maxlength: 80,
    },
    items: [
      {
        productId: { type: String, required: true },
        title: { type: String, required: true, trim: true },
        price: { type: Number, required: true, min: 0 },
        quantity: { type: Number, required: true, min: 1 },
        image: { type: String, default: "" },
      },
    ],
    subtotal: {
      type: Number,
      required: true,
      min: 0,
    },
    status: {
      type: String,
      enum: ["open", "contacted", "recovered", "dismissed"],
      default: "open",
      index: true,
    },
    note: {
      type: String,
      trim: true,
      maxlength: 300,
    },
  },
  {
    timestamps: true,
  }
);

// Auto-cleanup incomplete checkouts older than 30 days to keep DB lean
AbandonedCheckoutSchema.index(
  { createdAt: 1 },
  { expireAfterSeconds: 60 * 60 * 24 * 30 }
);

const AbandonedCheckout: Model<IAbandonedCheckout> =
  mongoose.models.AbandonedCheckout ||
  mongoose.model<IAbandonedCheckout>(
    "AbandonedCheckout",
    AbandonedCheckoutSchema
  );

export default AbandonedCheckout;
