
@echo off
cd /d "%~dp0backend"

if not exist ".venv\Scripts\python.exe" (
    echo Creating Python virtual environment...

    C:\Python314\python.exe -m venv .venv

    if errorlevel 1 (
        echo Failed to create virtual environment!
        pause
        exit /b 1
    )

    .venv\Scripts\python.exe -m pip install -r requirements.txt
)

.venv\Scripts\python.exe manage.py runserver

pause
