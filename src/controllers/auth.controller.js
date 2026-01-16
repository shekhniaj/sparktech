import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/apiError.js";
import { User } from "../models/user.model.js";
import { ApiResponse } from "../utils/apiResponse.js";
import jwt from "jsonwebtoken";
import { isEmptyValue } from "../utils/inputValidation.js";
import { cookieSetOptions } from "../utils/utilityVariables.js";

const generateAccessAndRefreshTokens = async (user) => {
  try {
    const access_token = user.generateAccessToken();
    const refresh_token = user.generateRefreshToken();

    user.refreshToken = refresh_token;
    await user.save({ validateBeforeSave: false });

    return { access_token, refresh_token };
  } catch (error) {
    throw new ApiError(
      500,
      "Something went wrong while generating access or refresh token"
    );
  }
};

const registerUser = asyncHandler(async (req, res) => {
  const { email, username, password } = req.body || {};

  // I can use express validator to add input validation
  isEmptyValue("email", email?.trim())
  isEmptyValue("username", username?.trim())
  isEmptyValue("password", password)

  // check if user already exists: username, email
  const existedUser = await User.findOne({
    $or: [{ username }, { email }],
  });

  if (existedUser) {
    throw new ApiError(409, "user with email or username already exists");
  }

  // not adding email verification in sign up. in the figma file you didn't mention it on signup and the deadline is very close.
  // create user object in db
  const user = await User.create({
    username,
    email,
    password,
  });

  // no need to check if user created or not. if it failed the asyncHandler will catch the error
  // generate tokens
  const { access_token, refresh_token } =
    await generateAccessAndRefreshTokens(user);

  // destructure password and refresh token field from user
  const {
    password: userPassword,
    refreshToken,
    secureFolderPin,
    verificationCode,
    ...createdUser
  } = user.toObject();

  // return response
  return res
    .status(201)
    .cookie("refreshToken", refresh_token, cookieSetOptions)
    .json(
      new ApiResponse(
        201,
        { createdUser, access_token },
        "user registered successfully"
      )
    );
});

const loginUser = asyncHandler(async (req, res) => {
  const { email, password } = req.body || {};

  isEmptyValue("email", email?.trim());
  isEmptyValue("password", password);

  // find user in db using email
  const user = await User.findOne({ email });

  if (!user) {
    throw new ApiError(401, "wrong credential");
  }

  // compare password using model method
  const isPasswordValid = await user.isPasswordCorrect(password);

  if (!isPasswordValid) {
    throw new ApiError(401, "wrong credential");
  }

  // generate access and refresh token
  const { access_token, refresh_token } =
    await generateAccessAndRefreshTokens(user);

  // remove password and token from response
  const {
    password: userPassword,
    refreshToken,
    secureFolderPin,
    verificationCode,
    ...loggedInUser
  } = user.toObject();

  // send response
  return res
    .status(200)
    .cookie("refreshToken", refresh_token, cookieSetOptions)
    .json(
      new ApiResponse(
        200,
        {
          user: loggedInUser,
          access_token,
        },
        "User logged In Successfully"
      )
    );
});

const logoutUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select("refreshToken");

  user.refreshToken = undefined;
  await user.save({ validateBeforeSave: false });

  const options = {
    httpOnly: true,
    secure: true,
    sameSite: "None",
    path: "/auth/refresh",
    maxAge: 0,
  };

  return res
    .status(200)
    .clearCookie("refreshToken", options)
    .json(new ApiResponse(200, null, "user logged out"));
});

const refreshAllTokens = asyncHandler(async (req, res) => {
  // get refresh token
  // decode it
  // if valid then, find user in db
  // check if cookie's token and user doc's token match
  // generate new tokens
  // send in cookie and response body
  const currentRefreshToken = req.cookies?.refreshToken;

  if (!currentRefreshToken) throw new ApiError(401, "unauthorized request");

  let decoded;
  try {
    decoded = jwt.verify(currentRefreshToken, process.env.REFRESH_TOKEN_SECRET);
  } catch (err) {
    throw new ApiError(401, "Invalid or expired refresh token");
  }

  const user = await User.findById(decoded._id).select("email refreshToken");

  if (!user) throw new ApiError(404, "user not found");

  if (currentRefreshToken !== user.refreshToken)
    throw new ApiError(401, "invalid refresh token");

  const { access_token, refresh_token } =
    await generateAccessAndRefreshTokens(user);

  return res
    .status(200)
    .cookie("refreshToken", refresh_token, cookieSetOptions)
    .json(new ApiResponse(200, access_token, "tokens refreshed successfully"));
});

export { registerUser, loginUser, logoutUser, refreshAllTokens };
