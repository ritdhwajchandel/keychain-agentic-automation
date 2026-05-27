Ask for the feature file name and company/project name
Use the folder in intermediate with feature name
Use a haiku Agent to follow api-test.md for intermediate/feature/steps.csv and the given feature file, and other files mentioned in api-test.md .... write the outputs api.csv inside intermediate/feature only which includes the logs/api-change.md file -> intermediate/feature/logs/api-change.md to keep runs together
Read in detail repo/companyname/api.csv to learn earlier work done, ensure no redundant api if they can use preexisting steps from repo/business without change.
Modify intermediate/featurename/api.csv so we can check urls and selectors and build the tests for the new feature.
Before comitting ensure the CSV created is properly formatted check the last column for confirmation
Test using a haiku agent one row of api.csv at a time and confirm it works using npx tsx src/execute-row.ts test1 1
In case of Issue fix the issue instead of bypassing it if you cannot fix issue after 3 retries with deep search in teh swagger file, leave a message in the api-change.log file and ask me as well