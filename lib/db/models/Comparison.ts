import mongoose, { Schema, model, models, type Document, type Model } from "mongoose";

export interface IComparison extends Document {
  _id: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  propertyIds: string[]; // Changed to string[]
  createdAt: Date;
  updatedAt: Date;
}

const ComparisonSchema = new Schema<IComparison>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    propertyIds: [
      {
        type: String, // ✅ Ab ye String accept karega
      },
    ],
  },
  { timestamps: true, versionKey: false }
);

const Comparison: Model<IComparison> =
  models.Comparison || model<IComparison>("Comparison", ComparisonSchema);

export default Comparison;