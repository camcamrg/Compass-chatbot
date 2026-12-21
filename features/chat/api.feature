Feature: Chat API contract
  POST /api/chat validates input and fails safely, never leaking secrets or
  internals (ADR-0004).

  Audience: api-consumer (direct callers of the endpoint).

  @audience:api-consumer @usecase:valid-request @category:happy @quality:functional @severity:critical
  Scenario: A valid request returns a grounded answer
    When a client POSTs { "message": "What does a nurse do?" }
    Then the response is 200 with an answer, citations, and a grounded flag

  @audience:api-consumer @usecase:empty-message @category:boundary @quality:functional @severity:high
  Scenario: An empty message is rejected
    When a client POSTs { "message": "" }
    Then the response is 400 with a clear error

  @audience:api-consumer @usecase:whitespace-message @category:boundary @quality:functional @severity:medium
  Scenario: A whitespace-only message is rejected
    When a client POSTs a message of only spaces and tabs
    Then the response is 400

  @audience:api-consumer @usecase:missing-message @category:negative @quality:functional @severity:high
  Scenario: A missing message field is rejected
    When a client POSTs an object with no message field
    Then the response is 400

  @audience:api-consumer @usecase:non-string-message @category:negative @quality:functional @severity:medium
  Scenario: A non-string message is rejected
    When a client POSTs { "message": 42 }
    Then the response is 400

  @audience:api-consumer @usecase:overlong-message @category:boundary @quality:performance @severity:medium
  Scenario: An over-long message is rejected
    When a client POSTs a message longer than the 2000-character limit
    Then the response is 400

  @audience:api-consumer @usecase:malformed-json @category:error @quality:functional @severity:medium
  Scenario: Malformed JSON is rejected
    When a client POSTs a body that is not valid JSON
    Then the response is 400

  @audience:api-consumer @usecase:backend-failure @category:error @quality:security @severity:critical
  Scenario: A backend failure returns a safe, generic error
    Given Supabase or OpenRouter is unavailable
    When a client POSTs a valid message
    Then the response is 502 with a generic message
    And no secret, key, or stack trace is exposed to the client

  @audience:api-consumer @usecase:injection-input @category:adverse @quality:security @severity:high
  Scenario: SQL-injection-looking input is treated as plain text
    When a client POSTs a message containing SQL-like characters
    Then the input is passed only as a parameter, never concatenated into SQL
    And no error or data exposure results
