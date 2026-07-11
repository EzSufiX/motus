# Contributing

## Overview

Thank you for your interest in contributing to the Motus fitness platform! This document provides guidelines for contributing to the project.

## Code of Conduct

### Our Pledge

We are committed to providing a welcoming and inclusive environment for all contributors.

### Our Standards

- Use welcoming and inclusive language
- Be respectful of different viewpoints and experiences
- Gracefully accept constructive criticism
- Focus on what is best for the community
- Show empathy towards other community members

### Unacceptable Behavior

- Harassment or discriminatory language
- Personal attacks
- Trolling or insulting comments
- Public or private harassment
- Publishing others' private information

## Getting Started

### For New Contributors

1. Read this document
2. Read the [Development Guide](./Development.md)
3. Set up your development environment
4. Find an issue to work on
5. Ask questions in discussions or issues

### Setting Up

Follow the setup instructions in the [Development Guide](./Development.md).

## How to Contribute

### Reporting Bugs

Before creating bug reports, check existing issues to avoid duplicates.

When creating a bug report:
- Use a clear and descriptive title
- Describe the exact steps to reproduce the problem
- Provide specific examples to demonstrate the problem
- Describe the behavior you expected
- Include environment details (OS, browser, app version)

### Suggesting Enhancements

Enhancement suggestions are welcome!

When suggesting an enhancement:
- Use a clear and descriptive title
- Provide a detailed description of the enhancement
- Explain why this enhancement would be useful
- Provide examples of how the enhancement would be used

### Pull Requests

#### Before Creating a PR

1. Fork the repository
2. Create a branch for your changes
3. Make your changes following the development guidelines
4. Write tests for your changes
5. Ensure all tests pass
6. Update documentation if needed

#### Creating a PR

1. Update your branch with the latest changes:
```bash
git fetch origin
git rebase origin/develop
```

2. Create a pull request to `develop`
3. Fill out the PR template
4. Link related issues
5. Request review from maintainers

#### PR Guidelines

- Keep PRs focused and small
- Write clear commit messages
- Add tests for new features
- Update documentation
- Ensure CI checks pass
- Respond to review feedback promptly

## Development Guidelines

### Code Style

Follow the code style guidelines in the [Development Guide](./Development.md).

### Testing

- Write tests for new features
- Ensure all tests pass before submitting
- Maintain test coverage above 80%

### Documentation

- Update relevant documentation for changes
- Add comments for complex logic
- Keep README files up to date

## Project Structure

Understanding the project structure is important for effective contributions:

```
motus/
├── apps/                    # Applications
│   ├── mobile/             # React Native app
│   ├── coach-dashboard/    # Coach dashboard
│   └── admin-dashboard/    # Admin dashboard
├── packages/               # Shared packages
│   ├── ui/                # UI components
│   ├── types/             # TypeScript types
│   ├── config/            # Configurations
│   └── utils/             # Utilities
└── docs/                  # Documentation
```

## Types of Contributions

### Code Contributions

- Bug fixes
- New features
- Performance improvements
- Refactoring

### Documentation Contributions

- Improving existing documentation
- Adding new documentation
- Fixing typos and errors
- Translating documentation

### Design Contributions

- UI/UX improvements
- Design system updates
- Accessibility improvements

### Testing Contributions

- Writing tests
- Improving test coverage
- Adding E2E tests

## Review Process

### What We Look For

- Code quality and style
- Test coverage
- Documentation
- Performance impact
- Security considerations
- Breaking changes

### Review Timeline

- Initial review within 3-5 business days
- Additional reviews as needed
- Merge after approval

## Release Process

### Versioning

We follow semantic versioning:
- MAJOR version for incompatible changes
- MINOR version for backwards-compatible functionality
- PATCH version for backwards-compatible bug fixes

### Release Checklist

- Update version numbers
- Update CHANGELOG
- Tag release
- Deploy to production
- Announce release

## Recognition

Contributors will be recognized in:
- CONTRIBUTORS file
- Release notes
- Project documentation

## Getting Help

### Questions

- Open a discussion for questions
- Check existing discussions
- Read documentation first

### Issues

- Search existing issues
- Create new issue with details
- Provide reproduction steps

### Communication

- Be patient with responses
- Be respectful and professional
- Follow code of conduct

## License

By contributing, you agree that your contributions will be licensed under the same license as the project.

## Additional Resources

- [Development Guide](./Development.md)
- [Architecture](./Architecture.md)
- [API Documentation](./API.md)
- [Roadmap](./Roadmap.md)

Thank you for contributing to Motus!
