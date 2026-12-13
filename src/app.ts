import * as process from 'process';
import { createLogger, type Logger } from 'winston';
import { Client, GatewayIntentBits, Partials, REST, Routes } from 'discord.js';
import { conf } from './config/config.js';
import { GlobalCommands, GuildCommands } from './commands/Command.js';
import ready from './listeners/ready.js';
import guildMemberAdd from './listeners/guildMemberAdd.js';
import guildMemberRemove from './listeners/guildMemberRemove.js';
import interactionCreate from './listeners/interactionCreate.js';
import messageCreate from './listeners/messageCreate.js';
import { startWebServer } from './http.js';
import { UsersManager, DiscAccess } from './users/UsersManager.js';
import { options } from './logging/LogOptions.js';
import { fileURLToPath } from 'url';
import { dirname } from 'path';
import { initializeModHelpCommand } from './commands/ModHelpCommand.js';
import { initializeTutorialCommand } from './commands/TutorialCommand.js';

// @ts-expect-error - __dirname is assigned but never used, kept for future compatibility
// eslint-disable-next-line @typescript-eslint/no-unused-vars
const __dirname = dirname(fileURLToPath(import.meta.url));

// Options du logger
const loggerOptions = options;

// Fonction d'initialisation des commandes
async function initializeCommands() {
    loggerInstance.info('Initializing dynamic command data...');
    try {
        await initializeTutorialCommand();
        await initializeModHelpCommand();
        loggerInstance.info('Dynamic command data initialized successfully.');
    }
    catch (error) {
        loggerInstance.error('Error during dynamic command initialization:', error);
    }
}

// Fonction d'initialisation principale
export async function initializeBot() {
    const logger: Logger = createLogger(loggerOptions);
    if (process.argv.indexOf('--debug') !== -1) {
        logger.level = 'debug';
    }

    const client = new Client({
        intents: [
            GatewayIntentBits.Guilds,
            GatewayIntentBits.GuildMembers,
            GatewayIntentBits.GuildMessages,
            GatewayIntentBits.DirectMessages,
            GatewayIntentBits.MessageContent
        ],
        partials: [Partials.Channel, Partials.Message]
    });

    const usersManager = new UsersManager(new DiscAccess());

    // Initialisation des commandes
    try {
        await initializeCommands();
    }
    catch (error) {
        logger.error('Error during dynamic command initialization:', error);
    }

    // Enregistrement des commandes
    const rest = new REST().setToken(conf.get('application.token'));
    try {
        logger.info('Started refreshing application (/) commands.');
        await rest.put(
            Routes.applicationCommands(conf.get('application.clientId')),
            { body: GlobalCommands }
        );
        await rest.put(
            Routes.applicationGuildCommands(conf.get('application.clientId'), conf.get('application.guildId')),
            { body: GuildCommands }
        );
        logger.info('Successfully reloaded application (/) commands.');
    }
    catch (error) {
        logger.error(error);
    }

    // Enregistrement des listeners
    ready(client);
    guildMemberAdd(client);
    guildMemberRemove(client);
    interactionCreate(client);
    messageCreate(client, usersManager);
    startWebServer(usersManager, client);

    // Login
    await client.login(conf.get('application.token')).catch((err) => {
        logger.error('Unable to login to the application.');
        const token: string = conf.get('application.token');
        if (token.length === 0) {
            logger.error('The application token is empty. It\'s certainly the problem.');
        }
        logger.error(err);
        process.exit(1);
    });

    return { logger, client, usersManager };
}

// Exporter les instances pour compatibilité descendante
export const loggerInstance: Logger = createLogger(loggerOptions);
if (process.argv.indexOf('--debug') !== -1) {
    loggerInstance.level = 'debug';
}

export const clientInstance = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMembers,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.DirectMessages,
        GatewayIntentBits.MessageContent
    ],
    partials: [Partials.Channel, Partials.Message]
});

export const usersManagerInstance = new UsersManager(new DiscAccess());

// Ré-exporter pour les autres modules
export { loggerInstance as logger, clientInstance as client, usersManagerInstance as usersManager };

// Démarrer le bot si ce fichier est exécuté directement
if (process.argv[1] === fileURLToPath(import.meta.url) || process.argv[1]?.includes('app.js')) {
    initializeBot().catch((err) => {
        console.error('Failed to initialize bot:', err);
        process.exit(1);
    });
}
