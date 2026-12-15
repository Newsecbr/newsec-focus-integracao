// Copia o CSS dos componentes para dist/ (o tsc não copia CSS).
import { copyFileSync } from "node:fs";
copyFileSync(new URL("../src/gerado/focus.css", import.meta.url), new URL("../dist/focus.css", import.meta.url));
console.log("dist/focus.css copiado");
