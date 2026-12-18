// Cria o usuário "Alef" (operador) para acesso ao sistema.
// Idempotente: só cria se ainda não existir (por e-mail ou por login "alef"),
// para não duplicar em reexecuções. Não altera nenhum usuário existente.
migrate(
  (app) => {
    const EMAIL = 'alef@transconnect.com.br'
    const LOGIN = 'alef'

    // Já existe por e-mail? Nada a fazer.
    try {
      app.findAuthRecordByEmail('_pb_users_auth_', EMAIL)
      return
    } catch (_) {}

    // Já existe outro usuário ocupando o login "alef"? Nada a fazer (não alteramos terceiros).
    try {
      app.findFirstRecordByFilter('users', `login = "${LOGIN}"`)
      return
    } catch (_) {}

    const users = app.findCollectionByNameOrId('_pb_users_auth_')

    // Próximo código sequencial (maior existente + 1), respeitando o índice único
    let sequentialCode = 1
    try {
      const rows = app.findRecordsByFilter('users', 'sequential_code > 0', '-sequential_code', 1, 0)
      if (rows.length > 0) sequentialCode = rows[0].getInt('sequential_code') + 1
    } catch (_) {}

    const now = new Date().toISOString()

    const record = new Record(users)
    record.setEmail(EMAIL)
    record.setPassword('alef@2026')
    record.setVerified(true)
    record.set('name', 'Alef')
    record.set('login', LOGIN)
    record.set('role', 'operator')
    record.set('role_title', 'Operador')
    record.set('status', 'active')
    record.set('must_change_password', false)
    record.set('inactivity_timeout', 30)
    record.set('sequential_code', sequentialCode)
    record.set('privacy_consent_date', now)
    record.set('privacy_policy_version', 'v1.0')
    record.set('data_treatment_purpose', 'Controle operacional de despacho e viagens')
    app.save(record)

    console.log('Usuário Alef criado com sucesso: ' + EMAIL)
  },
  (app) => {
    // Reverter: remove apenas o usuário criado por esta migration (por e-mail)
    try {
      const record = app.findAuthRecordByEmail('_pb_users_auth_', 'alef@transconnect.com.br')
      app.delete(record)
    } catch (_) {}
  },
)
