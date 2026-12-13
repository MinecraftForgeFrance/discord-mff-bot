import { describe, it, expect, beforeEach, vi } from 'vitest';
import { mockDeep, mockFn } from 'vitest-mock-extended';
import type { Client, GuildMember, PartialGuildMember, User } from 'discord.js';

// Import après les mocks
import guildMemberRemove from '../../src/listeners/guildMemberRemove.js';

describe('guildMemberRemove listener', () => {
    let mockClient: Client;
    let mockMember: GuildMember | PartialGuildMember;

    beforeEach(() => {
        vi.clearAllMocks();
        mockClient = mockDeep<Client>();
        mockMember = mockDeep<GuildMember>({
            user: mockDeep<User>({
                id: 'user-123',
                username: 'TestUser'
            }),
            id: 'member-123'
        });
    });

    it('should be a function', () => {
        expect(typeof guildMemberRemove).toBe('function');
    });

    it('should register guildMemberRemove event handler', () => {
        guildMemberRemove(mockClient);
        expect(mockClient.on).toHaveBeenCalledWith('guildMemberRemove', expect.any(Function));
    });

    it('should call callback when member leaves', () => {
        guildMemberRemove(mockClient);
        const callback = mockClient.on.mock.calls[0][1];
        
        // Mock guilds.cache.first pour le callback
        mockClient.guilds = {
            cache: {
                first: mockFn().mockReturnValue(mockDeep())
            }
        } as any;
        
        expect(() => callback(mockMember)).not.toThrow();
    });

    it('should process member leave without errors', () => {
        mockClient.guilds = {
            cache: {
                first: mockFn().mockReturnValue(mockDeep({
                    channels: {
                        cache: {
                            find: mockFn().mockReturnValue(mockDeep({
                                isTextBased: mockFn().mockReturnValue(true),
                                send: mockFn().mockResolvedValue(undefined)
                            }))
                        }
                    }
                }))
            }
        } as any;

        guildMemberRemove(mockClient);
        const callback = mockClient.on.mock.calls[0][1];
        
        expect(() => callback(mockMember)).not.toThrow();
    });

    it('should handle partial guild member', () => {
        const partialMember = mockDeep<PartialGuildMember>({
            user: mockDeep<User>({
                id: 'user-456',
                username: 'PartialUser'
            }),
            id: 'member-456'
        });

        mockClient.guilds = {
            cache: {
                first: mockFn().mockReturnValue(mockDeep({
                    channels: {
                        cache: {
                            find: mockFn().mockReturnValue(mockDeep({
                                isTextBased: mockFn().mockReturnValue(true),
                                send: mockFn().mockResolvedValue(undefined)
                            }))
                        }
                    }
                }))
            }
        } as any;

        guildMemberRemove(mockClient);
        const callback = mockClient.on.mock.calls[0][1];
        
        expect(() => callback(partialMember)).not.toThrow();
    });
});
