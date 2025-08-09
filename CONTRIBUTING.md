# Contributing to IBM i MCP Server

We love contributions from the IBM i community! This document provides guidelines for contributing to the project.

## 🚀 Getting Started

### Prerequisites

- Node.js 18.0.0 or higher
- Git
- Basic knowledge of TypeScript and IBM i systems
- Familiarity with Model Context Protocol concepts

### Development Setup

1. **Fork the repository** on GitHub
2. **Clone your fork locally:**
   ```bash
   git clone https://github.com/your-username/ibmi-mcp-server.git
   cd ibmi-mcp-server
   ```
3. **Install dependencies:**
   ```bash
   npm install
   ```
4. **Build the project:**
   ```bash
   npm run build
   ```
5. **Run tests:**
   ```bash
   npm test
   ```

## 🛠 Development Process

### Creating a Feature Branch

```bash
git checkout -b feature/your-feature-name
```

### Making Changes

1. **Write your code** following our coding standards
2. **Add tests** for new functionality
3. **Update documentation** if needed
4. **Run quality checks:**
   ```bash
   npm run lint
   npm test
   npm run build
   ```

### Committing Changes

We follow conventional commit messages:

- `feat:` New features
- `fix:` Bug fixes
- `docs:` Documentation changes
- `style:` Code style changes
- `refactor:` Code refactoring
- `test:` Test additions or modifications
- `chore:` Maintenance tasks

Example:
```bash
git commit -m "feat: add support for COBOL source members"
```

### Submitting Pull Requests

1. **Push your branch:**
   ```bash
   git push origin feature/your-feature-name
   ```
2. **Create a Pull Request** on GitHub
3. **Fill out the PR template** with details about your changes
4. **Wait for review** and address any feedback

## 📝 Coding Standards

### TypeScript Guidelines

- Use **strict TypeScript** configuration
- Add **type annotations** for public APIs
- Use **Zod schemas** for data validation
- Follow **ESLint rules** configured in the project

### Code Style

- **Indentation**: 2 spaces
- **Quotes**: Double quotes for strings
- **Semicolons**: Always use semicolons
- **Naming**: camelCase for variables, PascalCase for types

### Documentation

- Add **JSDoc comments** for public functions
- Update **README.md** for user-facing changes
- Update **DEVELOPMENT_GUIDE.md** for technical changes
- Include **examples** for new features

## 🧪 Testing

### Running Tests

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run with coverage
npm run test:coverage
```

### Writing Tests

- **Unit tests** for individual functions
- **Integration tests** for MCP protocol compliance
- **Mock IBM i responses** for testing
- Test both **success and error cases**

Example test:
```typescript
describe('connect_ibmi tool', () => {
  it('should validate connection parameters', async () => {
    const result = await server.callTool('connect_ibmi', {
      host: 'test-host',
      user: 'testuser'
    });
    expect(result.success).toBe(true);
  });
});
```

## 🔧 Types of Contributions

### 🐛 Bug Reports

When reporting bugs, please include:

- **Clear description** of the issue
- **Steps to reproduce** the problem
- **Expected vs actual behavior**
- **Environment details** (Node.js version, OS, etc.)
- **Relevant error messages** or logs

### ✨ Feature Requests

For new features, please provide:

- **Use case description** - why is this needed?
- **Proposed solution** - how should it work?
- **Alternative approaches** - other ways to solve the problem
- **IBM i context** - how does this relate to IBM i development?

### 📚 Documentation Improvements

- Fix typos or unclear explanations
- Add examples for existing features
- Improve setup instructions
- Translate documentation (if applicable)

### 🔧 Code Contributions

Popular areas for contribution:

#### IBM i Integration
- Additional connection methods (SSH, REST APIs)
- Support for more source types
- Enhanced compilation options
- Job monitoring and status

#### MCP Features
- New tools for IBM i operations
- Resource templates for different data types
- Progress notifications for long operations
- Error handling improvements

#### Developer Experience
- Better debugging tools
- VS Code extension integration
- Configuration management
- Performance optimizations

## 🏷 Adding New Tools

When adding a new MCP tool:

1. **Define the tool schema:**
   ```typescript
   server.registerTool(
     "new_tool_name",
     {
       description: "Clear description of what this tool does",
       inputSchema: {
         param1: z.string().describe("Parameter description"),
         param2: z.number().optional().describe("Optional parameter"),
       },
     },
     async ({ param1, param2 }) => {
       // Implementation here
       return {
         content: [{ type: "text", text: "Result" }],
       };
     }
   );
   ```

2. **Add comprehensive error handling**
3. **Write tests** for the new tool
4. **Update documentation** with examples
5. **Consider IBM i security** implications

## 📋 Pull Request Checklist

Before submitting a PR, ensure:

- [ ] **Code builds** without errors (`npm run build`)
- [ ] **All tests pass** (`npm test`)
- [ ] **Linting passes** (`npm run lint`)
- [ ] **Documentation updated** if needed
- [ ] **Examples provided** for new features
- [ ] **Conventional commit messages** used
- [ ] **PR description** explains the changes
- [ ] **Breaking changes** are clearly noted

## 🤝 Community Guidelines

### Code of Conduct

- **Be respectful** and inclusive
- **Help others** learn and grow
- **Give constructive feedback**
- **Focus on the code**, not the person
- **Celebrate contributions** from all skill levels

### Communication

- **GitHub Issues** for bug reports and feature requests
- **GitHub Discussions** for questions and ideas
- **Pull Request comments** for code review
- **Be patient** - maintainers are often volunteers

## 🏆 Recognition

Contributors will be:

- **Listed in CONTRIBUTORS.md**
- **Mentioned in release notes** for significant contributions
- **Invited to join** the maintainer team for consistent contributors

## 📞 Getting Help

### For Contributors

- **Read the documentation** first (README.md, DEVELOPMENT_GUIDE.md)
- **Search existing issues** for similar problems
- **Ask in GitHub Discussions** for general questions
- **Join our community** channels (if available)

### For Maintainers

- **Review PRs promptly** (within 1 week)
- **Provide helpful feedback**
- **Be welcoming** to new contributors
- **Update documentation** regularly

## 🎯 Project Roadmap

Current priorities:

1. **Core IBM i Integration** - Robust connection and source management
2. **Extended Tool Set** - More IBM i operations (jobs, libraries, objects)
3. **Performance Optimization** - Caching and connection pooling
4. **Security Enhancements** - Better credential management
5. **Documentation** - Comprehensive guides and examples

## 📈 Release Process

1. **Version bumping** follows semantic versioning
2. **Changelog** updated for each release
3. **GitHub releases** created with release notes
4. **npm package** published for new versions

---

Thank you for contributing to the IBM i MCP Server project! Your help makes this tool better for the entire IBM i development community. 🎉
