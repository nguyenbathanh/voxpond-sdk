# voxpond-mcp

MCP server for the [Voxpond API](https://voxpond.com/docs). It lets Claude, Cursor, VS Code, Windsurf, and other MCP clients read public reviews, comments, posts, details, and prices from Google Maps, Google Play, Trustpilot, Booking.com, Expedia, Agoda, Airbnb, TripAdvisor, G2, Shopee, Lazada, TikTok, Instagram, Threads, and Facebook.

Ask things like:

- "Summarize the 30 newest Google Maps reviews of this place: ChIJb8Jg9pZYwokR-qHGtvSkLzs"
- "What do buyers complain about in the reviews of this Shopee product? https://shopee.vn/product/1397276155/26268454916"
- "Compare the Agoda scores of these two hotels by traveler type."

## Setup

1. Create an API token in the [Voxpond dashboard](https://voxpond.com/dashboard).
2. Add the server to your client with the token as `VOXPOND_API_TOKEN`. It runs with Node.js 20 or later through `npx`.

### Claude Code

```bash
claude mcp add voxpond -e VOXPOND_API_TOKEN=YOUR_API_TOKEN -- npx -y voxpond-mcp
```

### Claude Desktop

Add this to `claude_desktop_config.json` (Settings, Developer, Edit Config), then restart Claude Desktop:

```json
{
  "mcpServers": {
    "voxpond": {
      "command": "npx",
      "args": ["-y", "voxpond-mcp"],
      "env": { "VOXPOND_API_TOKEN": "YOUR_API_TOKEN" }
    }
  }
}
```

### Cursor

Add this to `~/.cursor/mcp.json`, or to `.cursor/mcp.json` in a project:

```json
{
  "mcpServers": {
    "voxpond": {
      "command": "npx",
      "args": ["-y", "voxpond-mcp"],
      "env": { "VOXPOND_API_TOKEN": "YOUR_API_TOKEN" }
    }
  }
}
```

### VS Code

Add this to `.vscode/mcp.json`. VS Code asks for the token once and stores it:

```json
{
  "inputs": [
    { "type": "promptString", "id": "voxpond-token", "description": "Voxpond API token", "password": true }
  ],
  "servers": {
    "voxpond": {
      "type": "stdio",
      "command": "npx",
      "args": ["-y", "voxpond-mcp"],
      "env": { "VOXPOND_API_TOKEN": "${input:voxpond-token}" }
    }
  }
}
```

### Windsurf

Add the same `mcpServers` entry as for Cursor to `~/.codeium/windsurf/mcp_config.json`.

## Tools

| Tool | What it does |
| --- | --- |
| `list_providers` | Lists platforms, endpoints, accepted `id` forms, paging, and parameters. Uses no credits. |
| `get_reviews` | One page of reviews of a place, product, app, property, or company. |
| `get_details` | Details and totals, such as name, average rating, and review count. |
| `get_comments` | One page of comments of a post or video, or replies where supported. |
| `get_posts` | One page of posts of a public profile or group. |
| `get_price` | Current and original prices, discount, and variant prices of a Shopee or Lazada product. |
| `get_reels` | Details of a Facebook reel or video. |

Every `get_*` tool takes `provider`, `id` (an ID or URL), `page` or `cursor` for the next page, and `options` for platform parameters such as `sort`, `language`, or `travelerType`. All tools are read-only.

## Credits and limits

Each successful `get_*` call uses one credit from your Voxpond account, and returns one page. The API allows 1 request per second per platform. Ask for a page count, for example "the first 3 pages", to keep usage predictable. See [pricing](https://voxpond.com/pricing).

## Environment variables

| Name | Required | Meaning |
| --- | --- | --- |
| `VOXPOND_API_TOKEN` | Yes | API token from the dashboard. Without it, tools answer with setup steps. |
| `VOXPOND_BASE_URL` | No | API origin. Default `https://voxpond.com`. |

## Links

- [MCP setup docs](https://voxpond.com/docs/mcp)
- [API docs](https://voxpond.com/docs)
- [Source](https://github.com/nguyenbathanh/voxpond-sdk/tree/main/packages/mcp)

MIT license.
