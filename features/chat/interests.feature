Feature: Interest-based fit matching
  "Fit" questions ("careers for someone who likes X") are detected and mapped to
  the six RIASEC interest types; plain lookups are not misrouted into fit mode.

  Audience: anonymous (chat UI).

  @audience:anonymous @usecase:detect-fit @category:happy @quality:functional @severity:medium
  Scenario: A fit question is detected
    When a visitor asks "What careers fit someone who likes working outdoors?"
    Then it is treated as a fit question

  @audience:anonymous @usecase:plain-lookup-not-fit @category:negative @quality:functional @severity:high
  Scenario: A plain lookup is not treated as a fit question
    When a visitor asks "What does a social worker do?"
    Then it is not treated as a fit question

  @audience:anonymous @usecase:map-outdoors @category:happy @quality:functional @severity:medium
  Scenario: "Outdoors" maps to the Realistic type
    When a visitor mentions liking the outdoors
    Then the Realistic interest type is selected

  @audience:anonymous @usecase:map-helping @category:happy @quality:functional @severity:medium
  Scenario: "Helping people" maps to the Social type
    When a visitor mentions liking to help people
    Then the Social interest type is selected

  @audience:anonymous @usecase:blended-interest @category:boundary @quality:functional @severity:low
  Scenario: A blended interest selects up to two types
    When a visitor mentions two different interests
    Then at most two interest types are selected

  @audience:anonymous @usecase:no-interest-words @category:empty-overflow @quality:functional @severity:low
  Scenario: A fit question with no recognized interest words selects nothing
    When a visitor's stated interest can't be recognized
    Then no interest type is selected and the coach falls back to text search

  @audience:anonymous @usecase:word-boundary @category:edge @quality:reliability @severity:low
  Scenario: Interest words match whole words only
    When a query contains a longer word that merely includes an interest word
    Then the interest type is not triggered
