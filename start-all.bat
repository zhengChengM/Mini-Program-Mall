﻿@echo off
chcp 65001 >nul
setlocal EnableExtensions
title 拾野商城 · 一键启动

set "ROOT=%~dp0"
if "%ROOT:~-1%"=="\" set "ROOT=%ROOT:~0,-1%"
set "API_DIR=%ROOT%\API"
set "PC_DIR=%ROOT%\PC"
set "APP_DIR=%ROOT%\APP"

set "MODE=%~1"
if "%MODE%"=="" set "MODE=all"
set "PAUSE_AT_END=0"
if "%~1"=="" set "PAUSE_AT_END=1"

if /i "%MODE%"=="all" goto :mode_all
if /i "%MODE%"=="back" goto :mode_back
if /i "%MODE%"=="front" goto :mode_front
if /i "%MODE%"=="help" goto :usage

echo [错误] 未知参数：%MODE%
goto :usage

:usage
echo.
echo 用法：start-all.bat [all^|back^|front]
echo   all    启动 API、PC 后台、APP H5，默认
echo   back   仅启动 API
echo   front  仅启动 PC 后台与 APP H5
echo.
exit /b 1

:mode_all
call :prepare_api || goto :failed
call :prepare_node "%PC_DIR%" || goto :failed
call :prepare_node "%APP_DIR%" || goto :failed
call :start_api
call :start_pc
call :start_app
goto :done

:mode_back
call :prepare_api || goto :failed
call :start_api
goto :done

:mode_front
call :prepare_node "%PC_DIR%" || goto :failed
call :prepare_node "%APP_DIR%" || goto :failed
call :start_pc
call :start_app
goto :done

:prepare_api
if exist "%API_DIR%\.venv\Scripts\python.exe" exit /b 0
echo [准备] 首次运行，创建 Python 虚拟环境并安装依赖...
pushd "%API_DIR%"
python -m venv .venv
if errorlevel 1 (
  popd
  echo [错误] 创建虚拟环境失败，请确认已安装 Python 3.11+ 并加入 PATH
  exit /b 1
)
".venv\Scripts\python.exe" -m pip install -r requirements.txt
if errorlevel 1 (
  popd
  echo [错误] Python 依赖安装失败
  exit /b 1
)
popd
exit /b 0

:prepare_node
if exist "%~1\node_modules" exit /b 0
echo [准备] 安装前端依赖：%~1
pushd "%~1"
call npm install
if errorlevel 1 (
  popd
  echo [错误] npm install 失败，请确认已安装 Node.js 18+
  exit /b 1
)
popd
exit /b 0

:check_mysql
if not exist "%API_DIR%\.env" exit /b 0
findstr /i "mysql" "%API_DIR%\.env" >nul 2>&1
if errorlevel 1 exit /b 0
netstat -ano | findstr ":3306" | findstr "LISTENING" >nul 2>&1
if not errorlevel 1 exit /b 0
echo [提示] 未检测到 MySQL 3306，尝试启动 MySQL84 服务...
net start MySQL84 >nul 2>&1
if errorlevel 1 echo [警告] MySQL 未启动，API 可能无法连接数据库，请手动启动数据库服务
exit /b 0

:port_in_use
netstat -ano | findstr ":%~1 " | findstr "LISTENING" >nul 2>&1
if errorlevel 1 exit /b 1
exit /b 0

:start_api
call :port_in_use 8200
if not errorlevel 1 (
  echo [跳过] API 8200 已在运行
  exit /b 0
)
call :check_mysql
echo [启动] API        http://127.0.0.1:8200/docs
start "拾野 API 8200" /D "%API_DIR%" cmd /k "chcp 65001 >nul & .venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8200 --reload"
exit /b 0

:start_pc
call :port_in_use 5210
if not errorlevel 1 (
  echo [跳过] PC 后台 5210 已在运行
  exit /b 0
)
echo [启动] PC 中后台  http://localhost:5210
start "拾野 PC 后台 5210" /D "%PC_DIR%" cmd /k "npm run dev"
exit /b 0

:start_app
echo [启动] APP H5      见 APP 窗口输出的 Local 地址
start "拾野 APP H5" /D "%APP_DIR%" cmd /k "npm run dev:h5"
exit /b 0

:done
echo.
echo ============================================
echo   拾野商城已启动
echo   API 文档   http://127.0.0.1:8200/docs
if /i not "%MODE%"=="back" (
  echo   PC 中后台  http://localhost:5210
  echo   APP H5     见 APP 窗口输出的 Local 地址
)
echo   关闭对应的命令窗口即可停止单个服务
echo ============================================
echo.
if "%PAUSE_AT_END%"=="1" pause
exit /b 0

:failed
echo.
echo [失败] 启动前准备未通过，请查看上方提示。
if "%PAUSE_AT_END%"=="1" pause
exit /b 1
