// Redefine a senha do usuário "Alef" para alef@2026 e garante status ativo
// e e-mail verificado. Localiza o usuário pelo e-mail OU pelo login "alef".
// Idempotente: pode ser reexecutada sem efeito colateral. Não cria usuário
// (ele já existe), não altera nenhum outro usuário e não remove a senha no revert.
migrate(
  (app) => {
    const EMAIL = 'alef@transconnect.com.br'
    const LOGIN = 'alef'

    let alef = null
    try {
      alef = app.findAuthRecordByEmail('_pb_users_auth_', EMAIL)
    } catch (_) {}

    if (!alef) {
      try {
        alef = app.findFirstRecordByFilter('users', `login = "${LOGIN}"`)
      } catch (_) {}
    }

    // Usuário não existe (ex.: banco vazio em cópia nova): nada a fazer.
    if (!alef) {
      console.log('Migration 0031: usuário Alef não encontrado, nada a fazer.')
      return
    }

    alef.setPassword('alef@2026')
    alef.set('status', 'active')
    alef.setVerified(true)
    app.save(alef)

    console.log('Migration 0031: senha do usuário Alef redefinida, conta ativa e verificada.')
  },
  (app) => {
    // Reverter: não desfaz a redefinição de senha (não há senha anterior guardada
    // e remover a senha quebraria o acesso). Nada é alterado.
  },
)
