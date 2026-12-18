// Atualiza o e-mail do usuário "Alef" para alef@deceldorado.com.br.
// Localiza o usuário pelo login 'alef' (ou pelo e-mail antigo). Idempotente:
// no-op se já estiver com o e-mail novo. Não altera senha, papel, status, nome
// nem nenhum outro usuário.
migrate(
  (app) => {
    const OLD_EMAIL = 'alef@transconnect.com.br'
    const NEW_EMAIL = 'alef@deceldorado.com.br'

    let alef = null
    try {
      alef = app.findFirstRecordByFilter('_pb_users_auth_', "login = 'alef'")
    } catch (_) {}
    if (!alef) {
      try {
        alef = app.findAuthRecordByEmail('_pb_users_auth_', OLD_EMAIL)
      } catch (_) {}
    }

    // Usuário não existe (ex.: banco vazio em cópia nova): nada a fazer.
    if (!alef) {
      console.log('Migration 0032: usuário Alef não encontrado, nada a fazer.')
      return
    }

    if (alef.getString('email') === NEW_EMAIL) {
      console.log('Migration 0032: Alef já usa o e-mail novo, nada a fazer.')
      return
    }

    // Não sobrescreve se o novo e-mail já pertencer a outro usuário.
    try {
      const other = app.findAuthRecordByEmail('_pb_users_auth_', NEW_EMAIL)
      if (other && other.id !== alef.id) {
        console.log('Migration 0032: e-mail novo já em uso por outro usuário, nada a fazer.')
        return
      }
    } catch (_) {}

    alef.setEmail(NEW_EMAIL)
    app.save(alef)

    console.log('Migration 0032: e-mail do Alef atualizado para o novo endereço.')
  },
  (app) => {
    // Reverter: devolve o e-mail anterior, somente se o usuário ainda usar o novo.
    let alef = null
    try {
      alef = app.findFirstRecordByFilter('_pb_users_auth_', "login = 'alef'")
    } catch (_) {}
    if (!alef) return
    if (alef.getString('email') === 'alef@deceldorado.com.br') {
      alef.setEmail('alef@transconnect.com.br')
      app.save(alef)
    }
  },
)
