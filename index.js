import 'dotenv/config';
import dotenv from 'dotenv';
import Server from './app.js';
import './src/config/datadog.js';

dotenv.config();

const server = new Server();

server.listen();