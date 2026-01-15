import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/apiError.js";
import { User } from "../models/user.model.js";
import { ApiResponse } from "../utils/apiResponse.js";
import { isEmptyValue } from "../utils/inputValidation.js";

const addSecurityPin = asyncHandler(async (req, res) => {
  const { pin, prevPin } = req.body || {};

  isEmptyValue("pin", pin);

  const user = await User.findById(req.user._id).select("secureFolderPin");

  // check if there is already a pin than match with the prevPin
  let message = "pin created successfully";
  if (user.secureFolderPin) {
    isEmptyValue("prevPin", prevPin);
    const isPrevPinCorrect = await user.isSecureFolderPinCorrect(prevPin);

    if (!isPrevPinCorrect) throw new ApiError(400, "previous pin is incorrect");

    message = "pin updated successfully";
  }

  // update if already have and create if not
  user.secureFolderPin = pin;
  await user.save({ validateBeforeSave: false });

  return res.status(200).json(new ApiResponse(200, null, message));
});

export { addSecurityPin };
