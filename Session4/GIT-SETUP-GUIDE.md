# Git Version Control Setup - Session 5

## Repository Status
✅ Git repository initialized
✅ .gitignore configured

## Git Commands Guide

### Initial Setup (if not already done)
```bash
# Configure your Git identity (replace with your info)
git config user.name "Your Name"
git config user.email "your.email@example.com"

# Optional: Configure global settings
git config --global user.name "Your Name"
git config --global user.email "your.email@example.com"
```

### Initial Commit
```bash
# Stage all files
git add .

# Create initial commit
git commit -m "Initial commit: Session 5 E2E Testing project setup"
```

### Create Feature Branch for Session 5
```bash
# Create and switch to feature branch
git checkout -b feature/session5-e2e-testing

# Or using newer syntax
git switch -c feature/session5-e2e-testing
```

### Commit Changes by Feature
```bash
# Stage specific files
git add tests/fixtures/test-fixtures.ts
git commit -m "feat: Add custom Playwright fixtures for reusable test setup"

git add tests/e2e-ui-api.spec.ts
git commit -m "feat: Add E2E tests combining UI and API validation"

git add tests/corner-case.spec.ts
git commit -m "feat: Add comprehensive corner case tests"

git add playwright.config.ts
git commit -m "config: Enhanced Playwright config with retry, workers, and reporting"

git add SESSION5-README.md
git commit -m "docs: Add Session 5 comprehensive documentation"
```

### Or Commit All at Once
```bash
# Stage all changes
git add .

# Commit with descriptive message
git commit -m "feat: Complete Session 5 E2E testing implementation

- Add custom fixtures for LoginPage, DashboardPage, and authenticated sessions
- Implement E2E tests combining UI flows with API validation
- Add 30+ corner case tests covering edge scenarios
- Configure retry mechanism (2 local, 3 CI) and workers (4 local, 2 CI)
- Enable screenshot and video recording on test failures
- Setup multiple reporters (HTML, JSON, JUnit)
- Add comprehensive documentation and Git setup guide"
```

### View Status and History
```bash
# Check repository status
git status

# View commit history
git log --oneline

# View detailed commit history
git log

# View changes in files
git diff
```

### Branch Management
```bash
# List all branches
git branch

# Switch between branches
git checkout main
git checkout feature/session5-e2e-testing

# Merge feature branch to main
git checkout main
git merge feature/session5-e2e-testing

# Delete branch after merge
git branch -d feature/session5-e2e-testing
```

### Working with Remote Repository

#### First Time Setup
```bash
# Add remote repository (replace with your GitHub/GitLab URL)
git remote add origin https://github.com/yourusername/playwright-session5.git

# Verify remote
git remote -v

# Push initial commit
git push -u origin main
```

#### Regular Push
```bash
# Push feature branch
git push -u origin feature/session5-e2e-testing

# Push to main branch
git push origin main
```

### Pulling Changes
```bash
# Fetch and merge changes from remote
git pull origin main

# Fetch without merging
git fetch origin
```

### Undoing Changes
```bash
# Unstage files
git restore --staged <file>

# Discard changes in working directory
git restore <file>

# Undo last commit (keep changes)
git reset --soft HEAD~1

# Undo last commit (discard changes)
git reset --hard HEAD~1
```

### Useful Git Commands
```bash
# View file history
git log --follow <file>

# View changes in specific commit
git show <commit-hash>

# Create a tag for release
git tag -a v1.0.0 -m "Session 5 Release"
git push origin v1.0.0

# Cherry-pick specific commit
git cherry-pick <commit-hash>

# Stash changes temporarily
git stash
git stash pop

# View git configuration
git config --list
```

## Recommended Workflow

### 1. Initial Setup
```bash
cd "c:\Users\JeslurRahman\Verdentra\Playwright\Session3 - Copy"
git init
git config user.name "Your Name"
git config user.email "your.email@example.com"
```

### 2. Create Initial Commit
```bash
git add .
git commit -m "Initial commit: Session 5 E2E Testing setup"
```

### 3. Create Feature Branch
```bash
git checkout -b feature/session5-e2e-testing
```

### 4. Make Changes and Commit
```bash
# Work on your features...
git add .
git commit -m "feat: Implement E2E tests with fixtures"
```

### 5. Connect to Remote (Optional)
```bash
# Create repository on GitHub/GitLab first, then:
git remote add origin <your-repo-url>
git push -u origin main
git push -u origin feature/session5-e2e-testing
```

### 6. Create Pull Request
- Go to GitHub/GitLab
- Create Pull Request from `feature/session5-e2e-testing` to `main`
- Review changes
- Merge when approved

## Best Practices

1. **Commit Often**: Make small, focused commits
2. **Write Good Messages**: Use clear, descriptive commit messages
3. **Use Branches**: Create feature branches for new work
4. **Review Before Commit**: Check `git status` and `git diff`
5. **Pull Before Push**: Always pull latest changes before pushing
6. **Don't Commit Sensitive Data**: Use .gitignore for secrets
7. **Tag Releases**: Use semantic versioning tags

## Commit Message Conventions

```
feat: New feature
fix: Bug fix
docs: Documentation changes
style: Code style changes (formatting)
refactor: Code refactoring
test: Adding or updating tests
chore: Maintenance tasks
perf: Performance improvements
ci: CI/CD changes
```

### Examples:
```bash
git commit -m "feat: Add authentication fixture"
git commit -m "fix: Resolve timeout issue in corner case tests"
git commit -m "docs: Update README with API testing examples"
git commit -m "test: Add edge case for SQL injection"
git commit -m "refactor: Improve page object structure"
```

## .gitignore Highlights

The following are already configured to be ignored:
- `node_modules/`
- `test-results/`
- `playwright-report/`
- Video and screenshot artifacts
- Environment files (.env)
- IDE configuration files
- OS-specific files

## Integration with CI/CD

### GitHub Actions Example
```yaml
name: Playwright Tests

on:
  push:
    branches: [ main, develop ]
  pull_request:
    branches: [ main ]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
      - name: Install dependencies
        run: npm ci
      - name: Install Playwright
        run: npx playwright install --with-deps
      - name: Run tests
        run: npx playwright test
        env:
          CI: true
      - uses: actions/upload-artifact@v3
        if: always()
        with:
          name: playwright-report
          path: playwright-report/
          retention-days: 30
```

## Quick Reference Card

```bash
# Setup
git init
git config user.name "Name"
git config user.email "email"

# Basic workflow
git status              # Check status
git add .              # Stage all
git commit -m "msg"    # Commit
git push               # Push to remote

# Branching
git branch             # List branches
git checkout -b name   # Create branch
git merge name         # Merge branch

# Undo
git restore file       # Discard changes
git reset --soft HEAD~1  # Undo commit

# Remote
git remote add origin url
git push -u origin main
git pull origin main
```

---

**Git Setup Complete!** 🎉

You're now ready to version control your Playwright E2E testing project!
