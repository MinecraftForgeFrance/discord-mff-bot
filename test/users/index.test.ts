import { describe, it, expect } from 'vitest';
import { usersManager, UsersManager, DiscAccess } from '../../src/users/index.js';

describe('Users index', () => {
    it('should export usersManager', () => {
        expect(usersManager).toBeDefined();
    });

    it('should export UsersManager class', () => {
        expect(UsersManager).toBeDefined();
        expect(typeof UsersManager).toBe('function');
    });

    it('should export DiscAccess class', () => {
        expect(DiscAccess).toBeDefined();
        expect(typeof DiscAccess).toBe('function');
    });

    it('should have usersManager as instance of UsersManager', () => {
        expect(usersManager).toBeInstanceOf(UsersManager);
    });

    it('should have beginSession method', () => {
        expect(usersManager).toHaveProperty('beginSession');
        expect(typeof usersManager.beginSession).toBe('function');
    });

    it('should have endSession method', () => {
        expect(usersManager).toHaveProperty('endSession');
        expect(typeof usersManager.endSession).toBe('function');
    });
});
