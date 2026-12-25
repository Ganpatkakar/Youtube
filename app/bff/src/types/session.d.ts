import 'express-session';

export interface SessionUser {
  sub: string;
  email: string | undefined;
  name: string | undefined;
  picture?: string;
}

declare module 'express-session' {
  interface SessionData {
    user?: SessionUser;
    oauthState?: string;
  }
}