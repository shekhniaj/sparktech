import { ApiError } from "./apiError";

const isEmptyValue = (name, val) => {
  if (!val) throw new ApiError(400, `${name} is required`);
};

export { isEmptyValue };
