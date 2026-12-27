# Cavy

Cavy is a design canvas that agents can use through MCP. The design, the code and the store pictures stay the same thing.

No access to Cavy? Use a different design tool with an MCP server in the same order. Or build the main screens in the app with made-up data, and show the user pictures of them.

## Connect

Use the MCP server, not the browser. Address: `https://cavy.danielgek.workers.dev/mcp`

- In Claude Code: `claude mcp add --transport http cavy https://cavy.danielgek.workers.dev/mcp`, then the user signs in with `/mcp`.
- In T3 Code: `t3_mcp_server_update` with name `cavy` for this project.

The tools can need a new session before they show up. Check with `list_projects`.

## Use

1. `get_guide` for the platform: `web`, `react-native` or `swiftui`. Read it before you import anything.
2. Import in this order: theme, components, screens, flows. Each one uses the one before.
3. Look at your work with `get_screen_picture`, and fix it before you show it.
4. The user changes things in Cavy and says "sync": `get_change_set`, change the code, then `mark_changes_done`. Read `list_comments` too.
5. For languages: `import_text_keys`, then `set_text_key_texts` for each language. The store pictures use these texts.
