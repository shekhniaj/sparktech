import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/apiError.js";
import { ApiResponse } from "../utils/apiResponse.js";
import { isEmptyValue, isValidObjectId } from "../utils/inputValidation.js";
import { Folder } from "../models/folder.model.js";

const getAllFolders = asyncHandler(async (req, res) => {
  // I am not adding pagination based on any query
  const folders = await Folder.find({
    owner: req.user._id,
  })
    .select("-owner")
    .lean();

  return res
    .status(200)
    .json(new ApiResponse(200, folders, "notes fetched successfully"));
});

const getFolderById = asyncHandler(async (req, res) => {

});

const createFolder = asyncHandler(async (req, res) => {
  let { name, parentFolder } = req.body || {};

  isEmptyValue("name", name?.trim());
  if (!parentFolder) parentFolder = null;

  if (parentFolder) {
    isValidObjectId("parentFolder", parentFolder);

    const parent = await Folder.findOne({
      _id: parentFolder,
      owner: req.user._id,
    });

    if (!parent) throw new ApiError(400, "invalid parent folder");
  }

  const folder = await Folder.create({
    name,
    parentFolder,
    owner: req.user._id,
  });

  return res
    .status(201)
    .json(new ApiResponse(201, folder, "folder created successfully"));
});

const updateFolder = asyncHandler(async (req, res) => {
  // get data
  // validate
  // search folder in db
  // update the name of the folder
  // send response
  const { name } = req.body || {};
  const { folderId } = req.params;

  isValidObjectId("folderId", folderId);
  isEmptyValue("name", name?.trim());

  const updatedFolder = await Folder.findOneAndUpdate(
    {
      _id: folderId,
      owner: req.user._id,
    },
    { name },
    { new: true }
  );

  if (!updatedFolder) throw new ApiError(404, "folder not found");

  return res
    .status(200)
    .json(new ApiResponse(200, updatedFolder, "folder updated successfully"));
});

const deleteFolder = asyncHandler(async (req, res) => {
  // get id and validate
  // find folder and delete

  // we also need to delete nested folders and files inside the folders. for the reason we don't have enough time that's why I am not implementing this feature right now.

  // send response
  const { folderId } = req.params;
  isValidObjectId("folderId", folderId);

  const deleted = await Folder.findOneAndDelete({
    _id: folderId,
    owner: req.user._id,
  });

  if (!deleted) throw new ApiError(404, "folder not found");

  return res
    .status(200)
    .json(new ApiResponse(200, null, "folder deleted successfully"));
});

export { createFolder, updateFolder, deleteFolder, getAllFolders };
