'use strict';

// `vscode` is required lazily inside activate() so tests can import this
// file under plain Node without the VS Code runtime.
// Pure policy logic, exported so tests can run without VS Code.
function resolveEffective({ globalOn, mode, excludedLanguages, includedLanguages, languageId }) {
  if (!globalOn) return false;
  const excluded = new Set(excludedLanguages || []);
  const included = new Set(includedLanguages || []);
  if (mode === 'all') return true;
  if (mode === 'included') return included.has(languageId);
  return !excluded.has(languageId); // default 'excluded'
}

function effectiveFor(doc, cfg, globalOn) {
  return resolveEffective({
    globalOn,
    mode: cfg.get('mode', 'excluded'),
    excludedLanguages: cfg.get('excludedLanguages', []),
    includedLanguages: cfg.get('includedLanguages', []),
    languageId: doc ? doc.languageId : ''
  });
}

function activate(context) {
  const vscode = require('vscode');
  const GLOBAL_KEY = 'copilotDiet.globalOn';
  let globalOn = context.globalState.get(GLOBAL_KEY, true);
  let applying = false; // guard: set while we write inlineSuggest ourselves
  let lastApplied = undefined;

  const item = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Left, 100);
  item.command = 'copilotDiet.toggle';
  context.subscriptions.push(item);

  const cfg = () => vscode.workspace.getConfiguration('copilotDiet');

  function currentEnabled() {
    return vscode.workspace
      .getConfiguration('editor')
      .get('inlineSuggest.enabled', true);
  }

  function refresh() {
    const editor = vscode.window.activeTextEditor;
    const show = cfg().get('showStatusBar', true);
    const on = effectiveFor(editor ? editor.document : undefined, cfg(), globalOn);
    item.text = on ? '$(sparkle) AI: on' : '$(sparkle) AI: off';
    if (show) item.show();
    else item.hide();
    apply(on);
  }

  function apply(value) {
    if (value === lastApplied && value === currentEnabled()) return;
    applying = true;
    lastApplied = value;
    vscode.workspace
      .getConfiguration('editor')
      .update('inlineSuggest.enabled', value, vscode.ConfigurationTarget.Global)
      .then(() => { applying = false; }, () => { applying = false; });
  }

  context.subscriptions.push(
    vscode.window.onDidChangeActiveTextEditor(() => refresh()),
    vscode.workspace.onDidChangeConfiguration((e) => {
      // Ignore events caused by our own update (applying flag); otherwise
      // re-assert policy on our settings or external inlineSuggest changes.
      if (
        !applying &&
        (e.affectsConfiguration('copilotDiet') || e.affectsConfiguration('editor.inlineSuggest'))
      ) {
        refresh();
      }
    }),
    vscode.commands.registerCommand('copilotDiet.toggle', () => {
      globalOn = !globalOn;
      context.globalState.update(GLOBAL_KEY, globalOn).then(refresh);
    }),
    vscode.commands.registerCommand('copilotDiet.disableLanguage', () => {
      const editor = vscode.window.activeTextEditor;
      if (!editor) return;
      const id = editor.document.languageId;
      const list = cfg().get('excludedLanguages', []);
      if (list.includes(id)) return;
      cfg().update('excludedLanguages', [...list, id], vscode.ConfigurationTarget.Workspace).then(refresh);
    }),
    vscode.commands.registerCommand('copilotDiet.enableLanguage', () => {
      const editor = vscode.window.activeTextEditor;
      if (!editor) return;
      const id = editor.document.languageId;
      const list = cfg().get('excludedLanguages', []);
      if (!list.includes(id)) return;
      cfg().update(
        'excludedLanguages',
        list.filter((l) => l !== id),
        vscode.ConfigurationTarget.Workspace
      ).then(refresh);
    })
  );

  refresh();
}

module.exports = { activate, resolveEffective };
