# FastAPI 后端完整接口测试脚本
$ErrorActionPreference = 'Continue'
$base = 'http://127.0.0.1:8200'
$results = @()
$token = $null
$adminToken = $null
$goodsId = $null
$orderId = $null
$couponId = $null

function Log-Target($name) {
    Write-Host "`n===== $name =====" -ForegroundColor Cyan
}

function Invoke-Test {
    param(
        [string]$Name,
        [string]$Method = 'GET',
        [string]$Url,
        $Body = $null,
        $Token = $null,
        $AdminToken = $null
    )
    $headers = @{ 'Content-Type' = 'application/json' }
    if ($Token) { $headers['Authorization'] = "Bearer $Token" }
    if ($AdminToken) { $headers['Authorization'] = "Bearer $AdminToken" }
    try {
        if ($Body) {
            $json = $Body | ConvertTo-Json -Depth 20 -Compress
            $resp = Invoke-RestMethod -Uri $Url -Method $Method -Headers $headers -Body $json -ErrorAction Stop
        } else {
            $resp = Invoke-RestMethod -Uri $Url -Method $Method -Headers $headers -ErrorAction Stop
        }
        $code = if ($null -ne $resp.code) { $resp.code } else { 0 }
        $ok = ($code -eq 0)
        Write-Host "[$Name] HTTP 200 code=$code ok=$ok" -ForegroundColor $(if ($ok) { 'Green' } else { 'Red' })
        $jsonOut = $resp | ConvertTo-Json -Depth 20
        if ($jsonOut.Length -gt 3000) { $jsonOut.Substring(0, 3000) + '...[truncated]' } else { $jsonOut }
        $script:results += [PSCustomObject]@{ Name=$Name; Ok=$ok; Http=200; Code=$code; Error=$null; Body=$jsonOut }
        return $resp
    } catch {
        $status = $_.Exception.Response.StatusCode.value__
        $bodyText = ''
        if ($_.Exception.Response) {
            try {
                $reader = New-Object System.IO.StreamReader($_.Exception.Response.GetResponseStream())
                $bodyText = $reader.ReadToEnd()
            } catch {}
        } else {
            $bodyText = $_.Exception.Message
        }
        Write-Host "[$Name] HTTP $status FAILED body=$bodyText" -ForegroundColor Red
        $script:results += [PSCustomObject]@{ Name=$Name; Ok=$false; Http=$status; Code=$null; Error=$bodyText; Body=$null }
        return $null
    }
}

# ===== 阶段 1 =====
Log-Target '阶段 1：公开接口'

$u = "$base/health"
$r = Invoke-Test -Name '1. GET /health' -Url $u

$u = "$base/api/v1/mall/home?theme=shiye"
$r = Invoke-Test -Name '2. GET mall/home' -Url $u

$u = "$base/api/v1/mall/categories?theme=shiye"
$r = Invoke-Test -Name '3. GET mall/categories' -Url $u

$u = "$base/api/v1/mall/goods?theme=shiye&keyword=&category=all&sort=default&minPrice=0&maxPrice=0&services="
$r = Invoke-Test -Name '4. GET mall/goods' -Url $u
if ($r -and $r.data -and $r.data.list -and $r.data.list.Count -gt 0) {
    $goodsId = $r.data.list[0].id
    Write-Host "=> 提取 goodsId = $goodsId" -ForegroundColor Yellow
} else {
    Write-Host "=> WARNING 未取到 goods 列表" -ForegroundColor Yellow
}

if ($goodsId) {
    $u = "$base/api/v1/mall/goods/$goodsId?theme=shiye"
    $r = Invoke-Test -Name "5. GET mall/goods/{goodsId}" -Url $u
    $u = "$base/api/v1/mall/goods/$goodsId/comments?theme=shiye"
    $r = Invoke-Test -Name "6. GET mall/goods/{goodsId}/comments" -Url $u
}

