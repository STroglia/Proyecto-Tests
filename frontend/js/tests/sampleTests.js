/**
 * Función para asegurar independencia de los tests de samples 
 * y no depender de otro test para tener un token de sesión válido
 */
 async function okLogin()
 {
    // 1. Login como productor (pepe) para obtener un token válido
     const response = await fetch('/api/auth/login', {
         method: 'POST',
         headers: { 'Content-Type': 'application/json' },
         body: JSON.stringify({ username: 'pepe', password: '12345' }) // Usamos pepe hardcodeado
     });
     const data = await response.json();
     // Guardamos el token para tests de samples
     localStorage.setItem('test_token', data.token);
 }

/**
 * Test: GET /api/samples/my-samples
 */
 testUtils.createTestButton("Test Listar Mis Samples", async (btn) => {
    // 1. Asegurar y guardar una sesión válida
    await okLogin();
    const token = localStorage.getItem('test_token');
    
    // 2. Realizar la petición
    const response = await fetch('/api/samples/my-samples', {
        headers: { 'Authorization': `Bearer ${token}` }
    });
    
    const data = await response.json();
    testUtils.log(data);
    if (response.ok) testUtils.setSuccess(btn);
});

/**
 * Test: POST /api/samples/upload (Simulado)
 */
testUtils.createTestButton("Test Subir Sample (Simulado)", async (btn) => {
    // 1. Asegurar y guardar una sesión válida
    await okLogin();
    const token = localStorage.getItem('test_token');
    
    // Creamos un FormData
    const formData = new FormData();
    formData.append('display_name', 'Test Loop Pedagogico');
    formData.append('category', 'Drums');
    formData.append('bpm', '120');
    
    // Simulamos un archivo WAV (binario vacío para la prueba)
    const blob = new Blob(["Simulated Audio Content"], { type: 'audio/wav' });
    formData.append('audioFile', blob, 'DRUM_LOOP_01.wav');

    const response = await fetch('/api/samples/upload', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
        body: formData
    });

    const data = await response.json();
    testUtils.log(data);
    if (response.ok) testUtils.setSuccess(btn);
});

testUtils.createTestButton(
"Test Eliminar Sample Dinámico",
async (btn) => {

    await okLogin();
    const token = localStorage.getItem('test_token');

    // Crear sample temporal
    const formData = new FormData();
    formData.append('display_name', 'Sample Temporal');
    formData.append('category', 'Drums');
    formData.append('bpm', '120');

    const blob = new Blob(
        ["Audio temporal"],
        { type: 'audio/wav' }
    );

    formData.append(
        'audioFile',
        blob,
        'TEMP_SAMPLE.wav'
    );

    const uploadResponse = await fetch('/api/samples/upload', {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${token}`
        },
        body: formData
    });

    const uploadData = await uploadResponse.json();
    testUtils.log(uploadData);

    // Obtener lista de samples
    const listResponse = await fetch('/api/samples/my-samples', {
        headers: {
            'Authorization': `Bearer ${token}`
        }
    });

    const samples = await listResponse.json();
    testUtils.log(samples);

    // Tomar el último sample creado
    const sampleId = samples[samples.length - 1].id;

    // Eliminarlo
    const deleteResponse = await fetch(`/api/samples/${sampleId}`, {
        method: 'DELETE',
        headers: {
            'Authorization': `Bearer ${token}`
        }
    });

    const deleteData = await deleteResponse.json();
    testUtils.log(deleteData);

    if (deleteResponse.ok) {
        testUtils.setSuccess(btn);
    }
});

testUtils.createTestButton(
"Test Subir Sample - Error por Datos Faltantes",
async (btn) => {

    await okLogin();
    const token = localStorage.getItem('test_token');

    const formData = new FormData();

    // Falta display_name
    formData.append('category', 'Drums');
    formData.append('bpm', '120');

    const blob = new Blob(
        ["Audio de prueba"],
        { type: 'audio/wav' }
    );

    formData.append(
        'audioFile',
        blob,
        'ERROR_SAMPLE.wav'
    );

    const response = await fetch('/api/samples/upload', {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${token}`
        },
        body: formData
    });

    const data = await response.json();
    testUtils.log(data);

    if (response.status === 400) {
        testUtils.setSuccess(btn);
    }
});