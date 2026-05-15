const jwt = require("jsonwebtoken");
const userModel = require("../models/user.model");


const verifyJWT = async (req, res, next) => {
  try {

    // token from cookie
    const token = req.cookies?.accessToken;

    if (!token) {
      return res.status(401).json({
        message: "Unauthorized access.",
      });
    }

    // verify token
    const decoded = jwt.verify(
      token,
      process.env.JWT_ACCESS_TOKEN
    );

    // find user
    const user = await userModel
      .findById(decoded.userId)
      .select("-password -refreshToken");

    if (!user) {
      return res.status(401).json({
        message: "Invalid access token.",
      });
    }

    // attach user to request
    req.user = user;

    next();

  } catch (err) {
    console.log("JWT Middleware Error:", err);

    return res.status(401).json({
      message: "Unauthorized access.",
    });
  }
};

module.exports = verifyJWT;