@echo off
cd /d "%~dp0"
echo ========================================================================
echo   Kisan Jal-Mitra (PS #19) - Judges Demo Mode (MySQL 8.0 Backend)
echo ========================================================================
set /p "MYSQL_PWD_INPUT=Enter your MySQL 8.0 root password (press Enter if none): "
set "DB_BACKEND=mysql"
set "MYSQL_HOST=127.0.0.1"
set "MYSQL_PORT=3306"
set "MYSQL_USER=root"
set "MYSQL_PASSWORD=%MYSQL_PWD_INPUT%"
set "MYSQL_DATABASE=crop_stress_db"
echo.
echo Connecting to MySQL 8.0 at 127.0.0.1:3306...
echo Open http://127.0.0.1:8000/login once server starts.
echo.
python main.py
pause
