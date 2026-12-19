@bdd @login
Feature: Customer login
  As a registered URG customer
  I want to log in securely
  So that only I can see my account

  @PR-04 @smoke
  Scenario: Log in with valid credentials
    Given a customer already exists
    When I log in as that customer
    Then I am logged in as that customer

  @PR-05
  Scenario: Wrong password and unknown email give the same message
    Given a customer already exists
    When I log in as that customer with the password "Wrong#999"
    Then I see the login error "Invalid email or password."
    When I log in with an email that is not registered
    Then I see the login error "Invalid email or password."
