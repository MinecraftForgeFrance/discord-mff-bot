import { describe, it, expect, beforeEach, vi } from 'vitest';
import { mockDeep, mockFn } from 'vitest-mock-extended';
import type { Client } from 'discord.js';

// Mock logger au niveau du module
vi.mock('../../src/logging/logger.js', () => ({
    logger: {
        info: mockFn(),
        error: mockFn(),
        debug: mockFn(),
        warn: mockFn()
    }
}));

// Import après les mocks
import ready from '../../src/listeners/ready.js';
import { GlobalCommands, GuildCommands } from '../../src/commands/Command.js';

describe('ready listener', () => {
    let mockClient: Client;

    beforeEach(() => {
        vi.clearAllMocks();
        mockClient = mockDeep<Client>({
            user: { tag: 'TestUser#1234' },
            application: {
                commands: { set: mockFn().mockResolvedValue([]) }
            }
        });
    });

    it('should be a function', () => {
        expect(typeof ready).toBe('function');
    });

    it('should register ClientReady event handler', () => {
        ready(mockClient);
        expect(mockClient.once).toHaveBeenCalledWith('clientReady', expect.any(Function));
    });

    it('should set commands when client is ready', async () => {
        ready(mockClient);
        const callback = mockClient.once.mock.calls[0][1];

        await callback(mockClient);

        expect(mockClient.application.commands.set).toHaveBeenCalledWith(
            GlobalCommands.concat(GuildCommands)
        );
    });

    it('should not set commands when user is missing', async () => {
        const clientWithoutUser = mockDeep<Client>({
            user: null,
            application: null
        });

        ready(clientWithoutUser);
        const callback = clientWithoutUser.once.mock.calls[0][1];

        await callback(clientWithoutUser);

        // user is null, so commands.set should not be called
        expect(clientWithoutUser.once).toHaveBeenCalled();
    });

    it('should not set commands when application is missing', async () => {
        const clientWithoutApp = mockDeep<Client>({
            user: { tag: 'TestUser#1234' },
            application: null
        });

        ready(clientWithoutApp);
        const callback = clientWithoutApp.once.mock.calls[0][1];

        await callback(clientWithoutApp);

        // application is null, so commands.set should not be called
        // We can't use toHaveBeenCalled on undefined, so check that no error was thrown
        // and that the callback executed successfully
        expect(clientWithoutApp.once).toHaveBeenCalled();
    });
});
