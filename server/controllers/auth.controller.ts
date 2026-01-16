import { Request, Response, NextFunction } from "express";
import { eq } from "drizzle-orm";
import {
  generateRecoveryHash,
  hashPassword,
  verifyPassword,
  verifyRecoveryHash,
} from "../helpers/password.helper.js";
import { db } from "../database/index.js";
import { NewRefreshToken, NewUser, refreshTokens, RefreshToken, User, usersTable } from "../database/schema.js";
import { ApiError } from "../middlewares/error.middleware.js";
import {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} from "../helpers/jwt.helper.js";

export async function refresh(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const token = req.cookies.refreshToken;
    if (!token) {
      throw new ApiError("No refresh token provided", 401);
    }
    try {

      const payload = verifyRefreshToken(token) as {
        id: number;
        jti: string;
        remember?: boolean;
      };

      const rows = await db
        .select()
        .from(refreshTokens)
        .where(eq(refreshTokens.id, payload.jti))
        .limit(1);
      const tokenRecord: RefreshToken | undefined = rows[0] as RefreshToken | undefined;

      if (tokenRecord && tokenRecord.userId !== payload.id) {
        throw new ApiError("Invalid refresh token", 401);
      }

      if (!tokenRecord || tokenRecord.revoked || tokenRecord.expiresAt < new Date()) {
        throw new ApiError("Invalid refresh token", 401);
      }

      const [newRefreshToken, newRefreshTokenId, newRefreshTokenExpiresAt] = signRefreshToken(
        payload.id,
        !!payload.remember
      );

      const newRecord: NewRefreshToken = {
        id: newRefreshTokenId,
        userId: payload.id,
        revoked: false,
        userAgent: req.headers["user-agent"] || "unknown",
        ipAddress: req.ip || "unknown",
        expiresAt: newRefreshTokenExpiresAt,
      };

      // Revoke old token and insert new one
      await db.update(refreshTokens).set({ revoked: true }).where(eq(refreshTokens.id, payload.jti));
      await db.insert(refreshTokens).values(newRecord);

      const accessToken = signAccessToken(payload.id);

      res.cookie("refreshToken", newRefreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
        maxAge: payload.remember ? 30 * 24 * 60 * 60 * 1000 : undefined,
      });

      res.status(200).json({ accessToken });
    } catch (error) {
      throw new ApiError("Invalid refresh token", 401);
    }
  } catch (error) {
    next(error);
  }
}

export async function fetch_me(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const userId = req.user;
    if (!userId) {
      throw new ApiError("Unauthorized", 401);
    }
    const user: User = await db
      .select()
      .from(usersTable)
      .where(eq(usersTable.id, userId))
      .limit(1)
      .then((r) => r[0]);
    if (!user) {
      throw new ApiError("User not found", 404);
    }

    res.status(200).json({
      id: user.id,
      penname: user.penname,
      email: user.email,
    });
  } catch (error) {
    next(error);
  }
}

export async function create(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { penname, email, password } = req.body;
    const [salt, hash] = hashPassword(password);

    const [recoveryKey, recoveryHash] = generateRecoveryHash();

    const user: NewUser = {
      penname,
      email,
      salt,
      hash,
      recoveryKey: recoveryHash,
    };

    const fileBase64 = Buffer.from(recoveryKey, "utf-8").toString("base64");

    const [createdUser] = await db.insert(usersTable).values(user).returning({
      id: usersTable.id,
    });

    if (!createdUser || !createdUser.id) {
      throw new ApiError("Failed to create user", 500);
    }

    const accessToken = signAccessToken(createdUser.id);
    const [refreshToken, refreshTokenId, refreshTokenExpiresIn] = signRefreshToken(createdUser.id, true);

    const refreshTokenRecord : NewRefreshToken = {
      id: refreshTokenId,
      userId: createdUser.id,
      revoked: false,
      userAgent: req.headers['user-agent'] || 'unknown',
      ipAddress: req.ip || 'unknown',
      expiresAt: refreshTokenExpiresIn,
    }

    await db.insert(refreshTokens).values(refreshTokenRecord);

    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 30 * 24 * 60 * 60 * 1000,
    });

    res.setHeader("Cache-Control", "no-store");

    res.status(201).json({
      accessToken,
      user: { id: createdUser.id, penname, email },
      recoveryFile: {
        name: `${penname}-recovery.dat`,
        data: fileBase64,
        mime: "application/octet-stream",
      },
    });
  } catch (error) {
    if (
      error &&
      typeof error === "object" &&
      "cause" in error &&
      error.cause &&
      typeof error.cause === "object" &&
      "code" in error.cause &&
      error.cause.code === "23505"
    ) {
      return next(
        new ApiError(
          "An account with this email or pen name already exists.",
          409
        )
      );
    }
    next(error);
  }
}

