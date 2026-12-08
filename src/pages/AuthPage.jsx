import { useState, useEffect, useRef } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate, Link, useLocation } from "react-router";
import {
  HiArrowRight,
  HiShieldCheck,
  HiEnvelope,
  HiKey,
  HiArrowLeft,
  HiArrowPath,
} from "react-icons/hi2";
import authCoverImg from "../assets/generated/auth-studio-cover.jpg";
import MinimalFooter from "../components/MinimalFooter";
import ThemeSwitcher from "../components/ThemeSwitcher";
import Turnstile from "../components/Turnstile";
import { showErrorAlert } from "../utils/sweetalert";

const TURNSTILE_SITEKEY = "0x4AAAAAAGeZ3kmXTNEOx2Ey";

function getPostAuthPath(location) {
  const from = location.state?.from;
  const pathname =
    typeof from === "string" ? from : from?.pathname;
  const hasLocationState = Boolean(from) && typeof from === "object";
  const search = hasLocationState ? from.search || "" : "";
  const hash = hasLocationState ? from.hash || "" : "";

  if (
    !pathname?.startsWith("/") ||
    pathname.startsWith("//") ||
    pathname.includes("\\")
  ) {
    return "/workspace/flashcard";
  }

  return `${pathname}${search}${hash}`;
}