$u = "$base/api/v1/mall/coupons?theme=shiye"
$r = Invoke-Test -Name '7. GET mall/coupons' -Url $u
if ($r -and $r.data -and $r.data.Count -gt 0) {
    $couponId = $r.data[0].id
    Write-Host "=> 提取 couponId = $couponId" -ForegroundColor Yellow
}

$u = "$base/api/v1/mall/order-status"
$r = Invoke-Test -Name '8. GET mall/order-status' -Url $u

# ===== 阶段 2 =====
Log-Target '阶段 2：注册/登录'

$body = @{ nickname='测试用户'; phone='13800009999'; password='123456' }
$u = "$base/api/v1/auth/register"
$r = Invoke-Test -Name '9. POST auth/register' -Method POST -Url $u -Body $body

if (-not $r -or $r.code -ne 0) {
    $body = @{ account='13800009999'; password='123456' }
    $u = "$base/api/v1/auth/login"
    $r = Invoke-Test -Name '10. POST auth/login (fallback)' -Method POST -Url $u -Body $body
}
if ($r -and $r.data -and $r.data.token) { $token = $r.data.token }
Write-Host "=> token = $token" -ForegroundColor Yellow

# ===== 阶段 3 钱包 =====
Log-Target '阶段 3：钱包'

$u = "$base/api/v1/mall/wallet?theme=shiye"
$r = Invoke-Test -Name '12. GET mall/wallet' -Url $u -Token $token

$u = "$base/api/v1/mall/wallet/recharge?theme=shiye"
$r = Invoke-Test -Name '13. POST wallet/recharge' -Method POST -Url $u -Body @{ amount = 500 } -Token $token

$u = "$base/api/v1/mall/wallet/withdraw?theme=shiye"
$r = Invoke-Test -Name '14. POST wallet/withdraw' -Method POST -Url $u -Body @{ amount = 100 } -Token $token

$u = "$base/api/v1/mall/wallet?theme=shiye"
$r = Invoke-Test -Name '15. GET mall/wallet (after)' -Url $u -Token $token

$u = "$base/api/v1/mall/points?theme=shiye"
$r = Invoke-Test -Name '16. GET mall/points' -Url $u -Token $token

$u = "$base/api/v1/mall/promotion?theme=shiye"
$r = Invoke-Test -Name '17. GET mall/promotion' -Url $u -Token $token

# ===== 阶段 4 地址 =====
Log-Target '阶段 4：地址'

$u = "$base/api/v1/mall/addresses"
$r = Invoke-Test -Name '18. GET mall/addresses' -Url $u -Token $token

$addrBody = @{ receiver='张三'; phone='13800009999'; region='北京市 朝阳区'; detail='xxx路xxx号'; tag='家'; isDefault=$true }
$u = "$base/api/v1/mall/addresses"
$r = Invoke-Test -Name '19. POST mall/addresses' -Method POST -Url $u -Body $addrBody -Token $token

# ===== 阶段 5 购物车+下单 =====
Log-Target '阶段 5：购物车 + 下单'

if ($goodsId) {
    $cartBody = @{ goodsId = $goodsId; spec = ''; qty = 2 }
    $u = "$base/api/v1/mall/cart?theme=shiye"
    $r = Invoke-Test -Name '20. POST mall/cart' -Method POST -Url $u -Body $cartBody -Token $token
}

$u = "$base/api/v1/mall/cart?theme=shiye"
$r = Invoke-Test -Name '21. GET mall/cart' -Url $u -Token $token

