import { describe, it, expect, beforeEach, vi } from 'vitest';
import { mockDeep, mockFn } from 'vitest-mock-extended';
import type { Client, GuildMember, User } from 'discord.js';
// import { mockClientInstance } from '../../test/setup.js';

// Import après les mocks
import guildMemberAdd from '../../src/listeners/guildMemberAdd.js';

describe('guildMemberAdd listener', () => {
    let mockClient: Client;
    let mockMember: GuildMember;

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
        expect(typeof guildMemberAdd).toBe('function');
    });

    it('should register guildMemberAdd event handler', () => {
        guildMemberAdd(mockClient);
        expect(mockClient.on).toHaveBeenCalledWith('guildMemberAdd', expect.any(Function));
    });

    it('should call callback when member joins', () => {
        guildMemberAdd(mockClient);
        const callback = mockClient.on.mock.calls[0][1];
        
        // Mock guilds.cache.first pour le callback
        mockClient.guilds = {
            cache: {
                first: mockFn().mockReturnValue(mockDeep())
            }
        } as any;
        
        expect(() => callback(mockMember)).not.toThrow();
    });

    it('should process member join without errors', () => {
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

        guildMemberAdd(mockClient);
        const callback = mockClient.on.mock.calls[0][1];
        
        expect(() => callback(mockMember)).not.toThrow();
    });
});
