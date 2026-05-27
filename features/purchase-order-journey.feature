@os @P0 @purchasing @po
Feature: Purchase order management
  As a Purchasing Manager
  I want to create, track, and manage purchase orders through their full lifecycle
  So that vendor procurement is accurately recorded, approved, and fulfilled

  # ─────────────────────────────────────────────
  # Happy path
  # ─────────────────────────────────────────────

  @P0 @PO-001 @e2e
  Scenario: Create, edit, and send a PO for vendor review
    Given I am authenticated as a Purchasing Manager
    When I create a new order by selecting first vendor from list
    Then the PO is created with status Draft
    When I update the order and add Purchasing Item details with following fields and values
      | field                  |
      | items                  |
      | quantity               |
      | unit price             |
    Then I check details updated and Subtotal calculation is correct
    When I add Costs & Discounts with following fields
      | field                  |
      | shipping cost          |
      | taxes                  |
      | discount               |
    Then I check details updated and total calculation is correct
    And after saving changes, the Send to Vendor button will be visible on the PO detail page
    And the page shows the following elements
      | field                                             |
      | map view                                          |
      | Delivery Summary                                  |
      | order status tracker                              |
      | Actions panel                                     |
      | Activity log with timestamps and user attribution |
    When I click on the edit button on the PO detail page
    And I add another line item with item quantity and unit price to the existing PO
    Then the subtotal and total are calculated correctly
    When I send the PO to the vendor
    Then the PO status changes to Vendor Review
    And the new PO should be visible in the PO list with the following correct details
      | field         |
      | vendor        |
      | status        |
      | order date    |
      | delivery date |
      | total         |
    When external vendor logs in via magic link
    Then vendor can see the PO list on vendor portal
    And vendor can find the PO with Needs Review status and matching vendor details in the PO table
    When vendor opens the PO from the list
    And vendor modifies the quantity in the line item
    And vendor submits the PO for review
    Then the PO status changes to Client Review 
    When Purchasing manager again checks his purchase Orders
    Then PO status should be Needs Review
    When Purchasing manager opens the order and accepts the order
    Then PO status changes to "Accepted"
    And status gets updated to "Accepted" at vendor portal also