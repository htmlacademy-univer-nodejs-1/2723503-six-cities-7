import chalk from 'chalk';
import { CliCommand } from './commands/index.js';

const COMMAND_PREFIX = '--';

type ParsedCommand = {
  name: string;
  params: string[];
};

export class CliApplication {
  private readonly commands = new Map<string, CliCommand>();

  constructor(private readonly defaultCommandName = '--help') {}

  public register(...commands: CliCommand[]): this {
    commands.forEach((command) => {
      if (this.commands.has(command.name)) {
        throw new Error(`Command ${command.name} is already registered`);
      }

      this.commands.set(command.name, command);
    });

    return this;
  }

  private parse(commandArguments: string[]): ParsedCommand | null {
    const [name, ...remainingArguments] = commandArguments;

    if (!name?.startsWith(COMMAND_PREFIX)) {
      return null;
    }

    const nextCommandIndex = remainingArguments.findIndex((argument) => argument.startsWith(COMMAND_PREFIX));
    const params = nextCommandIndex === -1 ? remainingArguments : remainingArguments.slice(0, nextCommandIndex);

    return { name, params };
  }

  private getDefaultCommand(): CliCommand {
    const command = this.commands.get(this.defaultCommandName);

    if (!command) {
      throw new Error(`Default command ${this.defaultCommandName} is not registered`);
    }

    return command;
  }

  public async run(commandArguments: string[]): Promise<void> {
    const parsedCommand = this.parse(commandArguments);

    if (!parsedCommand) {
      if (commandArguments.length > 0) {
        console.warn(chalk.yellow(`Не удалось распознать аргументы: ${commandArguments.join(' ')}`));
      }

      return this.getDefaultCommand().execute();
    }

    const command = this.commands.get(parsedCommand.name);

    if (!command) {
      console.warn(chalk.yellow(`Неизвестная команда: ${parsedCommand.name}`));
      return this.getDefaultCommand().execute();
    }

    await command.execute(...parsedCommand.params);
  }
}
