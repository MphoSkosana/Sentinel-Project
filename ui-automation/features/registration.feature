@bdd @registration
Feature: Customer registration
  As a new URG customer
  I want to create an account with my email and a password
  So that I can shop and track my orders

  Background:
    Given I am on the registration page

  @PR-01 @smoke
  Scenario: Register with a valid email and password
    When I register with a new email and the password "Valid#123"
    Then I am taken to the login page
    And I see the message "Registration completed successfully"

  @PR-02
  Scenario: An email that is already registered is refused
    Given a customer already exists
    When I register with that customer's email
    Then I see the message "Email must be unique"

  @PR-02
  Scenario: An email address in the wrong format is rejected
    When I fill in the form with the email "tester.urg.test" and the password "Valid#123"
    Then the field error "Email address is not valid." is shown
    And the Register button is disabled

  @PR-03
  Scenario Outline: Password length boundaries
    When I fill in the form with a new email and a password of <length> characters
    Then the password is <outcome>

    Examples:
      | length | outcome  |
      | 4      | rejected |
      | 5      | accepted |
      | 40     | accepted |
      | 41     | rejected |

  @PR-03
  Scenario: Passwords that do not match are rejected
    When I fill in the form with password "Valid#123" and repeat password "Valid#124"
    Then the field error "Passwords do not match" is shown
    And the Register button is disabled
