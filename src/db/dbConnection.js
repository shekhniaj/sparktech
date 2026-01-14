import mongoose from "mongoose";
import { ApiError } from "../utils/apiError.js";

const dbName = process.env.DB_NAME;
const dbUri = process.env.MONGODB_URI;

const connectDB = async () => {
  try {
    const connectionInstance = await mongoose.connect(`${dbUri}/${dbName}`);

    console.log(
      `MongoDB connected !! DB HOST: ${connectionInstance.connection.host}`
    );
  } catch (error) {
    throw new ApiError(500, `error connecting db: ${error.message}`);
  }
};

export default connectDB;