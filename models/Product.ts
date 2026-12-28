import mongoose, { Model, Schema } from "mongoose";
import { IProduct } from "@/types";

const ProductImageSchema = new Schema(
  {
    url: {
      type: String,
      required: true,
    },

    publicId: {
      type: String,
      required: true,
    },
  },
  {
    _id: false,
  }
);

const ProductVariantSchema = new Schema(
  {
    sku: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    color: {
      type: String,
      trim: true,
    },
    size: {
      type: String,
      trim: true,
    },
    price: {
      type: Number,
      min: 0,
    },
    costPrice: {
      type: Number,
      min: 0,
    },
    stock: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
    },
    image: {
      type: String,
      trim: true,
    },
  },
  {
    _id: false,
  }
);

const ProductSchema: Schema<IProduct> = new Schema(
  {
    // Product Information
    title: {
      type: String,
      required: [true, "Please provide a product title"],
      trim: true,
      maxlength: 150,
    },

    titleBn: {
      type: String,
      trim: true,
      maxlength: 180,
    },

    description: {
      type: String,
      required: [true, "Please provide a description"],
      trim: true,
    },

    descriptionBn: {
      type: String,
      trim: true,
    },

    // SKU & Pricing
    sku: {
      type: String,
      trim: true,
      uppercase: true,
      sparse: true,
      unique: true,
    },

    price: {
      type: Number,
      required: [true, "Please provide a price"],
      min: 0,
    },

    costPrice: {
      type: Number,
      min: 0,
    },

    // Category
    category: {
      type: String,
      required: [true, "Please select a category"],
      trim: true,
    },

    // Inventory
    stock: {
      type: Number,
      required: [true, "Please specify stock"],
      default: 0,
      min: 0,
    },

    lowStockThreshold: {
      type: Number,
      default: 5,
      min: 0,
    },

    variants: {
      type: [ProductVariantSchema],
      default: [],
    },

    // Storefront Placement
    placement: {
      type: String,
      enum: ["main", "combo", "both"],
      default: "main",
    },

    // Optional Combo Price (applied inside valid 3+ combo bundles)
    comboPrice: {
      type: Number,
      min: 0,
    },

    // Product Images
    images: {
      type: [ProductImageSchema],
      required: true,

      validate: {
        validator: (images: unknown[]) => images.length > 0,
        message: "At least one product image is required",
      },
    },

    // Rating
    ratings: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },

    // Number of products sold
    soldCount: {
      type: Number,
      default: 0,
      min: 0,
    },

    // Featured Product
    isFeatured: {
      type: Boolean,
      default: false,
    },

    // Flash Sale
    isFlashSale: {
      type: Boolean,
      default: false,
    },

    // Flash Sale Price
    flashSalePrice: {
      type: Number,
      min: 0,
    },

    // Flash Sale Start Time
    flashSaleStart: {
      type: Date,
    },

    // Flash Sale End Time
    flashSaleEnd: {
      type: Date,
    },

    // AI Smart Search metadata (Bangla + Banglish + English tags & 768-dim embedding)
    searchTags: {
      type: [String],
      default: [],
    },

    searchEmbedding: {
      type: [Number],
      select: false,
    },
  },

  {
    timestamps: true,
  }
);

ProductSchema.index({ createdAt: -1 });
ProductSchema.index({ category: 1, createdAt: -1 });
ProductSchema.index({ isFeatured: 1, createdAt: -1 });
ProductSchema.index({ isFlashSale: 1, flashSaleStart: 1, flashSaleEnd: 1 });
ProductSchema.index({ price: 1, createdAt: -1 });
ProductSchema.index({ stock: 1 });
ProductSchema.index({ "variants.sku": 1 });
ProductSchema.index({ placement: 1, stock: 1, createdAt: -1 });

const Product: Model<IProduct> =
  mongoose.models.Product ||
  mongoose.model<IProduct>("Product", ProductSchema);

export default Product;