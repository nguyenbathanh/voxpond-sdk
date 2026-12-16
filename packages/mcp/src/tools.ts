import { fromJsonSchema, type McpServer } from '@modelcontextprotocol/server'
import {
  findOperation,
  VoxpondError,
  type QueryValue,
  type Voxpond
} from 'voxpond'
import {
  extraParams,
  inputSchema,
  providerCatalog,
  resources,
  toolDescription
} from './describe.js'

type ToolArgs = {
  provider: string
  id: string
  page?: number
  cursor?: string
  options?: Record<string, string | number>
}

const text = (value: string, isError = false) => ({
  content: [{ type: 'text' as const, text: value }],
  ...(isError && { isError: true })
})

const missingToken = text(
  'VOXPOND_API_TOKEN is not set. Create an API token at https://voxpond.com/dashboard and add it to this MCP server configuration.',
  true
)

function errorText(error: VoxpondError) {
  const details = error.details
    ? Object.entries(error.details)
        .map(([name, messages]) => `${name}: ${messages.join(' ')}`)
        .join('\n')
    : ''
  const wait =
    error.retryAfter !== null ? `\nRetry after ${error.retryAfter} s.` : ''
  return `${error.type} (HTTP ${error.status}): ${error.message}${details ? `\n${details}` : ''}${wait}`
}

async function read(client: Voxpond, resource: string, args: ToolArgs) {
  const operation = findOperation(args.provider, resource)
  if (!operation)
    return text(`${args.provider} has no ${resource} endpoint.`, true)
  const accepted = new Set(extraParams(operation).map((param) => param.name))
  const unknown = Object.keys(args.options ?? {}).filter(
    (name) => !accepted.has(name)
  )
  if (unknown.length)
    return text(
      `${args.provider} ${resource} does not accept: ${unknown.join(', ')}. Accepted options: ${[...accepted].join(', ') || 'none'}.`,
      true
    )
  const params: Record<string, QueryValue> = {
    ...args.options,
    id: args.id,
    page: args.page,
    cursor: args.cursor
  }
  try {
    const data = await client.call(args.provider, resource, params)
    return text(JSON.stringify(data, null, 2))
  } catch (error) {
    if (error instanceof VoxpondError) return text(errorText(error), true)
    throw error
  }
}

export function registerTools(server: McpServer, client: Voxpond | null) {
  server.registerTool(
    'list_providers',
    {
      title: 'List Voxpond providers',
      description:
        'List the supported platforms, their endpoints, accepted id forms, paging, and parameters. Uses no credits.',
      annotations: { readOnlyHint: true, openWorldHint: false }
    },
    async () => text(JSON.stringify(providerCatalog(), null, 2))
  )

  for (const resource of resources)
    server.registerTool(
      `get_${resource}`,
      {
        title: `Get ${resource}`,
        description: toolDescription(resource),
        inputSchema: fromJsonSchema<ToolArgs>(inputSchema(resource)),
        annotations: { readOnlyHint: true, openWorldHint: true }
      },
      async (args: ToolArgs) =>
        client ? read(client, resource, args) : missingToken
    )
}
