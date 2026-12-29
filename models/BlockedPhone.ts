import mongoose, { Document, Model, Schema } from "mongoose";

export interface IBlockedPhone extends Document {
  phone: string;
  reason?: string;
  blockedBy?: string;
  createdAt: Date;
  updatedAt: Date;
}

const BlockedPhoneSchema = new Schema<IBlockedPhone>(
  {
    phone: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      index: true,
    },
    reason: {
      type: String,
      trim: true,
      maxlength: 200,
      default: "Fake / unreceived order",
    },
    blockedBy: {
      type: String,
      trim: true,
      default: "admin",
    },
  },
  { timestamps: true }
);

const BlockedPhone: Model<IBlockedPhone> =
  mongoose.models.BlockedPhone ||
  mongoose.model<IBlockedPhone>("BlockedPhone", BlockedPhoneSchema);

export default BlockedPhone;
