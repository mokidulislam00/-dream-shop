import mongoose, { Document, Schema } from "mongoose";

// ==========================================
// EMAIL CODES
// ==========================================
// One short-lived record per email address and purpose. Only a keyed
// hash of the 6-digit code is stored, never the code itself.

export type CodePurpose = "verify_email" | "reset_password";

export interface IVerificationCode extends Document {
  email: string;
  purpose: CodePurpose;
  codeHash: string;
  attempts: number;
  expiresAt: Date;
  lastSentAt: Date;
}

const verificationCodeSchema = new Schema<IVerificationCode>({
  email: {
    type: String,
    required: true,
    lowercase: true,
    trim: true,
  },

  purpose: {
    type: String,
    enum: ["verify_email", "reset_password"],
    required: true,
  },

  codeHash: {
    type: String,
    required: true,
  },

  // Wrong guesses so far
  attempts: {
    type: Number,
    default: 0,
    min: 0,
  },

  expiresAt: {
    type: Date,
    required: true,
  },

  lastSentAt: {
    type: Date,
    default: Date.now,
  },
});

// One active code per email and purpose
verificationCodeSchema.index(
  { email: 1, purpose: 1 },
  { unique: true }
);

// MongoDB removes expired records automatically
verificationCodeSchema.index(
  { expiresAt: 1 },
  { expireAfterSeconds: 0 }
);

const VerificationCode = mongoose.model<IVerificationCode>(
  "VerificationCode",
  verificationCodeSchema
);

export default VerificationCode;
