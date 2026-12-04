import { User } from "./auth.model.js";
import jwt from "jsonwebtoken";
import { asyncHandler } from "../../utils/asynchandler.js";
import { ApiError } from "../../utils/api-error.js";

export const verifyJwt = asyncHandler(async (req, res, next) => {
  // Header only, never a cookie: browsers attach cookies to cross-site requests
  // automatically (CSRF), but another site cannot set this header for the user
  const token = req.headers["authorization"]?.replace("Bearer ", "");

  if (!token) {
    throw new ApiError(401, "No Access Token Found Unauthorized");
  }

  let decodedToken;
  try {
    decodedToken = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);
  } catch {
    throw new ApiError(401, "Invalid Token");
  }

  const user = await User.findById(decodedToken._id).select(
    "-password -refreshToken",
  );

  if (!user) {
    throw new ApiError(401, "Invalid Token : Unauthorized");
  }

  req.user = user;
  next();
});
