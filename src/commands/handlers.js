import { MessageFlags } from 'discord.js';
import { validateMinecraftName } from '../validation.js';

const COMMANDS = {
  ADD_MEMBER: '멤버추가',
  REMOVE_MEMBER: '멤버삭제',
  LIST_MEMBERS: '멤버목록',
  CHECK_MEMBER: '멤버확인'
};

const PLAYER_OPTION_NAME = '닉네임';

function hasAdminRole(interaction, adminRoleId) {
  const roles = interaction.member?.roles;

  if (!roles) {
    return false;
  }

  if (Array.isArray(roles)) {
    return roles.includes(adminRoleId);
  }

  return roles.cache?.has(adminRoleId) ?? false;
}

async function replyError(interaction, message) {
  await interaction.reply({
    content: message,
    flags: MessageFlags.Ephemeral
  });
}

function getPlayerName(interaction) {
  return interaction.options.getString(PLAYER_OPTION_NAME, true);
}

function chunkLines(lines, maxLength = 1800) {
  const chunks = [];
  let current = '';

  for (const line of lines) {
    const next = current ? `${current}\n${line}` : line;
    if (next.length > maxLength && current) {
      chunks.push(current);
      current = line;
    } else {
      current = next;
    }
  }

  if (current) {
    chunks.push(current);
  }

  return chunks;
}

export function createInteractionHandler({ store, adminRoleId }) {
  return async function handleInteraction(interaction) {
    if (!interaction.isChatInputCommand()) {
      return;
    }

    if (!hasAdminRole(interaction, adminRoleId)) {
      await replyError(interaction, '이 명령어를 사용할 권한이 없습니다.');
      return;
    }

    try {
      if (interaction.commandName === COMMANDS.ADD_MEMBER) {
        const playerName = getPlayerName(interaction);
        const validationError = validateMinecraftName(playerName);
        if (validationError) {
          await replyError(interaction, validationError);
          return;
        }

        const member = await store.add(playerName, interaction.user.id);
        await interaction.reply({
          content: `${member.minecraftName} 님을 허용 목록에 추가했습니다.`,
          flags: MessageFlags.Ephemeral
        });
        return;
      }

      if (interaction.commandName === COMMANDS.REMOVE_MEMBER) {
        const playerName = getPlayerName(interaction);
        const validationError = validateMinecraftName(playerName);
        if (validationError) {
          await replyError(interaction, validationError);
          return;
        }

        const member = await store.remove(playerName);
        await interaction.reply({
          content: member
            ? `${member.minecraftName} 님을 차단 상태로 변경했습니다.`
            : `${playerName} 님은 저장소에 없습니다.`,
          flags: MessageFlags.Ephemeral
        });
        return;
      }

      if (interaction.commandName === COMMANDS.LIST_MEMBERS) {
        const members = store.listEnabled();

        if (members.length === 0) {
          await interaction.reply({
            content: '현재 허용된 멤버가 없습니다.',
            flags: MessageFlags.Ephemeral
          });
          return;
        }

        const lines = members.map((member, index) => `${index + 1}. ${member.minecraftName}`);
        const chunks = chunkLines(lines);

        await interaction.reply({
          content: `허용된 멤버 (${members.length}명):\n\`\`\`\n${chunks[0]}\n\`\`\``,
          flags: MessageFlags.Ephemeral
        });

        for (const chunk of chunks.slice(1)) {
          await interaction.followUp({
            content: `\`\`\`\n${chunk}\n\`\`\``,
            flags: MessageFlags.Ephemeral
          });
        }
        return;
      }

      if (interaction.commandName === COMMANDS.CHECK_MEMBER) {
        const playerName = getPlayerName(interaction);
        const validationError = validateMinecraftName(playerName);
        if (validationError) {
          await replyError(interaction, validationError);
          return;
        }

        const member = store.get(playerName);
        const allowed = Boolean(member?.enabled);
        await interaction.reply({
          content: allowed
            ? `${member.minecraftName} 님은 허용 상태입니다.`
            : `${playerName} 님은 허용 상태가 아닙니다.`,
          flags: MessageFlags.Ephemeral
        });
      }
    } catch (error) {
      console.error(`Command ${interaction.commandName} failed:`, error);
      const payload = {
        content: '명령어를 처리하는 중 내부 오류가 발생했습니다.',
        flags: MessageFlags.Ephemeral
      };

      if (interaction.replied || interaction.deferred) {
        await interaction.followUp(payload);
      } else {
        await interaction.reply(payload);
      }
    }
  };
}
