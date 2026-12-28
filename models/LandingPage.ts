import mongoose, { Model, Schema, Types } from "mongoose";

export type LandingThemeColor = "slate" | "emerald" | "rose" | "amber";

export interface ILandingPackage {
  label: string;
  quantity: number;
  price: number;
  badge?: string;
  freeDelivery?: boolean;
}

export interface ILandingPage {
  _id?: Types.ObjectId;
  slug: string;
  product: Types.ObjectId;
  headline: string;
  subheadline?: string;
  badgeText?: string;
  videoUrl?: string;
  benefits: string[];
  themeColor: LandingThemeColor;
  packages: ILandingPackage[];
  isActive: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

const LandingPackageSchema = new Schema<ILandingPackage>(
  {
    label: { type: String, required: true, trim: true, maxlength: 80 },
    quantity: { type: Number, required: true, min: 1 },
    price: { type: Number, required: true, min: 0 },
    badge: { type: String, trim: true, maxlength: 40 },
    freeDelivery: { type: Boolean, default: false },
  },
  { _id: false }
);

const LandingPageSchema = new Schema<ILandingPage>(
  {
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 100,
    },
    product: {
      type: Schema.Types.ObjectId,
      ref: "Product",
      required: true,
      index: true,
    },
    headline: {
      type: String,
      required: true,
      trim: true,
      maxlength: 180,
    },
    subheadline: {
      type: String,
      trim: true,
      maxlength: 300,
    },
    badgeText: {
      type: String,
      trim: true,
      maxlength: 60,
      default: "স্পেশাল অফার",
    },
    videoUrl: {
      type: String,
      trim: true,
    },
    benefits: {
      type: [String],
      default: [],
    },
    themeColor: {
      type: String,
      enum: ["slate", "emerald", "rose", "amber"],
      default: "slate",
    },
    packages: {
      type: [LandingPackageSchema],
      default: [],
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

LandingPageSchema.index({ slug: 1, isActive: 1 });

const LandingPage: Model<ILandingPage> =
  mongoose.models.LandingPage ||
  mongoose.model<ILandingPage>("LandingPage", LandingPageSchema);

export default LandingPage;
