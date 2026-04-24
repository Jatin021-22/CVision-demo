import React, { useState, useEffect, useRef } from "react";
import emailjs from "@emailjs/browser";
import { EMAILJS_CONFIG } from "../config/emailjs";
import "./FeedbackModal.css";

// ─── Star Rating ──────────────────────────────────────────────────────────────
function StarRating({ value, onChange }) {
  const [hover, setHover] = useState(0);

  const labels = ["", "Poor", "Fair", "Good", "Great", "Excellent"];

  return (
    <div className="star-rating-wrap">
      <div className="stars">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            className={`star ${star <= (hover || value) ? "filled" : ""} ${star <= hover ? "hover" : ""}`}
            onClick={() => onChange(star)}
            onMouseEnter={() => setHover(star)}
            onMouseLeave={() => setHover(0)}
            aria-label={`Rate ${star} stars`}
          >
            ★
          </button>
        ))}
      </div>
      {(hover || value) > 0 && (
        <span className="star-label">{labels[hover || value]}</span>
      )}
    </div>
  );
}

// ─── Success Screen ───────────────────────────────────────────────────────────
function SuccessScreen({ onClose }) {
  return (
    <div className="feedback-success">
      <div className="success-icon-wrap">
        <svg className="success-check" viewBox="0 0 52 52">
          <circle className="success-circle" cx="26" cy="26" r="25" fill="none" />
          <path className="success-tick" fill="none" d="M14 27l8 8 16-16" />
        </svg>
      </div>
      <h3 className="success-title">Thank you! 🎉</h3>
      <p className="success-msg">
        Your feedback has been sent successfully. It goes directly to the developer's inbox
        and helps improve this plateform for everyone.
      </p>
      <button className="fb-submit-btn" onClick={onClose}>
        Close
      </button>
    </div>
  );
}

// ─── Error Screen ─────────────────────────────────────────────────────────────
function ErrorScreen({ onRetry }) {
  return (
    <div className="feedback-success">
      <div className="success-icon-wrap error">
        <span style={{ fontSize: 48 }}>⚠️</span>
      </div>
      <h3 className="success-title">Couldn't send feedback</h3>
      <p className="success-msg">
        This usually happens when EmailJS credentials aren't configured. If you're running
        this locally, make sure src/config/emailjs.js has your real API keys.
      </p>
      <button className="fb-submit-btn" onClick={onRetry} style={{ background: "linear-gradient(135deg, #f59e0b, #ef4444)" }}>
        Try Again
      </button>
    </div>
  );
}

