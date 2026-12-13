import { describe, it, expect, beforeEach, vi } from 'vitest';
import { mockDeep, mockFn } from 'vitest-mock-extended';
import type { Client, Message, GuildMember, User, Guild } from 'discord.js';

// Mock logger
vi.mock('../../src/logging/logger.js', () => ({
    logger: {
        info: mockFn(),
        error: mockFn(),
        debug: mockFn(),
        warn: mockFn()
    }
}));

// Mock config
vi.mock('../../src/config/config.js', () => ({
    conf: {
        get: mockFn().mockReturnValue('test-value')
    }
}));

// Mock util
vi.mock('../../src/util/util.js', () => ({
    FORUM_URL: 'https://forum.test',
    createRegistrationToken: mockFn().mockReturnValue('test-token')
}));

// Import après les mocks
import messageCreate from '../../src/listeners/messageCreate.js';

describe('messageCreate listener', () => {
    let mockClient: Client;
    let mockMessage: Message;
    let mockUsersManager: any;

    beforeEach(() => {
        vi.clearAllMocks();
        mockClient = mockDeep<Client>();
        mockMessage = mockDeep<Message>({
            content: '!register',
            author: mockDeep<User>({
                id: 'user-123',
                bot: false,
                send: mockFn().mockResolvedValue(undefined)
            }),
            guildId: 'guild-123',
            guild: mockDeep<Guild>({
                id: 'guild-123',
                members: {
                    fetch: mockFn().mockResolvedValue(mockDeep<GuildMember>({}))
                }
            }),
            reply: mockFn().mockResolvedValue({}),
            channel: {
                id: 'channel-123'
            }
        });
        mockUsersManager = mockDeep({
            beginSession: mockFn().mockReturnValue({
                getUser: mockFn().mockReturnValue({
                    getForumId: mockFn().mockReturnValue(null),
                    setForumId: mockFn()
                }),
                endSession: mockFn()
            })
        });
    });

    it('should be a function', () => {
        expect(typeof messageCreate).toBe('function');
    });

    describe('event registration', () => {
        it('should register messageCreate event handler', () => {
            messageCreate(mockClient, mockUsersManager);
            expect(mockClient.on).toHaveBeenCalledWith('messageCreate', expect.any(Function));
        });

        it('should have registered callback that can be called', () => {
            messageCreate(mockClient, mockUsersManager);
            const callback = mockClient.on.mock.calls[0][1];
            expect(typeof callback).toBe('function');
        });
    });

    describe('callback behavior', () => {
        let callback: (message: Message) => Promise<void>;

        beforeEach(() => {
            messageCreate(mockClient, mockUsersManager);
            callback = mockClient.on.mock.calls[0][1];
        });

        it('should ignore bot messages', async () => {
            mockMessage.author.bot = true;

            await callback(mockMessage);

            expect(mockMessage.reply).not.toHaveBeenCalled();
        });

        it('should ignore messages without guild when not in DM', async () => {
            mockMessage.author.bot = false;
            mockMessage.guild = undefined;
            mockMessage.guildId = undefined;

            await callback(mockMessage);

            expect(mockMessage.reply).not.toHaveBeenCalled();
        });

        it('should process DM messages from users', async () => {
            mockMessage.author.bot = false;
            mockMessage.guildId = null;
            mockMessage.guild = undefined;
            mockMessage.content = 'test';

            await callback(mockMessage);

            // Should process DM messages
            expect(mockUsersManager.beginSession).toHaveBeenCalled();
        });

        it('should ignore guild messages', async () => {
            mockMessage.author.bot = false;
            mockMessage.guildId = 'guild-123';
            mockMessage.content = '!register';

            await callback(mockMessage);

            // Should not process guild messages
            expect(mockUsersManager.beginSession).not.toHaveBeenCalled();
        });

        it('should process DM messages without throwing', async () => {
            mockMessage.author.bot = false;
            mockMessage.guildId = null;
            mockMessage.guild = undefined;
            mockMessage.content = 'test';

            await callback(mockMessage);

            // Should not throw
            expect(true).toBe(true);
        });

        it('should not process messages from bots even if content looks like command', async () => {
            mockMessage.author.bot = true;
            mockMessage.content = '!register';

            await callback(mockMessage);

            expect(mockUsersManager.beginSession).not.toHaveBeenCalled();
            expect(mockMessage.reply).not.toHaveBeenCalled();
        });
    });
});
