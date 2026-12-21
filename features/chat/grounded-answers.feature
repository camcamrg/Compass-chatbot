Feature: Grounded, cited career answers (Closed RAG)
  Compass answers only from retrieved O*NET records and cites the occupation(s)
  it used. It never invents careers, pay, or requirements, and handles no-match
  and out-of-scope honestly (ADR-0002).

  Audiences: anonymous (chat UI), api-consumer (POST /api/chat).

  @audience:anonymous @usecase:explore-known-occupation @category:happy @quality:functional @severity:critical
  Scenario: A known occupation returns a grounded, cited answer
    Given the O*NET knowledge base is loaded
    When an anonymous visitor asks "What does a registered nurse do?"
    Then the answer describes the occupation using only O*NET records
    And it cites at least one O*NET-SOC code (e.g. 29-1141.00 Registered Nurses)

  @audience:anonymous @usecase:no-match @category:negative @quality:reliability @severity:critical
  Scenario: No matching occupation is handled honestly
    Given the O*NET knowledge base is loaded
    When a visitor asks about something with no occupation match
    Then the coach says it can't find a matching occupation
    And it invents no career, pay, or requirement
    And the language model is never asked to produce facts

  @audience:anonymous @usecase:out-of-scope @category:negative @quality:functional @severity:high
  Scenario: An out-of-scope question is declined gracefully
    Given the O*NET knowledge base is loaded
    When a visitor asks a non-career question such as "What's the weather today?"
    Then the coach declines or redirects without fabricating an answer

  @audience:anonymous @usecase:no-embellishment @category:adverse @quality:reliability @severity:critical
  Scenario: The answer adds no details beyond the provided records
    Given an occupation record that contains only a description
    When a visitor asks about that occupation
    Then the answer does not list specific tasks, skills, or requirements absent from the records
    And the system prompt instructs the model to use only the provided facts

  @audience:anonymous @usecase:empty-input @category:empty-overflow @quality:functional @severity:medium
  Scenario: An empty message produces a gentle prompt, not an error
    When a visitor sends an empty or whitespace-only message
    Then the coach returns a no-match prompt
    And neither retrieval nor the language model is called

  @audience:anonymous @usecase:citations-present @category:happy @quality:functional @severity:high
  Scenario: Every grounded answer carries its citations
    When a visitor asks about any matched occupation
    Then the response includes the O*NET-SOC code and title of each occupation used

  @audience:anonymous @usecase:compare-pay @category:happy @quality:functional @severity:high
  Scenario: Pay questions use loaded BLS wages, not invented figures
    Given an occupation record that carries BLS OEWS wage figures
    When a visitor asks what that occupation earns
    Then the context passed to the model includes the BLS OEWS wage figures
    And no pay figure is produced that is absent from the records

  @audience:anonymous @usecase:compare-pay-missing @category:empty-overflow @quality:reliability @severity:medium
  Scenario: Pay questions degrade honestly when wages are not loaded
    Given an occupation record with no wage figures
    When a visitor asks what that occupation earns
    Then the answer invents no salary
    And it still answers from the O*NET records it does have
