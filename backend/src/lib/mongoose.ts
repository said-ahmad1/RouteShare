import fs from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import { spawn, type ChildProcess } from 'node:child_process';

import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

import { env } from '../config/env';
import { logger } from './logger';

let memoryServer: MongoMemoryServer | undefined;
let localMongoProcess: ChildProcess | undefined;

const localMongoHosts = new Set(['localhost', '127.0.0.1', '::1']);

const isLocalMongoUri = () => {
  try {
    const uri = new URL(env.MONGODB_URI);
    return localMongoHosts.has(uri.hostname);
  } catch {
    return false;
  }
};

const mongoPort = () => {
  try {
    return Number(new URL(env.MONGODB_URI).port || 27017);
  } catch {
    return 27017;
  }
};

const isPortOpen = (port: number, host = '127.0.0.1') =>
  new Promise<boolean>((resolve) => {
    const socket = net.createConnection({ host, port });
    const done = (isOpen: boolean) => {
      socket.removeAllListeners();
      socket.destroy();
      resolve(isOpen);
    };

    socket.setTimeout(500);
    socket.once('connect', () => done(true));
    socket.once('error', () => done(false));
    socket.once('timeout', () => done(false));
  });

const waitForMongoPort = async (port: number) => {
  for (let attempt = 0; attempt < 20; attempt += 1) {
    if (await isPortOpen(port)) {
      return true;
    }

    await new Promise((resolve) => setTimeout(resolve, 500));
  }

  return false;
};

const defaultMongodCandidates = () => [
  env.MONGOD_PATH,
  'C:\\Program Files\\MongoDB\\Server\\8.3\\bin\\mongod.exe',
  'C:\\Program Files\\MongoDB\\Server\\8.2\\bin\\mongod.exe',
  'C:\\Program Files\\MongoDB\\Server\\8.0\\bin\\mongod.exe',
  'C:\\Program Files\\MongoDB\\Server\\7.0\\bin\\mongod.exe',
  'mongod',
].filter(Boolean) as string[];

const resolveLocalPath = (value: string) => path.resolve(process.cwd(), value);

const ensureLocalMongoRunning = async () => {
  if (env.NODE_ENV === 'production' || !env.AUTO_START_LOCAL_MONGO || !isLocalMongoUri()) {
    return;
  }

  const port = mongoPort();
  if (await isPortOpen(port)) {
    return;
  }

  const mongodPath = defaultMongodCandidates().find((candidate) =>
    candidate === 'mongod' ? true : fs.existsSync(candidate)
  );

  if (!mongodPath) {
    logger.warn('Local MongoDB is not running and mongod.exe was not found.');
    return;
  }

  const dbPath = resolveLocalPath(env.LOCAL_MONGO_DB_PATH);
  const logPath = resolveLocalPath(env.LOCAL_MONGO_LOG_PATH);
  fs.mkdirSync(dbPath, { recursive: true });
  fs.mkdirSync(path.dirname(logPath), { recursive: true });

  const mongoProcess = spawn(
    mongodPath,
    [
      '--dbpath',
      dbPath,
      '--bind_ip',
      '127.0.0.1',
      '--port',
      String(port),
      '--logpath',
      logPath,
      '--logappend',
    ],
    {
      detached: true,
      stdio: 'ignore',
      windowsHide: true,
    }
  );
  localMongoProcess = mongoProcess;
  mongoProcess.unref();

  if (await waitForMongoPort(port)) {
    logger.info({ port, dbPath }, 'Started local MongoDB for development');
  } else {
    logger.warn({ port, dbPath, logPath }, 'Unable to auto-start local MongoDB');
  }
};

export const connectDatabase = async () => {
  mongoose.set('strictQuery', true);
  mongoose.connection.on('error', (error) => logger.error(error, 'MongoDB connection error'));

  if (mongoose.connection.readyState === 1 || mongoose.connection.readyState === 2) {
    return mongoose.connection;
  }

  try {
    await ensureLocalMongoRunning();

    await mongoose.connect(env.MONGODB_URI, {
      autoIndex: env.NODE_ENV !== 'production',
      serverSelectionTimeoutMS: 2000,
      connectTimeoutMS: 2000,
    });

    logger.info({ uri: env.MONGODB_URI.replace(/\/\/[^@]*@/, '//***@') }, 'MongoDB connected');
    return mongoose.connection;
  } catch (error) {
    if (env.NODE_ENV === 'production') {
      throw error;
    }

    logger.warn(
      { error },
      'MongoDB connection failed, starting in-memory MongoDB for local development'
    );
    memoryServer ??= await MongoMemoryServer.create({
      instance: {
        dbName: 'routeshare',
        launchTimeout: 120000,
      },
    });

    await mongoose.connect(memoryServer.getUri(), {
      autoIndex: true,
      serverSelectionTimeoutMS: 2000,
      connectTimeoutMS: 2000,
    });

    logger.info('In-memory MongoDB connected');
    return mongoose.connection;
  }
};

export const disconnectDatabase = async () => {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }

  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = undefined;
  }
};
