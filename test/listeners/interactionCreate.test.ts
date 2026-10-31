import { describe, it, expect, beforeEach, vi } from 'vitest';
import { mockDeep, mockFn } from 'vitest-mock-extended';
import type { Client, Interaction, CacheType, ChatInputCommandInteraction } from 'discord.js';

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
import interactionCreate from '../../src/listeners/interactionCreate.js';
// import { GlobalCommands } from '../../src/commands/Command.js';

describe('interactionCreate listener', () => {
    let mockClient: Client;
    // let mockInteraction: Interaction<CacheType>;

    beforeEach(() => {
        vi.clearAllMocks();
        mockClient = mockDeep<Client>();
        // mockInteraction = mockDeep<Interaction<CacheType>>({
        //     isChatInputCommand: mockFn().mockReturnValue(true),
        //     isButton: mockFn().mockReturnValue(false),
        //     commandName: 'ping',
        //     replied: false,
        //     deferred: false,
        //     guild: { id: 'guild-123' },
        //     channelId: 'channel-123',
        //     reply: mockFn().mockResolvedValue(undefined),
        //     followUp: mockFn().mockResolvedValue(undefined)
        // });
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

    it('should handle chat input commands via callback', async () => {
        const mockChatInteraction = mockDeep<ChatInputCommandInteraction>({
            isChatInputCommand: mockFn().mockReturnValue(true),
            isButton: mockFn().mockReturnValue(false),
            commandName: 'ping',
            replied: false,
            deferred: false,
            reply: mockFn().mockResolvedValue(undefined)
        });

        interactionCreate(mockClient);
        const callback = mockClient.on.mock.calls[0][1];
        
        await callback(mockChatInteraction);
        
        // The callback should have processed the command
        expect(mockChatInteraction.reply).toHaveBeenCalled();
    });

    it('should ignore non-command interactions via callback', async () => {
        const mockNonCommandInteraction = mockDeep<Interaction<CacheType>>({
            isChatInputCommand: mockFn().mockReturnValue(false),
            isButton: mockFn().mockReturnValue(false),
            replied: false,
            deferred: false,
            reply: mockFn().mockResolvedValue(undefined)
        });

        interactionCreate(mockClient);
        const callback = mockClient.on.mock.calls[0][1];
        
        await callback(mockNonCommandInteraction);
        
        // Non-command interactions should not trigger reply
        expect(mockNonCommandInteraction.reply).not.toHaveBeenCalled();
    });

    it('should handle button interactions via callback', async () => {
        // Note: Le code réel ne gère pas les boutons pour l'instant
        // Il ne gère que isChatInputCommand()
        const mockButtonInteraction = mockDeep<Interaction<CacheType>>({
            isChatInputCommand: mockFn().mockReturnValue(false),
            isButton: mockFn().mockReturnValue(true),
            customId: 'test-button',
            replied: false,
            deferred: false,
            reply: mockFn().mockResolvedValue(undefined)
        });

        interactionCreate(mockClient);
        const callback = mockClient.on.mock.calls[0][1];
        
        await callback(mockButtonInteraction);
        
        // Button interactions are not handled in the current implementation
        // So reply should not be called
        expect(mockButtonInteraction.reply).not.toHaveBeenCalled();
    });

    it('should find and run matching command via callback', async () => {
        const mockChatInteraction = mockDeep<ChatInputCommandInteraction>({
            isChatInputCommand: mockFn().mockReturnValue(true),
            isButton: mockFn().mockReturnValue(false),
            commandName: 'ping',
            replied: false,
            deferred: false,
            reply: mockFn().mockResolvedValue(undefined)
        });

        interactionCreate(mockClient);
        const callback = mockClient.on.mock.calls[0][1];
        
        await callback(mockChatInteraction);
        
        expect(mockChatInteraction.reply).toHaveBeenCalled();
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

        interactionCreate(mockClient);
        const callback = mockClient.on.mock.calls[0][1];
        
        await callback(mockChatInteraction);
        
        // Command not found should not throw, but no command should be executed
        expect(mockChatInteraction.reply).not.toHaveBeenCalled();
    });
});
