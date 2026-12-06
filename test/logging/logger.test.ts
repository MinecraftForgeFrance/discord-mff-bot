import { beforeAll } from 'vitest';

// DoUnmock AVANT le setup pour que les vrais modules soient chargés
beforeAll(() => {
    vi.doUnmock('winston');
    vi.doUnmock('winston-daily-rotate-file');
});

import { describe, it, expect } from 'vitest';
import { logger } from '../../src/logging/logger.js';

describe('Logger (real)', () => {
    it('should export logger', () => {
        expect(logger).toBeDefined();
    });

    it('should have info method', () => {
        expect(logger).toHaveProperty('info');
        expect(typeof logger.info).toBe('function');
    });

    it('should have error method', () => {
        expect(logger).toHaveProperty('error');
        expect(typeof logger.error).toBe('function');
    });

    it('should have debug method', () => {
        expect(logger).toHaveProperty('debug');
        expect(typeof logger.debug).toBe('function');
    });

    it('should have warn method', () => {
        expect(logger).toHaveProperty('warn');
        expect(typeof logger.warn).toBe('function');
    });

    it('should not throw when logging', () => {
        expect(() => {
            logger.info('Test info message');
            logger.error('Test error message');
            logger.debug('Test debug message');
            logger.warn('Test warn message');
        }).not.toThrow();
    });
});
