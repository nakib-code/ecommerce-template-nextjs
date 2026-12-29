import mongoose, { Model, Schema, Types } from "mongoose";

export interface IComboPackageItem {
  productId: Types.ObjectId;
  quantity: number;
}

export interface IComboPackage {
  _id?: Types.ObjectId;
  title: string;
  subtitle?: string;
  badge?: string;
  image?: string;
  items: IComboPackageItem[];
  regularPrice: number;
  comboPrice: number;
  freeDelivery: boolean;
  isActive: boolean;
  sortOrder: number;
  createdAt?: Date;
  updatedAt?: Date;
}

const ComboPackageItemSchema = new Schema<IComboPackageItem>(
  {
    productId: {
      type: Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },
    quantity: {
      type: Number,
      required: true,
      min: 1,
      default: 1,
    },
  },
  { _id: false }
);

const ComboPackageSchema = new Schema<IComboPackage>(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    subtitle: {
      type: String,
      default: "",
      trim: true,
      maxlength: 200,
    },
    badge: {
      type: String,
      default: "কম্বো অফার",
      trim: true,
      maxlength: 40,
    },
    image: {
      type: String,
      default: "",
      trim: true,
    },
    items: {
      type: [ComboPackageItemSchema],
      required: true,
      validate: {
        validator: (arr: IComboPackageItem[]) => Array.isArray(arr) && arr.length >= 1,
        message: "A combo package must contain at least 1 product",
      },
    },
    regularPrice: {
      type: Number,
      required: true,
      min: 0,
    },
    comboPrice: {
      type: Number,
      required: true,
      min: 0,
    },
    freeDelivery: {
      type: Boolean,
      default: false,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    sortOrder: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

ComboPackageSchema.index({ isActive: 1, sortOrder: 1, createdAt: -1 });

const ComboPackage: Model<IComboPackage> =
  mongoose.models.ComboPackage ||
  mongoose.model<IComboPackage>("ComboPackage", ComboPackageSchema);

export default ComboPackage;
