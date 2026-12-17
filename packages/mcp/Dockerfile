# Runs the published voxpond-mcp package over stdio, for directories that
# start MCP servers in a container. Pass VOXPOND_API_TOKEN at run time:
#   docker run -i --rm -e VOXPOND_API_TOKEN voxpond-mcp
FROM node:22-alpine
RUN npm install -g voxpond-mcp@0.1.2
USER node
ENTRYPOINT ["voxpond-mcp"]
