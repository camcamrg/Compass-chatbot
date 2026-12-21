Feature: Finding the right occupation
  Natural-language questions are matched to occupations by relevance; "fit"
  questions are matched by interest; answers are enriched with tasks, skills,
  knowledge, and preparation when those tables are loaded (ADR-0008).

  Audience: anonymous (chat UI).

  @audience:anonymous @usecase:natural-language-match @category:happy @quality:functional @severity:high
  Scenario: A conversational question matches the right occupation
    Given the O*NET knowledge base is loaded
    When a visitor asks "What are the typical day-to-day tasks of a registered nurse?"
    Then Registered Nurses is among the top matches

  @audience:anonymous @usecase:short-query-match @category:happy @quality:functional @severity:high
  Scenario: A terse query matches
    When a visitor asks "software developer"
    Then Software Developers is the top match

  @audience:anonymous @usecase:fit-routing @category:happy @quality:functional @severity:high
  Scenario: A fit question is answered by interest, not keywords
    Given the interest scores are loaded
    When a visitor asks "What careers fit someone who likes working outdoors?"
    Then occupations are ranked by their Realistic interest score
    And the result is not dominated by keyword collisions like "fitness"

  @audience:anonymous @usecase:gibberish @category:negative @quality:reliability @severity:high
  Scenario: Gibberish returns no match
    When a visitor asks something with no recognizable terms
    Then the coach returns a no-match response rather than a wrong occupation

  @audience:anonymous @usecase:enrichment @category:happy @quality:functional @severity:medium
  Scenario: Answers draw on tasks, skills, knowledge, and preparation
    Given the task, skill, knowledge, and job-zone tables are loaded
    When a visitor asks "What skills and education do I need to become a nurse?"
    Then the answer reflects real O*NET skills and knowledge
    And it states the typical education/preparation level

  @audience:anonymous @usecase:enrichment-resilience @category:error @quality:reliability @severity:high
  Scenario: A missing descriptor table does not break the answer
    Given a descriptor table (e.g. tasks) is not yet loaded
    When a visitor asks a question that matches an occupation
    Then the coach still returns a grounded answer from the occupation text
    And the missing enrichment is skipped, not fatal
