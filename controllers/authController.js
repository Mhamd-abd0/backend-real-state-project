const bcrypt = require("bcryptjs");
const { validationResult } = require("express-validator");
const User = require("../models/User");
const {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} = require("../utils/tokens");

function sendTokens(res, user, refreshToken) {
  const accessToken = signAccessToken({ id: user._id, role: user.role });
  const refresh = refreshToken || signRefreshToken({ id: user._id });

  // httpOnly cookie for refresh token (can also be sent in body if needed)
  res.cookie("refreshToken", refresh, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });

  return res.json({
    accessToken,
    user: { id: user._id, name: user.name, email: user.email, role: user.role },
  });
}

exports.register = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { name, email, password } = req.body;
  try {
    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(400).json({ message: "Email already registered" });
    }
    const salt = await bcrypt.genSalt(10);
    const hashed = await bcrypt.hash(password, salt);

    const user = await User.create({ name, email, password: hashed });
    const refreshToken = signRefreshToken({ id: user._id });
    user.refreshTokens.push({ token: refreshToken });
    await user.save();

    return sendTokens(res, user, refreshToken);
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Server error", error: error.message });
  }
};

exports.login = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  const { email, password } = req.body;
  try {
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: "Invalid credentials" });
    }
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid credentials" });
    }
    const refreshToken = signRefreshToken({ id: user._id });
    user.refreshTokens.push({ token: refreshToken });
    await user.save();

    return sendTokens(res, user, refreshToken);
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Server error", error: error.message });
  }
};

exports.logout = async (req, res) => {
  try {
    const refresh = req.cookies.refreshToken || req.body.token;
    if (!refresh) {
      return res.status(200).json({ message: "Logged out" });
    }
    let payload;
    try {
      payload = verifyRefreshToken(refresh);
    } catch (_err) {
      // Invalid token, still clear cookie
    }
    if (payload && payload.id) {
      await User.updateOne(
        { _id: payload.id },
        { $pull: { refreshTokens: { token: refresh } } }
      );
    }
    res.clearCookie("refreshToken");
    return res.json({ message: "Logged out" });
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Server error", error: error.message });
  }
};

exports.refresh = async (req, res) => {
  try {
    const refresh = req.cookies.refreshToken || req.body.token;
    if (!refresh) {
      return res.status(401).json({ message: "Refresh token missing" });
    }
    let payload;
    try {
      payload = verifyRefreshToken(refresh);
    } catch (error) {
      return res
        .status(401)
        .json({ message: "Invalid or expired refresh token" });
    }

    const user = await User.findById(payload.id);
    if (!user) {
      return res.status(401).json({ message: "User not found" });
    }
    const hasToken = user.refreshTokens.some((t) => t.token === refresh);
    if (!hasToken) {
      return res.status(401).json({ message: "Refresh token not recognized" });
    }

    const accessToken = signAccessToken({ id: user._id, role: user.role });
    return res.json({ accessToken });
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Server error", error: error.message });
  }
};

exports.me = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select(
      "-password -refreshTokens"
    );
    return res.json(user);
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Server error", error: error.message });
  }
};
