// import React, { useState } from "react";
// import axios from "axios";

// function App() {
//   const [accessToken, setAccessToken] = useState(null);

//   const handleGoogleLogin = () => {
//     window.open("http://localhost:3000/auth/google", "_self");
//   };

//   const handleTokenExchange = async () => {
//     const res = await axios.get("http://localhost:3000/auth/token", { withCredentials: true });
//     setAccessToken(res.data.accessToken);
//   };

//   return (
//     <div>
//       <h2>OAuth2 with Refresh Token</h2>
//       <button onClick={handleGoogleLogin}>Login with Google</button>
//       <button onClick={handleTokenExchange}>Get Access Token</button>
//       {accessToken && <p>Access Token: {accessToken}</p>}
//     </div>
//   );
// }

// export default App;

import React, { useState, useEffect } from "react";
import axios from "axios";

function App() {
  const [accessToken, setAccessToken] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Check if user has refresh token (optional: try token on load)
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const res = await axios.get("http://localhost:3000/auth/token", {
          withCredentials: true
        });
        setAccessToken(res.data.accessToken);
        setIsAuthenticated(true);
      } catch (err) {
        setIsAuthenticated(false); // user not logged in
      }
    };

    checkAuth();
  }, []);

  const handleGoogleLogin = () => {
    window.open("http://localhost:3000/auth/google", "_self");
  };

  const handleTokenExchange = async () => {
    try {
      const res = await axios.get("http://localhost:3000/auth/token", {
        withCredentials: true
      });
      setAccessToken(res.data.accessToken);
      alert("Access Token Received!");
    } catch (err) {
      alert("You are not logged in. Redirecting to Google login...");
      window.open("http://localhost:3000/auth/google", "_self");
    }
  };

  return (
    <div style={{ textAlign: "center", marginTop: "100px" }}>
      <h1>OAuth2 with Refresh Token</h1>
      <button onClick={handleGoogleLogin}>Login with Google</button>
      <button onClick={handleTokenExchange} disabled={!isAuthenticated}>
        Get Access Token
      </button>
      {accessToken && <p><strong>Access Token:</strong> {accessToken}</p>}
    </div>
  );
}

export default App;
