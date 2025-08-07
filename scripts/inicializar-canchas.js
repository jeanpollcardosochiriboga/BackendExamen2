require('dotenv').config();
const { Cancha } = require('../models');
const sequelize = require('../config/sequalize.config');

async function inicializarCanchas() {
    try {
        // Verificar cuántas canchas ya existen
        const conteo = await Cancha.count();
        
        if (conteo >= 4) {
            console.log('Las canchas ya están inicializadas. Total:', conteo);
            process.exit(0);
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
            console.log(`Se han creado ${canchasACrear.length} canchas nuevas.`);
        }
        
        const canchasActualizadas = await Cancha.findAll();
        console.log('Canchas inicializadas con éxito. Total:', canchasActualizadas.length);
        
        process.exit(0);
    } catch (error) {
        console.error('Error al inicializar canchas:', error);
        process.exit(1);
    }
}

// Ejecutar la función
inicializarCanchas();
