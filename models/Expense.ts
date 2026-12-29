import mongoose, { Document, Model, Schema } from "mongoose";

export type ExpenseCategory = "ads" | "packaging" | "return_loss" | "other";

export interface IExpense extends Document {
  title: string;
  category: ExpenseCategory;
  amount: number;
  date: Date;
  note?: string;
  createdAt: Date;
  updatedAt: Date;
}

const ExpenseSchema = new Schema<IExpense>(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 140,
    },
    category: {
      type: String,
      enum: ["ads", "packaging", "return_loss", "other"],
      default: "other",
      index: true,
    },
    amount: {
      type: Number,
      required: true,
      min: 0,
    },
    date: {
      type: Date,
      default: () => new Date(),
      index: true,
    },
    note: {
      type: String,
      trim: true,
      maxlength: 250,
    },
  },
  { timestamps: true }
);

const Expense: Model<IExpense> =
  mongoose.models.Expense || mongoose.model<IExpense>("Expense", ExpenseSchema);

export default Expense;
