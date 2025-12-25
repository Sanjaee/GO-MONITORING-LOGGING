@echo off
echo ========================================
echo  K6 Load Test
echo ========================================
echo.

set BASE_URL=http://localhost:5000

echo Running k6 test...
echo Base URL: %BASE_URL%
echo.

k6 run test.js

echo.
echo ========================================
echo  Test completed!
echo ========================================
pause

