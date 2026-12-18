Feature: Customer login
  Customers need their own account to buy, and nobody else may get into it.

  @BDD-01 @PR-03
  Scenario: Log in with valid credentials
    Given I am a registered customer
    When I log in with my password
    Then I see the product catalog
    And the account menu shows my email address

  @BDD-02 @PR-03
  Scenario: Refuse a wrong password
    Given I am a registered customer
    When I log in with a wrong password
    Then I am told "Invalid email or password."
