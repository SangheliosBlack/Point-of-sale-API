import jwt from "jsonwebtoken";
import crypto from 'crypto';

import RefreshToken  from "../models/refreshToken.js";

const generarJWT = async (id,familyId) => {

  const payload = {
    sub: id,
    type: 'access',
    familyId: familyId
  };

  return new Promise((resolve, reject) => {

    jwt.sign(
      payload,
      process.env.JWT_KEY,
      {
        expiresIn: "15m",
        issuer: process.env.JWT_ISSUER,
        audience: JSON.parse(process.env.JWT_AUDIENCE),
        ///notBefore: '1s',
      },
      (err, token) => {

        if (err) {

          reject('No se pudo generar el JWT');

        } else {

          resolve(token);

        }

      }
    );
  });
};

const generarRefreshToken = async (userId, deviceInfo, ip,familyId) => {

  const jti = crypto.randomUUID();

  const tokenHash = crypto.createHash('sha256').update(jti).digest('hex');

  const expiresAt = new Date(Date.now() + 1000 * 60 * 60 * 24 * 30);

  await RefreshToken.create({
    userId,
    tokenHash: tokenHash,
    familyId: familyId,
    expiresAt,
    device: deviceInfo.device,
    deviceRaw: deviceInfo.deviceRaw,
    deviceType: deviceInfo.deviceType,
    ip
  });

  const payload = {
    sub: userId,
    jti: jti,
    type: 'refresh'
  };

  return jwt.sign(
    payload, process.env.JWT_REFRESH_SECRET, {
    expiresIn: '30d',
    issuer: process.env.JWT_ISSUER,
    audience: JSON.parse(process.env.JWT_AUDIENCE),
  });

};

const comprobarJWT = (token = '')=>{

  try{

    const decoded = jwt.verify(token, process.env.JWT_KEY, {
      issuer: process.env.JWT_ISSUER,
      audience: JSON.parse(process.env.JWT_AUDIENCE || '[]')
    });

    return [true, decoded.sub || decoded.id, decoded];

  }catch(error){
    console.log('[JWT] Error verifying token:', error.message);
    return [false,null];

  }

}

export default { generarJWT, generarRefreshToken, comprobarJWT };