if ($goodsId) {
    $items = @(@{ goodsId = $goodsId; spec = ''; qty = 2 })
    $prevBody = @{ theme = 'shiye'; items = $items }
    $u = "$base/api/v1/mall/orders/preview"
    $r = Invoke-Test -Name '22. POST orders/preview' -Method POST -Url $u -Body $prevBody -Token $token

    $u = "$base/api/v1/mall/orders"
    $r = Invoke-Test -Name '23. POST orders' -Method POST -Url $u -Body $prevBody -Token $token
    if ($r -and $r.data) {
        if ($r.data.id) { $orderId = $r.data.id }
        elseif ($r.data.orderId) { $orderId = $r.data.orderId }
    }
    Write-Host "=> orderId = $orderId" -ForegroundColor Yellow
}

$u = "$base/api/v1/mall/orders?theme=shiye" + "&status=all"
$r = Invoke-Test -Name '24. GET mall/orders' -Url $u -Token $token

if ($orderId) {
    $u = "$base/api/v1/mall/orders/$orderId/pay?usePoints=false" + "&payMethod=balance"
    $r = Invoke-Test -Name '25. POST orders/{orderId}/pay' -Method POST -Url $u -Token $token
}

# ===== 阶段 6 优惠券 =====
Log-Target '阶段 6：优惠券'

if ($couponId) {
    $u = "$base/api/v1/mall/coupons/$couponId/claim?theme=shiye"
    $r = Invoke-Test -Name '26. POST coupons/{couponId}/claim' -Method POST -Url $u -Token $token
}

$u = "$base/api/v1/mall/coupons/mine?theme=shiye" + "&status=all"
$r = Invoke-Test -Name '27. GET coupons/mine' -Url $u -Token $token

# ===== 阶段 7 消息 =====
Log-Target '阶段 7：消息'

$u = "$base/api/v1/mall/notifications?theme=shiye"
$r = Invoke-Test -Name '28. GET mall/notifications' -Url $u -Token $token

$u = "$base/api/v1/mall/notifications/read-all?theme=shiye"
$r = Invoke-Test -Name '29. POST notifications/read-all' -Method POST -Url $u -Token $token

# ===== 阶段 8 其他 =====
Log-Target '阶段 8：auth/me'

$u = "$base/api/v1/auth/me"
$r = Invoke-Test -Name '30. GET auth/me' -Url $u -Token $token

$u = "$base/api/v1/auth/me"
$r = Invoke-Test -Name '31. PATCH auth/me' -Method PATCH -Url $u -Body @{ nickname = '测试昵称改了' } -Token $token

# ===== 阶段 9 后台 =====
Log-Target '阶段 9：后台'

$u = "$base/api/v1/admin/auth/login"
$r = Invoke-Test -Name '32. POST admin/auth/login' -Method POST -Url $u -Body @{ account = 'admin'; password = 'shiye2026' }
if ($r -and $r.data -and $r.data.token) { $adminToken = $r.data.token }
Write-Host "=> adminToken = $adminToken" -ForegroundColor Yellow

$u = "$base/api/v1/admin/bootstrap"
$r = Invoke-Test -Name '33. GET admin/bootstrap' -Url $u -AdminToken $adminToken

$u = "$base/api/v1/admin/dashboard"
$r = Invoke-Test -Name '34. GET admin/dashboard' -Url $u -AdminToken $adminToken

$u = "$base/api/v1/admin/audit-logs?limit=10"
$r = Invoke-Test -Name '35. GET admin/audit-logs' -Url $u -AdminToken $adminToken

$u = "$base/api/v1/admin/promotion/settle"
$r = Invoke-Test -Name '36. POST admin/promotion/settle' -Method POST -Url $u -AdminToken $adminToken

# ===== 汇总 =====
Log-Target '测试汇总'
$passed = ($results | Where-Object Ok).Count
$total = $results.Count
Write-Host "通过 $passed / 总 $total" -ForegroundColor Cyan
Write-Host '--- FAILED ---'
$results | Where-Object { -not $_.Ok } | ForEach-Object {
    Write-Host ("FAIL: " + $_.Name + " HTTP=" + $_.Http + " Code=" + $_.Code)
    Write-Host ("   Error: " + $_.Error)
}
