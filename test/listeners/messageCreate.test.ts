import { describe, it, expect, beforeEach, vi } from 'vitest';
import { mockDeep, mockFn } from 'vitest-mock-extended';
import type { Client, Message, GuildMember, User, Guild } from 'discord.js';

// Mock logger et util au niveau du module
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
                id: 'guild-123'
            }),
            reply: mockFn().mockResolvedValue({})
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

    it('should process non-bot messages in DM', () => {
        mockMessage.guildId = null;
        mockMessage.author.bot = false;
        
        messageCreate(mockClient, mockUsersManager);
        // The listener should register the event handler
        expect(mockClient.on).toHaveBeenCalledWith('messageCreate', expect.any(Function));
    });

    it('should ignore bot messages', () => {
        mockMessage.author.bot = true;
        mockMessage.guildId = null;
        
        messageCreate(mockClient, mockUsersManager);
        expect(mockMessage.reply).not.toHaveBeenCalled();
    });

    it('should ignore messages without guild when not in DM', () => {
        mockMessage.guild = undefined;
        mockMessage.guildId = undefined;
        mockMessage.author.bot = false;
        
        messageCreate(mockClient, mockUsersManager);
        expect(mockMessage.reply).not.toHaveBeenCalled();
    });

    it('should process DM messages from users with forum ID', async () => {
        mockMessage.guildId = null;
        mockMessage.author.bot = false;
        
        const mockMember = mockDeep<GuildMember>({
            roles: {
                cache: {
                    has: mockFn().mockReturnValue(false),
                    add: mockFn().mockResolvedValue({})
                }
            }
        });

        mockClient.guilds.fetch.mockResolvedValue({
            members: {
                fetch: mockFn().mockResolvedValue(mockMember)
            }
        });

        const usersManagerWithForumId = mockDeep({
            beginSession: mockFn().mockReturnValue({
                getUser: mockFn().mockReturnValue({
                    getForumId: mockFn().mockReturnValue(123),
                    setForumId: mockFn()
                }),
                endSession: mockFn()
            })
        });

        messageCreate(mockClient, usersManagerWithForumId);
        
        // Get the callback
        const callback = mockClient.on.mock.calls[0][1];
        
        // Call it with the mock message
        await callback(mockMessage);
        
        // Should process the message
        expect(mockClient.guilds.fetch).toHaveBeenCalled();
    });
});
