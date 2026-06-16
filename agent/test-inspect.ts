import "dotenv/config";
import { corsairInstance } from "./src/lib/corsair.js";

console.log("corsairInstance keys:", Object.keys(corsairInstance));
console.log("corsairInstance.plugins keys:", Object.keys(corsairInstance.plugins));
