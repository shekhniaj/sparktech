import { ApiError } from "./apiError.js";

const isEmptyValue = (name, val) => {
  if (!val) throw new ApiError(400, `${name} is required`);
};

const isValidObjectId = (name, val) => {
  if (!val || !mongoose.Types.ObjectId.isValid(val))
    throw new ApiError(400, `invalid ${name}`);
};

export { isEmptyValue, isValidObjectId };
