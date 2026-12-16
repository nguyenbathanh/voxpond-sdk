import { operations, type Operation, type OperationParam } from 'voxpond'

// Parameters every tool takes directly; the rest go in `options`.
const directParams = new Set(['id', 'page', 'cursor'])

export const resourceDescriptions: Record<string, string> = {
  reviews:
    'Get one page of public reviews of a place, product, app, property, or company.',
  details:
    'Get details and totals of a place, product, app, property, profile, group, post, or video, such as name, average rating, and review count.',
  comments:
    'Get one page of public comments of a post or video, or replies where the provider supports them.',
  posts: 'Get one page of posts of a public profile or group.',
  price: 'Get the current price, original price, discount, and variant prices of a product.',
  reels: 'Get details of a Facebook reel or video.'
}

export const resources = Object.keys(resourceDescriptions).filter((resource) =>
  operations.some((operation) => operation.resource === resource)
)

export const operationsFor = (resource: string) =>
  operations.filter((operation) => operation.resource === resource)

export const extraParams = (operation: Operation) =>
  operation.params.filter((param) => !directParams.has(param.name))

function paramSummary(param: OperationParam) {
  const values = param.schema.enum ? ` (${param.schema.enum.join(', ')})` : ''
  return `${param.name}${values}`
}

function pagingSummary(operation: Operation) {
  if (operation.paging === 'page')
    return 'pages with `page` while `hasMore` is true'
  if (operation.paging === 'cursor')
    return 'pages by passing `nextCursor` back as `cursor`'
  return 'returns a single page'
}

export function toolDescription(resource: string) {
  const lines = operationsFor(resource).map((operation) => {
    const id = operation.params.find((param) => param.name === 'id')
    const options = extraParams(operation).map(paramSummary)
    const parts = [
      `- ${operation.provider} (${operation.providerName}): ${pagingSummary(operation)}.`,
      id ? `id: ${id.description}` : '',
      options.length ? `options: ${options.join('; ')}.` : ''
    ]
    return parts.filter(Boolean).join(' ')
  })
  return [
    resourceDescriptions[resource],
    'Each successful call uses one Voxpond credit. The API allows 1 request per second per provider. Read only the pages the task needs.',
    'Providers:',
    ...lines
  ].join('\n')
}

// JSON Schema of a tool's arguments.
export function inputSchema(resource: string) {
  const list = operationsFor(resource)
  const has = (paging: Operation['paging']) =>
    list.some((operation) => operation.paging === paging)
  const withOptions = list.some(
    (operation) => extraParams(operation).length > 0
  )
  return {
    type: 'object',
    properties: {
      provider: {
        type: 'string',
        enum: list.map((operation) => operation.provider),
        description: 'Source platform.'
      },
      id: {
        type: 'string',
        minLength: 1,
        description:
          'The item to read: an ID or a URL. Accepted forms depend on the provider; see the tool description.'
      },
      ...(has('page') && {
        page: {
          type: 'integer',
          minimum: 1,
          description:
            'Page number, 1-based, for providers that page with `page`.'
        }
      }),
      ...(has('cursor') && {
        cursor: {
          type: 'string',
          description:
            'Value of `nextCursor` from the previous response, for providers that page with cursors. Facebook replies: a comment `repliesCursor`.'
        }
      }),
      ...(withOptions && {
        options: {
          type: 'object',
          description:
            'Provider-specific parameters listed in the tool description, such as `sort` or `language`.',
          additionalProperties: { type: ['string', 'integer'] }
        }
      })
    },
    required: ['provider', 'id'],
    additionalProperties: false
  }
}

// Catalog returned by the list_providers tool.
export function providerCatalog() {
  const providers = new Map<string, { name: string; resources: unknown[] }>()
  for (const operation of operations) {
    const entry = providers.get(operation.provider) ?? {
      name: operation.providerName,
      resources: []
    }
    entry.resources.push({
      resource: operation.resource,
      summary: operation.summary,
      paging: operation.paging,
      docs: operation.docsUrl,
      params: operation.params.map((param) => ({
        name: param.name,
        required: param.required,
        description: param.description,
        ...(param.schema.enum && { values: param.schema.enum })
      }))
    })
    providers.set(operation.provider, entry)
  }
  return [...providers].map(([provider, entry]) => ({ provider, ...entry }))
}
