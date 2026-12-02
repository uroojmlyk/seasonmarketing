import mongoose, { Schema, model, models, type Document, type Model } from "mongoose";

export interface IFavorite extends Document {
  _id: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  propertyId: string; // Changed to string to support both ObjectId and Slug
  createdAt: Date;
  updatedAt: Date;
}

const FavoriteSchema = new Schema<IFavorite>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    propertyId: {
      type: String, // ✅ Ab ye String accept karega (dummy slug aur real id dono)
      required: true,
      index: true,
    },
  },
  { timestamps: true, versionKey: false }
);

// Ek user ek property ko sirf ek baar save kar sakta hai
FavoriteSchema.index({ userId: 1, propertyId: 1 }, { unique: true });

const Favorite: Model<IFavorite> =
  models.Favorite || model<IFavorite>("Favorite", FavoriteSchema);

export default Favorite;