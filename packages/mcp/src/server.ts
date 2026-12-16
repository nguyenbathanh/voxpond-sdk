import { McpServer } from '@modelcontextprotocol/server'
import { Voxpond } from 'voxpond'
import { registerTools } from './tools.js'

export const VERSION = '0.1.1'

const instructions = [
  'Voxpond reads public reviews, comments, posts, details, and prices from platforms such as Google Maps, Shopee, Lazada, Booking.com, Agoda, TikTok, Instagram, and Facebook.',
  'Call list_providers first when unsure which provider, id form, or option to use.',
  'Each successful get_* call uses one credit from the user account, and each returns one native page. Read further pages only when the task needs them.',
  'The API allows 1 request per second per provider; calls to different providers can run in parallel.'
].join('\n')

export type ServerOptions = {
  token?: string
  baseUrl?: string
}

// The server starts without a token so clients and directories can list its
// tools; reading data then answers with setup instructions.
export function createServer({ token, baseUrl }: ServerOptions) {
  const server = new McpServer(
    { name: 'voxpond', title: 'Voxpond', version: VERSION },
    { capabilities: { tools: {} }, instructions }
  )
  const client = token
    ? new Voxpond({ token, baseUrl, maxRetries: 1 })
    : null
  registerTools(server, client)
  return server
}
