import { describe, it, expect } from 'vitest';
import { client } from '../../src/discord/client.js';

describe('Discord Client', () => {
    it('should export client instance', () => {
        expect(client).toBeDefined();
    });

    it('should be a Client instance', () => {
        // Client est mocké dans setup.ts
        expect(client).toHaveProperty('login');
        expect(client).toHaveProperty('on');
        expect(client).toHaveProperty('once');
    });

    it('should have login method', () => {
        expect(typeof client.login).toBe('function');
    });

    it('should have on method', () => {
        expect(typeof client.on).toBe('function');
    });

    it('should have once method', () => {
        expect(typeof client.once).toBe('function');
    });
});
