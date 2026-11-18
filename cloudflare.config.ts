import { bindings, defineConfig } from "cf/config";
import * as entrypoint from "./src/index.ts" with { type: "cf-worker" };

export default defineConfig({
	worker: {
		name: "isnom-new",
		compatibilityDate: "2026-10-06",
		entrypoint,
		assets: {
			htmlHandling: "auto-trailing-slash",
			notFoundHandling: "404-page",
		},
		env: {
			ASSETS: bindings.assets(),
			// Mensajes del formulario de contacto (se crea solo al desplegar)
			MENSAJES: bindings.kv(),
			// Máximo 3 envíos por minuto por IP
			LIMITE: bindings.rateLimit({ namespace: "1001", simple: { limit: 3, period: 60 } }),
		},
		domains: ["new.isnom.dev"],
	},
});
