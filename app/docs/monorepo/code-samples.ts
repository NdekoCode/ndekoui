/** The long samples of the page: MDX takes two spaces off each line of a sample written in it. */
export const ALIASES = `{
  "aliases": {
    "components": "@/components",
    "hooks": "@workspace/ui/hooks",
    "lib": "@workspace/ui/lib",
    "utils": "@workspace/ui/lib/utils",
    "ui": "@workspace/ui/components"
  }
}`;

export const EXPORTS = `{
  "exports": {
    "./globals.css": "./src/styles/globals.css",
    "./lib/icons": "./src/lib/icons.tsx",
    "./lib/*": "./src/lib/*.ts",
    "./components/*": "./src/components/*.tsx",
    "./hooks/*": "./src/hooks/*.ts"
  }
}`;
