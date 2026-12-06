import { beforeAll, afterAll, vi } from 'vitest';
import { mockDeep } from 'vitest-mock-extended';
import type { Client } from 'discord.js';

// Mock winston et winston-daily-rotate-file avant tout import
// Créer des classes mock pour les transports
class MockConsoleTransport {
    log = vi.fn();
    on = vi.fn();
    pipe = vi.fn();
    unpipe = vi.fn();
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    constructor(options: unknown) {
        // Accept options but don't use them
    }
}

class MockDailyRotateFileTransport {
    log = vi.fn();
    on = vi.fn();
    pipe = vi.fn();
    unpipe = vi.fn();
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    constructor(options: unknown) {
        // Accept options but don't use them
    }
}

vi.mock('winston', () => {
    const mockLogger = {
        info: vi.fn(),
        error: vi.fn(),
        debug: vi.fn(),
        warn: vi.fn(),
        level: 'info'
    };

    return {
        createLogger: vi.fn().mockImplementation(() => ({
            ...mockLogger
        })),
        format: {
            combine: vi.fn().mockReturnValue({}),
            timestamp: vi.fn().mockReturnValue({}),
            printf: vi.fn().mockReturnValue({}),
            colorize: vi.fn().mockReturnValue({})
        },
        transports: {
            Console: MockConsoleTransport,
            DailyRotateFile: MockDailyRotateFileTransport
        }
    };
});

class MockWinstonDailyRotateFile {
    log = vi.fn();
    on = vi.fn();
    pipe = vi.fn();
    unpipe = vi.fn();
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    constructor(options: unknown) {
        // Accept options but don't use them
    }
}

vi.mock('winston-daily-rotate-file', () => ({
    default: MockWinstonDailyRotateFile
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
const mockClientInstance = mockDeep<Client>({
    login: vi.fn().mockResolvedValue('logged_in')
});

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
// eslint-disable-next-line @typescript-eslint/no-unused-vars
function MockClientConstructor(options?: unknown) {
    return mockClientInstance;
}

// Créer une classe mock pour REST
class MockRestClass {
    token = '';
    constructor() {}
    setToken(token: string) {
        this.token = token;
        return this;
    }
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    put(url: string, options: unknown) {
        return Promise.resolve({});
    }
}

// Mock global pour discord.js (doit être au niveau du module)
vi.mock('discord.js', async () => {
    const actual = await vi.importActual<typeof import('discord.js')>('discord.js');
    return {
        ...actual,
        Client: MockClientConstructor,
        REST: MockRestClass,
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
export { mockClientInstance };
