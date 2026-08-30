"use client";

import { useState } from "react";
import { login, signup } from "@/src/app/actions/auth";

export default function LoginPage() {
  const [isSignUp, setIsSignUp] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setError(null);

    const formData = new FormData(event.currentTarget);
    const action = isSignUp ? signup : login;

    try {
      const result = await action(formData);
      if (result?.error) {
        setError(result.error);
      } else if (result?.success) {
        window.location.href = "/";
      }
    } catch (e: any) {
      setError(e.message || "An unexpected error occurred");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "var(--background)",
        color: "var(--foreground)",
        fontFamily: "var(--font-mono)",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: "400px",
          padding: "32px",
          border: "1px solid var(--line-strong)",
          background: "#0a0d0f",
          boxShadow: "8px 8px 0 #000",
        }}
      >
        <div style={{ marginBottom: "32px", textAlign: "center" }}>
          <div className="brand" style={{ justifyContent: "center", marginBottom: "8px" }}>
            <span className="brand-mark">▲</span>
            <span>HYPR</span>
          </div>
          <div style={{ color: "var(--muted)", letterSpacing: "0.1em", fontSize: "10px" }}>
            {isSignUp ? "CREATE AN ACCOUNT" : "AUTHENTICATE"}
          </div>
        </div>

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          {isSignUp && (
            <>
              <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                <label htmlFor="name" style={{ color: "var(--muted)", fontSize: "10px" }}>
                  FULL NAME
                </label>
                <input
                  id="name"
                  name="name"
                  type="text"
                  required
                  style={{
                    background: "transparent",
                    border: "1px solid var(--line-strong)",
                    color: "var(--foreground)",
                    padding: "10px",
                    outline: "none",
                  }}
                  onFocus={(e) => (e.target.style.borderColor = "var(--cyan)")}
                  onBlur={(e) => (e.target.style.borderColor = "var(--line-strong)")}
                />
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                <label htmlFor="initials" style={{ color: "var(--muted)", fontSize: "10px" }}>
                  INITIALS (2 CHARS)
                </label>
                <input
                  id="initials"
                  name="initials"
                  type="text"
                  maxLength={2}
                  required
                  style={{
                    background: "transparent",
                    border: "1px solid var(--line-strong)",
                    color: "var(--foreground)",
                    padding: "10px",
                    outline: "none",
                    textTransform: "uppercase",
                  }}
                  onFocus={(e) => (e.target.style.borderColor = "var(--cyan)")}
                  onBlur={(e) => (e.target.style.borderColor = "var(--line-strong)")}
                />
              </div>
            </>
          )}

          <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
            <label htmlFor="email" style={{ color: "var(--muted)", fontSize: "10px" }}>
              EMAIL
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              style={{
                background: "transparent",
                border: "1px solid var(--line-strong)",
                color: "var(--foreground)",
                padding: "10px",
                outline: "none",
              }}
              onFocus={(e) => (e.target.style.borderColor = "var(--cyan)")}
              onBlur={(e) => (e.target.style.borderColor = "var(--line-strong)")}
            />
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
            <label htmlFor="password" style={{ color: "var(--muted)", fontSize: "10px" }}>
              PASSWORD
            </label>
            <input
              id="password"
              name="password"
              type="password"
              required
              style={{
                background: "transparent",
                border: "1px solid var(--line-strong)",
                color: "var(--foreground)",
                padding: "10px",
                outline: "none",
              }}
              onFocus={(e) => (e.target.style.borderColor = "var(--cyan)")}
              onBlur={(e) => (e.target.style.borderColor = "var(--line-strong)")}
            />
          </div>

          {error && (
            <div style={{ color: "var(--red)", fontSize: "10px", marginTop: "8px" }}>
              ERR: {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            style={{
              marginTop: "16px",
              background: "var(--cyan)",
              color: "#000",
              border: "none",
              padding: "10px",
              fontWeight: "bold",
              cursor: loading ? "not-allowed" : "pointer",
              opacity: loading ? 0.7 : 1,
            }}
          >
            {loading ? "PROCESSING..." : isSignUp ? "SIGN UP" : "SIGN IN"}
          </button>
        </form>

        <div style={{ marginTop: "24px", textAlign: "center", fontSize: "10px" }}>
          <span style={{ color: "var(--muted)" }}>
            {isSignUp ? "ALREADY HAVE AN ACCOUNT?" : "NEED AN ACCOUNT?"}{" "}
          </span>
          <button
            onClick={() => {
              setIsSignUp(!isSignUp);
              setError(null);
            }}
            style={{
              background: "transparent",
              border: "none",
              color: "var(--cyan)",
              cursor: "pointer",
              padding: 0,
              textDecoration: "underline",
            }}
          >
            {isSignUp ? "SIGN IN" : "SIGN UP"}
          </button>
        </div>
      </div>
    </div>
  );
}