export async function login(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { email, password, rememberMe = false } = req.body;

    const user: User = await db
      .select()
      .from(usersTable)
      .where(eq(usersTable.email, email))
      .limit(1)
      .then((r) => r[0]);

    if (!user) {
      throw new ApiError("Invalid email or password", 401);
    }

    const isPasswordValid = verifyPassword(password, user.salt, user.hash);

    if (!isPasswordValid) {
      throw new ApiError("Invalid email or password", 401);
    }

    const accessToken = signAccessToken(user.id);
    const [refreshToken, refreshTokenId, refreshTokenExpiresIn] = signRefreshToken(user.id, rememberMe);

    const refreshTokenRecord : NewRefreshToken = {
      id: refreshTokenId,
      userId: user.id,
      revoked: false, 
      userAgent: req.headers['user-agent'] || 'unknown',
      ipAddress: req.ip || 'unknown',
      expiresAt: refreshTokenExpiresIn,
    }

    await db.insert(refreshTokens).values(refreshTokenRecord);

    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: rememberMe ? 30 * 24 * 60 * 60 * 1000 : undefined,
    });

    res.status(200).json({
      accessToken,
      user: {
        id: user.id,
        penname: user.penname,
        email: user.email,
      },
    });
  } catch (error) {
    next(error);
  }
}

export async function forgotPassword(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { email, password, recoveryToken } = req.body;

    const user: User = await db
      .select()
      .from(usersTable)
      .where(eq(usersTable.email, email))
      .limit(1)
      .then((r) => r[0]);

    if (!user) {
      throw new ApiError("Invalid email or recovery token", 401);
    }
    const isValidToken = verifyRecoveryHash(recoveryToken, user.recoveryKey);

    if (!isValidToken) {
      throw new ApiError("Invalid email or recovery token", 401);
    }

    const [newSalt, newHash] = hashPassword(password);

    const [newRecoveryKey, newRecoveryHash] = generateRecoveryHash();

    const fileBase64 = Buffer.from(newRecoveryKey, "utf-8").toString("base64");

    const response = await db
      .update(usersTable)
      .set({
        salt: newSalt,
        hash: newHash,
        recoveryKey: newRecoveryHash,
        updatedAt: new Date(),
      })
      .where(eq(usersTable.id, user.id));

    await db.update(refreshTokens).set({ revoked: true }).where(eq(refreshTokens.userId, user.id));

    res.status(200).json({
      message: "Password reset successful",
      recoveryFile: {
        name: `${user.penname}-recovery.dat`,
        data: fileBase64,
        mime: "application/octet-stream",
      },
    });
  } catch (error) {
    next(error);
  }
}

export async function resetPassword(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const id = req.user;
    if (!id) {
      throw new ApiError("Unauthorized", 401);
    }
    const { currentPassword, newPassword } = req.body;

    const user: User = await db
      .select()
      .from(usersTable)
      .where(eq(usersTable.id, id))
      .limit(1)
      .then((r) => r[0]);

    if (!user) {
      throw new ApiError("User not found", 404);
    }

    const isPasswordValid = verifyPassword(
      currentPassword,
      user.salt,
      user.hash
    );

    if (!isPasswordValid) {
      throw new ApiError("Current password is incorrect", 401);
    }

    const [newSalt, newHash] = hashPassword(newPassword);

    const response = await db
      .update(usersTable)
      .set({ salt: newSalt, hash: newHash, updatedAt: new Date() })
      .where(eq(usersTable.id, id));

    await db.update(refreshTokens).set({ revoked: true }).where(eq(refreshTokens.userId, id));

    res.status(200).json({ message: "Password reset successful" });
  } catch (error) {
    next(error);
  }
}

export async function update(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const id = req.user;
    if (!id) {
      throw new ApiError("Unauthorized", 401);
    }
    const { penname, email } = req.body;

    const response = await db
      .update(usersTable)
      .set({ penname, email, updatedAt: new Date() })
      .where(eq(usersTable.id, id));
    res.status(200).json({ message: "User updated successfully" });
  } catch (error) {
    next(error);
  }
}

export async function logout(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const token = req.cookies.refreshToken;

    if (token) {
      try {
        const payload = verifyRefreshToken(token) as { id: number; jti: string };
        await db.update(refreshTokens).set({ revoked: true }).where(eq(refreshTokens.id, payload.jti));
      } catch (e) {
        // invalid token, nothing to revoke
      }
    } else if (req.user) {
      await db.update(refreshTokens).set({ revoked: true }).where(eq(refreshTokens.userId, req.user));
    }

    res.clearCookie("refreshToken", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
    });
    res.status(200).json({ message: "Logged out successfully" });
  } catch (error) {
    next(error);
  }
}

export async function delete_me(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const id = req.user;
    if (!id) {
      throw new ApiError("Unauthorized", 401);
    }
    const response = await db.delete(usersTable).where(eq(usersTable.id, id));

    await db.delete(refreshTokens).where(eq(refreshTokens.userId, id));

    res.clearCookie("refreshToken", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
    });
    res.clearCookie("viewedPosts", {
      httpOnly: true,
    });
    res.status(200).json({ message: "User deleted successfully" });
  } catch (error) {
    next(error);
  }
}
