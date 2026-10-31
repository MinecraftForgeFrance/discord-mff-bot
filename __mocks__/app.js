// Mock for app.js to prevent side effects during testing
import { vi } from 'vitest';

export const logger = {
    info: vi.fn(),
    error: vi.fn(),
    warn: vi.fn(),
    debug: vi.fn(),
    level: 'info'
};

export const client = {
    on: vi.fn(),
    once: vi.fn(),
    login: vi.fn().mockResolvedValue(undefined),
    guilds: {
        cache: {
            first: vi.fn()
        },
        fetch: vi.fn()
    }
};

export const usersManager = {
    beginSession: vi.fn(),
    endSession: vi.fn()
};
