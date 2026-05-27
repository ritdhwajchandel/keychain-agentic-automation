Keeping docs/architecture.md in mind read the temp/run-ui-row.ts and create an equivalet script as per the desired architectire in src/ folder. The script should read from ui.csv and run all rows if a parameter is not given and the given row only if the parameters are given. Exactly like the one you built for api in src/execute-row.ts 

Use info from .env.uat and do not burn it into the code ... actively seek to seprate variable info from constant

follow the authentication mechanism given in temp/magiclink.ts file and extend code in src/ with your own implementation as per the defined architecture in /docs/architecture.md do not use it as is , fmake your own DRY version that can be used accross /src for existing and future use.
Think long term and many more steps and tests to be added and in detail follow the archotecture to make your implementation futuristic and effective and REUSABLE

NOTE- you will give me teh command to run 1 row or multiple from project root