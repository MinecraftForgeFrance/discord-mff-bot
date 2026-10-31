import { createLogger, type Logger } from 'winston';
import { options } from './LogOptions.js';
import * as process from 'process';

export const logger: Logger = createLogger(options);
if (process.argv.indexOf('--debug') !== -1) {
    logger.level = 'debug';
}
