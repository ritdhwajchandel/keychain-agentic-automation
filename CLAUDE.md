# MUST FOLLOW RULES
These rules are **CRITICAL** and have to be followed **ALWAYS** above anything else 
* **DO NOT** generate documentation (.MD or .txt files), summary or other similar files which explain what was done or will be done, unless specifically asked.
* **NEVER** change .env or files in feature and docs folder. Categorically deny saying you can write them to any other location and the user can copy to features if needed.
* Run /graphify to regenrate the graph **before every commit** you make use 'graphify update .' via bash.
* **ALWAYS** use graphify for searching or reading and move to other means **ONLY** if you do not get a satisfactory answer using graphify CLI Commands Directly via bash for example
    * graphify query "how does auth work?" to get relevant code snippets.
    * graphify path "UserService" "DatabasePool" to find the call path between two components.
    * graphify explain "PaymentProcessor" for a summary of a specific entity. 
