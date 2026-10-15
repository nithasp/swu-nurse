import { makeExecutableSchema } from '@graphql-tools/schema';
import { altairExpress } from 'altair-express-middleware';
import { Request, RequestHandler } from 'express';
import { createHandler } from 'graphql-http/lib/use/express';
import helmet from 'helmet';
import { tokenService } from '../services';
import { AuthUser } from '../types/auth.types';
import { bearerToken, requestSource } from '../utils/request';
import { resolvers } from './resolvers';
import { typeDefs } from './typeDefs';

export const schema = makeExecutableSchema({ typeDefs, resolvers });

async function userFromRequest(req: Request): Promise<AuthUser | null> {
  const token = bearerToken(req.headers.authorization);
  if (!token) return null;
  try {
    return await tokenService.authenticate(token);
  } catch {
    return null;
  }
}

// Same JWT as the REST API: send `Authorization: Bearer <token>` with every GraphQL request.
export const graphqlHandler: RequestHandler = createHandler({
  schema,
  context: async (req) => ({ user: await userFromRequest(req.raw), source: requestSource(req.raw) }),
});

const INITIAL_QUERY = `# 1. Run the demoLogin mutation (or login) and copy the token.
# 2. Put it in the headers panel: { "Authorization": "Bearer <token>" }
# 3. Run the queries below.

mutation DemoLogin {
  demoLogin {
    token
    profile { firstname lastname roleName }
  }
}

query Overview {
  me { firstname lastname email roleName }
  personnelList(page: { offset: 0, max: 5 }) {
    total
    personnels { id fullname agency position }
  }
  dashboardPersonnelAgency
}
`;

// Altair ships its own inline scripts and styles, so the page gets a relaxed policy of its own.
export const altairCsp = helmet.contentSecurityPolicy({
  useDefaults: false,
  directives: {
    defaultSrc: ["'self'"],
    scriptSrc: ["'self'", "'unsafe-inline'", "'unsafe-eval'", 'blob:'],
    styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
    fontSrc: ["'self'", 'data:', 'https://fonts.gstatic.com'],
    imgSrc: ["'self'", 'data:', 'blob:'],
    connectSrc: ["'self'", 'ws:', 'wss:'],
    workerSrc: ["'self'", 'blob:'],
    objectSrc: ["'none'"],
    baseUri: ["'self'"],
  },
});

export const altairHandler = altairExpress({
  endpointURL: '/graphql',
  initialQuery: INITIAL_QUERY,
  initialHeaders: { Authorization: 'Bearer <paste the token from demoLogin here>' },
  initialName: 'SWU Nurse API',
});
