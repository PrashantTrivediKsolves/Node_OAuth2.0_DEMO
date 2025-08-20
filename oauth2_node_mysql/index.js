// require('dotenv').config({ quiet: true });

// const express = require("express");
// const passport = require("passport");
// const cookieSession = require("cookie-session");
// const authRoutes = require("./routes/auth");
// require("./config/passport");

// const app = express();

// app.use(cookieSession({
//   name: "session",
//   keys: ["secret"],
//   maxAge: 24 * 60 * 60 * 1000
// }));

// app.use(passport.initialize());
// app.use(passport.session());

// app.use("/auth", authRoutes);
// // app.use('/auth', require('./routes/auth'));

// app.get("/", (req, res) => {
//   res.send("Welcome to OAuth2 Production App");
// });

// const PORT = process.env.PORT || 3000;
// app.listen(PORT, () => {
//   console.log(`Server running on port ${PORT}`);
// });
// index.js

const express = require("express");
const session = require("express-session");
const dotenv = require("dotenv");
const passport = require("passport");
const cookieParser = require("cookie-parser");
const cors = require('cors');
dotenv.config({quiet: true}); // Load environment variables

require("./auth/googleStrategy"); // configure passport strategy

const authRoutes = require("./routes/auth");

const app = express();


// app.use(cors({
//   origin: '*',
//   credentials: true
// }));
// const cors = require('cors');

app.use(cors({
  origin: 'http://localhost:3001', // 👈 frontend origin
  credentials: true               // 👈 allow cookies/headers
}));


// Middleware
app.use(cookieParser());
app.use(express.json());

// Session middleware
app.use(session({
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    sameSite: 'lax',
    secure: false // must be true in HTTPS
  }
}));

// Initialize passport
app.use(passport.initialize());
app.use(passport.session());

// // Mount routes
app.use("/auth", authRoutes);

// Home
app.get("/", (req, res) => {
  res.send("Welcome to Google OAuth2 Login App");
});

app.listen(3000, () => {
  console.log("Server running on http://localhost:3000");
});




