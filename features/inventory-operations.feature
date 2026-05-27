@os @P0 @inventory @inv
Feature: Inventory Operations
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

  @P1 @INV-002
  Scenario: Column toggle shows and hides columns dynamically
    Given the Stock page is open
    When I click "Columns" and toggle off a column
    Then the column is hidden from the list
    When I toggle the column back on
    Then the column reappears in the list

  @P1 @INV-003
  Scenario: Apply a filter from the Filters option on the stock list
    Given I am on the stock list
    When I click "Filters" and apply a filter by Type equal to "Raw Material"
    Then only Raw Material items are shown in the list

  @P0 @INV-004 @e2e
  Scenario: Actions menu shows all options and each navigates to the correct page
    Given I am on the stock list page
    When I click the "Actions" dropdown
    Then the menu shows the following options
      | option                  |
      | Create new item         |
      | Create new SKU          |
      | Manage Items and SKUs   |
      | View intake/outtake logs|
      | Cycle Counts            |
    And the "Cycle Counts" option shows a badge if pending
    When I click Actions and select "Create new item"
    Then the item creation form opens
    When I go back and click Actions and select "Create new SKU"
    Then the SKU creation form opens
    When I go back and some transactions have been performed and I click Actions and select "View intake/outtake logs"
    Then the Inventory Logs page opens with All, Intake, Outtake, and Adjustment tabs

  @P1 @INV-005
  Scenario: Item row context menu shows options and triggers correct forms
    Given an item exists with 0 On-Hand quantity and another item with available quantity exists
    When I open the context menu on the item row
    Then the menu shows "Start Intake" and "Outtake"
    When I select "Start Intake" on any item row
    Then the Manual Intake form opens with the item pre-selected
    When I go back and open the context menu on an item with available quantity and select "Outtake"
    Then the Inventory Outtake form opens with the item pre-selected

  @P1 @INV-006
  Scenario: Lot context menu shows status-appropriate options and expired lot can be deleted
    Given an item with an Approved lot and another item with an Expired lot exist
    When I expand the item with the Approved lot and open the context menu on it
    Then the menu shows "Adjust Lot" and "View Order"
    When I expand the item with the Expired lot and open the context menu on it
    Then the menu shows "View Work Order" and "Delete Lot"
    When I select "Delete Lot" and confirm
    Then the lot is removed from inventory
    And the item's On-Hand quantity updates accordingly

  # ─────────────────────────────────────────────
  # Bulk intake
  # ─────────────────────────────────────────────

  @P0 @INV-007 @e2e
  Scenario: Access Bulk Intake from Update Inventory button and download template
    Given I am on the Inventory Stock page
    When I click "Update Inventory" and select "Bulk Intake"
    Then the Bulk Intake page opens with a 4-step stepper containing the following steps
      | step         |
      | Upload File  |
      | Review Data  |
      | Processing   |
      | Summary      |
    When I view the "Expected Excel Format" section
    Then the note is shown: "To create a custom unit, select CUSTOM in the Unit dropdown and fill in Custom Unit Name, Base Quantity, and Base Unit columns. Custom units will be created automatically."
    When I click the Download Template button
    Then an Excel template downloads containing the following columns
      | column              |
      | Item Name           |
      | External Lot Number |
      | Quantity            |
      | Unit                |
      | Custom Unit Name    |
      | Base Qty            |
      | Base Unit           |
      | Expiry Date         |
      | Pack Date           |
      | Location            |
      | Action              |

  @P0 @INV-008 @e2e
  Scenario: Upload a valid file advances through all stepper steps to summary
    Given the template has been downloaded and filled with valid data
    When I upload the filled .xlsx file
    Then the file is accepted and the stepper moves to Step 2 Review Data
    And all rows from the uploaded file are displayed for review with errors and warnings highlighted
    When I proceed through Processing
    Then the stepper advances to Step 4 Summary
    And the summary shows total records processed, successful intakes, and any failed rows with reasons

  @P1 @INV-009
  Scenario: Upload a valid file using drag and drop
    Given the Bulk Intake Step 1 is open and a valid .xlsx file is ready
    When I drag the .xlsx file onto the dashed upload zone
    Then the file is accepted and the stepper advances to Step 2

  # ─────────────────────────────────────────────
  # Manual intake
  # ─────────────────────────────────────────────

  @P1 @INV-010
  Scenario: Manual Intake form pre-fills Received By, Date, Time, Internal Lot Number, and supports file attachment
    Given I am authenticated as a Manufacturer
    When I open the Manual Intake form
    Then the Received By field is pre-filled with the current logged-in Manufacturer's name
    And the Date Received and Time Received fields are pre-filled with the current date and time
    And the Internal Lot Number field is pre-filled with an auto-generated lot number using the "LOT" prefix format
    When I click "Attach File" at the top right of Intake Details and upload a valid file
    Then the file is attached and shown in the form

  @P0 @INV-011 @e2e
  Scenario Outline: Perform intake with Accept, Hold, and Reject actions
    Given an item exists in the system and the Manual Intake form is open
    When I select the item and enter quantity and unit
    And I set Action to <action> and select a storage location
    And I submit the intake
    Then the intake is submitted and the lot is created
    And the item On-Hand quantity increases in the stock list
    And the lot status is <status>

    Examples:
      | action | status   |
      | Accept | Approved |
      | Hold   | On Hold  |
      | Reject | Rejected |

  @P1 @INV-012
  Scenario: Set expiry date, pack date, allergens, and split lot on a line item
    Given the Manual Intake form is open with an item selected
    When I click "+ Add Allergens Contained" and enter allergen details
    Then the allergen information is added to the line item
    When I click "+ Add Allergens Cannot Contain" and enter the details
    Then the allergen exclusion information is saved with the lot
    When I click "Split Lot"
    Then the lot is split into sub-lots and each sub-lot can be assigned a separate storage location and action
    When I set the Expiry Date, Pack Date, External Lot Number field and submit the intake
    Then the Expiry Date, Pack Date, external lot number are saved with the lot and visible in the stock list

  @P1 @INV-013
  Scenario: Delete a line item from the intake form
    Given at least 2 line items have been added to the intake form
    When I click "Delete" on one line item
    Then the line item is removed and the remaining items are unaffected

  # ─────────────────────────────────────────────
  # Order intake
  # ─────────────────────────────────────────────

  @P0 @INV-014 @e2e
  Scenario: Order Intake popup lists eligible POs, supports search, pre-fills form, and validates expiry date
    Given I am on the Stock page
    And at least one eligible PO exists in Partially Received or Shipped status
    And multiple POs in various statuses exist
    When I click "Update Inventory" and select "Order Intake"
    Then the "Select Purchase Order" popup opens showing the list of eligible POs
    And each PO card shows the vendor name, PO number, status badge, delivery date, and item name
    When I type a vendor name, item, or PO number in the search field
    Then the PO list filters to show matching results in real-time
    When I type a non-existent PO number
    Then an empty state is shown with no PO cards displayed
    When I clear the search and select an eligible PO
    Then the form title shows the PO number and vendor name
    And the item field is pre-filled with the PO item
    And Received By, Date, and Time are pre-filled
    When I fill all fields except Expiry Date and click "Submit Intake"
    Then a validation error is shown indicating Expiry Date is required

  @P0 @INV-015 @e2e
  Scenario Outline: Submit Order Intake with Accept and Reject actions
    Given a PO exists and the Order Intake form is open with the PO selected
    When I fill quantity, storage location, and expiry date
    And I set Action to "<action>" and provide rejection reason if required
    And I submit the intake
    Then the intake is submitted and a log entry is created
    And the lot status is "<lot_status>"
    And the PO status updates as "<po_status>"

    Examples:
      | action | lot_status | po_status                       |
      | Accept | Approved   | Partially Received or Completed |
      | Reject | Rejected   | unchanged                       |

  @P0 @INV-016
  Scenario Outline: Order Intake handles received quantity relative to ordered quantity
    Given a PO with a specific ordered quantity exists and the Order Intake form is open
    When I enter received quantity <qty_condition> the ordered quantity and proceed
    Then <expected_outcome>

    Examples:
      | qty_condition | expected_outcome                                                                                       |
      | less than     | the intake is submitted and the PO status becomes Partially Received                                   |
      | equal to      | no excess warning appears and the PO status moves to Completed                                         |
      | greater than  | a warning banner appears showing the excess, purchased, and received quantities with handling options  |

  @P0 @INV-017
  Scenario Outline: Handle excess quantity with each resolution option
    Given the Order Intake form is open and the excess quantity warning has been triggered
    When I select "<option>" and save
    Then <outcome>

    Examples:
      | option                 | outcome                                                                                       |
      | Keep In Same Lot       | all received quantity including the excess is added to the same lot                           |
      | Accept As New Lot      | the ordered quantity goes to the original lot and the excess quantity is created as a new lot |
      | Reject Excess Quantity | only the ordered quantity is accepted and the excess is rejected and not added to inventory   |

  # ─────────────────────────────────────────────
  # Outtake
  # ─────────────────────────────────────────────

  @P0 @INV-018
  Scenario: Purpose field controls conditional fields and enforces validation per purpose type
    Given the Outtake form is open with an item and lots selected and work orders and sales orders exist
    When I click the Purpose dropdown
    Then the dropdown displays the following options
      | option              |
      | Production          |
      | Sales Order         |
      | Customer Shipment   |
      | Internal Use        |
      | Product Development |
      | Sample Request      |
      | Damaged             |
    When I select "Production" from the Purpose dropdown
    Then a "Select Work Order" field appears and is required
    When I leave the Work Order field blank and submit
    Then a validation error is shown indicating Work Order is required for Production purpose
    When I select "Sales Order" from the Purpose dropdown
    Then a "Sales Order" field appears and is required
    When I leave the Sales Order field blank and submit
    Then a validation error is shown indicating Sales Order is required
    When I select Purpose as "Customer Shipment"
    Then no additional fields appear beyond the standard line item fields

  @P0 @INV-019 @e2e
  Scenario: Pull lot quantity from a single lot and split across multiple lots
    Given an item with 2 or more lots exists
    When I select the item, enter quantity 5
    Then a lot table appears showing Lot Number, Expiry Date, Lot Quantity, and Pull Quantity with available count and total quantity
    When I set Pull Quantity to 5 on one lot, and submit
    Then the outtake is submitted and the lot quantity reduces by 5 and available quantity in the stock list updates
    When I create another outtake, enter quantity 10, pull 6 from lot A and 4 from lot B, and submit
    Then the outtake is submitted and both lots reduce accordingly with a total pulled quantity of 10

  # ─────────────────────────────────────────────
  # Multi-line-item transactions
  # ─────────────────────────────────────────────

  @P0 @INV-020
  Scenario Outline: Add multiple line items in one <txn_type> transaction
    Given multiple items with the prerequisite stock condition for <txn_type> exist
    When I open the <txn_type> form, fill the first line item, click "Add Item", fill the second line item, and submit
    Then both items are <txn_type_past> in the same transaction and both appear in inventory logs under the same transaction

    Examples:
      | txn_type | txn_type_past |
      | Intake   | intaken       |
      | Outtake  | outtaken      |

  # ─────────────────────────────────────────────
  # Lot adjustment
  # ─────────────────────────────────────────────

  @P0 @INV-021
  Scenario: Adjust Lot panel opens pre-filled, enforces Adjustment Reason, and supports attachments
    Given an item with at least one lot exists
    When I navigate to the Stock list, expand the item row, open the context menu on a lot, and select "Adjust Lot"
    Then the Lot Adjustment side panel opens on the right showing the following fields
      | field             |
      | Item Name         |
      | Lot Number        |
      | Updated Quantity  |
      | Expiry Date       |
      | Pack Date         |
      | Storage Location  |
      | Attachments       |
      | Adjustment Reason |
      | Adjustment Note   |
    And the Lot Number and Item Name are read-only
    And the current quantity, expiry date, and storage location are pre-filled
    When I change the quantity, leave Adjustment Reason blank, and click "Update Lot"
    Then a validation error is shown indicating Adjustment Reason is required
    When I click "Upload File" under Attachments and upload a document
    Then the file is attached to the lot and visible in the lot's adjustment record

  @P0 @INV-022
  Scenario Outline: Adjust lot quantity, expiry, and storage location via adjustment
    Given a lot with a known quantity, expiry date, and storage location exists
    When I open Adjust Lot, change "<field>" to "<new_value>", select an Adjustment Reason, and click "Update Lot"
    Then <expected_outcome>

    Examples:
      | field            | new_value            | expected_outcome                                                                       |
      | Updated Quantity | greater than current | the lot quantity increases, On-Hand updates, and an adjustment log entry is created    |
      | Updated Quantity | less than current    | the lot quantity decreases and the On-Hand quantity in the stock list updates          |
      | Updated Quantity | 0                    | the lot quantity becomes 0 and the lot remains visible with 0 stock                    |
      | Expiry Date      | a future date        | the Expiry Date is updated and the stock list Next Expiry column reflects the new date |
      | Storage Location | a different location | the storage location is updated on the lot                                             |

  @P0 @INV-023 @e2e
  Scenario: Release an On-Hold lot via adjustment
    Given a lot with status "On Hold" exists
    When I open Adjust Lot on the held lot, change the action or status to "Accept", provide a reason, and click "Update"
    Then the lot status changes from On Hold to Approved
    And the quantity moves from the On-Hold column to the Available column

  @P2 @INV-024
  Scenario Outline: Notes are saved with the record across all transaction forms
    Given the <form> form is open
    When I enter text in the notes field on a line item or at the form level and submit
    Then the note is saved with the <form> record and visible in logs where applicable

    Examples:
      | form           |
      | Manual Intake  |
      | Order Intake   |
      | Outtake        |
      | Lot Adjustment |

  # ─────────────────────────────────────────────
  # Inventory logs
  # ─────────────────────────────────────────────

  @P0 @INV-025 @e2e
  Scenario: Inventory Logs page shows correct columns, tab filtering, and accurate per-tab entries with operator
    Given a manual or order intake, an outtake, and a lot adjustment have been submitted by a specific Manufacturer
    When I go to Inventory Stock, click Actions, and select "View intake/outtake logs"
    Then the Inventory Logs page opens with the following columns
      | column               |
      | Log Number           |
      | Type                 |
      | Item                 |
      | Quantity             |
      | Lot                  |
      | Purpose              |
      | Reason               |
      | Operator             |
      | Source Location      |
      | Destination Location |
      | Reference Type       |
      | Reference ID         |
      | Date Logged          |
    When I click the All tab
    Then every transaction is shown
    When I click the Intake tab
    Then only intake logs are shown and a new log entry appears with Type INTAKE, the correct item name, quantity, lot number, destination warehouse, Ref Type INTAKE, and the current date and time
    When I click the Outtake tab
    Then only outtake logs are shown and a log entry shows Type OUTTAKE, item, quantity, lot, purpose, source location, destination location, Ref Type, Ref ID, and Date Logged
    When I click the Adjustment tab
    Then only adjustment logs are shown and an adjustment entry appears with item, lot, updated quantity, and date
    And the Operator field on every log entry shows the username of the Manufacturer who performed the transaction

  @P1 @INV-026
  Scenario: Ref Type and Ref ID are correct for order intake and production outtake
    Given an order intake has been done against a PO
    When I check the log entry for the order intake
    Then Ref Type is INTAKE and Ref ID is the intake transaction ID
    And for a production outtake the Ref Type is PRODUCTION and Ref ID is the Work Order ID

  @P1 @INV-027
  Scenario: Log number format, filters, column toggle, and pagination on Inventory Logs
    Given logs exist in Inventory Logs for multiple items
    And more than one page of logs exists
    When I fetch the log numbers
    Then the log numbers follow the format: TRX-YYYYMMDD-HHMMSS-[hash]
    When I click "Filters" and apply a filter by item name or date range
    Then the logs list narrows to show only matching entries
    When I click "Columns" and toggle a column off then back on
    Then the column visibility updates in real-time
    When I click page 2, then a later page, and use Previous and Next navigation
    Then the correct page of logs is displayed and Previous/Next navigation works correctly

  # ─────────────────────────────────────────────
  # Validation / error cases
  # ─────────────────────────────────────────────

  @P0 @INV-028
  Scenario: Submit Manual Intake form validation
    Given I am on the Inventory Stock page
    When I click "Update Inventory" and select "Manual Intake"
    Then the Inventory Intake form opens with fields Received By, Date Received, Time Received, Line Items section, and Additional Notes
    When I click "Submit Intake" without filling any fields
    Then validation errors are shown on all required fields
      | field            |
      | Received By      |
      | Date Received    |
      | Time Received    |
      | Item             |
      | Quantity Received|
      | Unit             |
      | Action           |
      | Storage Location |
      | Internal Lot Number |
    When I click "Submit Intake" by filling all fields except Item
    Then a validation error is shown indicating Item is required
    When I click "Submit Intake" by setting Quantity Received to 0
    Then a validation error is shown indicating quantity must be greater than 0
    When I click "Submit Intake" by filling all fields except Unit
    Then a validation error is shown indicating Unit is required
    When I click "Submit Intake" by filling all fields except Storage Location
    Then a validation error is shown indicating Storage Location is required

  @P0 @INV-029
  Scenario: Submit reject action without a rejection reason shows a validation error
    Given an item exists in the system and the Manual Intake form is open
    And Action is set to "Reject" on the intake form
    When I leave the Rejection Reason blank and submit
    Then a validation error is shown indicating Rejection Reason is required when Action is Reject
    When I open the Rejection Reason dropdown
    Then the dropdown displays the following options
      | reason                       |
      | Supplier Damage              |
      | Packaging Integrity Failure  |
      | Expiry Issue                 |
      | Incorrect Item               |
      | Quality Test Failure         |
      | Temperature Abuse            |

  @P0 @INV-030
  Scenario: Bulk Intake rejects invalid and malformed files with appropriate errors
    Given the Bulk Intake Step 1 is open
    When I try to upload a .csv or .pdf file
    Then an error is shown indicating only .xlsx files are supported and the file is rejected
    When I upload the template with headers only and no data rows
    Then a validation error is shown indicating no data was found in the file
    When I upload a file filled with a non-existent item name
    Then the Review Data step flags the row with an error indicating the item was not found
    When I upload the template modified to remove the Quantity column
    Then an error is shown at the Review or Upload step indicating a required column is missing

  @P0 @INV-031
  Scenario: Outtake form validation across empty submit, zero stock, and quantity mismatch
    Given I am on the Stock page
    When I click "Update Inventory" and select "Outtake"
    Then the Inventory Outtake form opens with fields Logged By, Date Logged, Time Logged, Line Items section, and Additional Notes
    When I click "Submit Outtake" immediately without filling any fields
    Then validation errors appear on all required fields
      | field         |
      | Logged By     |
      | Date Logged   |
      | Time Logged   |
      | Item          |
      | Quantity      |
      | Unit          |
      | Purpose       |
    When I select an item with 0 available quantity, enter a quantity, and submit
    Then a validation error is shown indicating no available stock or no lots available for this item
    When I select an item with lots, enter a quantity, set a pull quantity that differs from the entered quantity, and submit
    Then an error is shown: "Entered quantity must equal pull quantity"

  # ─────────────────────────────────────────────
  # Auth / permission checks
  # ─────────────────────────────────────────────

  @P1 @INV-032
  Scenario: Unauthenticated user cannot access the Inventory module
    Given I am not authenticated
    When I attempt to navigate directly to the Inventory Stock page
    Then I am redirected to the login page

  # ─────────────────────────────────────────────
  # Cross-module flows
  # ─────────────────────────────────────────────

  @P1 @INV-033
  Scenario: Lot pulled for a Work Order via Production outtake changes lot status to Work in Progress
    Given an Available lot exists and a Work Order requires that Item
    When the Manufacturer performs a Production outtake pulling that lot for the Work Order
    Then the lot status changes to "Work in Progress"

  # ─────────────────────────────────────────────
  # Lot selection strategy
  # ─────────────────────────────────────────────

  @P1 @INV-034
  Scenario: FEFO lot selection strategy presents the soonest-expiring lot first in outtake
    Given a facility is configured with FEFO lot selection
    And an item has multiple lots with different expiry dates
    When the Manufacturer opens an outtake for that item
    Then the lot closest to its expiry date is presented first in the lot selection list

  @P1 @INV-035
  Scenario: On Hold lot is not available for selection during outtake
    Given an item has a lot with "On Hold" status
    When the Manufacturer attempts to select that lot during an outtake
    Then the On Hold lot is not available for selection and cannot be pulled
