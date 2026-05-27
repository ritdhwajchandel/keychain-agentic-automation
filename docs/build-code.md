Understand src/ folder in light of docs/architecture.md once you understand it look at features/test1.feature.

Your Task is to implement playwright based testing for test1 using the well defined steps in intermediate/feature/steps.csv, the required API, UI and selectors can be referenced from api.csv and ui.csv.

You will augment code in src/ forllowing the architecture defined and integrate the setps from step.csv so that I can run {featureName}.feature 

Your will give me the command I need to run the feature using playwright from project source for only {feature}.feature

Do **NOT** assume ask in case you have questions

DO not add locators directly inside page functions or steps always use them in pages as read only and update inside constructor

Use network idle when absolutely necessary otherwise avoid and use domloaded instead 

for data table and scenario outline do not store values in a constant update these values from feature files dynamically

** Critical ** no soft assertions for steps validations use hard assets and mark steps fail if expected condition did not meet