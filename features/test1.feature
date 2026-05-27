@os @P0 @inventory @inv
Feature: Inventory Operations1
  As a Manufacturer on KeychainOS
  I want to manage stock, perform intakes and outtakes, adjust lots, and view logs
  So that inventory levels are accurate and all transactions are traceable

  # ─────────────────────────────────────────────
  # Happy path
  # ─────────────────────────────────────────────

  @P0 @INV-001 @e2e
  Scenario: View stock list with all column headers across tabs, search, and facility filter
    Given I am authenticated as a Manufacturer
    And the Inventory module is open
    And at least 3 items of types Raw Material, Packaging, and Finished Goods exist
    When I navigate to Inventory and open the Stock page
    Then the following columns are visible
      | column                   |
      | Item                     |
      | Product Id               |
      | Type                     |
      | Status                   |
      | On-Hand                  |
      | Available                |
      | In Progress              |
      | Allocated                |
      | On Hold                  |
      | Rejected                 |
      | Expired                  |
      | Soon to Expire           |
      | Ordered                  |
      | Entry Date               |
      | Next Expiry              |
      | Pack Date                |
      | Storage Location         |
      | Location Id              |
      | Avg Unit Cost            |
      | Default Unit Price       |
      | Recommended Retail Price |
      | Perishable               |
      | Internal Lot             |
      | External Lot Number      |
      | Storage Requirement      |
      | Tags                     |
      | Low Stock                |
    When I click each tab in the following list
      | tab                  |
      | Raw Materials        |
      | Packaging            |
      | Finished Goods       |
      | Semi Finished Goods  |
      | Supplies             |
      | Packaging Components |
    Then each tab shows only items of the corresponding type
    And the "All" tab shows every item
    When I type an item name in the "Search inventory items" field
    Then the list filters in real-time to show only matching items
    When I clear the search and type a name that does not exist in inventory
    Then an empty state is shown with a no results found message
    When I click the "All Facilities" dropdown and select a specific facility
    Then the list updates to show only items belonging to the selected facility
    When I click the expand arrow next to the item
    Then the lots are listed under the item showing lot number, type, status, on-hand, available, and other columns
