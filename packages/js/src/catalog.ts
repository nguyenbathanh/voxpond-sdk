import { operations } from './operations.gen.js'

// How an endpoint pages: `page` and `hasMore`, `cursor` and `nextCursor`, or
// a single native page.
export type Paging = 'page' | 'cursor' | 'none'

export type ParamSchema = {
  type: 'string' | 'integer'
  enum?: readonly string[]
  default?: string | number
  minimum?: number
  maximum?: number
  pattern?: string
  minLength?: number
  maxLength?: number
}

export type OperationParam = {
  name: string
  required: boolean
  description: string
  schema: ParamSchema
}

// One API endpoint, as described in the Voxpond OpenAPI document.
export type Operation = {
  provider: string
  providerName: string
  resource: string
  path: string
  operationId: string
  summary: string
  docsUrl: string
  paging: Paging
  // Response key of the item list, or null for details, price, and reels.
  listKey: string | null
  params: readonly OperationParam[]
}

export { operations }

export const providerSlugs: readonly string[] = [
  ...new Set(operations.map((operation) => operation.provider))
]

export function findOperation(provider: string, resource: string) {
  return operations.find(
    (operation) =>
      operation.provider === provider && operation.resource === resource
  )
}

// "google-play" -> "googlePlay"
export const camelCase = (slug: string) =>
  slug.replace(/-([a-z0-9])/g, (_, letter: string) => letter.toUpperCase())
