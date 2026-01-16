import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';
import { ENV } from '../config/env.js';

export const signAccessToken = (userId: number) =>
  jwt.sign({
    id: userId,
    jti: uuidv4(),
  }, ENV.ACCESS_TOKEN_SECRET, {
    expiresIn: '15m',
    algorithm: 'HS256',
    issuer: 'the-archive',
  });

export const signRefreshToken = (userId: number, rememberMe: boolean) : [string, string, Date] => {
  const jti = uuidv4();
  const token = jwt.sign({
    id: userId,
    jti,
    remember: rememberMe,
  }, ENV.REFRESH_TOKEN_SECRET, {
    expiresIn: rememberMe ? '30d' : '7d',
    algorithm: 'HS256',
    issuer: 'the-archive',
  });
  const expiresIn = new Date();
  if (rememberMe) {
    expiresIn.setDate(expiresIn.getDate() + 30);
  } else {
    expiresIn.setDate(expiresIn.getDate() + 7);
  }
  return [token, jti, expiresIn];
}

export const verifyAccessToken = (token: string) =>
  jwt.verify(token, ENV.ACCESS_TOKEN_SECRET, {
    algorithms: ['HS256'],
    issuer: 'the-archive',
  });

export const verifyRefreshToken = (token: string) =>
  jwt.verify(token, ENV.REFRESH_TOKEN_SECRET, {
    algorithms: ['HS256'],
    issuer: 'the-archive',
  });