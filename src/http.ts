import Fastify, { type FastifyRequest, type FastifyInstance } from 'fastify';
import { type DecodedTokenFromForum, decodeRegistrationToken, validateUserRegistration } from './util/registration.js';
import type { UsersManager } from './users/UsersManager.js';
import type { Client } from 'discord.js';

// Type override
declare module 'fastify' {
  interface FastifyRequest {
    usersManager: UsersManager;
    discordClient: Client;
  }
}

const schema = {
  body: {
    type: 'object',
    required: ['token'],
    properties: {
      token: { type: 'string' },
    }
  }
};

// Fonction pour configurer les routes - prend l'instance fastify déjà configurée
export function registerRoutes(fastify: FastifyInstance) {
  fastify.post('/registration/callback', { schema }, async (req: FastifyRequest<{ Body: { token: string } }>, reply) => {
    const token = req.body.token;
    const querySession = req.usersManager.beginSession();
    let payload: DecodedTokenFromForum | undefined;
    try {
      payload = decodeRegistrationToken(token);
      const sender = querySession.getUser(payload.id);
      if (sender.getForumId() !== null) {
        req.usersManager.endSession(querySession);
        reply.status(200).send({ code: 1, message: 'User already registered' });
      }
      else {
        sender.setForumId(payload.forumUid);
        req.usersManager.endSession(querySession);
        await validateUserRegistration(payload, req.discordClient);
        reply.status(200).send({ code: 0, message: 'User registered successfully' });
      }
    }
    catch (error) {
      fastify.log.error(`Registration of user ${payload?.displayName ?? 'invalid token'} failed, ${error}`);
      req.usersManager.endSession(querySession);
      reply.status(500).send({ code: -1, message: 'Internal server error', error });
    }
  });
}

export async function startWebServer(usersManager: UsersManager, client: Client) {
  const fastify = Fastify({
    logger: true
  });

  // Ajouter les décorateurs AVANT les routes
  fastify.decorateRequest('usersManager', {
    getter() {
      return usersManager;
    }
  });
  fastify.decorateRequest('discordClient', {
    getter() {
      return client;
    }
  });

  // Enregistrer les routes
  registerRoutes(fastify);

  // Démarrer le serveur
  try {
    await fastify.listen({
      host: '::',
      port: 3000
    });
    return fastify;
  }
  catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
}
