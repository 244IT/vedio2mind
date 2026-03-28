import yargs from 'yargs';
import { hideBin } from 'yargs/helpers';
import { runCli } from './cli';
import { startServer } from './server';

const args = hideBin(process.argv);

if (args.length > 0 && !args[0].startsWith('--mode=')) {
  runCli();
} else {
  const argv = yargs(args)
    .option('mode', {
      type: 'string',
      description: 'Run mode: server or cli',
      default: 'server',
    })
    .help()
    .parseSync();

  if (argv.mode === 'cli') {
    runCli();
  } else {
    startServer();
  }
}
