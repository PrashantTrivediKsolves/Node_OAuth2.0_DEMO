// routes/auth.js

const express = require("express");
const passport = require("passport");
const jwt = require("jsonwebtoken");
const db = require("../db/index"); // make sure this exports a proper DB connection (mysql2/promise)
const cookieParser = require("cookie-parser");

const router = express.Router();

// Middleware to parse cookies (required for reading refreshToken)
router.use(cookieParser());

// Step 1: Google Login
router.get("/google", passport.authenticate("google", {
  scope: ["profile", "email"]
}));

// Step 2: Callback & Token Generation
router.get("/google/callback", passport.authenticate("google", {
  failureRedirect: "/login",
  session: false,
}), async (req, res) => {
  const user = req.user;


  console.log(user);

  // JWT token generation
  const accessToken = jwt.sign({ id: user.id, email: user.email }, process.env.JWT_SECRET, { expiresIn: "15m" });
  const refreshToken = jwt.sign({ id: user.id }, process.env.JWT_SECRET, { expiresIn: "7d" });

  // Store refresh token in DB
  await db.query("UPDATE users SET refresh_token = ? WHERE id = ?", [refreshToken, user.id]);

  // Set refresh token in httpOnly cookie
  res.cookie("refreshToken", refreshToken, {
    httpOnly: true,
    secure: false, // set to true in production
    sameSite: "Strict",
    maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
  });

  // Send access token in response
  res.json({ accessToken });
});

// // Refresh Access Token
// router.get("/token", async (req, res) => {
//   const token = req.cookies.refreshToken;
//   console.log(token);
//   console.log("check the token");
//   if (!token) return res.sendStatus(401);

  

//   try {
//     const payload = jwt.verify(token, process.env.JWT_SECRET);

//     const [rows] = await db.query("SELECT * FROM users WHERE id = ? AND refresh_token = ?", [payload.id, token]);
//     if (rows.length === 0) return res.sendStatus(403);

//     const newAccessToken = jwt.sign(
//       { id: payload.id, email: rows[0].email },
//       process.env.JWT_SECRET,
//       { expiresIn: "15m" }
//     );

//     res.json({ accessToken: newAccessToken });
//   } catch (err) {
//     res.status(403).json({ error: "Invalid refresh token" });
//   }
// });

router.get("/token", async (req, res) => {
  const token = req.cookies.refreshToken;

  // ✅ If no refresh token in cookie, user likely needs to login
  if (!token) {
    return res.status(401).json({ error: "No refresh token found. Please login." });
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);

    console.log(payload);
    // console.log("Demo one");
    // console.log("Here actually what you need to do to get the things work");
    // console.log("Demo users");
    const rows = await db.query(
      "SELECT * FROM users WHERE id = ? AND refresh_token = ?",
      [payload.id, token]
    );

    // ✅ If no user found, the refresh token is either invalid or revoked
    if (rows.length === 0) {
      return res.status(403).json({ error: "Invalid refresh token. Please login again." });
    }

    // ✅ Generate a new access token
    const newAccessToken = jwt.sign(
      { id: payload.id, email: rows[0].email },
      process.env.JWT_SECRET,
      { expiresIn: "15m" }
    );

    return res.json({ accessToken: newAccessToken });
  } catch (err) {
    return res.status(403).json({ error: "Invalid refresh token. Please login again." });
  }
});

module.exports = router;
