# Schema Caveats

Structured output behavior can vary by endpoint, SDK, model, request helper, and response parser. This repo records observations without turning them into provider rankings.

## Common Compatibility Questions

### Strict JSON Schema

Some clients expose `response_format` with a JSON Schema object and a `strict` flag. Others expose only JSON mode or an SDK helper. Record the exact request shape in the fixture.

### Additional Properties

`additionalProperties: false` is useful for strict extraction tasks, but live model output should still be validated by your application before storage or automation.

### Enums

Enums are easy to express in JSON Schema, but a fixture should separately record whether a sample response used one of the declared values.

### Nested Arrays

Deep arrays of objects can interact with token limits and truncation. Record truncation or omitted optional fields as observations or gaps.

### JSON Mode Fallback

JSON mode can produce valid JSON without enforcing a full schema. Treat it as a fallback path and validate the parsed object against your own schema.

## Neutral Language

Use:

- "observation"
- "gap"
- "not verified in this fixture"
- "request shape represented"
- "requires live validation"

Avoid:

- ranking providers from offline fixtures
- broad quality claims
- guarantees about live behavior
- claims that one provider is broken because a fixture has a gap
