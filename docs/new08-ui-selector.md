Ask for the feature file name and company/project name
Use the folder in intermediate with feature name
Ask for the base url you have to test (update the ones in the csv as you test)
Use a haiku Agent to follow ui-selectors.md for intermediate/feature/ui.csv and the given feature file, and other files mentioned in ui-selectors.md .... write the outputs ui.csv inside intermediate/feature only which includes the logs/ui-change.md file -> intermediate/feature/logs/ui-change.md to keep runs together
Read in detail repo/companyname/ui.csv to learn earlier work done, ensure no redundant url is worked on ... if possible use preexisting steps from repo/business without change. Learn from the repo csv.
Modify intermediate/featurename/ui.csv so we can check urls and selectors and build the tests for the new feature.
Before comitting ensure the CSV created is properly formatted check the last column for confirmation
Test using a haiku agent one row of ui.csv at a time and confirm it works using npx tsx src/execute-ui-row.ts {featurename} 1
In case of Issue fix the issue instead of bypassing it if you cannot fix issue after 3 retries with deep search on the live ui as given in ui-selectors.md, leave a message in the ui-change.log file and ask me as well