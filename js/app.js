(() => {
    'use strict';

    // ==========================================
    // 1. ELEMENTOS DEL DOM
    // ==========================================

    const $ = id => document.getElementById(id);

    const form = $('form');
    const card = $('card');
    const pw = $('password');
    const identity = $('identity');
    const user = $('username');
    const confirm = $('confirm');

    let register = false;


    // ==========================================
    // 2. CAMBIAR ENTRE LOGIN Y REGISTRO
    // ==========================================

    function setMode(v) {
        register = v;

        form.reset();

        ['username', 'identity', 'password', 'confirm'].forEach(id =>
            $(id).classList.remove('invalid')
        );

        $('message').textContent = '';
        $('message').classList.remove('success');

        $('userField').classList.toggle('hidden', !v);
        $('confirmField').classList.toggle('hidden', !v);
        $('strengthBox').classList.toggle('hidden', !v);
        $('forgot').classList.toggle('hidden', v);

        $('loginTab').classList.toggle('active', !v);
        $('registerTab').classList.toggle('active', v);

        $('identityLabel').textContent = v
            ? 'CORREO ELECTRÓNICO'
            : 'CORREO O NOMBRE DE USUARIO';

        identity.placeholder = v
            ? 'tu@email.com'
            : 'Correo o usuario';

        identity.autocomplete = v ? 'email' : 'username';
        pw.autocomplete = v ? 'new-password' : 'current-password';

        $('title').textContent = v
            ? 'Únete al combate'
            : 'Vuelve al combate';

        $('subtitle').textContent = v
            ? 'Tu historia comienza en el ring'
            : 'Tu próxima ronda empieza aquí';

        $('submit').textContent = v
            ? 'CREAR CUENTA →'
            : 'ENTRAR AL RING →';

        meter();
    }


    // ==========================================
    // 3. MEDIDOR DE SEGURIDAD DE CONTRASEÑA
    // ==========================================

    function meter() {
        let p = pw.value;

        let score = [
            p.length >= 12,
            /[a-z]/.test(p),
            /[A-Z]/.test(p),
            /\d/.test(p),
            /[^\w]/.test(p)
        ].filter(Boolean).length;

        $('meter').style.width = (score * 20) + '%';

        $('meter').style.background =
            score >= 4 ? '#45d6a3' :
            score >= 3 ? '#e6b45c' :
            '#a92e46';

        $('strengthHint').textContent = score >= 4
            ? 'Buena combinación. Evita contraseñas reutilizadas.'
            : 'Usa 12+ caracteres, mayúsculas, minúsculas, números y símbolos.';
    }


    // ==========================================
    // 4. ANIMACIÓN DE IMPACTO
    // ==========================================

    function impact() {

        if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
            return;
        }

        for (const id of ['card', 'glove', 'strike', 'flash']) {
            $(id).classList.remove('hit', 'go');
        }

        void card.offsetWidth;

        card.classList.add('hit');
        $('glove').classList.add('hit');
        $('strike').classList.add('go');
        $('flash').classList.add('go');
    }


    // ==========================================
    // 5. MENSAJES DEL FORMULARIO
    // ==========================================

    function msg(text, ok = false) {
        $('message').textContent = text;
        $('message').classList.toggle('success', ok);
    }


    // ==========================================
    // 6. EVENTOS DE NAVEGACIÓN
    // ==========================================

    $('loginTab').addEventListener('click', () => {
        setMode(false);
    });

    $('registerTab').addEventListener('click', () => {
        setMode(true);
    });


    // ==========================================
    // 7. MOSTRAR / OCULTAR CONTRASEÑA
    // ==========================================

    $('eye').addEventListener('click', () => {

        let show = pw.type === 'password';

        pw.type = show ? 'text' : 'password';

        $('eye').textContent = show ? '◌' : '◉';

        $('eye').setAttribute(
            'aria-label',
            show ? 'Ocultar contraseña' : 'Mostrar contraseña'
        );
    });


    // ==========================================
    // 8. ACTUALIZACIÓN DE CONTRASEÑA
    // ==========================================

    pw.addEventListener('input', meter);


    // ==========================================
    // 9. LIMPIAR ERRORES AL ESCRIBIR
    // ==========================================

    for (const el of [pw, identity, user, confirm]) {

        el.addEventListener('input', () => {
            el.classList.remove('invalid');
            msg('');
        });

    }


    // ==========================================
    // 10. VALIDACIÓN DEL FORMULARIO
    // ==========================================

    form.addEventListener('submit', async e => {

        e.preventDefault();

        let errors = [];

        let mail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;


        // Validación del nombre de usuario

        if (
            register &&
            !/^[a-zA-Z0-9_]{3,20}$/.test(user.value.trim())
        ) {
            errors.push([
                user,
                'El usuario debe tener entre 3 y 20 caracteres: letras, números o _.'
            ]);
        }


        // Validación del correo electrónico

        if (
            !identity.value.trim() ||
            (register && !mail.test(identity.value.trim()))
        ) {
            errors.push([
                identity,
                register
                    ? 'Introduce un correo electrónico válido.'
                    : 'Introduce tu correo o nombre de usuario.'
            ]);
        }


        // Validación de contraseña

        if (
            !pw.value ||
            (
                register &&
                (
                    pw.value.length < 12 ||
                    !/[a-z]/.test(pw.value) ||
                    !/[A-Z]/.test(pw.value) ||
                    !/\d/.test(pw.value)
                )
            )
        ) {
            errors.push([
                pw,
                register
                    ? 'La contraseña necesita 12 caracteres, mayúscula, minúscula y número.'
                    : 'Introduce tu contraseña.'
            ]);
        }


        // Confirmación de contraseña

        if (register && confirm.value !== pw.value) {
            errors.push([
                confirm,
                'Las contraseñas no coinciden.'
            ]);
        }


        // Mostrar errores

        if (errors.length) {

            let [field, text] = errors[0];

            field.classList.add('invalid');

            msg(text);

            impact();

            field.focus();

            return;
        }


        // ==========================================
// REGISTRO REAL CON SUPABASE
// ==========================================

if (register) {

    // Evitar envíos repetidos
    const submitButton = $('submit');

    submitButton.disabled = true;
    submitButton.textContent = 'CREANDO CUENTA...';

    msg('Registrando usuario...');

    try {

        const { data, error } = await supabaseClient.auth.signUp({

            email: identity.value.trim(),

            password: pw.value,

            options: {
                data: {
                    username: user.value.trim()
                }
            }

        });

        if (error) {
            throw error;
        }

        // Registro enviado correctamente
        msg(
            '✓ Registro recibido. Revisa tu correo para confirmar la cuenta.',
            true
        );

        // Animación de confirmación
        $('flash').classList.remove('go');

        void card.offsetWidth;

        $('flash').classList.add('go');

    } catch (error) {

        console.error('Error de registro:', error);

        msg(
            'No se ha podido completar el registro. ' + error.message
        );

        impact();

    } finally {

        submitButton.disabled = false;
        submitButton.textContent = 'CREAR CUENTA →';

    }

} else {

    // ==========================================
    // INICIO DE SESIÓN REAL CON SUPABASE
    // ==========================================

    const submitButton = $('submit');

    submitButton.disabled = true;
    submitButton.textContent = 'ENTRANDO AL RING...';

    msg('Comprobando credenciales...');

    try {

        const { data, error } =
            await supabaseClient.auth.signInWithPassword({

                email: identity.value.trim(),

                password: pw.value

            });

        if (error) {
            throw error;
        }

        // Inicio de sesión correcto

        // ==========================================
// INICIO DE SESIÓN CORRECTO
// ==========================================

// Mostrar mensaje de bienvenida
msg(
    '✓ ¡Bienvenido al ring! Sesión iniciada correctamente.',
    true
);

// ==========================================
// DESTELLO CINEMATOGRÁFICO ROJO CEREZA
// ==========================================

// Reiniciar la animación si ya se ejecutó
card.classList.remove('victory-shine');

// Forzar actualización visual
void card.offsetWidth;

// Activar el destello
card.classList.add('victory-shine');

// Recuperar el reflejo habitual al terminar
card.addEventListener('animationend', function finalizarDestello(event) {

    if (event.animationName !== 'victoryShine') {
        return;
    }

    card.classList.remove('victory-shine');

    card.removeEventListener('animationend', finalizarDestello);

});

// ==========================================
// DESTELLO DE CONFIRMACIÓN ORIGINAL
// ==========================================

$('flash').classList.remove('go');

void card.offsetWidth;

$('flash').classList.add('go');

// ==========================================
// COMBINACIÓN DE TRES PUÑETAZOS
// ==========================================

const glove = $('glove');

// Reiniciar animación anterior
glove.classList.remove('victory-combo');

// Forzar actualización visual
void glove.offsetWidth;

// Ejecutar combinación de golpes
if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    glove.classList.add('victory-combo');
}

// Recuperar animación flotante al finalizar
glove.addEventListener('animationend', function finalizarCombo(event) {

    if (event.animationName !== 'victoryCombo') {
        return;
    }

    glove.classList.remove('victory-combo');

    glove.removeEventListener('animationend', finalizarCombo);

});

        console.log(
            'Usuario autenticado:',
            data.user.id
        );

    } catch (error) {

        console.error('Error de inicio de sesión:', error);

        msg('Correo o contraseña incorrectos.');

        impact();

    } finally {

        submitButton.disabled = false;
        submitButton.textContent = 'ENTRAR AL RING →';

    }

}


    });


    // ==========================================
    // 11. RECUPERACIÓN DE CONTRASEÑA
    // ==========================================

    $('forgot').addEventListener('click', () => {

        msg(
            'La recuperación de contraseña se activará al conectar el servidor.'
        );

    });

})();