export default function AuthPage() {
  // Modes: 'signin' | 'signup' | 'otp' | 'forgot' | 'reset_password'
  const location = useLocation();
  const [authMode, setAuthMode] = useState(() =>
    location.pathname === "/register" ? "signup" : "signin",
  );
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [otpCode, setOtpCode] = useState("");

  // Forgot password & reset states
  const [recoveryCode, setRecoveryCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [infoMessage, setInfoMessage] = useState("");
  const [isGoogleAlert, setIsGoogleAlert] = useState(false);
  const [captchaToken, setCaptchaToken] = useState("");
  const [captchaError, setCaptchaError] = useState("");
  const turnstileRef = useRef(null);

  const {
    signInWithGoogle,
    signInWithEmail,
    signUpWithEmail,
    verifyEmailOtp,
    resendVerificationCode,
    sendPasswordResetEmail,
    resetPasswordWithOtp,
    isAuthenticated,
  } = useAuth();
  const navigate = useNavigate();
  const postAuthPath = getPostAuthPath(location);
  const requiresCaptcha =
    authMode === "signin" || authMode === "signup" || authMode === "forgot";

  const attemptCaptchaAuth = async (action) => {
    try {
      return await action(captchaToken);
    } finally {
      setCaptchaToken("");
      turnstileRef.current?.reset();
    }
  };

  useEffect(() => {
    if (location.pathname === "/login" || location.pathname === "/register") {
      setAuthMode(location.pathname === "/register" ? "signup" : "signin");
      setErrorMessage("");
      setInfoMessage("");
      setIsGoogleAlert(false);
    }
  }, [location.pathname]);

  useEffect(() => {
    if (isAuthenticated) {
      navigate(postAuthPath, { replace: true });
    }
  }, [isAuthenticated, navigate, postAuthPath]);

  // Live Password Strength Meter
  const getPasswordStrength = (pass) => {
    if (!pass) return { score: 0, label: "", color: "bg-plum/20 text-muted-label" };
    let score = 0;
    if (pass.length >= 6) score += 25;
    if (pass.length >= 8) score += 25;
    if (/[a-z]/.test(pass) && /[A-Z]/.test(pass)) score += 25;
    if (/\d/.test(pass)) score += 25;

    if (score <= 25)
      return {
        score: 25,
        label: "Weak (add letters & numbers)",
        color: "bg-rose-500 text-rose-600",
      };
    if (score <= 50)
      return {
        score: 50,
        label: "Fair (mix case & numbers)",
        color: "bg-amber-500 text-amber-600",
      };
    if (score <= 75)
      return { score: 75, label: "Good", color: "bg-blue-500 text-blue-600" };
    return {
      score: 100,
      label: "Strong",
      color: "bg-emerald-500 text-emerald-600",
    };
  };

  const strength = getPasswordStrength(password);
  const resetStrength = getPasswordStrength(newPassword);

  // Email Domain Validator
  const cleanEmail = email.trim().toLowerCase();
  const isGmail = cleanEmail.endsWith("@gmail.com");

  // Handle Google 1-Click Login
  const handleGoogleLogin = async () => {
    setErrorMessage("");
    setInfoMessage("");
    setIsGoogleAlert(false);
    setGoogleLoading(true);
    const res = await signInWithGoogle(postAuthPath);
    if (!res.success) {
      setErrorMessage(res.message);
      setGoogleLoading(false);
    }
  };

  // Handle Resending OTP
  const handleResendOtp = async () => {
    if (!email.trim() || resending) return;
    setResending(true);
    setErrorMessage("");
    setInfoMessage("");
    try {
      const res = await resendVerificationCode(email);
      if (res.success) {
        setInfoMessage(res.message);
      } else {
        setErrorMessage(res.message);
      }
    } finally {
      setResending(false);
    }
  };

  // Handle Form Submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage("");
    setInfoMessage("");
    setIsGoogleAlert(false);

    const cleanEmail = email.trim().toLowerCase();

    if (requiresCaptcha && !captchaToken) {
      setCaptchaError("Please complete the security check before continuing.");
      return;
    }

    if (!cleanEmail || !cleanEmail.includes("@")) {
      setErrorMessage("Please enter a valid email address.");
      return;
    }

    // Form Submit Guard: Restrict Signup to official Gmail accounts
    if (authMode === "signup" && !isGmail) {
      showErrorAlert(
        "Gmail Account Required",
        "Registration is restricted to official Google Mail (@gmail.com) accounts to prevent spam and protect platform capacity."
      );
      return;
    }

    // 1. Sign In Mode
    if (authMode === "signin") {
      if (password.length < 6) {
        setErrorMessage("Password must be at least 6 characters long.");
        return;
      }
      setSubmitting(true);
      try {
        const res = await attemptCaptchaAuth((token) =>
          signInWithEmail(cleanEmail, password, token),
        );
        if (res.success) {
          navigate(postAuthPath, { replace: true });
        } else {
          setErrorMessage(res.message);
          if (res.isGoogleAccount) {
            setIsGoogleAlert(true);
          }
        }
      } finally {
        setSubmitting(false);
      }
      return;
    }

    // 2. Sign Up Mode
    if (authMode === "signup") {
      if (!fullName.trim()) {
        setErrorMessage("Please provide your full name for your candidate record.");
        return;
      }
      if (password.length < 6) {
        setErrorMessage("Password must be at least 6 characters long.");
        return;
      }
      setSubmitting(true);
      try {
        const res = await attemptCaptchaAuth((token) =>
          signUpWithEmail(cleanEmail, password, fullName, token),
        );
        if (res.success) {
          if (res.requiresOtp) {
            setAuthMode("otp");
            setInfoMessage(
              "A 6-digit verification code was sent to your email. Enter it below to activate your account.",
            );
          } else {
            navigate(postAuthPath, { replace: true });
          }
        } else {
          setErrorMessage(res.message);
          if (res.isGoogleAccount) {
            setIsGoogleAlert(true);
          }
        }
      } finally {
        setSubmitting(false);
      }
      return;
    }

    // 3. Signup Email OTP Verification
    if (authMode === "otp") {
      const cleanOtp = otpCode.replace(/[^0-9a-zA-Z]/g, "").trim();
      if (cleanOtp.length < 4) {
        setErrorMessage("Please enter the complete 6-digit verification code.");
        return;
      }
      setSubmitting(true);
      try {
        const res = await verifyEmailOtp(cleanEmail, cleanOtp);
        if (res.success) {
          navigate(postAuthPath, { replace: true });
        } else {
          setErrorMessage(res.message);
        }
      } finally {
        setSubmitting(false);
      }
      return;
    }

    // 4. Forgot Password Email Dispatch
    if (authMode === "forgot") {
      setSubmitting(true);
      try {
        const res = await attemptCaptchaAuth((token) =>
          sendPasswordResetEmail(cleanEmail, token),
        );
        if (res.success) {
          setAuthMode("reset_password");
          setInfoMessage(res.message);
        } else {
          setErrorMessage(res.message);
          if (res.isGoogleAccount) {
            setIsGoogleAlert(true);
          }
        }
      } finally {
        setSubmitting(false);
      }
      return;
    }

    // 5. Reset Password with 8-digit OTP Code
    if (authMode === "reset_password") {
      const cleanCode = recoveryCode.replace(/[^0-9a-zA-Z]/g, "").trim();
      if (cleanCode.length < 4) {
        setErrorMessage("Please enter the complete recovery code.");
        return;
      }
      if (newPassword.length < 6) {
        setErrorMessage("New password must be at least 6 characters long.");
        return;
      }
      if (newPassword !== confirmPassword) {
        setErrorMessage("Passwords do not match. Please verify.");
        return;
      }
      setSubmitting(true);
      try {
        const res = await resetPasswordWithOtp(cleanEmail, cleanCode, newPassword);
        if (res.success) {
          setInfoMessage(res.message);
          setTimeout(() => {
            navigate("/workspace/flashcard");
          }, 1000);
        } else {
          setErrorMessage(res.message);
        }
      } finally {
        setSubmitting(false);
      }
    }
  };

  return (
    <div className="min-h-screen w-full bg-plum-light text-body-dark flex flex-col justify-between px-3 sm:px-6 md:px-8 pt-4 sm:pt-6 overflow-x-hidden">
      {/* Minimal Top Bar */}
      <header className="w-full max-w-5xl mx-auto flex items-center justify-between pb-4 sm:pb-6 gap-3">
        <Link
          to="/"
          className="font-logo text-xl sm:text-2xl tracking-tight text-body-dark min-h-11 inline-flex items-center"
        >
          SpellyCraft<span className="text-plum">.</span>
        </Link>

        <div className="flex items-center gap-2 sm:gap-3 text-xs sm:text-sm font-semibold">
          <Link
            to="/"
            className="text-muted-label hover:text-plum transition min-h-11 inline-flex items-center px-2.5 rounded-xl"
          >
            Home
          </Link>
          <ThemeSwitcher placement="navbar" />
        </div>
      </header>

      {/* Main 50/50 Split Auth Card */}
      <main className="w-full max-w-5xl mx-auto my-auto py-2 sm:py-4">
        <div className="rounded-3xl overflow-hidden theme-card border border-plum/15 shadow-2xl grid grid-cols-1 lg:grid-cols-2">
          {/* Left 50%: Editorial Studio Artwork */}
          <div className="relative hidden lg:flex flex-col justify-start min-h-[600px] bg-[#221519] overflow-hidden">
            <img
              src={authCoverImg}
              alt="SpellyCraft Spelling, IELTS, and DET Studio"
              className="absolute inset-0 h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-[#170b0f]/75 via-transparent to-[#170b0f]/25" />
            <div className="relative z-10 p-10 text-center">
              <span className="font-logo text-3xl tracking-tight text-white">
                SpellyCraft<span className="text-rose-200">.</span>
              </span>
              <p className="mt-2 text-sm text-white/85 max-w-xs mx-auto leading-relaxed">
                Spelling, IELTS &amp; DET preparation in one calm studio.
              </p>
            </div>
          </div>

          {/* Right 50%: Minimalist Auth Form */}
          <div className="p-6 sm:p-10 lg:p-12 flex flex-col justify-center w-full">
            {/* Heading / Mode Header */}
            {authMode === "signin" || authMode === "signup" ? (
              <div className="text-center mb-6">
                <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-plum">
                  {authMode === "signin" ? "Welcome" : "Create account"}
                </h1>
                <p className="mt-1.5 text-sm font-medium text-muted-label">
                  {authMode === "signin"
                    ? "Sign in with email or continue with Google"
                    : "Start practicing across Spelling, IELTS & DET"}
                </p>
              </div>
            ) : (
              <div className="mb-6">
                <div className="flex items-center justify-between pb-3 border-b border-plum/15">
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode("signin");
                      navigate("/login");
                      setErrorMessage("");
                      setInfoMessage("");
                      setIsGoogleAlert(false);
                    }}
                    className="inline-flex items-center gap-1.5 text-sm font-bold text-plum hover:text-plum-hover cursor-pointer min-h-11"
                  >
                    <HiArrowLeft className="w-4 h-4" />
                    <span>Back to Sign In</span>
                  </button>

                  <span className="text-xs font-bold text-muted-label uppercase tracking-wider">
                    {authMode === "otp"
                      ? "Verification"
                      : authMode === "forgot"
                        ? "Recovery"
                        : "Password Reset"}
                  </span>
                </div>
                <h1 className="mt-4 text-2xl font-black tracking-tight text-plum">
                  {authMode === "otp"
                    ? "Verify your email"
                    : authMode === "forgot"
                      ? "Reset your password"
                      : "Choose a new password"}
                </h1>
              </div>
            )}

            {/* Error & Info Messages */}
            {errorMessage && (
              <div className="mb-4 p-3.5 rounded-xl border border-rose-300 bg-rose-50 text-rose-800 text-sm font-medium leading-relaxed animate-slide-up space-y-2">
                <div>{errorMessage}</div>
                {isGoogleAlert && (
                  <button
                    type="button"
                    onClick={handleGoogleLogin}
                    className="imlaa-btn-primary w-full py-2 text-xs font-bold"
                  >
                    Click to Sign In with Google
                  </button>
                )}
              </div>
            )}

            {infoMessage && (
              <div className="mb-4 p-3.5 rounded-xl border border-plum/30 bg-plum/5 text-plum text-sm font-medium leading-relaxed animate-slide-up">
                {infoMessage}
              </div>
            )}

            {/* Main Auth Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Full Name (Sign Up Only) */}
              {authMode === "signup" && (
                <div>
                  <label className="block text-sm font-semibold text-body-dark mb-1.5">
                    Full Name
                  </label>
                  <input
                    type="text"
                    placeholder="Candidate Name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="imlaa-input py-3 px-3.5 text-base"
                    required
                  />
                </div>
              )}

              {/* Email Address (Sign In, Sign Up, Forgot Password) */}
              {(authMode === "signin" ||
                authMode === "signup" ||
                authMode === "forgot") && (
                <div>
                  <label className="block text-sm font-semibold text-body-dark mb-1.5">
                    Email Address
                  </label>
                  <div className="relative">
                    <input
                      type="email"
                      placeholder={
                        authMode === "signup"
                          ? "candidate@gmail.com"
                          : "candidate@gmail.com"
                      }
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className={`imlaa-input py-3 pl-10 pr-3.5 text-base transition-colors ${
                        authMode === "signup" && cleanEmail
                          ? isGmail
                            ? "border-emerald-400 focus:border-emerald-600"
                            : "border-amber-400 focus:border-amber-600"
                          : ""
                      }`}
                      required
                    />
                    <HiEnvelope className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-muted-label" />
                  </div>

                  {/* UI Showcase (Live Indicator Pill & Helper Text) */}
                  {authMode === "signup" && (
                    <div className="mt-2 text-xs">
                      {!cleanEmail ? (
                        <div className="flex items-center space-x-1.5 text-muted-label">
                          <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-plum/5 text-plum border border-plum/15 font-medium">
                            <span className="mr-1">ℹ️</span> Only @gmail.com accounts accepted
                          </span>
                        </div>
                      ) : isGmail ? (
                        <div className="flex items-center space-x-1.5 animate-slide-up">
                          <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200 font-semibold shadow-xs">
                            <span className="mr-1 font-bold">✓</span> Verified Google Mail address
                          </span>
                        </div>
                      ) : (
                        <div className="flex items-center space-x-1.5 animate-slide-up">
                          <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-amber-50 text-amber-800 border border-amber-200 font-semibold shadow-xs">
                            <span className="mr-1">⚠️</span> Only @gmail.com is supported
                          </span>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* Password (Sign In & Sign Up) */}
              {(authMode === "signin" || authMode === "signup") && (
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-sm font-semibold text-body-dark">
                      Password
                    </label>
                    {authMode === "signin" && (
                      <button
                        type="button"
                        onClick={() => {
                          setAuthMode("forgot");
                          setErrorMessage("");
                          setInfoMessage("");
                          setIsGoogleAlert(false);
                        }}
                        className="text-xs text-plum font-bold hover:underline cursor-pointer min-h-11 inline-flex items-center px-1"
                      >
                        Forgot password?
                      </button>
                    )}
                  </div>

                  <div className="relative">
                    <input
                      type="password"
                      autoComplete={authMode === "signin" ? "current-password" : "new-password"}
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="imlaa-input py-3 pl-10 pr-3.5 text-base"
                      required
                    />
                    <HiKey className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-muted-label" />
                  </div>

                  {/* Password Strength Indicator (Signup Mode) */}
                  {authMode === "signup" && password && (
                    <div className="mt-2 space-y-1 animate-slide-up">
                      <div className="h-1.5 w-full bg-plum/10 rounded-full overflow-hidden">
                        <div
                          className={`h-full transition-all duration-300 ${strength.color}`}
                          style={{ width: `${strength.score}%` }}
                        />
                      </div>
                      <div className="flex justify-between text-xs">
                        <span className="text-muted-label">Password strength:</span>
                        <span className="font-semibold">{strength.label}</span>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* MODE: Signup OTP Verification Code (8-Digit from Supabase) */}
              {authMode === "otp" && (
                <div className="space-y-4">
                  <div className="text-center p-3 rounded-xl bg-plum/5 border border-plum/15 space-y-1">
                    <p className="text-xs text-muted-label font-bold uppercase tracking-wider">
                      Verification code dispatched to:
                    </p>
                    <p className="font-mono text-plum font-black text-base">{email}</p>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-body-dark mb-1.5 text-center">
                      Enter Verification Code
                    </label>
                    <input
                      type="text"
                      maxLength={12}
                      placeholder="• • • • • • • •"
                      value={otpCode}
                      onChange={(e) =>
                        setOtpCode(e.target.value.replace(/[^0-9a-zA-Z]/g, ""))
                      }
                      className="imlaa-input py-3.5 px-4 text-2xl font-mono tracking-widest text-center"
                      required
                      autoFocus
                    />
                  </div>

                  <div className="p-2.5 rounded-lg bg-plum/5 border border-plum/10 text-xs text-muted-label text-center">
                    Tip: You can also click the confirmation link in the email to activate
                    automatically.
                  </div>

                  <div className="flex items-center justify-between text-xs pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        setAuthMode("signup");
                        navigate("/register");
                      }}
                      className="text-muted-label hover:text-plum font-semibold cursor-pointer"
                    >
                      &larr; Change email address
                    </button>
                    <button
                      type="button"
                      disabled={resending}
                      onClick={handleResendOtp}
                      className="text-plum font-bold hover:underline cursor-pointer flex items-center space-x-1"
                    >
                      <HiArrowPath
                        className={`w-3.5 h-3.5 ${resending ? "animate-spin" : ""}`}
                      />
                      <span>{resending ? "Resending..." : "Resend code"}</span>
                    </button>
                  </div>
                </div>
              )}

              {/* MODE: Reset Password with 8-Digit OTP Code */}
              {authMode === "reset_password" && (
                <div className="space-y-4">
                  <div className="text-center p-3 rounded-xl bg-plum/5 border border-plum/15">
                    <p className="text-xs text-muted-label font-bold uppercase tracking-wider">
                      Recovery code sent to:
                    </p>
                    <p className="font-mono text-plum font-black text-base">{email}</p>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-body-dark mb-1.5">
                      Recovery / Verification Code
                    </label>
                    <input
                      type="text"
                      maxLength={12}
                      placeholder="• • • • • • • •"
                      value={recoveryCode}
                      onChange={(e) =>
                        setRecoveryCode(e.target.value.replace(/[^0-9a-zA-Z]/g, ""))
                      }
                      className="imlaa-input py-3 px-4 text-xl font-mono tracking-widest text-center"
                      required
                      autoFocus
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-body-dark mb-1.5">
                      New Password
                    </label>
                    <div className="relative">
                      <input
                        type="password"
                        autoComplete="new-password"
                        placeholder="••••••••"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        className="imlaa-input py-3 pl-10 pr-3.5 text-base"
                        required
                      />
                      <HiKey className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-muted-label" />
                    </div>

                    {newPassword && (
                      <div className="mt-2 space-y-1 animate-slide-up">
                        <div className="h-1.5 w-full bg-plum/10 rounded-full overflow-hidden">
                          <div
                            className={`h-full transition-all duration-300 ${resetStrength.color}`}
                            style={{ width: `${resetStrength.score}%` }}
                          />
                        </div>
                        <div className="flex justify-between text-xs">
                          <span className="text-muted-label">Password strength:</span>
                          <span className="font-semibold">{resetStrength.label}</span>
                        </div>
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-body-dark mb-1.5">
                      Confirm New Password
                    </label>
                    <div className="relative">
                      <input
                        type="password"
                        autoComplete="new-password"
                        placeholder="••••••••"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        className="imlaa-input py-3 pl-10 pr-3.5 text-base"
                        required
                      />
                      <HiKey className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-muted-label" />
                    </div>
                  </div>
                </div>
              )}

              {requiresCaptcha && (
                <div className="space-y-2">
                  <Turnstile
                    key={authMode}
                    ref={turnstileRef}
                    sitekey={TURNSTILE_SITEKEY}
                    onVerify={(token) => {
                      setCaptchaToken(token);
                      setCaptchaError("");
                    }}
                    onExpire={() => {
                      setCaptchaToken("");
                      setCaptchaError("Security check expired. Please complete it again.");
                    }}
                    onError={() => {
                      setCaptchaToken("");
                      setCaptchaError(
                        "Security check failed to load. Please refresh the page and try again.",
                      );
                    }}
                  />
                  {captchaError && (
                    <p role="alert" className="text-sm font-medium text-rose-800">
                      {captchaError}
                    </p>
                  )}
                </div>
              )}

              {/* Submit Action Button */}
              <button
                type="submit"
                disabled={submitting || (requiresCaptcha && !captchaToken)}
                className="imlaa-btn-primary w-full min-h-11 py-3.5 text-base font-bold rounded-xl space-x-2 mt-2 shadow-xs cursor-pointer flex items-center justify-center"
              >
                <span>
                  {submitting
                    ? "Processing..."
                    : authMode === "signin"
                      ? "Sign In"
                      : authMode === "signup"
                        ? "Create Free Account"
                        : authMode === "otp"
                          ? "Confirm Code & Enter"
                          : authMode === "forgot"
                            ? "Send Recovery Code"
                            : "Save New Password & Enter"}
                </span>
                <HiArrowRight className="w-5 h-5" />
              </button>
            </form>

            {/* Google OAuth + Register/Sign-In Switcher */}
            {(authMode === "signin" || authMode === "signup") && (
              <div className="mt-6 space-y-4">
                <div className="relative flex items-center justify-center">
                  <div className="w-full border-t border-plum/15" />
                  <span className="bg-[var(--surface-1)] px-3 text-xs uppercase tracking-wider text-muted-label font-bold absolute">
                    OR
                  </span>
                </div>

                <button
                  type="button"
                  onClick={handleGoogleLogin}
                  disabled={googleLoading}
                  className={`w-full min-h-11 py-3 px-4 rounded-xl border text-body-dark font-bold text-sm sm:text-base flex items-center justify-center space-x-3 transition shadow-xs cursor-pointer active:scale-98 ${
                    isGoogleAlert
                      ? "border-emerald-500 bg-emerald-50 text-emerald-950 ring-2 ring-emerald-400 font-black animate-pulse"
                      : "border-plum/25 bg-[var(--surface-2)] hover:bg-plum/5"
                  }`}
                >
                  <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24">
                    <path
                      fill="#4285F4"
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                    />
                  </svg>
                  <span>
                    {googleLoading ? "Connecting to Google..." : "Continue with Google"}
                  </span>
                </button>

                <div className="text-center pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      const nextMode = authMode === "signin" ? "signup" : "signin";
                      setAuthMode(nextMode);
                      navigate(nextMode === "signin" ? "/login" : "/register");
                      setErrorMessage("");
                      setInfoMessage("");
                      setCaptchaToken("");
                      setCaptchaError("");
                      setIsGoogleAlert(false);
                    }}
                    className="min-h-11 inline-flex items-center justify-center px-3 text-sm text-muted-label hover:text-plum transition cursor-pointer"
                  >
                    {authMode === "signin" ? (
                      <>
                        Don&apos;t have an account?{" "}
                        <span className="ml-1 font-bold text-plum">Register Now</span>
                      </>
                    ) : (
                      <>
                        Already have an account?{" "}
                        <span className="ml-1 font-bold text-plum">Sign In</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}

            {/* Bottom Security Note */}
            <div className="mt-6 pt-4 border-t border-plum/15 flex items-center justify-center space-x-2 text-xs text-muted-label">
              <HiShieldCheck className="w-4 h-4 text-plum shrink-0" />
              <span>Encrypted with Supabase Auth</span>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <div className="w-full mt-12">
        <MinimalFooter />
      </div>
    </div>
  );
}