// ─── Feedback Modal ───────────────────────────────────────────────────────────
export default function FeedbackModal({ onClose }) {
  const [rating, setRating]       = useState(0);
  const [category, setCategory]   = useState("General");
  const [name, setName]           = useState("");
  const [email, setEmail]         = useState("");
  const [message, setMessage]     = useState("");
  const [status, setStatus]       = useState("idle"); // idle | sending | success | error
  const [errors, setErrors]       = useState({});
  const overlayRef                = useRef();

  // Close on Escape key
  useEffect(() => {
    const handler = (e) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose]);

  // Prevent body scroll when modal is open
  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = ""; };
  }, []);

  // Click outside to close
  const handleOverlayClick = (e) => {
    if (e.target === overlayRef.current) onClose();
  };

  const validate = () => {
    const errs = {};
    if (rating === 0) errs.rating = "Please select a star rating";
    if (!name.trim()) errs.name = "Name is required";
    if (!message.trim()) errs.message = "Please write your feedback";
    if (message.trim().length < 10) errs.message = "Feedback must be at least 10 characters";
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errs.email = "Invalid email format";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setStatus("sending");

    const templateParams = {
      from_name:   name.trim(),
      from_email:  email.trim() || "Not provided",
      rating:      `${rating}/5`,
      category:    category,
      message:     message.trim(),
      submit_date: new Date().toLocaleString("en-IN", {
        day: "numeric", month: "long", year: "numeric",
        hour: "2-digit", minute: "2-digit"
      }),
    };

    try {
      await emailjs.send(
        EMAILJS_CONFIG.SERVICE_ID,
        EMAILJS_CONFIG.TEMPLATE_ID,
        templateParams,
        EMAILJS_CONFIG.PUBLIC_KEY
      );
      setStatus("success");
    } catch (err) {
      console.error("EmailJS error:", err);
      setStatus("error");
    }
  };

  const CATEGORIES = [
    "General Feedback",
    "Bug Report",
    "Feature Request",
    "UI/UX Suggestion",
    "Viva / Academic Use",
    "Score Accuracy",
    "Other",
  ];

  return (
    <div className="fb-overlay" ref={overlayRef} onClick={handleOverlayClick}>
      <div className="fb-modal glass" role="dialog" aria-modal="true" aria-label="Feedback Form">

        {/* Header */}
        <div className="fb-header">
          <div className="fb-header-left">
            <div className="fb-logo">💬</div>
            <div>
              <h2 className="fb-title">Share Feedback</h2>
              <p className="fb-subtitle">Goes straight to the developer's inbox</p>
            </div>
          </div>
          <button className="fb-close" onClick={onClose} aria-label="Close feedback">✕</button>
        </div>

        {/* Body */}
        <div className="fb-body">
          {status === "success" && <SuccessScreen onClose={onClose} />}
          {status === "error"   && <ErrorScreen onRetry={() => setStatus("idle")} />}

          {(status === "idle" || status === "sending") && (
            <form onSubmit={handleSubmit} noValidate>

              {/* Rating */}
              <div className="fb-field">
                <label className="fb-label">How would you rate this plateform? *</label>
                <StarRating value={rating} onChange={(v) => { setRating(v); setErrors(e => ({ ...e, rating: undefined })); }} />
                {errors.rating && <span className="fb-error">{errors.rating}</span>}
              </div>

              {/* Category */}
              <div className="fb-field">
                <label className="fb-label">Category</label>
                <div className="fb-category-grid">
                  {CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      className={`fb-cat-chip ${category === cat ? "selected" : ""}`}
                      onClick={() => setCategory(cat)}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              {/* Name */}
              <div className="fb-field">
                <label className="fb-label" htmlFor="fb-name">Your Name *</label>
                <input
                  id="fb-name"
                  className={`fb-input ${errors.name ? "has-error" : ""}`}
                  type="text"
                  placeholder="e.g., Priya Sharma"
                  value={name}
                  onChange={(e) => { setName(e.target.value); setErrors(err => ({ ...err, name: undefined })); }}
                />
                {errors.name && <span className="fb-error">{errors.name}</span>}
              </div>

              {/* Email */}
              <div className="fb-field">
                <label className="fb-label" htmlFor="fb-email">
                  Email <span className="fb-optional">(optional — if you want a reply)</span>
                </label>
                <input
                  id="fb-email"
                  className={`fb-input ${errors.email ? "has-error" : ""}`}
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => { setEmail(e.target.value); setErrors(err => ({ ...err, email: undefined })); }}
                />
                {errors.email && <span className="fb-error">{errors.email}</span>}
              </div>

              {/* Message */}
              <div className="fb-field">
                <label className="fb-label" htmlFor="fb-message">
                  Feedback / Message *
                  <span className="fb-char-count">{message.length}/500</span>
                </label>
                <textarea
                  id="fb-message"
                  className={`fb-textarea ${errors.message ? "has-error" : ""}`}
                  placeholder="Tell us what you think, what's missing, or what could be better..."
                  value={message}
                  maxLength={500}
                  rows={4}
                  onChange={(e) => { setMessage(e.target.value); setErrors(err => ({ ...err, message: undefined })); }}
                />
                {errors.message && <span className="fb-error">{errors.message}</span>}
              </div>

              {/* Submit */}
              <div className="fb-actions">
                <button type="button" className="fb-cancel-btn" onClick={onClose} disabled={status === "sending"}>
                  Cancel
                </button>
                <button type="submit" className="fb-submit-btn" disabled={status === "sending"}>
                  {status === "sending" ? (
                    <><span className="fb-spinner" />Sending…</>
                  ) : (
                    <>Send Feedback ✦</>
                  )}
                </button>
              </div>

              <p className="fb-privacy">
                🔒 Sent via EmailJS · No data stored · Your email is never shared
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
