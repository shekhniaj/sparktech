import mongoose from "mongoose";

const favoriteSchema = new mongoose.Schema(
  {
    contentId: {
      type: mongoose.Schema.Types.ObjectId,
      refPath: "contentType",
      required: true,
    },
    contentType: {
      type: String,
      required: true,
      enum: ["Folder", "File", "Note"]
    },
    lovedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
  },
  { timestamps: true }
);

export const Favorite = mongoose.model("Favorite", favoriteSchema);
