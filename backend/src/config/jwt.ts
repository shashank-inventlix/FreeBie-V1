import config from './app';

export const jwtConfig = {
  accessToken: {
    secret: config.jwt.accessTokenSecret,
    expiresIn: config.jwt.accessTokenExpires,
  },
  refreshToken: {
    secret: config.jwt.refreshTokenSecret,
    expiresIn: config.jwt.refreshTokenExpires,
  },
  resetToken: {
    secret: config.jwt.resetTokenSecret,
    expiresIn: '15m', // Defined as 15 minutes by prompt security requirements
  },
};

export default jwtConfig;
