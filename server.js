require('dotenv').config();

const cors = require('cors');
const express = require('express');

// Importar la configuración de Sequelize para inicializar la base de datos
const sequelize = require('./config/sequalize.config');

// Importar las rutas
const usuarioRoutes = require('./routes/usuario.routes');
const canchaRoutes = require('./routes/cancha.routes');
const reservaRoutes = require('./routes/reserva.routes');

const app = express();
const port = process.env.PORT || 8000;
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Definir las rutas
app.use('/api/usuarios', usuarioRoutes);
app.use('/api/canchas', canchaRoutes);
app.use('/api/reservas', reservaRoutes);

// Ruta de prueba para verificar que el servidor está funcionando
app.get('/', (req, res) => {
  res.json({
    message: 'API de Reserva de Canchas funcionando correctamente',
    version: '1.0.0'
  });
});

// Ruta para inicializar las canchas (accesible directamente desde el navegador)
app.get('/inicializar-canchas', async (req, res) => {
  try {
    const { Cancha } = require('./models');
    
    // Verificar cuántas canchas ya existen
    const conteo = await Cancha.count();
    
    if (conteo >= 4) {
      return res.status(200).json({
        success: true,
        message: 'Las canchas ya están inicializadas',
        count: conteo
      });
    }
    
    // Crear las canchas que faltan
    const canchasACrear = [];
    
    for (let i = 1; i <= 4; i++) {
      // Verificar si ya existe esta cancha
      const existeCancha = await Cancha.findOne({ where: { numero: i } });
      
      if (!existeCancha) {
        canchasACrear.push({
          numero: i,
          nombre: `Cancha ${i}`,
          descripcion: `Descripción de la cancha ${i}`,
          disponible: true
        });
      }
    }
    
    // Crear las canchas que faltan
    if (canchasACrear.length > 0) {
      await Cancha.bulkCreate(canchasACrear);
    }
    
    const canchasActualizadas = await Cancha.findAll();
    
    return res.status(200).json({
      success: true,
      message: 'Canchas inicializadas con éxito',
      data: canchasActualizadas,
      count: canchasActualizadas.length
    });
    
  } catch (error) {
    console.error('Error al inicializar canchas:', error);
    return res.status(500).json({
      success: false,
      message: 'Error al inicializar canchas',
      error: error.message
    });
  }
});

// Iniciar el servidor
app.listen(port, async () => {
  console.log(`Servidor iniciado en el puerto ${port}`);
  
  // Importar los modelos para asegurar que se carguen las relaciones
  const { Usuario, Cancha, Reserva } = require('./models');
  
  // Sincronizar los modelos con la base de datos
  try {
    await sequelize.sync({ force: false });
    console.log('Base de datos sincronizada correctamente');
  } catch (error) {
    console.error('Error al sincronizar la base de datos:', error);
  }
});