/**
 * Inventory Operations Parameter Types
 * ====================================
 *
 * This module defines TypeScript enums for all parameter types used in
 * inventory-operations feature scenarios. These enums provide type safety
 * and prevent parameter value mismatches in Playwright tests.
 *
 * Generated from: intermediate/inventory-operations/logs/step-change.md (Gap #1)
 * Last updated: 2026-05-27
 */

/**
 * InventoryModulePages
 * Canonical page names in the Inventory module.
 *
 * Note: All variants (Stock, Stock list, Stock page, Inventory Stock page)
 * are standardized to the canonical "Stock" form for test implementation.
 */
export enum InventoryModulePages {
  /** Main stock list view showing all items and their quantities */
  Stock = "Stock",
}

/**
 * IntakeFormTypes
 * Types of intake forms available in the inventory module.
 *
 * Each form type has unique fields and validation rules specific to the
 * intake method.
 */
export enum IntakeFormTypes {
  /** Single-item intake with allergen and lot-splitting support */
  ManualIntake = "Manual Intake",

  /** PO-based intake with excess quantity handling and status tracking */
  OrderIntake = "Order Intake",

  /** Bulk file-based intake with 4-step stepper (Upload, Review, Processing, Summary) */
  BulkIntake = "Bulk Intake",
}

/**
 * OuttakePurposes
 * Purposes for inventory outtake transactions.
 *
 * Each purpose may trigger conditional fields (e.g., Production requires Work Order,
 * Sales Order requires Sales Order reference). All 7 purposes are explicitly
 * defined in the feature file.
 */
export enum OuttakePurposes {
  /** Outtake for manufacturing/production work order */
  Production = "Production",

  /** Outtake for sales order fulfillment */
  SalesOrder = "Sales Order",

  /** Outtake for customer shipment */
  CustomerShipment = "Customer Shipment",

  /** Outtake for internal company use */
  InternalUse = "Internal Use",

  /** Outtake for product development/R&D */
  ProductDevelopment = "Product Development",

  /** Outtake for sample requests */
  SampleRequest = "Sample Request",

  /** Outtake for damaged inventory disposal */
  Damaged = "Damaged",
}

/**
 * LotStatuses
 * Statuses that a lot can have in the inventory system.
 *
 * These statuses represent the lifecycle of a lot from creation through
 * final disposition. Work in Progress status is assigned during outtake
 * operations (e.g., when lot is pulled for a work order).
 */
export enum LotStatuses {
  /** Lot is approved and available for use */
  Approved = "Approved",

  /** Lot is on hold and cannot be used (e.g., pending quality review) */
  OnHold = "On Hold",

  /** Lot has been rejected and removed from inventory */
  Rejected = "Rejected",

  /** Lot has expired and cannot be used */
  Expired = "Expired",

  /** Lot is currently being used/pulled for a work order or production */
  WorkInProgress = "Work in Progress",
}

/**
 * ItemTypes
 * Categories of items in the inventory system.
 *
 * Items are classified by type to support filtering, searching, and
 * type-specific handling in the UI. All 6 types are tabs in the stock list.
 */
export enum ItemTypes {
  /** Raw materials used in manufacturing */
  RawMaterial = "Raw Material",

  /** Packaging materials and containers */
  Packaging = "Packaging",

  /** Completed goods ready for sale */
  FinishedGoods = "Finished Goods",

  /** Partially completed goods in intermediate stages */
  SemiFinishedGoods = "Semi Finished Goods",

  /** General supplies and consumables */
  Supplies = "Supplies",

  /** Components used in packaging */
  PackagingComponents = "Packaging Components",
}

/**
 * RejectionReasons
 * Reasons for rejecting intake items or lots.
 *
 * These reasons are captured when an intake action is set to "Reject"
 * or when a lot is rejected. All 6 reasons are extracted from feature
 * file scenarios.
 */
export enum RejectionReasons {
  /** Item damaged by supplier during shipping */
  SupplierDamage = "Supplier Damage",

  /** Packaging integrity compromised */
  PackagingIntegrityFailure = "Packaging Integrity Failure",

  /** Item expired or past best-by date */
  ExpiryIssue = "Expiry Issue",

  /** Item received does not match purchase order */
  IncorrectItem = "Incorrect Item",

  /** Item failed quality assurance testing */
  QualityTestFailure = "Quality Test Failure",

  /** Item exposed to incorrect temperature during storage/shipping */
  TemperatureAbuse = "Temperature Abuse",
}

/**
 * AdjustmentReasons
 * Reasons for adjusting lot quantities, dates, or status.
 *
 * Adjustment reasons explain why a lot's quantity, expiry date, storage
 * location, or status is being modified after initial intake.
 *
 * Note: Specific adjustment reason values are not enumerated in the current
 * feature file. These should be populated from the application's adjustment
 * reason dropdown or from operational requirements documentation.
 *
 * TODO: Extract from feature file examples or inventory logs documentation.
 */
