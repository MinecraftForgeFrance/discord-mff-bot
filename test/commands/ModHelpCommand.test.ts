import { describe, it, expect, beforeEach, vi } from 'vitest';
import { mockDeep, mockFn } from 'vitest-mock-extended';
import type { Client, ChatInputCommandInteraction } from 'discord.js';

// Mock logger et autres dépendances au niveau du module
vi.mock('../../src/logging/logger.js', () => ({
    logger: {
        info: mockFn(),
        error: mockFn(),
        debug: mockFn(),
        warn: mockFn()
    }
}));

vi.mock('../../src/config/config.js', () => ({
    conf: {
        get: mockFn().mockReturnValue('test-value')
    }
}));

vi.mock('../../src/util/util.js', () => ({
    AVATAR_URL: 'https://avatar.test',
    ERROR_COLOR: 0xFF0000,
    SUCCESS_COLOR: 0x00FF00,
    requestForum: mockFn().mockResolvedValue({ data: {} }),
    handleApiResponse: mockFn(),
    fetchDynamicChoices: mockFn().mockResolvedValue([])
}));

// Import après les mocks
import { ModHelpCommand, initializeModHelpCommand } from '../../src/commands/ModHelpCommand.js';
import { ApplicationCommandType, ApplicationCommandOptionType } from 'discord-api-types/v10';

describe('ModHelpCommand', () => {
    let mockClient: Client;
    let mockInteraction: ChatInputCommandInteraction;

    beforeEach(() => {
        vi.clearAllMocks();
        mockClient = mockDeep<Client>();
        mockInteraction = mockDeep<ChatInputCommandInteraction>({
            options: {
                getString: mockFn().mockReturnValue('test'),
                get: mockFn()
            },
            reply: mockFn().mockResolvedValue(undefined),
            deferred: false,
            replied: false,
            guild: { id: 'guild-123' },
            channelId: 'channel-123'
        });
    });

    it('should export ModHelpCommand object', () => {
        expect(ModHelpCommand).toBeDefined();
        expect(typeof ModHelpCommand).toBe('object');
    });

    it('should have correct name', () => {
        expect(ModHelpCommand.name).toBe('modhelp');
    });

    it('should have correct description', () => {
        // La description est en anglais et français
        expect(ModHelpCommand.description).toBeDefined();
        expect(typeof ModHelpCommand.description).toBe('string');
    });

    it('should have correct type', () => {
        expect(ModHelpCommand.type).toBe(ApplicationCommandType.ChatInput);
    });

    it('should have options array', () => {
        expect(ModHelpCommand.options).toBeDefined();
        expect(Array.isArray(ModHelpCommand.options)).toBe(true);
        expect(ModHelpCommand.options.length).toBeGreaterThan(0);
    });

    it('should have subject option', () => {
        const subjectOption = ModHelpCommand.options.find((opt: any) => opt.name === 'subject');
        expect(subjectOption).toBeDefined();
        expect(subjectOption.required).toBe(true);
        expect(subjectOption.type).toBe(ApplicationCommandOptionType.String);
    });

    it('should have version option', () => {
        const versionOption = ModHelpCommand.options.find((opt: any) => opt.name === 'version');
        expect(versionOption).toBeDefined();
        expect(versionOption.required).toBe(false);
        expect(versionOption.type).toBe(ApplicationCommandOptionType.String);
    });

    it('should have allowedChannels', () => {
        expect(ModHelpCommand.allowedChannels).toBeDefined();
        expect(Array.isArray(ModHelpCommand.allowedChannels)).toBe(true);
    });

    it('should have dmPermission set to true', () => {
        expect(ModHelpCommand.dmPermission).toBe(true);
    });

    it('should have run function', () => {
        expect(typeof ModHelpCommand.run).toBe('function');
    });

    it('should reply with help message', async () => {
        await ModHelpCommand.run(mockClient, mockInteraction);
        expect(mockInteraction.reply).toHaveBeenCalled();
        const replyCall = mockInteraction.reply.mock.calls[0][0];
        expect(typeof replyCall).toBe('object');
    });

    it('should handle missing subject gracefully', async () => {
        mockInteraction.options.getString.mockReturnValue(undefined);
        await ModHelpCommand.run(mockClient, mockInteraction);
        expect(mockInteraction.reply).toHaveBeenCalled();
    });
});

describe('initializeModHelpCommand', () => {
    it('should be a function', () => {
        expect(typeof initializeModHelpCommand).toBe('function');
    });

    it('should initialize without errors', async () => {
        await expect(initializeModHelpCommand()).resolves.not.toThrow();
    });
});
