import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/apiError.js";
import { User } from "../models/user.model.js";
import jwt from "jsonwebtoken";

export const verifyJWT = asyncHandler(async (req, res, next) => {
  // get the token from http header
  // decode it
  // find the user with decoded id
  // send it on req.user and next()
  const accessToken = req.header("Authorization")?.replace("Bearer ", "");

  if (!accessToken) throw new ApiError(403, "unauthorized request");

  let decoded;
  try {
    decoded = jwt.verify(accessToken, process.env.ACCESS_TOKEN_SECRET);
  } catch (err) {
    throw new ApiError(401, "invalid or expired access token");
  }

  const user = await User.findById(decoded._id).select(
    "-password -refreshToken -secureFolderPin -verificationCode"
  );

  if (!user) throw new ApiError(401, "invalid access token");

  req.user = user;

  next();
});