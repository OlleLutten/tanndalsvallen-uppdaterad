import {DatabaseSync} from "node:sqlite";
import {join} from "node:path";
if(process.argv[2]!=="--confirm"){console.error("Återställning tar bort administratörskontot och sessionerna. Kör med --confirm efter säkerhetskopia.");process.exit(1);}
const db=new DatabaseSync(join(process.env.DATA_DIR||"/data","tanndalsvallen.sqlite"));
db.exec("BEGIN IMMEDIATE; DELETE FROM sessions; DELETE FROM admin; COMMIT;");
db.close();
console.log("Administratören är borttagen. Starta om API-containern så att en ny engångskod skapas. Bokningar och innehåll är kvar.");
