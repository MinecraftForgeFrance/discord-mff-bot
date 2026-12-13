import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { mockDeep, mockFn } from 'vitest-mock-extended';
import type { Client } from 'discord.js';
import type { UsersManager } from '../src/users/UsersManager.js';
import Fastify, { FastifyInstance } from 'fastify';
import { registerRoutes, startWebServer } from '../src/http.js';

vi.unmock('fastify');

describe('http.ts', () => {
    let fastify: FastifyInstance;
    let mockClient: Client;
    let mockUsersManager: any;
    let mockSession: any;
    let mockUser: any;

    beforeEach(() => {
        vi.clearAllMocks();
        vi.restoreAllMocks();

        fastify = Fastify({ logger: true });

        mockClient = mockDeep<Client>();
        mockSession = mockDeep({
            getUser: mockFn(),
            endSession: mockFn()
        });
        mockUser = mockDeep({
            getForumId: mockFn(),
            setForumId: mockFn()
        });

        mockUsersManager = mockDeep<UsersManager>({
            beginSession: mockFn().mockReturnValue(mockSession),
            endSession: mockFn()
        });

        // Ajouter les décorateurs AVANT les routes
        fastify.decorateRequest('usersManager', {
            getter() { return mockUsersManager; }
        });
        fastify.decorateRequest('discordClient', {
            getter() { return mockClient; }
        });

        // Enregistrer LES VRAIES ROUTES
        registerRoutes(fastify);

        // Configurer mocks par défaut
        mockSession.getUser.mockReturnValue(mockUser);
        mockUser.getForumId.mockReturnValue(null);
    });

    afterEach(async () => {
        if (fastify) {
            try {
                await fastify.close();
            }
            catch {
                // Ignore errors during cleanup
            }
        }
        vi.restoreAllMocks();
    });

    it('should export startWebServer function', () => {
        expect(typeof startWebServer).toBe('function');
    });

    it('should export registerRoutes function', () => {
        expect(typeof registerRoutes).toBe('function');
    });

    it('should start web server without errors', async () => {
        // Mock listen pour éviter les conflits de port
        const mockFastify = Fastify({ logger: true });
        vi.spyOn(mockFastify, 'listen').mockResolvedValue(undefined);
        vi.spyOn(mockFastify, 'decorateRequest');

        const server = await startWebServer(mockUsersManager, mockClient);
        expect(server).toBeDefined();
        
        await mockFastify.close();
    });

    it('should handle server start errors by calling process.exit', async () => {
        const mockError = new Error('Port already in use');
        const mockExit = vi.spyOn(process, 'exit').mockImplementation(() => {});
        
        // Mock Fastify.prototype.listen globalement
        const FastifyModule = await import('fastify');
        const originalListen = FastifyModule.default.prototype.listen;
        FastifyModule.default.prototype.listen = vi.fn().mockRejectedValue(mockError);

        // Appeler startWebServer qui va créer une nouvelle instance Fastify
        // et appelle listen dessus, ce qui va échouer
        await startWebServer(mockUsersManager, mockClient);

        // Vérifier que process.exit a été appelé avec 1
        expect(mockExit).toHaveBeenCalledWith(1);
        
        // Restaurer
        FastifyModule.default.prototype.listen = originalListen;
        mockExit.mockRestore();
    });

    describe('POST /registration/callback', () => {
        let registrationModule: any;

        beforeEach(async () => {
            vi.clearAllMocks();

            registrationModule = await import('../src/util/registration.js');
            vi.spyOn(registrationModule, 'decodeRegistrationToken');
            vi.spyOn(registrationModule, 'validateUserRegistration');

            // Reset mocks
            mockSession.getUser.mockReturnValue(mockUser);
            mockUser.getForumId.mockReturnValue(null);
            mockUser.setForumId.mockReset();
            mockUsersManager.beginSession.mockReturnValue(mockSession);
            mockUsersManager.endSession.mockReset();
        });

        it('should register user successfully with valid token', async () => {
            const mockPayload = {
                id: 'user-123',
                displayName: 'TestUser',
                avatarUrl: 'https://avatar.url',
                forumUid: 456
            };
            registrationModule.decodeRegistrationToken.mockReturnValue(mockPayload);
            registrationModule.validateUserRegistration.mockResolvedValue(undefined);
            mockUser.getForumId.mockReturnValue(null);

            const response = await fastify.inject({
                method: 'POST',
                url: '/registration/callback',
                payload: { token: 'valid-token' }
            });

            expect(response.statusCode).toBe(200);
            expect(response.json()).toEqual({ code: 0, message: 'User registered successfully' });
            expect(mockUser.setForumId).toHaveBeenCalledWith(456);
            expect(registrationModule.validateUserRegistration).toHaveBeenCalledWith(mockPayload, mockClient);
            expect(mockUsersManager.endSession).toHaveBeenCalledWith(mockSession);
        });

        it('should return already registered for user with existing forumId', async () => {
            const mockPayload = {
                id: 'user-123',
                displayName: 'TestUser',
                avatarUrl: 'https://avatar.url',
                forumUid: 456
            };
            registrationModule.decodeRegistrationToken.mockReturnValue(mockPayload);

            mockUser.getForumId.mockReturnValue(789);

            const response = await fastify.inject({
                method: 'POST',
                url: '/registration/callback',
                payload: { token: 'valid-token' }
            });

            expect(response.statusCode).toBe(200);
            expect(response.json()).toEqual({ code: 1, message: 'User already registered' });
            expect(mockUser.setForumId).not.toHaveBeenCalled();
            expect(registrationModule.validateUserRegistration).not.toHaveBeenCalled();
            expect(mockUsersManager.endSession).toHaveBeenCalledWith(mockSession);
        });

        it('should return 500 error for invalid token', async () => {
            registrationModule.decodeRegistrationToken.mockImplementation(() => {
                throw new Error('Invalid token');
            });

            const response = await fastify.inject({
                method: 'POST',
                url: '/registration/callback',
                payload: { token: 'invalid-token' }
            });

            expect(response.statusCode).toBe(500);
            const body = response.json();
            expect(body.code).toBe(-1);
            expect(body.message).toBe('Internal server error');
            expect(body.error).toBeDefined();
            expect(mockUsersManager.endSession).toHaveBeenCalledWith(mockSession);
        });

        it('should return 500 error when validateUserRegistration fails', async () => {
            const mockPayload = {
                id: 'user-123',
                displayName: 'TestUser',
                avatarUrl: 'https://avatar.url',
                forumUid: 456
            };
            registrationModule.decodeRegistrationToken.mockReturnValue(mockPayload);
            registrationModule.validateUserRegistration.mockRejectedValue(new Error('Validation failed'));
            mockUser.getForumId.mockReturnValue(null);

            const response = await fastify.inject({
                method: 'POST',
                url: '/registration/callback',
                payload: { token: 'valid-token' }
            });

            expect(response.statusCode).toBe(500);
            const body = response.json();
            expect(body.code).toBe(-1);
            expect(body.message).toBe('Internal server error');
            expect(body.error).toBeDefined();
            expect(mockUser.setForumId).toHaveBeenCalledWith(456);
            expect(mockUsersManager.endSession).toHaveBeenCalledWith(mockSession);
        });

        it('should return 400 for missing token', async () => {
            const response = await fastify.inject({
                method: 'POST',
                url: '/registration/callback',
                payload: {}
            });

            expect(response.statusCode).toBe(400);
        });
    });
});
