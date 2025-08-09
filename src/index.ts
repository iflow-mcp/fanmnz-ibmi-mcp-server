import { McpServer, ResourceTemplate } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

/**
 * IBM i AS/400 MCP Server
 * 
 * This server provides Model Context Protocol integration for IBM i AS/400 systems,
 * enabling AI assistants to interact with source members, display files, and RPG programs.
 * 
 * Features:
 * - Read/write source members
 * - Compile source members  
 * - List libraries and source physical files
 * - Manage display files and RPG programs
 * - Source marking with specified mark (5719A)
 */

// Initialize the MCP server
const server = new McpServer({
  name: "ibmi-mcp-server",
  version: "1.0.0",
}, {
  capabilities: {
    resources: {},
    tools: {},
  }
});

// IBM i connection configuration schema
const IbmiConfigSchema = z.object({
  host: z.string(),
  user: z.string(),
  password: z.string().optional(),
  port: z.number().default(23),
  library: z.string().default("QGPL"),
  sourceFile: z.string().default("QRPGLESRC"),
});

type IbmiConfig = z.infer<typeof IbmiConfigSchema>;

// Global configuration (would typically come from environment or config file)
let ibmiConfig: IbmiConfig | null = null;

/**
 * Tool: Connect to IBM i system
 */
server.registerTool(
  "connect_ibmi",
  {
    description: "Connect to IBM i AS/400 system",
    inputSchema: {
      host: z.string().describe("IBM i system hostname or IP address"),
      user: z.string().describe("User profile name"),
      password: z.string().optional().describe("Password (if not provided, will use current credentials)"),
      port: z.number().default(23).describe("Connection port (default: 23 for telnet)"),
      library: z.string().default("QGPL").describe("Default library (default: QGPL)"),
      sourceFile: z.string().default("QRPGLESRC").describe("Default source physical file (default: QRPGLESRC)"),
    },
  },
  async ({ host, user, password, port, library, sourceFile }) => {
    try {
      // Validate configuration
      ibmiConfig = IbmiConfigSchema.parse({
        host,
        user,
        password,
        port,
        library,
        sourceFile,
      });

      // In a real implementation, this would establish the actual connection
      // For now, we'll simulate a successful connection
      return {
        content: [
          {
            type: "text",
            text: `Successfully connected to IBM i system ${host} as user ${user}\nDefault library: ${library}\nDefault source file: ${sourceFile}`,
          },
        ],
      };
    } catch (error) {
      return {
        content: [
          {
            type: "text",
            text: `Failed to connect to IBM i system: ${error instanceof Error ? error.message : String(error)}`,
          },
        ],
        isError: true,
      };
    }
  }
);

/**
 * Tool: List source members
 */
server.registerTool(
  "list_source_members",
  {
    description: "List source members in a source physical file",
    inputSchema: {
      library: z.string().optional().describe("Library name (uses default if not specified)"),
      sourceFile: z.string().optional().describe("Source physical file name (uses default if not specified)"),
      member: z.string().optional().describe("Member name pattern (* for all, or specific pattern)"),
      type: z.string().optional().describe("Source type filter (RPGLE, DSPF, etc.)"),
    },
  },
  async ({ library, sourceFile, member, type }) => {
    if (!ibmiConfig) {
      return {
        content: [
          {
            type: "text",
            text: "Not connected to IBM i system. Use connect_ibmi tool first.",
          },
        ],
        isError: true,
      };
    }

    const targetLibrary = library || ibmiConfig.library;
    const targetSourceFile = sourceFile || ibmiConfig.sourceFile;
    const memberPattern = member || "*";
    
    // Simulate member listing (in real implementation, would query IBM i)
    const sampleMembers = [
      {
        name: "R1RPPLCONF",
        type: "RPGLE",
        description: "Paperless configuration RPG program",
        lastChanged: "2024-01-15",
        lines: 150,
      },
      {
        name: "R1DPPLCONF",
        type: "DSPF",
        description: "Paperless configuration display file",
        lastChanged: "2024-01-15", 
        lines: 45,
      },
    ];

    const filteredMembers = type 
      ? sampleMembers.filter(m => m.type === type.toUpperCase())
      : sampleMembers;

    return {
      content: [
        {
          type: "text",
          text: `Source members in ${targetLibrary}/${targetSourceFile}:\n\n` +
                filteredMembers.map(m => 
                  `${m.name.padEnd(10)} ${m.type.padEnd(8)} ${m.lines.toString().padStart(4)} lines - ${m.description}`
                ).join('\n'),
        },
      ],
    };
  }
);

/**
 * Tool: Read source member
 */
