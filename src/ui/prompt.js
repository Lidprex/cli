import readline from 'readline';
import inquirer from 'inquirer';
import { BACK } from './theme.js';

/**
 * Runs an `inquirer` select prompt with `Esc` bound to return `escValue` (default `BACK`)
 * and a generous `pageSize` so all options are visible without scrolling in full-screen terminals.
 */
export async function selectWithEsc({
  message,
  choices,
  defaultValue,
  pageSize = 20,
  escValue = BACK,
}) {
  const stdin = process.stdin;
  if (stdin.isTTY) {
    readline.emitKeypressEvents(stdin);
  }

  const promptPromise = inquirer.prompt([{
    type: 'select',
    name: 'value',
    message,
    choices,
    default: defaultValue,
    pageSize,
    loop: false,
  }]);

  let abortedByEsc = false;

  const onKeypress = (_str, key) => {
    if (key && key.name === 'escape') {
      abortedByEsc = true;
      promptPromise.ui?.abortController?.abort();
    }
  };

  if (stdin.isTTY) {
    stdin.on('keypress', onKeypress);
  }

  try {
    const answer = await promptPromise;
    return answer.value;
  } catch (err) {
    if (abortedByEsc || err?.name === 'AbortPromptError') {
      return escValue;
    }
    if (err?.name === 'ExitPromptError') {
      console.log();
      process.exit(0);
    }
    throw err;
  } finally {
    if (stdin.isTTY) {
      stdin.removeListener('keypress', onKeypress);
    }
  }
}
