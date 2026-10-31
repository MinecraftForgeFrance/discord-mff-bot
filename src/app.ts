import * as process from 'process';
import { logger } from './logging/logger.js';
import { client } from './discord/client.js';
import { usersManager } from './users/index.js';
import ready from './listeners/ready.js';
import { conf } from './config/config.js';
import { Routes } from 'discord-api-types/v10';
import messageCreate from './listeners/messageCreate.js';
import interactionCreate from './listeners/interactionCreate.js';
import { GlobalCommands, GuildCommands } from './commands/Command.js';
import { initializeModHelpCommand } from './commands/ModHelpCommand.js';
import { initializeTutorialCommand } from './commands/TutorialCommand.js';
import { REST } from 'discord.js';
import { startWebServer } from './http.js';
import guildMemberRemove from './listeners/guildMemberRemove.js';
import guildMemberAdd from './listeners/guildMemberAdd.js';

async function initializeCommands() {
    logger.info('Initializing dynamic command data...');
    try {
        await initializeTutorialCommand();
        await initializeModHelpCommand();
        logger.info('Dynamic command data initialized successfully.');
    }
    catch (error) {
        logger.error('Error during dynamic command initialization:', error);
    }
}

const rest = new REST().setToken(conf.get('application.token'));
try {
    await initializeCommands();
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

ready(client);
guildMemberAdd(client);
guildMemberRemove(client);
interactionCreate(client);
messageCreate(client, usersManager);
startWebServer(usersManager, client);

client.login(conf.get('application.token')).catch((err) => {
    logger.error('Unable to login to the application.');
    const token: string = conf.get('application.token');
    if (token.length === 0) {
        logger.error('The application token is empty. It\'s certainly the problem.');
    }
    logger.error(err);
    process.exit(1);
});
