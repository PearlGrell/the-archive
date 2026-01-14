import crypto from "crypto";

export const hashPassword = (password: string): [string, string] => {
  try {
    const salt = crypto.randomBytes(16).toString("hex");
    const hash = crypto
      .pbkdf2Sync(password, salt, 1000, 64, "sha512")
      .toString("hex");
    return [salt, hash];
  } catch (error) {
    throw new Error("Error hashing password");
  }
};

export const generateRecoveryHash = (): [string, string] => {
  try {
    const recoveryKey = crypto.randomBytes(32).toString("hex");
    const recoveryHash = crypto
      .createHash("sha256")
      .update(recoveryKey)
      .digest("hex");
    return [recoveryKey, recoveryHash];
  } catch (error) {
    throw new Error("Error generating recovery key");
  }
};

export const verifyPassword = (
  password: string,
  salt: string,
  hash: string
): boolean | Error => {
  try {
    const hashToVerify = crypto
      .pbkdf2Sync(password, salt, 1000, 64, "sha512")
      .toString("hex");
    return hash === hashToVerify;
  } catch (error) {
    throw new Error("Error verifying password");
  }
};

export const verifyRecoveryHash = (
  recoveryToken: string,
  recoveryHash: string
): boolean | Error => {
  try {
    const hashToVerify = crypto
      .createHash("sha256")
      .update(recoveryToken)
      .digest("hex");
    return recoveryHash === hashToVerify;
  } catch (error) {
    throw new Error("Error verifying recovery hash");
  }
};