export enum AdjustmentReasons {
  /** Placeholder: Specific values to be added from feature file or docs */
  // Example values (to be confirmed):
  // CountCorrection = "Inventory Count Correction",
  // DamageDiscovered = "Damage Discovered After Intake",
  // ExpiryDateError = "Expiry Date Entry Error",
  // StorageReallocation = "Storage Location Reallocation",
}

/**
 * QuantityComparisons
 * Comparison operators for quantity validation in order intake.
 *
 * Used in Scenario Outline rows to test different received quantity
 * scenarios against ordered quantities (e.g., received < ordered,
 * received == ordered, received > ordered).
 */
export enum QuantityComparisons {
  /** Received quantity is less than ordered quantity */
  LessThan = "less than",

  /** Received quantity equals ordered quantity */
  EqualTo = "equal to",

  /** Received quantity exceeds ordered quantity */
  GreaterThan = "greater than",
}

/**
 * ExcessHandlingOptions
 * Options for handling excess quantities in order intake.
 *
 * When received quantity exceeds ordered quantity, the operator chooses
 * how to handle the excess.
 */
export enum ExcessHandlingOptions {
  /** Add excess to the original lot (all quantity in one lot) */
  KeepInSameLot = "Keep In Same Lot",

  /** Create excess as a new separate lot */
  AcceptAsNewLot = "Accept As New Lot",

  /** Reject and discard excess quantity (only accept ordered amount) */
  RejectExcessQuantity = "Reject Excess Quantity",
}

/**
 * LogTypes
 * Transaction log categories in the Inventory Logs page.
 *
 * Logs are categorized by transaction type for filtering and auditing.
 * The "All" tab shows all transaction types.
 */
export enum LogTypes {
  /** Show all transaction types */
  All = "All",

  /** Intake transactions (Manual, Order, Bulk) */
  Intake = "Intake",

  /** Outtake transactions (all purposes) */
  Outtake = "Outtake",

  /** Lot adjustment transactions */
  Adjustment = "Adjustment",
}

/**
 * ActionTypes
 * Actions that can be taken on items during intake.
 *
 * Each action determines the initial lot status and whether conditional
 * fields (like Rejection Reason) are required.
 */
export enum ActionTypes {
  /** Accept item into inventory with Approved status */
  Accept = "Accept",

  /** Hold item pending review with On Hold status */
  Hold = "Hold",

  /** Reject item with Rejected status and removal from inventory */
  Reject = "Reject",
}

/**
 * FormNames
 * All form names used in the inventory module for test targeting.
 *
 * These are used in Given and When steps to reference forms by their
 * display names. Includes intake, outtake, and adjustment forms.
 */
export enum FormNames {
  ManualIntake = "Manual Intake",
  OrderIntake = "Order Intake",
  BulkIntake = "Bulk Intake",
  Outtake = "Outtake",
  LotAdjustment = "Lot Adjustment",
  InventoryIntake = "Inventory Intake",
  InventoryOuttake = "Inventory Outtake",
}

/**
 * ButtonNames
 * Standard button labels in the inventory module.
 *
 * Used to target specific buttons in the UI for clicking actions.
 */
export enum ButtonNames {
  UpdateInventory = "Update Inventory",
  Actions = "Actions",
  Columns = "Columns",
  Filters = "Filters",
  DownloadTemplate = "Download Template",
  AttachFile = "Attach File",
  UploadFile = "Upload File",
  SubmitIntake = "Submit Intake",
  SubmitOuttake = "Submit Outtake",
  Update = "Update",
  UpdateLot = "Update Lot",
  SplitLot = "Split Lot",
  AddItem = "Add Item",
  Delete = "Delete",
  Confirm = "Confirm",
}

/**
 * TabNames
 * Tab navigation labels in the inventory module.
 *
 * Tabs segment content by item type, transaction type, or other criteria.
 */
export enum TabNames {
  All = "All",
  RawMaterials = "Raw Materials",
  Packaging = "Packaging",
  FinishedGoods = "Finished Goods",
  SemiFinishedGoods = "Semi Finished Goods",
  Supplies = "Supplies",
  PackagingComponents = "Packaging Components",
  Intake = "Intake",
  Outtake = "Outtake",
  Adjustment = "Adjustment",
}

/**
 * FieldNames
 * Standard form field labels in the inventory module.
 *
 * Used to reference form fields by their display labels.
 */
export enum FieldNames {
  Item = "Item",
  Quantity = "Quantity",
  Unit = "Unit",
  StorageLocation = "Storage Location",
  ExpiryDate = "Expiry Date",
  PackDate = "Pack Date",
  ExternalLotNumber = "External Lot Number",
  RejectionReason = "Rejection Reason",
  AdjustmentReason = "Adjustment Reason",
  Action = "Action",
  Purpose = "Purpose",
  WorkOrder = "Work Order",
  SalesOrder = "Sales Order",
  ReceivedBy = "Received By",
  DateReceived = "Date Received",
  TimeReceived = "Time Received",
  InternalLotNumber = "Internal Lot Number",
  UpdatedQuantity = "Updated Quantity",
  Notes = "Notes",
  ItemName = "Item Name",
  LotNumber = "Lot Number",
}

