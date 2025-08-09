# IBM i MCP Server - Development Guide

## Overview

This document provides a comprehensive step-by-step guide on how the IBM i Model Context Protocol (MCP) Server was built, how to install it, run it, and integrate it with AI assistants.

## Table of Contents

1. [Architecture Overview](#architecture-overview)
2. [Step-by-Step Build Process](#step-by-step-build-process)
3. [Installation Guide](#installation-guide)
4. [Configuration](#configuration)
5. [Usage Guide](#usage-guide)
6. [Development Workflow](#development-workflow)
7. [Troubleshooting](#troubleshooting)
8. [Contributing](#contributing)

## Architecture Overview

### What is MCP?

The Model Context Protocol (MCP) is a standardized protocol that allows AI assistants to securely access external data sources and tools. This IBM i MCP Server acts as a bridge between AI assistants and IBM i AS/400 systems.

### Server Components

```
┌─────────────────────────┐
│     AI Assistant        │
│   (ChatGPT, Claude)     │
└──────────┬──────────────┘
           │ MCP Protocol
           │ (JSON-RPC 2.0)
┌──────────▼──────────────┐
│   IBM i MCP Server      │
│  ┌─────────────────────┐│
│  │      Tools          ││
│  │ • connect_ibmi      ││
│  │ • list_members      ││
│  │ • read_member       ││
│  │ • write_member      ││
│  │ • compile_member    ││
│  └─────────────────────┘│
│  ┌─────────────────────┐│
│  │    Resources        ││
│  │ • source-member     ││
│  │   URI templates     ││
│  └─────────────────────┘│
└──────────┬──────────────┘
           │ IBM i APIs
           │ (SSH/Telnet/REST)
┌──────────▼──────────────┐
│   IBM i AS/400 System   │
│ ┌─────────────────────┐ │
│ │   Source Members    │ │
│ │ • RPG Programs      │ │
│ │ • Display Files     │ │
│ │ • Copy Members      │ │
│ └─────────────────────┘ │
└─────────────────────────┘
```

## Step-by-Step Build Process

### Phase 1: Project Setup

#### Step 1: Initialize Node.js Project
```bash
mkdir ibmi-mcp-server
cd ibmi-mcp-server
npm init -y
```

#### Step 2: Install Dependencies
```bash
# Core MCP SDK
npm install @modelcontextprotocol/sdk@^1.0.4

# Schema validation
npm install zod@^3.23.8

# Development dependencies
npm install --save-dev typescript@^5.0.0
npm install --save-dev @types/node@^20.0.0
npm install --save-dev eslint@^8.0.0
npm install --save-dev @typescript-eslint/parser@^6.0.0
npm install --save-dev @typescript-eslint/eslint-plugin@^6.0.0
```

#### Step 3: Configure TypeScript
Created `tsconfig.json`:
```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "node",
    "esModuleInterop": true,
    "allowSyntheticDefaultImports": true,
    "strict": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "outDir": "./build",
    "rootDir": "./src",
    "declaration": true,
    "declarationMap": true,
    "sourceMap": true,
    "resolveJsonModule": true,
    "types": ["node"]
  }
}
```

### Phase 2: MCP Server Implementation

#### Step 4: Server Initialization
```typescript
import { McpServer, ResourceTemplate } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

const server = new McpServer({
  name: "ibmi-mcp-server",
  version: "1.0.0",
}, {
  capabilities: {
    resources: {},
    tools: {},
  }
});
```

#### Step 5: IBM i Connection Management
Implemented connection schema and global configuration:
```typescript
const IbmiConfigSchema = z.object({
  host: z.string(),
  user: z.string(),
  password: z.string().optional(),
  port: z.number().default(23),
  library: z.string().default("QGPL"),
  sourceFile: z.string().default("QRPGLESRC"),
});
```

#### Step 6: Tool Implementation
Created 5 essential tools:

1. **connect_ibmi**: System connection
2. **list_source_members**: Member listing with filtering
3. **read_source_member**: Content reading with line ranges
4. **write_source_member**: Writing with source mark "5719A"
5. **compile_source_member**: Compilation support

#### Step 7: Resource Templates
Implemented dynamic resource access:
```typescript
server.registerResource(
  "source-member",
  new ResourceTemplate("ibmi://source/{library}/{sourceFile}/{member}", {
    list: undefined,
  }),
  {
    name: "IBM i Source Member",
    description: "Access to IBM i source members",
    mimeType: "text/plain",
  },
  async (uri, variables) => {
    // Resource reading implementation
  }
);
```

#### Step 8: Source Marking Implementation
Automatic "5719A" marking for modified lines:
- RPG sources: Position 75+
- DDS sources: Position 81+
- Other sources: Appropriate positioning

### Phase 3: VS Code Integration

#### Step 9: Debug Configuration
Created `.vscode/launch.json`:
```json
{
  "type": "node",
  "request": "launch",
  "name": "Debug IBM i MCP Server",
  "program": "${workspaceFolder}/build/index.js",
  "console": "integratedTerminal",
  "preLaunchTask": "build"
}
```

#### Step 10: Build Tasks
Created `.vscode/tasks.json` with build and watch tasks.

## Installation Guide

### Prerequisites

- **Node.js**: Version 18.0.0 or higher
- **npm**: Latest version
- **Git**: For cloning the repository
- **VS Code**: Recommended for development

### Quick Installation

1. **Clone the repository:**
```bash
git clone https://github.com/[your-username]/ibmi-mcp-server.git
cd ibmi-mcp-server
```

2. **Install dependencies:**
```bash
npm install
```

3. **Build the project:**
```bash
npm run build
```

4. **Test the installation:**
```bash
npm test
```

### Development Installation

1. **Clone and install as above**

2. **Start development mode:**
```bash
npm run dev
```

3. **Run with debugging in VS Code:**
   - Open project in VS Code
   - Press F5 to start debugging
   - Use breakpoints for debugging

## Configuration

### MCP Client Configuration

Add to your MCP client configuration (e.g., `mcp.json`):

```json
{
  "mcpServers": {
    "ibmi-mcp-server": {
      "command": "node",
      "args": ["path/to/ibmi-mcp-server/build/index.js"],
      "env": {
        "NODE_ENV": "production"
      }
    }
  }
}
```

### Environment Variables

Create `.env` file in project root:
```bash
# Default IBM i settings
DEFAULT_IBMI_HOST=your-ibmi-system.com
DEFAULT_IBMI_USER=your-username
DEFAULT_LIBRARY=MYLIB
DEFAULT_SOURCE_FILE=QRPGLESRC

# Development settings
NODE_ENV=development
DEBUG=true
```

## Usage Guide

### Connecting to IBM i

1. **Use the connect_ibmi tool:**
```json
{
  "tool": "connect_ibmi",
  "parameters": {
    "host": "ibmi-system.company.com",
    "user": "DEVELOPER",
    "library": "MYLIB",
    "sourceFile": "QRPGLESRC"
  }
}
```

### Managing Source Members

2. **List source members:**
```json
{
  "tool": "list_source_members",
  "parameters": {
    "type": "RPGLE"
  }
}
```

3. **Read a source member:**
```json
{
  "tool": "read_source_member",
  "parameters": {
    "member": "MYPROG",
    "startLine": 1,
    "endLine": 50
  }
}
```

4. **Write/update a source member:**
```json
{
  "tool": "write_source_member",
  "parameters": {
    "member": "MYPROG",
    "content": "// Updated RPG code here",
    "sourceType": "RPGLE",
    "description": "Updated by AI assistant"
  }
}
```

5. **Compile a source member:**
```json
{
  "tool": "compile_source_member",
  "parameters": {
    "member": "MYPROG",
    "sourceType": "RPGLE"
  }
}
```

### Using Resources

Access source members as resources:
```
ibmi://source/MYLIB/QRPGLESRC/MYPROG
```

## Development Workflow

### Daily Development

1. **Start development server:**
```bash
npm run dev
```

2. **Make changes to src/index.ts**

3. **Test changes:**
```bash
npm test
```

4. **Debug in VS Code:**
   - Set breakpoints
   - Press F5
   - Use Debug Console

### Adding New Tools

1. **Define tool schema:**
```typescript
server.registerTool(
  "new_tool_name",
  {
    description: "Tool description",
    inputSchema: {
      param1: z.string().describe("Parameter description"),
    },
  },
  async ({ param1 }) => {
    // Implementation
    return {
      content: [{ type: "text", text: "Result" }],
    };
  }
);
```

2. **Test the new tool**
3. **Update documentation**

### Code Quality

- **Linting:** `npm run lint`
- **Type checking:** `npm run build`
- **Testing:** `npm test`

## Troubleshooting

### Common Issues

#### 1. Build Errors
```
Error: Cannot find module '@modelcontextprotocol/sdk'
```
**Solution:** Run `npm install`

#### 2. Connection Issues
```
Error: Not connected to IBM i system
```
**Solution:** Use `connect_ibmi` tool first

#### 3. Permission Errors
```
Error: Access denied to library
```
**Solution:** Check IBM i user permissions

#### 4. Source Mark Issues
```
Line too long with source mark
```
**Solution:** Source mark positioning is automatic, check line length

### Debug Mode

Run with debug logging:
```bash
DEBUG=* node build/index.js
```

### Verbose Logging

Enable in development:
```bash
NODE_ENV=development npm start
```

## Performance Considerations

- **Connection Pooling**: Consider implementing for production
- **Caching**: Source member metadata caching
- **Timeouts**: Configure appropriate timeouts for IBM i operations
- **Rate Limiting**: Implement for production deployments

## Security Considerations

- **Credentials**: Never commit credentials to Git
- **Environment Variables**: Use .env files for sensitive data
- **Access Control**: Implement IBM i user permission checks
- **Logging**: Avoid logging sensitive information

## Contributing

### Development Setup

1. Fork the repository
2. Create feature branch: `git checkout -b feature/new-feature`
3. Make changes
4. Add tests
5. Run quality checks: `npm run lint && npm test`
6. Commit changes: `git commit -m "Add new feature"`
7. Push branch: `git push origin feature/new-feature`
8. Create Pull Request

### Code Style

- Use TypeScript strict mode
- Follow ESLint configuration
- Add JSDoc comments for public APIs
- Write tests for new features

### Testing

- Unit tests for individual functions
- Integration tests for MCP protocol compliance
- Manual testing with real IBM i systems

## License

MIT License - see LICENSE file for details.

## Support

- **Issues**: GitHub Issues
- **Discussions**: GitHub Discussions
- **Documentation**: This guide and README.md

---

*Built with ❤️ for the IBM i community*
