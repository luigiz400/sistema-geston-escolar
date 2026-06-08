require ('dotenv').config(); // Cargar variables de entorno del archivo .env
const express = require('express');
const cors = require('cors');
const sequelize = require('./config/db');

// Importar los archivos de rutas
const authRoutes = require('./routes/authRoutes');
const maestroRoutes = require('./routes/maestroRoutes');
const alumnoRoutes = require('./routes/alumnoRoutes');

const app = express();

// ==========================================
// MIDDLEWARES GLOBALES
// ==========================================

// Permitir peticiones desde otros orígenes (esencial para conectar con tu Frontend en React)
app.use(cors({
  origin: [
    'http://localhost:5173',
    'https://sistema-geston-escolar.vercel.app'
  ],
  credentials: true
}));

// Permitir que Express entienda peticiones con formato JSON en el cuerpo (req.body)
app.use(express.json());

// ==========================================
// REGISTRO DE RUTAS
// ==========================================
app.use('/api/auth', authRoutes);
app.use('/api/maestro', maestroRoutes);
app.use('/api/alumno', alumnoRoutes);


// Ruta de prueba inicial para verificar que el servidor está vivo
app.get('/', (req, res) => {
  res.status(200).json({ 
    mensaje: 'Servidor del Sistema de Gestión Escolar funcionando correctamente.' 
  });
});

// ==========================================
// INICIALIZACIÓN DEL SERVIDOR
// ==========================================
const PORT = process.env.PORT || 3000;

async function iniciarServidor() {
  try {
    // Verificar la conexión con la base de datos a través de Sequelize
    await sequelize.authenticate();
    console.log('🔄 Conexión a PostgreSQL con Sequelize establecida con éxito.');

    // Levantar el servidor en el puerto especificado
    app.listen(PORT, () => {
      console.log(`🚀 Servidor backend corriendo en: http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('❌ No se pudo conectar a la base de datos o iniciar el servidor:', error);
    process.exit(1); // Detener el proceso si la base de datos falla
  }
}

iniciarServidor();