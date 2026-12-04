console.log("ENV CHECK:", {
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    database: process.env.DB_NAME,
    port: process.env.DB_PORT,
    passwordLoaded: !!process.env.DB_PASSWORD,
    passwordLength: process.env.DB_PASSWORD?.length
});