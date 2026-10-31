import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
// import { mockDeep, mockFn } from 'vitest-mock-extended';
// import type { Client } from 'discord.js';

// Mock au niveau du module
vi.mock('../src/logging/LogOptions.js', () => ({
    options: {}
}));

// Import après les mocks
import { initializeBot, loggerInstance, clientInstance, usersManagerInstance } from '../src/app.js';

describe('app.ts', () => {
    let originalProcessArgv: string[];

    beforeEach(() => {
        vi.clearAllMocks();
        originalProcessArgv = process.argv;
    });

    afterEach(() => {
        process.argv = originalProcessArgv;
    });

    it('should export initializeBot function', () => {
        expect(typeof initializeBot).toBe('function');
    });

    it('should export loggerInstance with correct methods', () => {
        expect(loggerInstance).toBeDefined();
        expect(loggerInstance).toHaveProperty('info');
        expect(loggerInstance).toHaveProperty('error');
        expect(loggerInstance).toHaveProperty('debug');
        expect(loggerInstance).toHaveProperty('warn');
    });

    it('should export clientInstance', () => {
        expect(clientInstance).toBeDefined();
        expect(clientInstance).toHaveProperty('login');
        expect(clientInstance).toHaveProperty('on');
        expect(clientInstance).toHaveProperty('once');
    });

    it('should export usersManagerInstance', () => {
        expect(usersManagerInstance).toBeDefined();
        expect(usersManagerInstance).toHaveProperty('beginSession');
        expect(usersManagerInstance).toHaveProperty('endSession');
    });

    it('should have loggerInstance as default logger', async () => {
        // Ces exports sont créés au niveau du module dans app.ts
        // On vérifie simplement qu'ils existent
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
