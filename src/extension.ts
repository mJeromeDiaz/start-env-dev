import * as vscode from 'vscode';
import * as fs from 'fs';
import * as path from 'path';

export function activate(context: vscode.ExtensionContext) {
  const button = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Left, 100);
  button.text = "🚀 Dev Env";
  button.tooltip = "Start Symfony + Quasar";
  button.command = "start-dev-env.start";
  button.show();
  context.subscriptions.push(button);

  const disposable = vscode.commands.registerCommand('start-dev-env.start', () => {
    const workspaceFolders = vscode.workspace.workspaceFolders;
    if (!workspaceFolders) {
      vscode.window.showErrorMessage("Aucun workspace ouvert.");
      return;
    }

    const workspaceRoot = workspaceFolders[0].uri.fsPath;
    const configPath = path.join(workspaceRoot, ".vscode", "launch.json");

    // Valeurs par défaut
    let apiConfig = { cwd: "api", commands: ["symfony server:stop", "symfony server:start"] };
    let frontConfig = { cwd: "front", commands: ["quasar dev"] };

    if (fs.existsSync(configPath)) {
      try {
        const raw = fs.readFileSync(configPath, "utf-8");
        const config = JSON.parse(raw);
        if (config.devEnv?.api) apiConfig = config.devEnv.api;
        if (config.devEnv?.front) frontConfig = config.devEnv.front;
      } catch (err: any) {
        vscode.window.showWarningMessage("Impossible de parser launch.json, utilisation des valeurs par défaut.");
      }
    }

    // Terminal API
    const terminalApi = vscode.window.createTerminal({ name: "API" });
    terminalApi.show(true);
    terminalApi.sendText(`cd ${apiConfig.cwd}`);
    apiConfig.commands.forEach(cmd => terminalApi.sendText(cmd));

    // Terminal Front split
    const terminalFront = vscode.window.createTerminal({
      name: "Front",
      location: { parentTerminal: terminalApi } // <- split par rapport au terminalApi
    });
    terminalFront.show(true);
    terminalFront.sendText(`cd ${frontConfig.cwd}`);
    frontConfig.commands.forEach(cmd => terminalFront.sendText(cmd));
  });

  context.subscriptions.push(disposable);
}

export function deactivate() {}
