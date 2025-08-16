# Testing

This directory contains tests for the Mythra Glyphnet project.

## Test Structure

- **`test_api_smoke.py`** - Minimal smoke tests for quick validation
- **`test_api.py`** - Comprehensive API endpoint tests
- **`pytest.ini`** - Pytest configuration

## Running Tests

### Quick Smoke Tests
```bash
python -m pytest tests/test_api_smoke.py -v
```

### Full Test Suite
```bash
python -m pytest tests/ -v
```

### Using Test Runner Script
```bash
./run_tests.sh
```

## Test Categories

### Smoke Tests
- Basic API functionality
- Quick validation for development

### API Tests
- **Gallery Endpoint**: HTML response and content type
- **Glyph Endpoint**: Metadata retrieval and error handling
- **Generate Endpoint**: Input validation and success cases
- **Feedback Endpoint**: Payload handling
- **Assets Endpoint**: Static file serving
- **Error Handlers**: 404 and 500 error responses

## Test Configuration

### Pytest Settings (`pytest.ini`)
- **Test discovery**: `tests/` directory
- **File patterns**: `test_*.py`
- **Class patterns**: `Test*`
- **Function patterns**: `test_*`
- **Markers**: smoke, api, integration

### Test Fixtures
- **`client`**: Flask test client for API testing
- **Automatic cleanup**: Context managers for resource management

## CI/CD Integration

### GitHub Actions
- **Matrix testing**: Python 3.11 and 3.12
- **Dependency caching**: Fast dependency installation
- **Validation**: Metadata schema validation
- **Gallery build**: Automatic gallery generation
- **Linting**: Code quality checks

### Local Development
```bash
# Install test dependencies
pip install -r requirements.txt

# Run tests
pytest tests/ -v

# Run with coverage (if pytest-cov installed)
pytest tests/ --cov=src --cov-report=html
```

## Adding New Tests

1. **Create test file**: `tests/test_feature.py`
2. **Follow naming**: `test_function_name`
3. **Use fixtures**: Leverage existing test client
4. **Add markers**: Use appropriate pytest markers
5. **Update CI**: Ensure new tests run in CI

## Test Best Practices

- **Isolation**: Each test should be independent
- **Descriptive names**: Clear test function names
- **Assertions**: Specific assertions with clear messages
- **Fixtures**: Reuse test setup code
- **Error cases**: Test both success and failure scenarios 