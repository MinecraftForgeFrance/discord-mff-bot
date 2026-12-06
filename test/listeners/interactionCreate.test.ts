import { describe, it, expect, beforeEach, vi } from 'vitest';
import { mockDeep, mockFn } from 'vitest-mock-extended';
import type { Client, Interaction, CacheType, ChatInputCommandInteraction } from 'discord.js';

// Mock logger
vi.mock('../../src/logging/logger.js', () => ({
    logger: {
        info: mockFn(),
        error: mockFn(),
        debug: mockFn(),
        warn: mockFn()
    }
}));

// Mock les commandes avec une commande ping
vi.mock('../../src/commands/Command.js', () => ({
    GlobalCommands: [
        {
            name: 'ping',
            description: 'Ping command',
            run: mockFn().mockResolvedValue(undefined)
        }
    ],
    GuildCommands: [],
    handleCommand: mockFn().mockResolvedValue(undefined)
}));

// Import après les mocks
import interactionCreate from '../../src/listeners/interactionCreate.js';

describe('interactionCreate listener', () => {
    let mockClient: Client;

    beforeEach(() => {
        vi.clearAllMocks();
        mockClient = mockDeep<Client>();
    });

    it('should be a function', () => {
        expect(typeof interactionCreate).toBe('function');
    });

    it('should register InteractionCreate event handler', () => {
        interactionCreate(mockClient);
        expect(mockClient.on).toHaveBeenCalledWith('interactionCreate', expect.any(Function));
    });

    it('should have registered callback that can be called', () => {
        interactionCreate(mockClient);
        const callback = mockClient.on.mock.calls[0][1];
        expect(typeof callback).toBe('function');
    });

    describe('callback behavior', () => {
        let callback: (interaction: Interaction<CacheType>) => Promise<void>;

        beforeEach(() => {
            interactionCreate(mockClient);
            callback = mockClient.on.mock.calls[0][1];
        });

        it('should handle chat input commands via callback without throwing', async () => {
            const mockChatInteraction = mockDeep<ChatInputCommandInteraction>({
                isChatInputCommand: mockFn().mockReturnValue(true),
                isButton: mockFn().mockReturnValue(false),
                commandName: 'ping',
                replied: false,
                deferred: false,
                reply: mockFn().mockResolvedValue(undefined),
                guild: null
            });

            await callback(mockChatInteraction);

            // Should not throw
            expect(true).toBe(true);
        });

        it('should ignore non-command interactions via callback', async () => {
            const mockNonCommandInteraction = mockDeep<Interaction<CacheType>>({
                isChatInputCommand: mockFn().mockReturnValue(false),
                isButton: mockFn().mockReturnValue(false),
                replied: false,
                deferred: false,
                reply: mockFn().mockResolvedValue(undefined)
            });

            await callback(mockNonCommandInteraction);

            expect(mockNonCommandInteraction.reply).not.toHaveBeenCalled();
        });

        it('should handle command not found via callback', async () => {
            const mockChatInteraction = mockDeep<ChatInputCommandInteraction>({
                isChatInputCommand: mockFn().mockReturnValue(true),
                isButton: mockFn().mockReturnValue(false),
                commandName: 'nonexistent',
                replied: false,
                deferred: false,
                reply: mockFn().mockResolvedValue(undefined)
            });

            await callback(mockChatInteraction);

            // Command not found should log error but not throw
            expect(mockChatInteraction.reply).not.toHaveBeenCalled();
        });

        it('should not throw on already replied interactions', async () => {
            const mockChatInteraction = mockDeep<ChatInputCommandInteraction>({
                isChatInputCommand: mockFn().mockReturnValue(true),
                isButton: mockFn().mockReturnValue(false),
                commandName: 'ping',
                replied: true,
                deferred: false,
                reply: mockFn().mockResolvedValue(undefined),
                followUp: mockFn().mockResolvedValue(undefined),
                guild: null
            });

            await callback(mockChatInteraction);

            // Should not call reply if already replied
            expect(mockChatInteraction.reply).not.toHaveBeenCalled();
        });

        it('should not throw on already deferred interactions', async () => {
            const mockChatInteraction = mockDeep<ChatInputCommandInteraction>({
                isChatInputCommand: mockFn().mockReturnValue(true),
                isButton: mockFn().mockReturnValue(false),
                commandName: 'ping',
                replied: false,
                deferred: true,
                reply: mockFn().mockResolvedValue(undefined),
                followUp: mockFn().mockResolvedValue(undefined),
                guild: null
            });

            await callback(mockChatInteraction);

            // Should not call reply if already deferred
            expect(mockChatInteraction.reply).not.toHaveBeenCalled();
        });
    });
});
