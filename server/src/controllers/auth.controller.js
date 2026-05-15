
const userModel = require("../models/user.model");
const { hashPassword, comparePassword } = require("../utils/hashPassword");
const { generateAccessToken, generateRefreshToken } = require("../utils/tokens");
const jwt = require("jsonwebtoken")

//registered
const registerController = async (req, res) => {
  try {
    let { name, email, password } = req.body

    if (!name || !email || !password) {
      return res.status(400).json({
        message: "All fields are required."
      })
    }

    let isExisted = await userModel.findOne({ email })

    if (isExisted) {
      return res.status(409).json({
        message: "This email alredy exists.",
      })
    }

    //password hashed
    let hashed = await hashPassword(password)

    //save to DB
    let newUser = await userModel.create({
      name,
      email,
      password: hashed,
    })

    //access & refresh token creation
    let accessToken = generateAccessToken(newUser._id)
    let refreshToken = generateRefreshToken(newUser._id)

    newUser.refreshToken = refreshToken
    await newUser.save({ validateBeforeSave: false })

    // cookies
    const cookieOptions = {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
    };

    res.cookie("accessToken", accessToken, {
      ...cookieOptions,
      maxAge: 15 * 60 * 1000,
    })

    res.cookie("refreshToken", refreshToken, {
      ...cookieOptions,
      maxAge: 24 * 60 * 60 * 1000,
    })

    const userResponse = {
      _id: newUser._id,
      name: newUser.name,
      email: newUser.email,
    };

    return res.status(201).json({
      message: "User created successfully.",
      user: userResponse
    })

  } catch (err) {
    console.log("Error from backend api", err);
    return res.status(500).json({
      message: "Internal server error."
    })
  }
}

//logged in
const loggedInController = async (req, res) => {
  try {
    let { email, password } = req.body

    if (!email || !password) {
      return res.status(400).json({
        message: "All fields are required."
      })
    }

    let isExisted = await userModel.findOne({ email })

    if (!isExisted) {
      return res.status(404).json({
        message: "User not found.",
      })
    }

    //password compare
    let comparePass = await comparePassword(password, isExisted.password)
    if (!comparePass) {
      return res.status(401).json({
        message: "Invalid credentials"
      })
    }

    //generate access token
    let accessToken = generateAccessToken(isExisted._id)

    //generate refresh token
    let refreshToken = generateRefreshToken(isExisted._id)

    //refresh token save inside DB
    isExisted.refreshToken = refreshToken
    await isExisted.save({ validateBeforeSave: false })

    const cookieOptions = {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
    };

    //save refresh and access token inside cookie
    res.cookie("accessToken", accessToken, {
      ...cookieOptions,
      maxAge: 15 * 60 * 1000,
    })

    res.cookie("refreshToken", refreshToken, {
      ...cookieOptions,
      maxAge: 24 * 60 * 60 * 1000,
    })

    const userResponse = {
      _id: isExisted._id,
      name: isExisted.name,
      email: isExisted.email,
    };

    return res.status(200).json({
      message: "User loggedIn successfully.",
      user: userResponse
    })


  } catch (err) {
    console.log("Error from backend api", err);
    return res.status(500).json({
      message: "Internal server error."
    })

  }
}

//logout
const logoutController = async (req, res) => {
  try {

    // user refresh token remove from DB
    await userModel.findByIdAndUpdate(
      req.user._id,
      {
        refreshToken: "",
      },
      {
        new: true,
      }
    );

    // cookie options
    const cookieOptions = {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
    };

    // clear cookies
    res.clearCookie("accessToken", cookieOptions);

    res.clearCookie("refreshToken", cookieOptions);

    return res.status(200).json({
      message: "User logged out successfully.",
    });

  } catch (err) {
    console.log("Error from backend api", err);

    return res.status(500).json({
      message: "Internal server error.",
    });
  }
};

//Access token generated
const getRefreshTokenController = async (req, res) => {
  try {

    // get refresh token
    let refreshToken = req.cookies?.refreshToken;

    if (!refreshToken) {
      return res.status(401).json({
        message: "Unauthorized user.",
      });
    }

    // verify token
    let decode = jwt.verify(
      refreshToken,
      process.env.JWT_REFRESH_TOKEN
    );

    // find user
    let user = await userModel.findById(decode.userId);

    if (!user) {
      return res.status(401).json({
        message: "Unauthorized user.",
      });
    }

    // token match check
    if (refreshToken !== user.refreshToken) {
      return res.status(401).json({
        message: "Unauthorized user.",
      });
    }

    // generate new tokens
    let newAccessToken = generateAccessToken(user._id);

    let newRefreshToken = generateRefreshToken(user._id);

    // save refresh token
    user.refreshToken = newRefreshToken;

    await user.save({ validateBeforeSave: false });

    // cookie options
    const cookieOptions = {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
    };

    // set access token cookie
    res.cookie("accessToken", newAccessToken, {
      ...cookieOptions,
      maxAge: 15 * 60 * 1000,
    });

    // set refresh token cookie
    res.cookie("refreshToken", newRefreshToken, {
      ...cookieOptions,
      maxAge: 24 * 60 * 60 * 1000,
    });

    return res.status(200).json({
      message: "Access token generated successfully.",
    });

  } catch (err) {
    console.log("Refresh Token Error:", err);

    return res.status(401).json({
      message: "Invalid or expired refresh token.",
    });
  }
};

//get-me
const getMeController = async (req, res) => {
  try {
    return res.status(200).json({
      success: true,
      message: "Current user fetched successfully",
      user: req.user,
    });
  } catch (error) {
    console.error("Get me error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error while fetching current user.",
    });
  }
};


module.exports = {
  registerController,
  loggedInController,
  logoutController,
  getRefreshTokenController,
  getMeController,
}