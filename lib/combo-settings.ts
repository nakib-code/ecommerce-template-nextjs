import connectDB from "@/lib/db";
import ComboPackage from "@/models/ComboPackage";
import Product from "@/models/Product";
import StoreSettings from "@/models/StoreSettings";

export interface ComboRuleSettings {
  comboMinItems: number;
  comboDiscountType: "none" | "percentage" | "fixed";
  comboDiscountValue: number;
  comboFreeDelivery: boolean;
}

export const DEFAULT_COMBO_RULE_SETTINGS: ComboRuleSettings = {
  comboMinItems: 3,
  comboDiscountType: "none",
  comboDiscountValue: 0,
  comboFreeDelivery: false,
};

export interface PopulatedComboPackageItem {
  productId: string;
  title: string;
  price: number;
  stock: number;
  image: string;
  quantity: number;
}

export interface SerializedComboPackage {
  _id: string;
  title: string;
  subtitle: string;
  badge: string;
  image: string;
  items: PopulatedComboPackageItem[];
  regularPrice: number;
  comboPrice: number;
  savings: number;
  savingsPercent: number;
  freeDelivery: boolean;
  isActive: boolean;
  sortOrder: number;
  inStock: boolean;
}

export async function getComboRuleSettings(): Promise<ComboRuleSettings> {
  try {
    await connectDB();
    const doc = await StoreSettings.findOne({ key: "store" })
      .select("comboMinItems comboDiscountType comboDiscountValue comboFreeDelivery")
      .lean();

    if (!doc) return DEFAULT_COMBO_RULE_SETTINGS;

    const minItems =
      typeof doc.comboMinItems === "number" && doc.comboMinItems >= 2
        ? Math.floor(doc.comboMinItems)
        : 3;

    const discountType =
      doc.comboDiscountType === "percentage" || doc.comboDiscountType === "fixed"
        ? doc.comboDiscountType
        : "none";

    const discountValue =
      typeof doc.comboDiscountValue === "number" && doc.comboDiscountValue >= 0
        ? doc.comboDiscountValue
        : 0;

    return {
      comboMinItems: minItems,
      comboDiscountType: discountType,
      comboDiscountValue: discountValue,
      comboFreeDelivery: Boolean(doc.comboFreeDelivery),
    };
  } catch {
    return DEFAULT_COMBO_RULE_SETTINGS;
  }
}

export async function getPublicComboPackages(): Promise<SerializedComboPackage[]> {
  try {
    await connectDB();
    const packages = await ComboPackage.find({ isActive: true })
      .sort({ sortOrder: 1, createdAt: -1 })
      .lean();

    if (packages.length === 0) return [];

    const productIds = new Set<string>();
    for (const pkg of packages) {
      for (const item of pkg.items || []) {
        if (item.productId) productIds.add(String(item.productId));
      }
    }

    const products = await Product.find({ _id: { $in: Array.from(productIds) } })
      .select("_id title price stock images")
      .lean();

    const productMap = new Map(
      products.map((p) => [
        String(p._id),
        {
          title: String(p.title || ""),
          price: Number(p.price || 0),
          stock: Number(p.stock || 0),
          image: p.images?.[0]?.url || "",
        },
      ])
    );

    return packages
      .map((pkg) => {
        const items: PopulatedComboPackageItem[] = [];
        let inStock = true;

        for (const entry of pkg.items || []) {
          const pid = String(entry.productId);
          const p = productMap.get(pid);
          if (!p) continue;
          const qty = Math.max(1, Number(entry.quantity || 1));
          if (p.stock < qty) inStock = false;
          items.push({
            productId: pid,
            title: p.title,
            price: p.price,
            stock: p.stock,
            image: p.image,
            quantity: qty,
          });
        }

        if (items.length === 0) return null;

        const regularPrice = Math.max(
          Number(pkg.regularPrice || 0),
          items.reduce((sum, i) => sum + i.price * i.quantity, 0)
        );
        const comboPrice = Math.max(0, Number(pkg.comboPrice || 0));
        const savings = Math.max(0, regularPrice - comboPrice);
        const savingsPercent =
          regularPrice > 0 ? Math.round((savings / regularPrice) * 100) : 0;

        return {
          _id: String(pkg._id),
          title: pkg.title,
          subtitle: pkg.subtitle || "",
          badge: pkg.badge || "কম্বো অফার",
          image: pkg.image || items[0]?.image || "",
          items,
          regularPrice,
          comboPrice,
          savings,
          savingsPercent,
          freeDelivery: Boolean(pkg.freeDelivery),
          isActive: Boolean(pkg.isActive),
          sortOrder: Number(pkg.sortOrder || 0),
          inStock,
        };
      })
      .filter((pkg): pkg is SerializedComboPackage => pkg !== null);
  } catch {
    return [];
  }
}
