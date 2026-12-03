// Prueba la configuración de correo: npm run probar-correo [destinatario]
const path = require('path')
require('dotenv').config({ path: path.join(__dirname, '..', '..', '.env'), quiet: true })
const { correoConfigurado, crearTransporte, destinatarios, explicarError } = require('../utils/correo')

async function main() {
  console.log('\nPrueba de correo de WICLATEX ERP\n')
  if (!correoConfigurado()) {
    console.log('✗ El correo no está configurado todavía. En backend/.env deben quedar así:\n')
    console.log('    EMAIL_USER=wilclatex@gmail.com')
    console.log('    EMAIL_PASS=<contraseña de aplicación de 16 letras>\n')
    console.log('Cómo obtener la contraseña de aplicación:')
    console.log('  1. Entra a https://myaccount.google.com con la cuenta wilclatex@gmail.com')
    console.log('  2. Seguridad → activa la "Verificación en dos pasos"')
    console.log('  3. Abre https://myaccount.google.com/apppasswords, crea una llamada "WICLATEX ERP"')
    console.log('  4. Copia el código de 16 letras en EMAIL_PASS y vuelve a ejecutar: npm run probar-correo\n')
    process.exitCode = 1
    return
  }

  const para = process.argv[2] || destinatarios().join(', ')
  const transporte = crearTransporte()
  try {
    process.stdout.write(`Conectando con Gmail como ${process.env.EMAIL_USER}... `)
    await transporte.verify()
    console.log('✓')
    process.stdout.write(`Enviando correo de prueba a ${para}... `)
    await transporte.sendMail({
      from: `"WICLATEX ERP" <${process.env.EMAIL_USER}>`,
      to: para,
      subject: 'WICLATEX ERP · Correo de prueba',
      text: 'Si lees esto, el envío de correos de WICLATEX ERP funciona: recuperación de contraseña y recordatorios diarios.',
      html: '<p>Si lees esto, el envío de correos de <strong>WICLATEX ERP</strong> funciona ✅</p><p>Ya funcionan la recuperación de contraseña y los recordatorios diarios de instalaciones y mantenimientos.</p>'
    })
    console.log('✓')
    console.log(`\n✓ Listo. Revisa la bandeja de entrada de ${para} (y la carpeta de spam la primera vez).\n`)
  } catch (error) {
    console.log('✗')
    console.log(`\n✗ ${explicarError(error)}\n`)
    process.exitCode = 1
  }
}

main()
