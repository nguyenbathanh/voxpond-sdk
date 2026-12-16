#!/usr/bin/env node
import { serveStdio } from '@modelcontextprotocol/server/stdio'
import { createServer } from './server.js'

serveStdio(
  () =>
    createServer({
      token: process.env.VOXPOND_API_TOKEN,
      baseUrl: process.env.VOXPOND_BASE_URL
    }),
  { onerror: (error) => console.error(error) }
)
