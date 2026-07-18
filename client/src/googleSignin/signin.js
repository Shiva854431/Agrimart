import { useState, useEffect } from "react";
import { signInWithPopup } from "firebase/auth";
import { onAuthStateChanged } from "firebase/auth";
import { auth, provider } from "../pages/Auth/config";

function SignIn() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);
  
  const handleSignIn = async () => {
    try {
      setLoading(true);
      const result = await signInWithPopup(auth, provider);
      console.log("Google Sign-in successful:", result.user);
    } catch (error) {
      console.error("Google Sign-in error:", error);
    } finally {
      setLoading(false);
    }
  };
  
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        setUser(user);
        localStorage.setItem("email", user.email);
      } else {
        setUser(null);
        localStorage.removeItem("email");
      }
    });

    return unsubscribe; // Cleanup the listener when the component unmounts
  }, []);

  return (
    <div>
      {user ? (
        <p>Welcome, {user.email}!</p>
      ) : (
        <button onClick={handleSignIn} disabled={loading}>
          {loading ? "Signing in..." : "Sign In With Google"}
        </button>
      )}
    </div>
  );
}

export default SignIn;
