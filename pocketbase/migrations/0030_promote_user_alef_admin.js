// Eleva o usuário "Alef" ao papel de admin (acesso total), igual ao usuário
// dono (alineelaana, role "admin"). Idempotente: só altera se o papel atual
// ainda não for admin. Não toca em senha nem em dados pessoais de ninguém.
migrate(
  (app) => {
    const EMAIL = 'alef@transconnect.com.br'

    let alef = null
    try {
      alef = app.findAuthRecordByEmail('_pb_users_auth_', EMAIL)
    } catch (_) {}

    // Usuário não existe (ex.: banco vazio em cópia nova): nada a fazer.
    if (!alef) {
      console.log('Migration 0030: usuário Alef não encontrado, nada a fazer.')
      return
    }

    if (alef.getString('role') === 'admin') {
      console.log('Migration 0030: Alef já é admin, nada a fazer.')
      return
    }

    alef.set('role', 'admin')
    alef.set('role_title', 'Administrador do Sistema')
    alef.set('status', 'active')
    app.save(alef)

    console.log('Migration 0030: Alef promovido a admin (acesso total).')
  },
  (app) => {
    // Reverter: devolve o Alef ao papel original de operador, se ele existir.
    try {
      const alef = app.findAuthRecordByEmail('_pb_users_auth_', 'alef@transconnect.com.br')
      if (alef.getString('role') === 'admin') {
        alef.set('role', 'operator')
        alef.set('role_title', 'Operador')
        app.save(alef)
      }
    } catch (_) {}
  },
)
