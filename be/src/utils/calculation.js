const { parse } = require("dotenv");

/**
 * Calcula el costo de estacionamiento basado en la hora de entrada, hora de salida y tarifa por hora.
 * @param {Date} entryTime - hora de entrada
 * @param {Date} exitTime - hora de salida
 * @param {number} ratePerHour - tarifa por hora
 * @returns {Object} Objeto con horas cobradas, monto total y horas exactas
 */
function calculateParkingCost(entryTime, exitTime, ratePerHour) {
    if (!(entryTime instanceof Date) || !(exitTime instanceof Date)) {
        throw new Error("fechas en el formato incorrecto");
    }

    if (exitTime <= entryTime) {
        throw new Error("la hora de salida debe ser posterior a la hora de entrada");
    }
    if (ratePerHour < 0) {
        throw new Error("la tarifa por hora no puede ser negativa");
    }

    const diffMs = exitTime - entryTime;

    const diffHours = diffMs / (1000 * 60 * 60);

    const hoursCharged = Math.ceil(diffHours);

    const totalAmount = hoursCharged * ratePerHour;

    return {
        hoursCharged,
        totalAmount: parseFloat(totalAmount.toFixed(2)),
        exactHours: parseFloat(diffHours.toFixed(2)),
        minutes: Math.round(diffMs/(1000 * 60))
    };
}

/**
 * Calcula el tiempo transcurrido desde la hora de entrada hasta el momento actual.
 * @param {Date} entryTime - hora de entrada 
 * @returns {Object} Objeto con tiempo transcurrido en horas, minutos, segundos, totalMinutos, totalHoras y formato legible
 */
function calculateElapsedTime(entryTime){
    if (!(entryTime instanceof Date)) {
        throw new Error("fecha en el formato incorrecto");
    }

    const now = new Date();
    const diffMs = now - entryTime;

    const hours = Math.floor(diffMs / (1000 * 60 * 60));
    const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((diffMs % (1000 * 60)) / 1000);

    return {
        hours,
        minutes,
        seconds,
        totalMinutes: Math.round(diffMs/(1000 * 60)),
        totalHours: diffMs / (1000 * 60 * 60),
        formatted: `${hours}h ${minutes}m ${seconds}s`
    };

}

/**
 * Estima el costo de estacionamiento desde la hora de entrada hasta el momento actual.
 * @param {Date} entryTime - hora de entrada
 * @param {number} ratePerHour - tarifa por hora
 * @returns 
 */
function estimateCost(entryTime, ratePerHour){
    const now = new Date();
    return calculateParkingCost(entryTime, now, ratePerHour);
}
/**
 * Solo formatea un monto como moneda.
 * @param {number} amount 
 * @returns {string} Monto formateado como moneda 
 */
function formatCurrency(amount){
    return `$${amount.toFixed(2)}`;
}

module.exports = {
    calculateParkingCost,
    calculateElapsedTime,
    estimateCost,
    formatCurrency
};
