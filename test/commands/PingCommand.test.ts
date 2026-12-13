import { describe, it, expect, vi } from 'vitest';
import { mockDeep } from 'vitest-mock-extended';
import type { Client, ChatInputCommandInteraction, InteractionResponse } from 'discord.js';

// Mock app.js to prevent side effects
vi.mock('../../src/app.js');

describe('PingCommand', () => {
    it('should export PingCommand object', async () => {
        const { PingCommand } = await import('../../src/commands/PingCommand.js');
        expect(PingCommand).toBeDefined();
        expect(typeof PingCommand).toBe('object');
    });

    it('should have correct command name', async () => {
        const { PingCommand } = await import('../../src/commands/PingCommand.js');
        expect(PingCommand.name).toBe('ping');
    });

    it('should have description', async () => {
        const { PingCommand } = await import('../../src/commands/PingCommand.js');
        expect(PingCommand.description).toBeDefined();
        expect(typeof PingCommand.description).toBe('string');
    });

    it('should have type property', async () => {
        const { PingCommand } = await import('../../src/commands/PingCommand.js');
        expect(PingCommand.type).toBeDefined();
        expect(PingCommand.type).toBe(1); // ChatInput
    });

    it('should have run function', async () => {
        const { PingCommand } = await import('../../src/commands/PingCommand.js');
        expect(typeof PingCommand.run).toBe('function');
    });

    it('should run without errors', async () => {
        const { PingCommand } = await import('../../src/commands/PingCommand.js');

        const mockClient = mockDeep<Client<boolean>>();
        const mockInteraction = Object.assign(mockDeep<ChatInputCommandInteraction>(), {
            createdTimestamp: Date.now()
        });

        mockInteraction.reply.mockResolvedValue(mockDeep<InteractionResponse>());

        await PingCommand.run(mockClient, mockInteraction);
        expect(mockInteraction.reply).toHaveBeenCalled();
    }, 10000);
});
