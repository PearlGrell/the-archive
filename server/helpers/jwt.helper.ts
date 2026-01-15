import jwt from 'jsonwebtoken';
import { ENV } from '../config/env.js';

export const signAccessToken = (userId: number) =>
  jwt.sign({ id: userId }, ENV.ACCESS_TOKEN_SECRET, {
    expiresIn: '15m',
  });

export const signRefreshToken = (userId: number, rememberMe: boolean) =>
  jwt.sign({ id: userId }, ENV.REFRESH_TOKEN_SECRET, {
    expiresIn: rememberMe ? '30d' : '1d',
  });

export const verifyAccessToken = (token: string) =>
  jwt.verify(token, ENV.ACCESS_TOKEN_SECRET);

export const verifyRefreshToken = (token: string) =>
  jwt.verify(token, ENV.REFRESH_TOKEN_SECRET);