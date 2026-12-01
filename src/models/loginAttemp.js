import mongoose from "mongoose";

const LoginAttemptSchema = new mongoose.Schema({
    
  email: { type: String, index: true },
  attempts: { type: Number, default: 0 },
  expiresAt: Date
});

LoginAttemptSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

const LoginAttemp = mongoose.model("login_attemps",LoginAttemptSchema);

export default LoginAttemp;