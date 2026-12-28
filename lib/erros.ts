const MENSAGENS: Record<string, string> = {
  codigo_invalido: "Código da turma incorreto. Confira com o professor.",
  nome_invalido: "Escreva seu nome completo.",
  "Auth session missing!": "Sua sessão expirou. Saia e entre de novo.",
  session_not_found: "Sua sessão expirou. Entre de novo.",
  sem_sessao: "Sua sessão expirou. Entre de novo.",
  ja_sorteado: "Os squads já foram sorteados.",
  sem_alunos: "Nenhum aluno se cadastrou ainda.",
  sem_sorteio: "Sorteie os squads antes de confirmar.",
  sem_questoes: "Esta prova ainda não tem questões.",
  prova_fechada: "A prova está fechada.",
  so_professor: "Só o professor pode fazer isso.",
  aluno_invalido: "Esse aluno não está mais na turma.",
  item_invalido: "Esse item não existe.",
  squad_invalido: "Esse squad não existe.",
  invalid_credentials: "E-mail ou senha incorretos.",
  user_already_exists: "Este e-mail já tem cadastro. Use Entrar.",
  email_exists: "Este e-mail já tem cadastro. Use Entrar.",
  email_address_invalid: "Confira o e-mail.",
  validation_failed: "Confira o e-mail e a senha.",
  same_password: "A senha nova precisa ser diferente da atual.",
  weak_password: "Use uma senha mais longa.",
  email_not_confirmed: "Confirme o cadastro pelo link enviado ao seu e-mail.",
  over_request_rate_limit: "Muitas tentativas. Espere alguns minutos.",
  over_email_send_rate_limit: "O limite de e-mails foi atingido. Avise o professor.",
  signup_disabled: "O cadastro está fechado. Avise o professor.",
};

/** As funções do banco devolvem a chave em message; o login do Supabase, em code. */
export function traduzErro(erro: { code?: string; message: string }) {
  return MENSAGENS[erro.message] ?? MENSAGENS[erro.code ?? ""] ?? "Algo deu errado. Tente de novo.";
}
