import jwt, { Secret, SignOptions } from 'jsonwebtoken';

export const generateToken = (
  payload: { id: string; email: string; role: string; isPayment: boolean },
  secret: Secret,
  expiresIn: number | `${number}${'s' | 'm' | 'h' | 'd'}`,
) => {
  const signOptions: SignOptions = {
    algorithm: 'HS256',
    expiresIn,
  };

  const token = jwt.sign(payload, secret, signOptions);
  return token;
};