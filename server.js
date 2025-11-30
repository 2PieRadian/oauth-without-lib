const express = require("express");
const dotenv = require("dotenv").config();
const axios = require("axios");

const app = express();
const CLIENT_ID = process.env.GOOGLE_CLIENT_ID;
const CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET_KEY;
const redirectUri = "http://localhost:3000/auth/google/callback";

app.get("/auth/google", async (req, res) => {
  const loginUrl = `https://accounts.google.com/o/oauth2/auth?client_id=${CLIENT_ID}&redirect_uri=${redirectUri}&response_type=code&scope=email profile`;

  // Redirect to Google's OAuth login page
  res.redirect(loginUrl);
});

app.get("/auth/google/callback", async (req, res) => {
  const code = req.query.code;
  console.log("Code:", code, "\n\n");

  let token;
  try {
    token = await axios.post("https://oauth2.googleapis.com/token", {
      code,
      client_id: CLIENT_ID,
      client_secret: CLIENT_SECRET,
      redirect_uri: redirectUri,
      grant_type: "authorization_code",
    });
    console.log("Token:", token.data, "\n\n");
  } catch (error) {
    console.error("OAuth error:", error.response?.data || error.message);
    res.status(500).json({ error: "Authentication failed" });
    return;
  }

  const accessToken = token.data.access_token;

  if (!accessToken) {
    res.status(400).json({ error: "Failed to obtain access token" });
    return;
  } else {
    console.log("Access token obtained successfully:", accessToken);
  }

  try {
    const user = await axios.get(
      "https://www.googleapis.com/oauth2/v1/userinfo",
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      }
    );
    console.log("User:", user.data, "\n\n");
    res.json(user.data);
  } catch (error) {
    console.error("OAuth error:", error.response?.data || error.message);
    res.status(500).json({ error: "Authentication failed" });
    return;
  }
});

app.listen(3000, () => {
  console.log(`Server is running on port 3000`);
});
