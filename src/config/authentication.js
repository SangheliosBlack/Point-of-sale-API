import { Strategy as LocalStrategy } from 'passport-local';
import { Strategy as JwtStrategy } from 'passport-jwt';
import {HeaderAPIKeyStrategy} from 'passport-headerapikey';
import { ExtractJwt as ExtractJWT} from 'passport-jwt';
import passport from 'passport';

import getTokenHeader from '../utils/headerUtil.js';
import authConfig from './jwtConfig.js';
import { User } from "../models/index.js";

const getUser = async (id) => {

  return await User.findById(id);

};

passport.use(
  'login',
  new LocalStrategy(
    {
      usernameField: 'identifier',
      passwordField: 'password',
    },
    async (identifier, password, done) => {
      try {
        const normalizedIdentifier = identifier.trim();
        const user = await User.findOne({
          $or: [
            { email: normalizedIdentifier.toLowerCase() },
            { phone: normalizedIdentifier },
          ],
        });

        if (!user) {
          return done(null, false, {
            message: 'Usuario y/o contraseña incorrecta'
          });
        }

        const validate = await user.validatePassword(password);

        if (!validate) {
          return done(null, false, {
            message: 'Usuario y/o contraseña incorrecta'
          });
        }

        user.last_login_date = Date.now();

        user.online = true;

        await user.save();

        return done(null, user, { message: 'Inicio exitoso' });
      } catch (error) {
        return done(error);
      }
    }
  )
);

const jwtOptions = {
  secretOrKey: `${authConfig.secret}`,
  jwtFromRequest: ExtractJWT.fromAuthHeaderAsBearerToken(),
  passReqToCallback: true,
};

passport.use(
  new JwtStrategy(
    jwtOptions,
    async (req, jwt_payload, done) => {

      try {

        const token = getTokenHeader(req);
        if (!token) {
          return done(null, false, {
            message: 'No se encontró un token válido',
          });
        }

        const user = await getUser(jwt_payload.sub);

        if (!user) {
          return done(null, false, {
            message: 'Token inválido',
          });
        }

        return done(null, user);
      } catch (error) {

        console.error('Error al procesar el JWT:', error);

        done(error, false);
      }
    }
  )
);

passport.use(
  new HeaderAPIKeyStrategy(
    { header: 'Authorization', prefix: 'API-Key ' },
    false,
    async function (apikey, done) {
      try {
        console.log('REVISION APIKEY');
        return done(null, {});
      } catch (err) {
        return done(err);
      }
    }
  )
);

passport.serializeUser(function (user, done) {
  done(null, user);
});

passport.deserializeUser(function (user, done) {
  done(null, user);
});