/**
 * MenuOptions
 * Context menu and dropdown options in the inventory module.
 *
 * Used for selecting actions from context menus on items or lots.
 */
export enum MenuOptions {
  StartIntake = "Start Intake",
  Outtake = "Outtake",
  AdjustLot = "Adjust Lot",
  DeleteLot = "Delete Lot",
  ViewOrder = "View Order",
  ViewWorkOrder = "View Work Order",
  ViewIntakeLogs = "View intake/outtake logs",
  CreateNewItem = "Create new item",
  CreateNewSKU = "Create new SKU",
  ManageItemsAndSKUs = "Manage Items and SKUs",
}

/**
 * DropdownNames
 * Dropdown component labels in the inventory module.
 *
 * Used to reference dropdown selections by their labels.
 */
export enum DropdownNames {
  AllFacilities = "All Facilities",
  Purpose = "Purpose",
  Action = "Action",
  AdjustmentReason = "Adjustment Reason",
  RejectionReason = "Rejection Reason",
}

/**
 * SectionNames
 * Collapsible/expandable section names in forms.
 *
 * Used to reference specific form sections.
 */
export enum SectionNames {
  ExpectedExcelFormat = "Expected Excel Format",
  IntakeDetails = "Intake Details",
  Attachments = "Attachments",
}

/**
 * FileTypes
 * Supported and unsupported file types in the inventory module.
 *
 * Used for validation and error scenarios.
 */
export enum FileTypes {
  ValidXLSX = "valid .xlsx",
  XLSX = ".xlsx",
  CSV = ".csv",
  PDF = ".pdf",
  ValidFile = "valid file",
}

/**
 * StepNames
 * Bulk intake stepper step names.
 *
 * Used for navigation and validation in the 4-step stepper.
 */
export enum StepNames {
  Step1 = "Upload File",
  Step2 = "Review Data",
  Step3 = "Processing",
  Step4 = "Summary",
}

/**
 * ColumnNames
 * Stock list and logs table column headers.
 *
 * Used for column visibility toggles and assertions.
 */
export enum ColumnNames {
  Item = "Item",
  ProductId = "Product Id",
  Type = "Type",
  Status = "Status",
  OnHand = "On-Hand",
  Available = "Available",
  InProgress = "In Progress",
  Allocated = "Allocated",
  OnHold = "On Hold",
  Rejected = "Rejected",
  Expired = "Expired",
  SoonToExpire = "Soon to Expire",
  Ordered = "Ordered",
  EntryDate = "Entry Date",
  NextExpiry = "Next Expiry",
  PackDate = "Pack Date",
  StorageLocation = "Storage Location",
  LocationId = "Location Id",
  AvgUnitCost = "Avg Unit Cost",
  DefaultUnitPrice = "Default Unit Price",
  RecommendedRetailPrice = "Recommended Retail Price",
  Perishable = "Perishable",
  InternalLot = "Internal Lot",
  ExternalLotNumber = "External Lot Number",
  StorageRequirement = "Storage Requirement",
  Tags = "Tags",
  LowStock = "Low Stock",
  LotNumber = "Lot Number",
  LotType = "Type",
  LotStatus = "Status",
  LotQuantity = "Lot Quantity",
  PullQuantity = "Pull Quantity",
}

/**
 * ErrorMessages
 * Common validation error messages in the inventory module.
 *
 * Used for assertion matching in error scenarios.
 */
export enum ErrorMessages {
  ExpiryDateRequired = "Expiry Date is required",
  WorkOrderRequired = "Work Order is required for Production purpose",
  SalesOrderRequired = "Sales Order is required",
  AdjustmentReasonRequired = "Adjustment Reason is required",
  ItemRequired = "Item is required",
  QuantityGreaterThanZero = "quantity must be greater than 0",
  UnitRequired = "Unit is required",
  StorageLocationRequired = "Storage Location is required",
  RejectionReasonRequired = "Rejection Reason is required when Action is Reject",
  NoAvailableStock = "no available stock or no lots available for this item",
  EnteredQuantityMustEqualPullQuantity = "Entered quantity must equal pull quantity",
  NoDataFoundInFile = "no data was found in the file",
  OnlyXLSXSupported = "only .xlsx files are supported",
  RequiredColumnMissing = "a required column is missing",
  ItemNotFound = "the item was not found",
}

/**
 * LotSelectionStrategies
 * Lot selection algorithms for outward picking.
 *
 * Different facilities may be configured with different strategies
 * for automatically selecting lots during outtake.
 */
export enum LotSelectionStrategies {
  /** First Expiry First Out - oldest expiry date selected first */
  FEFO = "FEFO",

  /** First In First Out - oldest received date selected first */
  FIFO = "FIFO",

  /** Last In First Out */
  LIFO = "LIFO",
}
