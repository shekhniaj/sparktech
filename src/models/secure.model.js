import mongoose from "mongoose";

const secureSchema = new mongoose.Schema(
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
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
  },
  { timestamps: true }
);

export const Secure = mongoose.model("Secure", secureSchema);
