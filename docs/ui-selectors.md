Retaining the existing code structure as in src with no changes. Focus on opening the pages one row at a time from ui.csv and:

1. run HEADLESS=false npx tsx src/execute-ui-row.ts row_id to understand if the selector in csv selector works if it does skip and move to next row till we have on etaht doesnt, if we have none just exit this session after comitting the changes
2. For actions performed in ui explore modals, popup, dropdown and subsequent pages and update locator for them as well
3. save a screenshot or the entire page and the html as well, index with graphify and try to semantically look for the right selector as needed by the steps.csv and teh feature file ... give it a confidence %
4. on a browser window try to look for js interaction which can reveal what the shot and html couldnot and evaluate that as well with a confidence %
5. update the primary and secondary selectors found as per confidence level in ui.csv

