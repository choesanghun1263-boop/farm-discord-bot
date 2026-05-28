const MINECRAFT_NAME_PATTERN = /^[A-Za-z0-9_]{3,16}$/;

export function validateMinecraftName(playerName) {
  if (typeof playerName !== 'string' || playerName.trim() === '') {
    return 'Minecraft 닉네임을 입력해 주세요.';
  }

  if (!MINECRAFT_NAME_PATTERN.test(playerName)) {
    return 'Minecraft 닉네임은 3~16자의 영문, 숫자, 언더스코어만 사용할 수 있습니다.';
  }

  return null;
}
