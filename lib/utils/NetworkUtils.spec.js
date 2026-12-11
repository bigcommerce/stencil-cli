import { jest } from '@jest/globals';
import stream from 'stream';
import MockWritableStream from '../../test/_mocks/MockWritableStream.js';
import NetworkUtils from './NetworkUtils.js';
import 'colors';

const { PassThrough } = stream;
describe('NetworkUtils', () => {
    const loggerMock = {
        info: jest.fn(),
    };
    afterEach(() => jest.resetAllMocks());
    afterAll(() => jest.restoreAllMocks());
    describe('sendApiRequest', () => {
        const axiosMock = jest.fn();
        it('should call the request library with default options if the passed options have url only', async () => {
            const httpsAgentMock = jest.fn();
            const packageInfoMock = {
                version: '1',
                config: {
                    stencil_version: '2',
                },
            };
            const url = 'https://www.example.com/api/val';
            const networkUtils = new NetworkUtils({
                reqLibrary: axiosMock,
                httpsAgent: httpsAgentMock,
                packageInfo: packageInfoMock,
                logger: loggerMock,
            });
            await networkUtils.sendApiRequest({ url });
            expect(axiosMock).toHaveBeenCalledWith({
                url,
                httpsAgent: httpsAgentMock,
                maxContentLength: Infinity,
                maxBodyLength: Infinity,
                headers: {
                    'x-auth-client': 'stencil-cli',
                    'stencil-cli': packageInfoMock.version,
                    'stencil-version': packageInfoMock.config.stencil_version,
                    referer: 'https://www.example.com/',
                },
            });
        });
        it('should call the request library with both default and passed headers if some are passed', async () => {
            const httpsAgentMock = jest.fn();
            const packageInfoMock = {
                version: '1',
                config: {
                    stencil_version: '2',
                },
            };
            const url = 'https://www.example.com/api/val';
            const extraHeaders = {
                'content-type': 'application/json',
            };
            const networkUtils = new NetworkUtils({
                reqLibrary: axiosMock,
                httpsAgent: httpsAgentMock,
                packageInfo: packageInfoMock,
                logger: loggerMock,
            });
            await networkUtils.sendApiRequest({
                url,
                headers: extraHeaders,
            });
            expect(axiosMock).toHaveBeenCalledWith({
                url,
                httpsAgent: httpsAgentMock,
                maxContentLength: Infinity,
                maxBodyLength: Infinity,
                headers: {
                    'content-type': extraHeaders['content-type'],
                    'x-auth-client': 'stencil-cli',
                    'stencil-cli': packageInfoMock.version,
                    'stencil-version': packageInfoMock.config.stencil_version,
                    referer: 'https://www.example.com/',
                },
            });
        });
        it('should call the request library with overridden value of the passed headers', async () => {
            const httpsAgentMock = jest.fn();
            const packageInfoMock = {
                version: '1',
                config: {
                    stencil_version: '2',
                },
            };
            const url = 'https://www.example.com/api/val';
            const extraHeaders = {
                'content-type': 'application/json',
                'x-auth-client': 'stencil-cli-new',
                'stencil-cli': 'new',
            };
            const networkUtils = new NetworkUtils({
                reqLibrary: axiosMock,
                httpsAgent: httpsAgentMock,
                packageInfo: packageInfoMock,
                logger: loggerMock,
            });
            await networkUtils.sendApiRequest({
                url,
                headers: extraHeaders,
            });
            expect(axiosMock).toHaveBeenCalledWith({
                url,
                httpsAgent: httpsAgentMock,
                maxContentLength: Infinity,
                maxBodyLength: Infinity,
                headers: {
                    'content-type': extraHeaders['content-type'],
                    'x-auth-client': extraHeaders['x-auth-client'],
                    'stencil-cli': extraHeaders['stencil-cli'],
                    'stencil-version': packageInfoMock.config.stencil_version,
                    referer: 'https://www.example.com/',
                },
            });
        });
        it('should call the request library with x-auth-token header if accessToken value is passed', async () => {
            const httpsAgentMock = jest.fn();
            const packageInfoMock = {
                version: '1',
                config: {
                    stencil_version: '2',
                },
            };
            const url = 'https://www.example.com/api/val';
            const accessToken = 'accessToken_value';
            const networkUtils = new NetworkUtils({
                reqLibrary: axiosMock,
                httpsAgent: httpsAgentMock,
                packageInfo: packageInfoMock,
                logger: loggerMock,
            });
            await networkUtils.sendApiRequest({
                url,
                accessToken,
            });
            expect(axiosMock).toHaveBeenCalledWith({
                url,
                httpsAgent: httpsAgentMock,
                maxContentLength: Infinity,
                maxBodyLength: Infinity,
                headers: {
                    'x-auth-token': accessToken,
                    'x-auth-client': 'stencil-cli',
                    'stencil-cli': packageInfoMock.version,
                    'stencil-version': packageInfoMock.config.stencil_version,
                    referer: 'https://www.example.com/',
                },
            });
        });
        it('should send the origin of the request url as the Referer header by default', async () => {
            const networkUtils = new NetworkUtils({
                reqLibrary: axiosMock,
                httpsAgent: jest.fn(),
                packageInfo: { version: '1', config: { stencil_version: '2' } },
                logger: loggerMock,
            });
            await networkUtils.sendApiRequest({
                url: 'https://store-abc.mybigcommerce.com/graphql?a=1',
            });
            expect(axiosMock.mock.calls[0][0].headers.referer).toBe(
                'https://store-abc.mybigcommerce.com/',
            );
        });
        it('should not override the Referer header if it is passed', async () => {
            const networkUtils = new NetworkUtils({
                reqLibrary: axiosMock,
                httpsAgent: jest.fn(),
                packageInfo: { version: '1', config: { stencil_version: '2' } },
                logger: loggerMock,
            });
            await networkUtils.sendApiRequest({
                url: 'https://www.example.com/api/val',
                headers: { referer: 'http://localhost:8002/page' },
            });
            expect(axiosMock.mock.calls[0][0].headers.referer).toBe('http://localhost:8002/page');
        });
        it('should pass through the response from the request library', async () => {
            const httpsAgentMock = jest.fn();
            const packageInfoMock = {
                version: '1',
                config: {
                    stencil_version: '2',
                },
            };
            const url = 'https://www.example.com/api/val';
            const resMock = {
                data: 'hello world',
            };
            axiosMock.mockResolvedValue(resMock);
            const networkUtils = new NetworkUtils({
                reqLibrary: axiosMock,
                httpsAgent: httpsAgentMock,
                packageInfo: packageInfoMock,
                logger: loggerMock,
            });
            const actualRes = await networkUtils.sendApiRequest({ url });
            expect(actualRes).toBe(resMock);
        });
    });
    describe('fetchFile', () => {
        it('should pipe the response from the request library to fs', async () => {
            const mockWritable = new MockWritableStream();
            const mockReadable = new PassThrough();
            const fsMock = {
                createWriteStream: jest.fn().mockImplementation(() => mockWritable),
            };
            const url = 'https://www.example.com/api/val';
            const outputPath = 'path/to/some/file';
            const resMockData = 'hello world';
            const networkUtils = new NetworkUtils({
                fs: fsMock,
                logger: loggerMock,
            });
            const sendApiRequestStub = jest
                .spyOn(networkUtils, 'sendApiRequest')
                .mockResolvedValue({ data: mockReadable });
            const resPromise = networkUtils.fetchFile(url, outputPath);
            // Need to emit the data only after sendApiRequest is resolved (achieved by `await resPromise`),
            //  but resPromise will resolve only after the data is streamed, so we schedule the
            //  data streaming to the next ticks
            setTimeout(() => {
                Array.from(resMockData).forEach((char) => mockReadable.emit('data', char));
                mockReadable.emit('end');
            });
            await resPromise;
            expect(sendApiRequestStub).toHaveBeenCalledWith({
                url,
                responseType: 'stream',
            });
            expect(fsMock.createWriteStream).toHaveBeenCalledWith(outputPath);
            expect(mockWritable.buffer).toEqual(resMockData);
        });
    });
    describe('log', () => {
        it('should not log the upcoming request', async () => {
            const axiosMock = jest.fn();
            const httpsAgentMock = jest.fn();
            const packageInfoMock = {
                version: '1',
                config: {
                    stencil_version: '2',
                },
            };
            const url = 'https://www.example.com/api/val';
            const accessToken = 'accessToken_value';
            const networkUtils = new NetworkUtils({
                reqLibrary: axiosMock,
                httpsAgent: httpsAgentMock,
                packageInfo: packageInfoMock,
                logger: loggerMock,
            });
            await networkUtils.sendApiRequest({
                url,
                accessToken,
            });
            expect(loggerMock.info).not.toHaveBeenCalled();
        });
    });
});
