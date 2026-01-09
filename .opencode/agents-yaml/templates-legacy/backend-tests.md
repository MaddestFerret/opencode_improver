# Backend Test Plan

## Feature: {{FEATURE_NAME}}
## Task: {{TASK_ID}}
## Phase: {{PHASE_ID}}

### Overview
{{FEATURE_DESCRIPTION}}

### Test Framework
{{TEST_FRAMEWORK}}

### Coverage Target
**Minimum**: 80%

---

## Unit Tests

### {{MODULE_NAME}}

#### Test: {{TEST_NAME}}
**Description**: {{TEST_DESCRIPTION}}

```{{LANGUAGE}}
{{TEST_CODE}}
```

**Expected**: {{EXPECTED_RESULT}}
**Status**: _[Pass/Fail]_

---

## Integration Tests

### API Endpoint Tests

#### {{ENDPOINT_PATH}}

**Test: {{TEST_NAME}}**
- **Request**:
  - Method: {{METHOD}}
  - URL: {{URL}}
  - Body: {{BODY}}

- **Expected Response**:
  - Status: {{STATUS}}
  - Body: {{RESPONSE_BODY}}

- **Actual**: _[To be filled]_

---

## Test Results Summary

| Category | Tests | Passed | Failed | Coverage |
|----------|-------|--------|--------|----------|
| Unit | {{COUNT}} | {{PASSED}} | {{FAILED}} | {{COVERAGE}}% |
| Integration | {{COUNT}} | {{PASSED}} | {{FAILED}} | - |
| Total | {{TOTAL}} | {{PASSED}} | {{FAILED}} | {{COVERAGE}}% |

---

## Failed Tests

### {{FAILED_TEST_NAME}}
**Error**: {{ERROR_MESSAGE}}

**Stack Trace**:
```
{{STACK_TRACE}}
```

**Suggested Fix**: {{FIX_SUGGESTION}}

---

## Coverage Report

```
{{COVERAGE_REPORT}}
```

---

*Generated: {{TIMESTAMP}}*
*Framework: {{TEST_FRAMEWORK}}*
