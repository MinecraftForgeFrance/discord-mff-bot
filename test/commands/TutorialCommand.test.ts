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
import { TutorialCommand, initializeTutorialCommand } from '../../src/commands/TutorialCommand.js';
import { ApplicationCommandType, ApplicationCommandOptionType } from 'discord-api-types/v10';

describe('TutorialCommand', () => {
    let mockClient: Client;
    let mockInteraction: ChatInputCommandInteraction;

    beforeEach(() => {
        vi.clearAllMocks();
        mockClient = mockDeep<Client>();
        mockInteraction = mockDeep<ChatInputCommandInteraction>({
            options: {
                getString: mockFn().mockReturnValue('test')
            },
            reply: mockFn().mockResolvedValue(undefined),
            deferred: false,
            replied: false,
            guild: { id: 'guild-123' },
            channelId: 'channel-123'
        });
    });

    it('should export TutorialCommand object', () => {
        expect(TutorialCommand).toBeDefined();
        expect(typeof TutorialCommand).toBe('object');
    });

    it('should have correct name', () => {
        expect(TutorialCommand.name).toBe('tutorial');
    });

    it('should have correct description', () => {
        expect(TutorialCommand.description).toBeDefined();
        expect(typeof TutorialCommand.description).toBe('string');
    });

    it('should have correct type', () => {
        expect(TutorialCommand.type).toBe(ApplicationCommandType.ChatInput);
    });

    it('should have options array', () => {
        expect(TutorialCommand.options).toBeDefined();
        expect(Array.isArray(TutorialCommand.options)).toBe(true);
        expect(TutorialCommand.options.length).toBeGreaterThan(0);
    });

    it('should have subject option', () => {
        const subjectOption = TutorialCommand.options.find((opt: any) => opt.name === 'subject');
        expect(subjectOption).toBeDefined();
        expect(subjectOption.required).toBe(true);
        expect(subjectOption.type).toBe(ApplicationCommandOptionType.String);
    });

    it('should have version option', () => {
        const versionOption = TutorialCommand.options.find((opt: any) => opt.name === 'version');
        expect(versionOption).toBeDefined();
        expect(versionOption.required).toBe(false);
        expect(versionOption.type).toBe(ApplicationCommandOptionType.String);
    });

    it('should have allowedChannels', () => {
        expect(TutorialCommand.allowedChannels).toBeDefined();
        expect(Array.isArray(TutorialCommand.allowedChannels)).toBe(true);
    });

    it('should have dmPermission set to true', () => {
        expect(TutorialCommand.dmPermission).toBe(true);
    });

    it('should have run function', () => {
        expect(typeof TutorialCommand.run).toBe('function');
    });

    it('should send tutorial embed', async () => {
        await TutorialCommand.run(mockClient, mockInteraction);
        expect(mockInteraction.reply).toHaveBeenCalled();
    });

    it('should handle missing subject gracefully', async () => {
        mockInteraction.options.getString.mockReturnValue(undefined);
        await TutorialCommand.run(mockClient, mockInteraction);
        expect(mockInteraction.reply).toHaveBeenCalled();
    });
});

describe('initializeTutorialCommand', () => {
    it('should be a function', () => {
        expect(typeof initializeTutorialCommand).toBe('function');
    });

    it('should initialize without errors', async () => {
        await expect(initializeTutorialCommand()).resolves.not.toThrow();
    });
});
