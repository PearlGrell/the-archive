import jwt from 'jsonwebtoken';
import { ENV } from '../config/env';

export const signAccessToken = (userId) =>
  jwt.sign({ id: userId }, ENV.ACCESS_TOKEN_SECRET, {
    expiresIn: '15m',
  });

export const signRefreshToken = (userId, rememberMe) =>
  jwt.sign({ id: userId }, ENV.REFRESH_TOKEN_SECRET, {
    expiresIn: rememberMe ? '30d' : '1d',
  });

export const verifyAccessToken = (token) =>
  jwt.verify(token, ENV.ACCESS_TOKEN_SECRET);

export const verifyRefreshToken = (token) =>
  jwt.verify(token, ENV.REFRESH_TOKEN_SECRET);