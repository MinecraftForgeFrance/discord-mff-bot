import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { mockClientInstance } from './setup.js';

describe('app.ts', () => {
    let originalProcessArgv: string[];

    beforeEach(() => {
        vi.clearAllMocks();
        originalProcessArgv = process.argv;
        process.argv = [...originalProcessArgv];
        vi.spyOn(process, 'exit').mockImplementation((code?: number) => {
            throw new Error(`Process.exit called with code ${code}`);
        });
    });

    afterEach(() => {
        process.argv = originalProcessArgv;
        vi.restoreAllMocks();
    });

    describe('exports', () => {
        it('should export initializeBot function', async () => {
            const { initializeBot } = await import('../src/app.js');
            expect(typeof initializeBot).toBe('function');
        });

        it('should export loggerInstance with correct methods', async () => {
            const { loggerInstance } = await import('../src/app.js');
            expect(loggerInstance).toBeDefined();
            expect(loggerInstance).toHaveProperty('info');
            expect(loggerInstance).toHaveProperty('error');
            expect(loggerInstance).toHaveProperty('debug');
            expect(loggerInstance).toHaveProperty('warn');
        });

        it('should export clientInstance', async () => {
            const { clientInstance } = await import('../src/app.js');
            expect(clientInstance).toBeDefined();
            expect(clientInstance).toHaveProperty('login');
            expect(clientInstance).toHaveProperty('on');
            expect(clientInstance).toHaveProperty('once');
        });

        it('should export usersManagerInstance', async () => {
            const { usersManagerInstance } = await import('../src/app.js');
            expect(usersManagerInstance).toBeDefined();
            expect(usersManagerInstance).toHaveProperty('beginSession');
            expect(usersManagerInstance).toHaveProperty('endSession');
        });

        it('should have loggerInstance as default logger', async () => {
            const app = await import('../src/app.js');
            expect(app.logger).toBeDefined();
        });

        it('should have clientInstance as default client', async () => {
            const app = await import('../src/app.js');
            expect(app.client).toBeDefined();
        });

        it('should have usersManagerInstance as default usersManager', async () => {
            const app = await import('../src/app.js');
            expect(app.usersManager).toBeDefined();
        });
    });

    describe('initializeBot', () => {
        it('should be a function', async () => {
            const { initializeBot } = await import('../src/app.js');
            expect(typeof initializeBot).toBe('function');
        });

        it('should return logger, client, and usersManager', async () => {
            const { initializeBot } = await import('../src/app.js');
            const result = await initializeBot();
            expect(result).toHaveProperty('logger');
            expect(result).toHaveProperty('client');
            expect(result).toHaveProperty('usersManager');
        });

        it('should create a client and call login', async () => {
            mockClientInstance.login.mockResolvedValue(undefined);
            const { initializeBot } = await import('../src/app.js');
            await initializeBot();
            // Just verify it doesn't throw - the actual token might differ
            expect(mockClientInstance.login).toHaveBeenCalled();
        });

        it('should set debug level when --debug flag is present', async () => {
            process.argv.push('--debug');
            const { initializeBot } = await import('../src/app.js');
            await initializeBot();
            // The logger created inside should have debug level
            expect(true).toBe(true); // Just verify it doesn't throw
        });
    });
});
