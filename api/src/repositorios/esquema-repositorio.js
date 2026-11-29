const productosIniciales = [
    ["Bombillo LED 9 W", "iluminacion", 8900, 60, 9, 5],
    ["Panel LED 18 W", "iluminacion", 35000, 40, 18, 8],
    ["Reflector LED 50 W", "iluminacion", 59000, 250, 50, 6],
    ["Nevera eficiente", "electrodomesticos", 1890000, 80, 40, 24],
    ["Aire acondicionado inverter", "electrodomesticos", 2100000, 1400, 900, 6],
    ["Regleta con apagado automático", "electrodomesticos", 65000, 15, 0, 20],
    ["Calentador solar de agua", "solar", 1200000, 3500, 0, 0.5],
    ["Kit de panel solar 550 W", "solar", 2400000, 550, 0, 4.5]
];

function inicializarEsquema(baseDatos) {
    baseDatos.exec(`
        PRAGMA foreign_keys = ON;
        CREATE TABLE IF NOT EXISTS productos (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            nombre TEXT NOT NULL CHECK (length(trim(nombre)) BETWEEN 2 AND 100),
            categoria TEXT NOT NULL CHECK (categoria IN ('iluminacion', 'electrodomesticos', 'solar')),
            precio REAL NOT NULL CHECK (precio > 0),
            watts_antes REAL NOT NULL CHECK (watts_antes >= 0),
            watts_despues REAL NOT NULL CHECK (watts_despues >= 0),
            horas_dia REAL NOT NULL CHECK (horas_dia >= 0)
        );
        CREATE TABLE IF NOT EXISTS pedidos (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            nombre_cliente TEXT NOT NULL CHECK (length(trim(nombre_cliente)) BETWEEN 2 AND 100),
            fecha TEXT NOT NULL,
            total REAL NOT NULL CHECK (total > 0)
        );
        CREATE TABLE IF NOT EXISTS detalle_pedidos (
            pedido_id INTEGER NOT NULL REFERENCES pedidos(id) ON DELETE CASCADE,
            producto_id INTEGER NOT NULL REFERENCES productos(id) ON DELETE RESTRICT,
            cantidad INTEGER NOT NULL CHECK (cantidad BETWEEN 1 AND 99),
            precio_unitario REAL NOT NULL CHECK (precio_unitario > 0),
            PRIMARY KEY (pedido_id, producto_id)
        );
    `);

    const cantidad = baseDatos.prepare("SELECT COUNT(*) AS cantidad FROM productos").get().cantidad;
    if (cantidad === 0) {
        const insertar = baseDatos.prepare(`
            INSERT INTO productos
                (nombre, categoria, precio, watts_antes, watts_despues, horas_dia)
            VALUES (?, ?, ?, ?, ?, ?)
        `);
        baseDatos.exec("BEGIN IMMEDIATE");
        try {
            for (const producto of productosIniciales) {
                insertar.run(...producto);
            }
            baseDatos.exec("COMMIT");
        } catch (error) {
            baseDatos.exec("ROLLBACK");
            throw error;
        }
    }

    return { productosIniciales: productosIniciales.length };
}

module.exports = { inicializarEsquema };
