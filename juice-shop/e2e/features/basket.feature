Feature: Shopping basket
  Customers keep what they picked, from first visit to checkout.

  @BDD-03 @PR-06
  Scenario: Keep the basket when logging in
    Given I am a registered customer
    And I put "Orange Juice (1000ml)" in my basket without logging in
    When I log in with my password
    Then my basket contains 1 "Orange Juice (1000ml)"

  @BDD-04 @PR-06
  Scenario: Add the same product twice
    Given I am logged in
    And my basket already contains 1 "Orange Juice (1000ml)"
    When I add "Orange Juice (1000ml)" from the catalog
    Then my basket contains 2 "Orange Juice (1000ml)"
