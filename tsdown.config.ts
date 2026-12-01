import type { UserConfig } from "tsdown";
import { defineConfig } from "tsdown";

const config: UserConfig = defineConfig({
	entry: ["./src/index.ts"],
	outDir: "build",
	dts: false,
	deps: {
		alwaysBundle: [/.*/],
		onlyBundle: false,
	},
});

export default config;
