import mongoose, { Model, Schema } from "mongoose";

export interface IStoreSettings {
  key: string;
  siteName: string;
  logoUrl: string;
  logoPublicId: string;
  faviconUrl: string;
  faviconPublicId: string;
  deliveryChargeEnabled: boolean;
  defaultDeliveryCharge: number;
  insideDhakaCharge: number;
  outsideDhakaCharge: number;
  freeDeliveryEnabled: boolean;
  freeDeliveryThreshold: number;
  minimumOrderAmount: number;
  estimatedDeliveryTime: string;
  heroTemplate?: "carousel" | "split" | "bento";
  comboMinItems?: number;
  comboDiscountType?: "none" | "percentage" | "fixed";
  comboDiscountValue?: number;
  comboFreeDelivery?: boolean;
}

const StoreSettingsSchema = new Schema<IStoreSettings>(
  {
    key: {
      type: String,
      required: true,
      unique: true,
      default: "store",
    },
    siteName: {
      type: String,
      required: true,
      default: "NAKIVO",
      trim: true,
      maxlength: 80,
    },
    logoUrl: {
      type: String,
      default: "",
      trim: true,
    },
    logoPublicId: {
      type: String,
      default: "",
      trim: true,
    },
    faviconUrl: {
      type: String,
      default: "",
      trim: true,
    },
    faviconPublicId: {
      type: String,
      default: "",
      trim: true,
    },
    heroTemplate: {
      type: String,
      enum: ["carousel", "split", "bento"],
      default: "carousel",
    },
    deliveryChargeEnabled: {
      type: Boolean,
      required: true,
      default: true,
    },
    defaultDeliveryCharge: {
      type: Number,
      required: true,
      default: 60,
      min: 0,
    },
    insideDhakaCharge: {
      type: Number,
      required: true,
      default: 60,
      min: 0,
    },
    outsideDhakaCharge: {
      type: Number,
      required: true,
      default: 120,
      min: 0,
    },
    freeDeliveryEnabled: {
      type: Boolean,
      required: true,
      default: false,
    },
    freeDeliveryThreshold: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
    },
    minimumOrderAmount: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
    },
    estimatedDeliveryTime: {
      type: String,
      required: true,
      default: "2–5 business days",
      trim: true,
    },
    comboMinItems: {
      type: Number,
      default: 3,
      min: 2,
      max: 20,
    },
    comboDiscountType: {
      type: String,
      enum: ["none", "percentage", "fixed"],
      default: "none",
    },
    comboDiscountValue: {
      type: Number,
      default: 0,
      min: 0,
    },
    comboFreeDelivery: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

const StoreSettings: Model<IStoreSettings> =
  mongoose.models.StoreSettings ||
  mongoose.model<IStoreSettings>(
    "StoreSettings",
    StoreSettingsSchema
  );

export default StoreSettings;
