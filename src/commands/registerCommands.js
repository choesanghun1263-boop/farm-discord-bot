import { REST, Routes, SlashCommandBuilder } from 'discord.js';
import { loadConfig } from '../config.js';

const commands = [
  new SlashCommandBuilder()
    .setName('멤버추가')
    .setDescription('Minecraft 플레이어를 허용 목록에 추가합니다.')
    .addStringOption((option) =>
      option
        .setName('닉네임')
        .setDescription('Minecraft 닉네임')
        .setRequired(true)
    ),
  new SlashCommandBuilder()
    .setName('멤버삭제')
    .setDescription('Minecraft 플레이어를 허용 목록에서 차단합니다.')
    .addStringOption((option) =>
      option
        .setName('닉네임')
        .setDescription('Minecraft 닉네임')
        .setRequired(true)
    ),
  new SlashCommandBuilder()
    .setName('멤버목록')
    .setDescription('현재 허용된 Minecraft 플레이어 목록을 출력합니다.'),
  new SlashCommandBuilder()
    .setName('멤버확인')
    .setDescription('Minecraft 플레이어가 허용 상태인지 확인합니다.')
    .addStringOption((option) =>
      option
        .setName('닉네임')
        .setDescription('Minecraft 닉네임')
        .setRequired(true)
    )
].map((command) => command.toJSON());

async function main() {
  const config = loadConfig();
  const rest = new REST({ version: '10' }).setToken(config.discordToken);

  await rest.put(
    Routes.applicationGuildCommands(config.discordClientId, config.discordGuildId),
    { body: commands }
  );

  console.log(`Registered ${commands.length} Korean slash commands for guild ${config.discordGuildId}.`);
}

main().catch((error) => {
  console.error('Failed to register slash commands:', error);
  process.exitCode = 1;
});
