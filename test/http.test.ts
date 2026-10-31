import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { mockDeep, mockFn } from 'vitest-mock-extended';
import type { Client } from 'discord.js';
import { startWebServer } from '../src/http.js';

describe('http.ts', () => {
    let mockClient: Client;
    let mockUsersManager: any;
    let server: any;

    beforeEach(() => {
        vi.clearAllMocks();
        mockClient = mockDeep<Client>();
        mockUsersManager = mockDeep({
            beginSession: mockFn().mockReturnValue({
                getUser: mockFn().mockReturnValue({
                    getForumId: mockFn().mockReturnValue(null),
                    setForumId: mockFn()
                }),
                endSession: mockFn()
            })
        });
    });

    afterEach(async () => {
        if (server) {
            try {
                await new Promise((resolve) => server.close(resolve));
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

    it('should start web server without errors', async () => {
        server = await startWebServer(mockUsersManager, mockClient);
        expect(server).toBeDefined();
    });

    it('should handle server start errors', async () => {
        const mockError = new Error('Port already in use');
        
        // Remplacer l'implémentation de listen pour qu'elle rejette
        const fastify = await import('fastify');
        const mockFastify = fastify.default();
        mockFastify.listen.mockRejectedValueOnce(mockError);
        
        // Mock process.exit to avoid actually exiting
        const mockExit = vi.spyOn(process, 'exit').mockImplementation(() => {});

        try {
            await startWebServer(mockUsersManager, mockClient);
        }
        catch {
            // Expected to fail
        }

        expect(mockExit).toHaveBeenCalledWith(1);
        mockExit.mockRestore();
    });

    it('should decorate request with usersManager and discordClient', async () => {
        await startWebServer(mockUsersManager, mockClient);

        const fastify = await import('fastify');
        const mockFastify = fastify.default();
        
        expect(mockFastify.decorateRequest).toHaveBeenCalledWith('usersManager', expect.any(Object));
        expect(mockFastify.decorateRequest).toHaveBeenCalledWith('discordClient', expect.any(Object));
    });
});