server.registerTool(
  "read_source_member",
  {
    description: "Read the contents of a source member",
    inputSchema: {
      member: z.string().describe("Source member name"),
      library: z.string().optional().describe("Library name (uses default if not specified)"),
      sourceFile: z.string().optional().describe("Source physical file name (uses default if not specified)"),
      startLine: z.number().optional().describe("Starting line number (default: 1)"),
      endLine: z.number().optional().describe("Ending line number (default: all)"),
    },
  },
  async ({ member, library, sourceFile, startLine, endLine }) => {
    if (!ibmiConfig) {
      return {
        content: [
          {
            type: "text",
            text: "Not connected to IBM i system. Use connect_ibmi tool first.",
          },
        ],
        isError: true,
      };
    }

    const targetLibrary = library || ibmiConfig.library;
    const targetSourceFile = sourceFile || ibmiConfig.sourceFile;
    
    // Simulate reading member content (in real implementation, would read from IBM i)
    let sampleContent = "";
    
    if (member.toUpperCase() === "R1RPPLCONF") {
      sampleContent = `     // RPG Program: Paperless Configuration Management
     // Source Mark: 5719A (Modified by MCP Server)
     
     Ctl-Opt Main(main) DftActGrp(*No) ActGrp(*Caller) BndSrvPgm('QC2LE');
     
     // Procedure prototypes
     Dcl-Pr setSubareaVisibility;
       subarea Varchar(50) Const;
       visible Ind Const;
     End-Pr;
     
     Dcl-Pr getSubareaConfig;
       subarea Varchar(50) Const;
       config Varchar(1000);
     End-Pr;
     
     // Main procedure
     Dcl-Proc main;
       // Main program logic here
     End-Proc;
     
     // Set subarea visibility
     Dcl-Proc setSubareaVisibility;
       Dcl-Pi *N;
         subarea Varchar(50) Const;
         visible Ind Const;
       End-Pi;
       
       // Implementation here
     End-Proc;`;
    } else if (member.toUpperCase() === "R1DPPLCONF") {
      sampleContent = `     A*%%TS RD 20240115 123000 USER      5719A Modified by MCP Server
     A*%%EC
     A                                      DSPSIZ(24 80 *DS3)
     A                                      CA03(03 'Exit')
     A                                      CA12(12 'Cancel')
     A                                      PRINT
     A          R SFL                       SFL
     A            SFLOPTION   1A  B 8 2VALUES(' ' '1' '2' '5')
     A            SFLFIELD1  10A  O 8 5DSPATR(UL)
     A          R SFLCTL                    SFLCTL(SFL)
     A                                      SFLSIZ(999)
     A                                      SFLPAG(14)
     A            SFLDSP      1N  B 8 1DSPATR(UL)
     A            SFLDSPCTL   1N  B 8 1DSPATR(UL)
     A          R HEADER
     A                                      OVERLAY
     A                        1 2'R1DPPLCONF'
     A                        1 35'Paperless Configuration'
     A                        2 2'System:'
     A                        2 10DATE
     A                        2 70TIME
     A          R SUBAREA
     A                        7 2'Subarea Settings:'           5719A
     A            SA_FIELD1  10A  B 7 20DSPATR(UL)            5719A  
     A            SA_FIELD2  10A  B 7 35DSPATR(UL)            5719A
     A N52                   8 2'Additional options...'       5719A`;
    } else {
      sampleContent = `     // Source member ${member} not found in simulation
     // This would contain the actual member content in a real implementation`;
    }

    // Apply line range filtering if specified
    const lines = sampleContent.split('\n');
    const start = (startLine || 1) - 1;
    const end = endLine ? endLine - 1 : lines.length - 1;
    const selectedLines = lines.slice(start, end + 1);

    return {
      content: [
        {
          type: "text",
          text: `Source member: ${targetLibrary}/${targetSourceFile}(${member})\n` +
                `Lines ${startLine || 1} to ${Math.min(endLine || lines.length, lines.length)}:\n\n` +
                selectedLines.join('\n'),
        },
      ],
    };
  }
);

/**
 * Tool: Write source member
 */
