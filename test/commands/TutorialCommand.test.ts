import { describe, it, expect, beforeEach, vi } from 'vitest';
import { mockDeep, mockFn } from 'vitest-mock-extended';
import type { Client, ChatInputCommandInteraction } from 'discord.js';

// Mock config
vi.mock('../../src/config/config.js', () => ({
    conf: {
        get: mockFn().mockReturnValue('test-value')
    }
}));

// Mock util
vi.mock('../../src/util/util.js', () => ({
    AVATAR_URL: 'https://avatar.test',
    ERROR_COLOR: 0xFF0000,
    SUCCESS_COLOR: 0x00FF00,
    FORUM_URL: 'https://forum.test',
    requestForum: mockFn(),
    handleApiResponse: mockFn(),
    fetchDynamicChoices: mockFn().mockResolvedValue([
        { name: '1.20', value: '1.20' },
        { name: '1.19', value: '1.19' }
    ])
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
                getString: mockFn().mockReturnValue('test'),
                get: mockFn().mockReturnValue({ value: '1.20' })
            },
            reply: mockFn().mockResolvedValue(undefined),
            deferred: false,
            replied: false,
            guild: {
                id: 'guild-123',
                members: {
                    fetch: mockFn().mockResolvedValue({
                        permissions: {
                            has: mockFn().mockReturnValue(true)
                        }
                    })
                }
            },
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

    it('should call interaction.reply when executed', async () => {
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
