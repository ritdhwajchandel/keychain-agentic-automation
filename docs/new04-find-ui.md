Ask for the feature file name and company/project name
Use the folder in intermediate with feature name
Use a haiku Agent to follow find-ui.md for intermediate/feature/steps.csv and the given feature file, and other files mentioned in find-ui.md .... write the outputs ui.csv inside intermediate/feature only which includes the logs/step-change.md file -> intermediate/feature/logs/step-change.md to keep runs together
Compare with repo/companyname/ui.csv to learn and to remove redundant UI calls, ensure all redundant steps are removed if they can use preexisting steps from repo/business without change.
Create intermediate/featurename/ui.csv so we can check urls and selectors and build the tests for the new feature.
Before comitting ensure the CSV created is properly formatted check the last column for confirmation