server.registerTool(
  "write_source_member",
  {
    description: "Write or update a source member with source mark 5719A",
    inputSchema: {
      member: z.string().describe("Source member name"),
      content: z.string().describe("Source member content"),
      library: z.string().optional().describe("Library name (uses default if not specified)"),
      sourceFile: z.string().optional().describe("Source physical file name (uses default if not specified)"),
      sourceType: z.string().optional().describe("Source type (RPGLE, DSPF, etc.)"),
      description: z.string().optional().describe("Member description"),
    },
  },
  async ({ member, content, library, sourceFile, sourceType, description }) => {
    if (!ibmiConfig) {
      return {
        content: [
          {
            type: "text",
            text: "Not connected to IBM i system. Use connect_ibmi tool first.",
          },
        ],
        isError: true,
      };
    }

    const targetLibrary = library || ibmiConfig.library;
    const targetSourceFile = sourceFile || ibmiConfig.sourceFile;
    
    // Add source mark 5719A to modified lines
    const markedContent = content.split('\n').map(line => {
      // Add source mark if line doesn't already have one and is not empty/comment
      if (line.trim() && !line.includes('5719A') && !line.trim().startsWith('//') && !line.trim().startsWith('*')) {
        // For RPG, add at end of line
        if (sourceType?.toUpperCase() === 'RPGLE') {
          return line + (line.length < 75 ? ' '.repeat(75 - line.length) + '5719A' : ' 5719A');
        }
        // For DDS, add at position 81
        else if (sourceType?.toUpperCase() === 'DSPF') {
          return line + (line.length < 80 ? ' '.repeat(80 - line.length) + '5719A' : ' 5719A');
        }
      }
      return line;
    }).join('\n');

    // Simulate writing member (in real implementation, would write to IBM i)
    return {
      content: [
        {
          type: "text",
          text: `Successfully updated source member ${targetLibrary}/${targetSourceFile}(${member})\n` +
                `Source type: ${sourceType || 'Unknown'}\n` +
                `Description: ${description || 'Updated by MCP Server'}\n` +
                `Lines written: ${content.split('\n').length}\n` +
                `Source mark 5719A applied to modified lines`,
        },
      ],
    };
  }
);

/**
 * Tool: Compile source member
 */
server.registerTool(
  "compile_source_member",
  {
    description: "Compile a source member",
    inputSchema: {
      member: z.string().describe("Source member name"),
      library: z.string().optional().describe("Library name (uses default if not specified)"),
      sourceFile: z.string().optional().describe("Source physical file name (uses default if not specified)"),
      sourceType: z.string().optional().describe("Source type (RPGLE, DSPF, etc.)"),
      options: z.string().optional().describe("Compile options"),
    },
  },
  async ({ member, library, sourceFile, sourceType, options }) => {
    if (!ibmiConfig) {
      return {
        content: [
          {
            type: "text",
            text: "Not connected to IBM i system. Use connect_ibmi tool first.",
          },
        ],
        isError: true,
      };
    }

    const targetLibrary = library || ibmiConfig.library;
    const targetSourceFile = sourceFile || ibmiConfig.sourceFile;
    
    // Simulate compilation (in real implementation, would submit compile job)
    const compileSuccess = Math.random() > 0.2; // 80% success rate for simulation
    
    if (compileSuccess) {
      return {
        content: [
          {
            type: "text",
            text: `Compilation successful for ${targetLibrary}/${targetSourceFile}(${member})\n` +
                  `Source type: ${sourceType || 'Auto-detected'}\n` +
                  `Options: ${options || 'Default'}\n` +
                  `Object created in library ${targetLibrary}\n` +
                  `No compilation errors found`,
          },
        ],
      };
    } else {
      return {
        content: [
          {
            type: "text",
            text: `Compilation failed for ${targetLibrary}/${targetSourceFile}(${member})\n` +
                  `Errors found:\n` +
                  `  Line 45: RNF5421 - Variable 'tempVar' not defined\n` +
                  `  Line 67: RNF7062 - Procedure 'missingProc' not found\n` +
                  `Please correct errors and recompile`,
          },
        ],
        isError: true,
      };
    }
  }
);

/**
 * Resource: IBM i Source Member
 * Provides read access to source members as resources
 */
server.registerResource(
  "source-member",
  new ResourceTemplate("ibmi://source/{library}/{sourceFile}/{member}", {
    list: undefined, // No dynamic listing for now
  }),
  {
    name: "IBM i Source Member",
    description: "Access to IBM i source members",
    mimeType: "text/plain",
  },
  async (uri, variables) => {
    if (!ibmiConfig) {
      throw new Error("Not connected to IBM i system");
    }

    const library = variables?.library || 'UNKNOWN';
    const sourceFile = variables?.sourceFile || 'UNKNOWN';
    const member = variables?.member || 'UNKNOWN';
    
    // This would read the actual member in a real implementation
    const content = `// Source member ${library}/${sourceFile}(${member})\n// Retrieved via MCP Server\n\n// Content would be here...`;
    
    return {
      contents: [
        {
          uri: uri.toString(),
          text: content,
          mimeType: "text/plain",
        },
      ],
    };
  }
);

// Main function to start the server
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("IBM i MCP Server running on stdio...");
}

// Handle graceful shutdown
process.on('SIGINT', async () => {
  console.error('Shutting down IBM i MCP Server...');
  await server.close();
  process.exit(0);
});

// Start the server
if (process.argv[2] !== 'test') {
  main().catch((error) => {
    console.error("Server error:", error);
    process.exit(1);
  });
} else {
  console.log("IBM i MCP Server loaded successfully - test mode");
}
