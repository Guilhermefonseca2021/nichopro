/**
 * Validação da troca de senha dentro da plataforma (Minha conta).
 * A troca em si usa a sessão do Supabase (updateUser); aqui ficam só as
 * regras, testáveis sem rede.
 */
export function validatePasswordChange(input: {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}): string | null {
  if (!input.currentPassword) return "Informe a sua senha atual.";
  if (input.newPassword.length < 8) {
    return "A nova senha precisa ter pelo menos 8 caracteres.";
  }
  if (input.newPassword !== input.confirmPassword) {
    return "As senhas não correspondem.";
  }
  if (input.newPassword === input.currentPassword) {
    return "A nova senha precisa ser diferente da atual.";
  }
  return null;
}
