import { beforeAll, afterAll, vi } from 'vitest';
import { mockDeep } from 'vitest-mock-extended';
import type { Client, REST } from 'discord.js';

// Mock winston et winston-daily-rotate-file avant tout import
vi.mock('winston', () => {
  const mockTransport = {
    log: vi.fn(),
    on: vi.fn(),
    pipe: vi.fn(),
    unpipe: vi.fn()
  };
  
  return {
    createLogger: vi.fn().mockImplementation(() => ({
      info: vi.fn(),
      error: vi.fn(),
      debug: vi.fn(),
      warn: vi.fn(),
      level: 'info'
    })),
    format: {
      combine: vi.fn().mockReturnValue({}),
      timestamp: vi.fn().mockReturnValue({}),
      printf: vi.fn().mockReturnValue({}),
      colorize: vi.fn().mockReturnValue({})
    },
    transports: {
      Console: vi.fn().mockImplementation(() => mockTransport),
      DailyRotateFile: vi.fn().mockImplementation(() => mockTransport)
    }
  };
});

vi.mock('winston-daily-rotate-file', () => ({
  default: vi.fn().mockImplementation(() => ({
    log: vi.fn(),
    on: vi.fn(),
    pipe: vi.fn(),
    unpipe: vi.fn()
  }))
}));

// Mock le logger personnalisé pour éviter l'initialisation réelle
vi.mock('../src/logging/logger.js', () => ({
  logger: {
    info: vi.fn(),
    error: vi.fn(),
    debug: vi.fn(),
    warn: vi.fn(),
    level: 'info'
  }
}));

// Créer des instances mockées globales
const mockClientInstance = mockDeep<Client>();
const mockRestInstance = mockDeep<REST>();

// Créer un constructeur mock pour EmbedBuilder qui supporte le chaining
function MockEmbedBuilder(this: unknown) {
    if (!(this instanceof MockEmbedBuilder)) {
        return new MockEmbedBuilder();
    }
    this.setColor = vi.fn().mockReturnValue(this);
    this.setDescription = vi.fn().mockReturnValue(this);
    this.setTitle = vi.fn().mockReturnValue(this);
    this.setThumbnail = vi.fn().mockReturnValue(this);
    this.addFields = vi.fn().mockReturnValue(this);
    this.setFooter = vi.fn().mockReturnValue(this);
    this.setTimestamp = vi.fn().mockReturnValue(this);
    this.data = {};
    return this;
}

// Mock pour fastify
vi.mock('fastify', async () => {
    const actual = await vi.importActual('fastify');
    const mockFastify = {
        post: vi.fn().mockReturnValue(undefined),
        listen: vi.fn().mockResolvedValue(undefined),
        log: {
            error: vi.fn(),
            info: vi.fn()
        },
        decorateRequest: vi.fn()
    };
    return {
        ...actual,
        default: vi.fn().mockReturnValue(mockFastify)
    };
});

// Créer un constructeur mock pour Client
function MockClientConstructor(/* options?: unknown */) {
    return mockClientInstance;
}

// Mock global pour discord.js (doit être au niveau du module)
vi.mock('discord.js', async () => {
  const actual = await vi.importActual<typeof import('discord.js')>('discord.js');
  return {
    ...actual,
    Client: MockClientConstructor,
    REST: vi.fn().mockImplementation(() => mockRestInstance),
    GatewayIntentBits: actual.GatewayIntentBits,
    Partials: actual.Partials,
    Events: actual.Events,
    MessageFlags: actual.MessageFlags,
    EmbedBuilder: MockEmbedBuilder,
    ApplicationCommandType: actual.ApplicationCommandType,
    ApplicationCommandOptionType: actual.ApplicationCommandOptionType,
  };
});

// Mock global pour discord-api-types
vi.mock('discord-api-types/v10', async () => {
  const actual = await vi.importActual('discord-api-types/v10');
  return {
    ...actual,
    ApplicationCommandType: actual.ApplicationCommandType,
    ApplicationCommandOptionType: actual.ApplicationCommandOptionType,
  };
});

// Configuration globale des mocks
beforeAll(() => {
  // Initialisation si nécessaire
});

afterAll(() => {
  vi.restoreAllMocks();
});

// Exporter les instances mockées pour les tests
export { mockClientInstance, mockRestInstance };
