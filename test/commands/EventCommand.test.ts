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
    fetchDynamicChoices: mockFn().mockResolvedValue([])
}));

// Import après les mocks
import { EventCommand } from '../../src/commands/EventCommand.js';
import { ApplicationCommandType, ApplicationCommandOptionType } from 'discord-api-types/v10';

describe('EventCommand', () => {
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

    it('should export EventCommand object', () => {
        expect(EventCommand).toBeDefined();
        expect(typeof EventCommand).toBe('object');
    });

    it('should have correct name', () => {
        expect(EventCommand.name).toBe('events');
    });

    it('should have correct description', () => {
        expect(EventCommand.description).toContain('event');
    });

    it('should have correct type', () => {
        expect(EventCommand.type).toBe(ApplicationCommandType.ChatInput);
    });

    it('should have options array', () => {
        expect(EventCommand.options).toBeDefined();
        expect(Array.isArray(EventCommand.options)).toBe(true);
    });

    it('should have subject option with correct configuration', () => {
        const subjectOption = EventCommand.options.find((opt: any) => opt.name === 'subject');
        expect(subjectOption).toBeDefined();
        expect(subjectOption.required).toBe(true);
        expect(subjectOption.type).toBe(ApplicationCommandOptionType.String);
    });

    it('should have allowedChannels', () => {
        expect(EventCommand.allowedChannels).toBeDefined();
        expect(Array.isArray(EventCommand.allowedChannels)).toBe(true);
    });

    it('should have dmPermission set to true', () => {
        expect(EventCommand.dmPermission).toBe(true);
    });

    it('should have run function', () => {
        expect(typeof EventCommand.run).toBe('function');
    });

    it('should run without errors with mocked interaction', async () => {
        await EventCommand.run(mockClient, mockInteraction);
        expect(mockInteraction.reply).toHaveBeenCalled();
    });
});
