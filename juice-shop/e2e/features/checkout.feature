Feature: Checkout
  Customers can pay for their order and are charged the right amount.

  Background:
    Given I am logged in
    And I have a saved address
    And my basket already contains 1 "Orange Juice (1000ml)"

  @BDD-05 @PR-07
  Scenario: Pay with a saved card
    Given I have a saved card
    When I check out with "Standard Delivery"
    And I pay with my saved card
    Then my order is confirmed

  @BDD-06 @PR-07 @PR-08
  Scenario: Pay from the wallet
    Given my wallet holds 50
    When I check out with "Standard Delivery"
    And I pay from my wallet
    Then my order is confirmed
    And the price of "Orange Juice (1000ml)" is taken from the 50 in my wallet

  @BDD-07 @PR-08
  Scenario: Redeem a coupon
    Given I have a saved card
    When I check out with "Standard Delivery"
    And I redeem a coupon for 20 percent off
    And I choose my saved card
    Then the order summary shows 20 percent off "Orange Juice (1000ml)"
